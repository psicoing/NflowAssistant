import assert from "node:assert/strict";
import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { build } from "esbuild";
import { breathingPatterns, breathingReducer, initialBreathingState, type BreathingTechnique } from "../client/src/lib/resource-breathing";

for (const technique of Object.keys(breathingPatterns) as BreathingTechnique[]) {
  let state = initialBreathingState(technique);
  assert.equal(state.running, false, "Never autostart");
  assert.deepEqual(breathingReducer(state, { type: "tick" }), state);
  state = breathingReducer(state, { type: "toggle" });
  const duration = breathingPatterns[technique].steps.reduce((sum, step) => sum + step.seconds, 0);
  for (let second = 0; second < duration; second++) {
    assert(state.remaining > 0);
    state = breathingReducer(state, { type: "tick" });
  }
  assert.equal(state.cycle, 2);
  assert.equal(state.phaseIndex, 0);
  state = breathingReducer(state, { type: "tick" });
  state = breathingReducer(state, { type: "toggle" });
  assert.deepEqual(breathingReducer(state, { type: "tick" }), state, "Pause preserves progress");
  const remaining = state.remaining;
  state = breathingReducer(state, { type: "toggle" });
  assert.equal(state.remaining, remaining, "Resume does not restart");
  assert.deepEqual(breathingReducer(state, { type: "reset" }), initialBreathingState(technique));
  assert.deepEqual(breathingReducer(state, { type: "technique", technique: "coherence" }), initialBreathingState("coherence"));
}
assert.equal(breathingPatterns.box.steps.length, 4);
assert.deepEqual(breathingPatterns.coherence.steps.map(step => step.seconds), [5, 5]);

// Exercise the real page's catalogue dispatcher with isolated React/UI fixtures.
// Effects are not executed: no storage, network, DOM or user data is touched.
const source = await fs.readFile("client/src/pages/recursos.tsx", "utf8");
const catalogSource = await fs.readFile("client/src/components/resources/resource-catalogue.tsx", "utf8");
const runtime = { values: [] as any[], cursor: 0 };
(globalThis as any).__resourcesTest = runtime;
let storageWrites = 0;
let speechCancels = 0;
(globalThis as any).window = { speechSynthesis: { cancel: () => speechCancels++ } };
(globalThis as any).localStorage = { getItem: () => null, setItem: () => { storageWrites++; }, removeItem: () => { storageWrites++; } };
const notifications: any[] = [];
(globalThis as any).__resourceToast = (value: any) => notifications.push(value);
const directory = await fs.mkdtemp(path.join(os.tmpdir(), "nuxa-resources-"));
const walk = (node: any): any[] => !node || typeof node !== "object" ? [] :
  Array.isArray(node) ? node.flatMap(walk) : [node, ...walk(node.props?.children)];
try {
  async function bundle(entry: string, name: string) {
    const outfile = path.join(directory, `${name}.mjs`);
    await build({
      entryPoints: [entry], outfile, bundle: true, platform: "node", format: "esm", jsx: "automatic",
      plugins: [{
        name: "resources-fixtures",
        setup(builder) {
          builder.onResolve({ filter: /^(react|react\/jsx-runtime|lucide-react|wouter|@\/)|\.css$/ }, args => ({ path: args.path, namespace: "resources-fixture" }));
          builder.onLoad({ filter: /.*/, namespace: "resources-fixture" }, args => {
            let contents = "";
            if (args.path === "react") contents = `
              export const useEffect=()=>{};
              export const useState=initial=>{const s=globalThis.__resourcesTest,i=s.cursor++;if(!(i in s.values))s.values[i]=typeof initial==="function"?initial():initial;return [s.values[i],value=>s.values[i]=typeof value==="function"?value(s.values[i]):value];};`;
            else if (args.path === "react/jsx-runtime") contents = `export const Fragment="fragment";export const jsx=(type,props)=>({type,props});export const jsxs=jsx;`;
            else if (args.path.includes("use-toast")) contents = `export const useToast=()=>({toast:globalThis.__resourceToast});`;
            else if (!args.path.endsWith(".css")) {
              const imports = [...`${source}\n${catalogSource}`.matchAll(/import\s+(?:([\w]+)\s+from\s+|{([^}]+)}\s+from\s+)["']([^"']+)["']/g)].filter(match => match[3] === args.path);
              const names = new Set(imports.flatMap(match => (match[2] || "").split(",").map(value => value.trim()).filter(value => value && !value.startsWith("type "))));
              contents = `export default ${JSON.stringify(args.path)};` + [...names].map(value => `export const ${value}=${JSON.stringify(value)};`).join("");
            }
            return { contents, loader: "js" };
          });
        },
      }],
    });
    return import(pathToFileURL(outfile).href);
  }
  const page = (await bundle("client/src/pages/recursos.tsx", "page")).default;
  const { ResourceCatalogue, resourceEntries } = await bundle("client/src/components/resources/resource-catalogue.tsx", "catalogue");
  const render = () => { runtime.cursor = 0; return walk(page()); };
  runtime.values = [];
  const catalogue = render().find(node => node.type === "ResourceCatalogue");
  assert(catalogue, "Live catalogue is mounted");
  assert.equal(new Set(resourceEntries.map((entry: any) => entry.id)).size, 22);
  const ids = new Set(resourceEntries.map((entry: any) => entry.id));
  const viewIds = [...source.matchAll(/currentView === '([^']+)'/g)].map(match => match[1]).filter(id => id !== "evaluation");
  for (const id of viewIds) assert(ids.has(id), `${id} remains reachable`);
  for (const entry of resourceEntries) {
    runtime.values = [];
    const open = render().find(node => node.type === "ResourceCatalogue").props.onOpen;
    open(entry.id);
    if (entry.id.startsWith("evaluation-")) {
      assert.equal(runtime.values[0], "evaluation");
      render();
      assert(runtime.values.includes(entry.id.slice("evaluation-".length)), "Correct questionnaire selected");
    } else if (entry.id === "alerts") {
      assert.equal(notifications.at(-1).title, "Señales de alerta");
    } else if (entry.id === "bibliography") {
      assert(render().some(node => node.type === "Dialog" && node.props.open === true));
    } else {
      assert.equal(runtime.values[0], entry.id);
      assert(!render().some(node => node.type === "ResourceCatalogue"), "Card opens actual tool, not preview");
    }
  }
  assert.equal(speechCancels, 1);
  runtime.values = [];
  render().find(node => node.type === "ResourceCatalogue").props.onAssistance();
  assert(render().some(node => node.type === "Dialog" && node.props.open === true), "Opens existing assistance dialog");
  assert(source.includes("params.get('helplines') === 'true'"), "Existing deep link retained");
  runtime.values = [];
  runtime.cursor = 0;
  const home = () => { runtime.cursor = 0; return walk(ResourceCatalogue({ onOpen: () => {}, onAssistance: () => {}, streak: 0 })); };
  const filters = home().filter(node => node.type === "button" && "aria-pressed" in node.props);
  assert.equal(filters.length, 4);
  const displayed = new Set<string>();
  for (let index = 0; index < filters.length; index++) {
    filters[index].props.onClick();
    home().filter(node => node.props?.["data-testid"]?.startsWith("card-")).forEach(node => displayed.add(node.props["data-testid"].slice(5)));
  }
  assert.equal(displayed.size, resourceEntries.length, "All tools visible through need filters");
  assert.equal(storageWrites, 0, "Browsing and dispatch never change saved records");
  console.log("PASS: 3 breathing patterns, pause/resume/reset, all 22 actions, 4 filters, existing help and zero storage writes.");
} finally {
  await fs.rm(directory, { recursive: true, force: true });
  delete (globalThis as any).__resourcesTest;
  delete (globalThis as any).__resourceToast;
}

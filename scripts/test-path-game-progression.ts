import assert from "node:assert/strict";
import { build } from "esbuild";
import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { PATH_LEVELS } from "../client/src/lib/path-game";

// Exercise the component's actual completion buttons and state transitions.
// Hook/JSX fixtures are intentionally DOM-free: this is not a browser layout test.
const state = { values: [] as any[], cursor: 0, language: "es" };
(globalThis as any).__pathGameTest = state;
const directory = await fs.mkdtemp(path.join(os.tmpdir(), "nuxa-game-progression-"));
try {
  const outfile = path.join(directory, "game.mjs");
  await build({
    entryPoints: ["client/src/components/game/PathGame.tsx"],
    outfile, bundle: true, platform: "node", format: "esm",
    jsx: "automatic",
    plugins: [{
      name: "game-component-fixtures",
      setup(builder) {
        builder.onResolve({ filter: /^(react|react\/jsx-runtime|lucide-react|@\/components\/LanguageProvider|@\/components\/ui\/dialog)$/ },
          args => ({ path: args.path, namespace: "game-fixture" }));
        builder.onLoad({ filter: /.*/, namespace: "game-fixture" }, args => ({
          contents: args.path === "react" ? `
            export const useRef = () => ({current:null});
            export const useState = initial => {
              const s=globalThis.__pathGameTest, i=s.cursor++;
              if (!(i in s.values)) s.values[i]=typeof initial==="function"?initial():initial;
              return [s.values[i], value => {s.values[i]=typeof value==="function"?value(s.values[i]):value}];
            };` : args.path === "react/jsx-runtime" ? `
            export const Fragment="fragment";
            export const jsx=(type,props)=>({type,props}); export const jsxs=jsx;`
            : args.path === "lucide-react" ? `export const Lightbulb="Lightbulb",RotateCcw="RotateCcw",Undo2="Undo2";`
            : args.path.includes("LanguageProvider") ? `
            export const useLanguageContext=()=>({currentLanguage:globalThis.__pathGameTest.language});`
            : `export const Dialog="Dialog",DialogContent="DialogContent",DialogDescription="DialogDescription",DialogHeader="DialogHeader",DialogTitle="DialogTitle";`,
          loader: "js",
        }));
      },
    }],
  });
  const { default: Game } = await import(pathToFileURL(outfile).href);
  const walk = (node: any): any[] => !node || typeof node !== "object" ? [] :
    Array.isArray(node) ? node.flatMap(walk) : [node, ...walk(node.props?.children)];
  const render = () => { state.cursor = 0; return walk(Game()); };
  for (const [language, nextText, replayText] of [
    ["es", "Siguiente nivel", "Volver a jugar"],
    ["en", "Next level", "Play again"],
    ["fr", "Niveau suivant", "Rejouer"],
  ]) {
    state.language = language;
    for (let index = 0; index < PATH_LEVELS.length; index++) {
      state.values = [true, index, [...PATH_LEVELS[index].solution]];
      const nodes = render();
      const modal = nodes.find(n => n.type === "DialogContent");
      assert.equal(modal.props.overlayClassName, "z-[80]");
      assert(modal.props.className.includes("z-[81]"));
      const children = modal.props.children;
      assert.equal(children.length, 2, "Separate scrollable game body from fixed footer");
      assert(children[0].props.className.includes("overflow-y-auto"));
      assert(children[1].props.className.includes("shrink-0"));
      const select = nodes.find(n => n.type === "select");
      assert.equal(walk(select).filter(n => n.type === "option").length, 12, "All boards are selectable");
      if (index === PATH_LEVELS.length - 1) {
        assert(walk(children[1]).some(n => n.type === "p" && typeof n.props.children === "string" && n.props.children.includes("12")),
          "Completion message names the full set of twelve levels");
      }
      const expected = index === PATH_LEVELS.length - 1 ? replayText : nextText;
      const button = walk(children[1]).find(n => n.type === "button" && n.props.children === expected);
      assert(button, `${language}/${index + 1}: visible footer contains progression action`);
      button.props.onClick();
      const next = (index + 1) % PATH_LEVELS.length;
      assert.equal(state.values[1], next);
      assert.deepEqual(state.values[2], [PATH_LEVELS[next].solution[0]]);
      assert.equal(state.values[0], true, "Progression keeps the game open");
      assert(!render().some(n => n.props?.role === "status"), "New board is not already completed");
    }
  }
  console.log(`PASS: all ${PATH_LEVELS.length} level transitions including replay, ES/EN/FR, twelve-level selector and completion, reset path, separate persistent footer and game-only overlay layering. DOM-free; not a visual browser test.`);
} finally {
  delete (globalThis as any).__pathGameTest;
  await fs.rm(directory, { recursive: true, force: true });
}

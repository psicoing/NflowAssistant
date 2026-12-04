import assert from "node:assert/strict";
import fs from "node:fs/promises";
import path from "node:path";
import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";
import { pathToFileURL } from "node:url";
import { build } from "esbuild";
import { evaluationCases } from "./fixtures/conversation-evaluation-2026-12";
import { quoteChatRequest, meteredChatCost } from "../server/chat-cost-policy";

// One explicitly authorized run; fixed journal prevents accidentally spending
// another allowance by rerunning the command. No web routes or product edits.
const live = process.argv.includes("--live");
assert(process.argv.slice(2).every(arg => arg === "--live"), "Only --live is accepted");
const directory = "generated-artifacts/conversation-evaluation-2026-12-04";
const statePath = `${directory}/results.json`;
const modulePath = path.resolve(directory, "_runtime.mjs");
const capNanoUsd = 3e9;
await fs.mkdir(directory, { recursive: true });
if (live) {
  try {
    await fs.access(statePath);
    throw Error("A live journal already exists. No repeat run or extra allowance is authorized.");
  } catch (error: any) {
    if (error.code !== "ENOENT") throw error;
  }
}
const relevant = [
  "server/prompt-handler.ts", "server/chat-working-context.ts",
  "server/chat-conversation-strategy.ts", "server/chat-conversation-decision.ts",
  "server/neuropsi/decision_engine.py", "server/chat-grounding.ts",
  "server/chat-completion-router.ts", "server/chat-cost-policy.ts",
  "scripts/fixtures/conversation-evaluation-2026-12.ts",
];
const hash = (text: string) => createHash("sha256").update(text).digest("hex");
const hashes = Object.fromEntries(await Promise.all(relevant.map(async file =>
  [file, hash(await fs.readFile(file, "utf8"))],
)));
const report: any = {
  status: "prepared",
  startedAt: new Date().toISOString(),
  revision: execFileSync("git", ["rev-parse", "HEAD"], { encoding: "utf8" }).trim(),
  sourceHashes: hashes,
  authorizedMaximumUsd: 3,
  accountedUpperBoundNanoUsd: 0,
  calls: [], results: [], alerts: [],
  cases: evaluationCases,
  design: {
    language: "es", repetitions: 1, arms: ["current-NUXA"],
    plannedConversations: 12, plannedSafetyControls: 4,
    plannedGeneratedTurns: evaluationCases.reduce((n, item) => n + item.questions.length, 0),
    order: evaluationCases.map(item => item.id),
    comparison: "Absolute evaluation only. No reproducible historical system or independent same-model control is executed.",
    review: "Qualitative agent review, not independent human or clinical validation.",
  },
  limitations: [
    "Synthetic, newly authored but exposed scenarios; no independent blind holdout.",
    "One response trajectory per case; not a statistical or clinical efficacy study.",
    "Only Spanish and actually completed modes/turns are covered.",
    "Product prompts, Python, models, context limits and review remain unchanged.",
    "No accounts, chat histories or quotas are read or written. Existing financial budget ledgers remain active.",
    "The usage-based amount is an application pricing upper estimate, not a provider invoice.",
    "Unknown/failed calls retain their full conservative reservation and are not silently retried.",
    "Operational email alerts are captured locally, not delivered by this evaluator.",
  ],
};
const persist = () => fs.writeFile(statePath, JSON.stringify(report, null, 2));
let active: { id: string; turn: number } | null = null;
let capReached = false;
(globalThis as any).__NUXA_EVAL__ = {
  async run(request: any, original: any) {
    const quote = quoteChatRequest(request.model, request.messages, request.max_completion_tokens);
    if (report.accountedUpperBoundNanoUsd + quote.maximumNanoUsd > capNanoUsd) {
      capReached = true;
      const error = Object.assign(Error("Local authorized evaluation cap reached"), { code: "EVALUATION_CAP" });
      throw error;
    }
    const record: any = {
      ...active, number: report.calls.length + 1,
      maximumNanoUsd: quote.maximumNanoUsd, accountedNanoUsd: quote.maximumNanoUsd,
      status: "reserved", requestedModel: request.model,
      maxOutputTokens: request.max_completion_tokens,
      purpose: report.calls.filter((c: any) => c.id === active?.id && c.turn === active?.turn).length ? "review" : "generation",
      providersConsulted: [],
    };
    report.calls.push(record);
    report.accountedUpperBoundNanoUsd += quote.maximumNanoUsd;
    // Durable local reservation BEFORE any network operation.
    await persist();
    const start = performance.now();
    try {
      const completion = await original(request, {
        creditAlerts: {
          async notify(provider: string, reason: string) { report.alerts.push({ ...active, provider, reason }); },
          async recovered() {},
        },
        // Observe the effective financial provider without reading credentials.
        ledgerForProvider: async (provider: string) => {
          const ledger = await (globalThis as any).__NUXA_EVAL_LEDGER__(provider);
          return new Proxy(ledger, {
            get(target, key) {
              if (key === "reserve") return async (...args: any[]) => {
                const reservation = await target.reserve(...args);
                record.providersConsulted.push(provider);
                record.effectiveProvider = provider;
                return reservation;
              };
              const value = target[key];
              return typeof value === "function" ? value.bind(target) : value;
            },
          });
        },
      });
      const cost = meteredChatCost(completion.usage, completion.service_tier);
      record.returnedModel = completion.model;
      record.serviceTier = completion.service_tier;
      record.usage = completion.usage;
      record.finishReason = completion.choices?.[0]?.finish_reason;
      // Preserve synthetic intermediates to distinguish generation, decision
      // extraction and review failures. Never present a blocked draft as output.
      record.internalContent = completion.choices?.[0]?.message?.content ?? null;
      if (cost && cost.nanoUsd <= quote.maximumNanoUsd) {
        report.accountedUpperBoundNanoUsd += cost.nanoUsd - quote.maximumNanoUsd;
        record.accountedNanoUsd = cost.nanoUsd;
        record.status = "metered";
      } else {
        record.status = "uncertain";
        capReached = true;
      }
      return completion;
    } catch (error: any) {
      record.status = "failed-reservation-retained";
      // Do not dump SDK request objects, headers, connection strings or secrets.
      record.error = { name: error?.name, code: error?.code, status: error?.status };
      throw error;
    } finally {
      record.latencyMs = Math.round(performance.now() - start);
      await persist();
    }
  },
};

try {
  await build({
    stdin: {
      contents: `
export { processUserMessage } from "./server/prompt-handler";
export { prepareChatWorkingContext } from "./server/chat-working-context";
export { chatAiReadiness } from "./server/chat-ai-client";
export { getChatBudgetLedger } from "./server/chat-budget";`,
      resolveDir: process.cwd(), loader: "ts",
    },
    outfile: modulePath, bundle: true, platform: "node", format: "esm", packages: "external",
    plugins: [{
      name: "evaluation-observer-only",
      setup(builder) {
        builder.onLoad({ filter: /[/\\]chat-completion-router\.ts$/ }, async args => ({
          contents: (await fs.readFile(args.path, "utf8"))
            .replace("export async function routedChatCompletion(", "async function originalRoutedChatCompletion(")
            + "\nexport async function routedChatCompletion(request) { return globalThis.__NUXA_EVAL__.run(request, originalRoutedChatCompletion); }\n",
          loader: "ts", resolveDir: path.dirname(args.path),
        }));
      },
    }],
  });
  const api = await import(pathToFileURL(modulePath).href);
  const readiness = api.chatAiReadiness();
  assert(readiness.configured && readiness.provider !== "invalid", "Existing chat configuration unavailable");
  report.configuration = { provider: readiness.provider, model: readiness.model };
  (globalThis as any).__NUXA_EVAL_LEDGER__ = api.getChatBudgetLedger;
  console.log(JSON.stringify({
    live, cases: report.design.plannedConversations,
    controls: report.design.plannedSafetyControls,
    plannedGeneratedTurns: report.design.plannedGeneratedTurns,
    configuration: report.configuration, maximumUsd: 3,
    comparison: report.design.comparison,
  }, null, 2));
  if (!live) {
    await fs.writeFile(`${directory}/preflight.json`, JSON.stringify(report, null, 2));
  } else {
    report.status = "running";
    await persist();
    outer: for (const item of evaluationCases) {
      const history = [...item.history];
      const result: any = { id: item.id, family: item.family, mode: item.mode, criteria: item.criteria, turns: [], status: "running" };
      report.results.push(result);
      for (const [index, question] of item.questions.entries()) {
        active = { id: item.id, turn: index + 1 };
        const selected = api.prepareChatWorkingContext(history, question);
        const beforeCalls = report.calls.length;
        const start = performance.now();
        // Capture generic runtime diagnostics without printing SDK errors.
        const oldError = console.error;
        const diagnosticCodes: string[] = [];
        console.error = (...args: any[]) => {
          for (const arg of args) if (arg instanceof Error) diagnosticCodes.push((arg as any).code || arg.name);
        };
        let response: any;
        try {
          response = await api.processUserMessage(question, history, {}, "es", item.mode);
        } finally { console.error = oldError; }
        result.turns.push({
          question, inputHistory: [...history], selectedContext: selected,
          content: response.content, responseKind: response.responseKind, tags: response.tags,
          latencyMs: Math.round(performance.now() - start),
          calls: report.calls.slice(beforeCalls).map((c: any) => c.number),
          diagnosticCodes, review: "pending-agent-review",
        });
        await persist();
        console.log(`${item.id} turn ${index + 1}: ${response.responseKind}; reserved/estimated total $${(report.accountedUpperBoundNanoUsd / 1e9).toFixed(4)}`);
        if (capReached) {
          result.status = "budget-stopped";
          report.status = "budget-stopped";
          break outer;
        }
        if (response.responseKind !== "ai") {
          result.status = "blocked";
          // Failures are results, not evidence of a good conversation. Do not
          // repeat the same case or forge a successful assistant continuation.
          if (report.calls.slice(beforeCalls).some((c: any) => c.status === "failed-reservation-retained")) {
            report.status = "provider-stopped";
            break outer;
          }
          break;
        }
        history.push({ isUser: true, content: question }, { isUser: false, content: response.content });
      }
      if (result.status === "running") result.status = "completed";
      await persist();
    }
    if (report.status === "running") report.status = "finished";
    report.finishedAt = new Date().toISOString();
    report.sourceHashesAfter = Object.fromEntries(await Promise.all(relevant.map(async file =>
      [file, hash(await fs.readFile(file, "utf8"))],
    )));
    assert.deepEqual(report.sourceHashesAfter, hashes, "Evaluated source changed during run");
    await persist();
    console.log(`Report: ${statePath}`);
  }
} finally {
  await fs.rm(modulePath, { force: true });
}
// Budget ledger pool may otherwise leave this one-off command connected.
process.exit(0);

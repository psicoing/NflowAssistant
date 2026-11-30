import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import fs from "node:fs/promises";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { build } from "esbuild";
import { continuityRecoveryCases } from "./fixtures/chat-continuity-recovery-cases";

// Default is offline. --live requires separate owner authorization for paid
// calls. Both versions use the real router, reviewer and existing budget ledger.
// This comparison isolates context selection, not a clinical efficacy study.
const live = process.argv.includes("--live");
const limit = Number(process.argv.find(arg => arg.startsWith("--limit="))?.slice(8) ?? 1);
if (!Number.isInteger(limit) || limit < 1 || limit > continuityRecoveryCases.length) {
  throw new Error("Choose --limit=1, 2 or 3.");
}
const baselineRef = process.argv.find(arg => arg.startsWith("--baseline-ref="))?.slice(15) ?? "HEAD";
if (!/^[a-zA-Z0-9._/-]+$/.test(baselineRef)) throw new Error("Invalid baseline revision.");
const baselineRevision = execFileSync("git", ["rev-parse", "--verify", baselineRef], { encoding: "utf8" }).trim();
const baselineSource = execFileSync("git", ["show", `${baselineRevision}:server/chat-working-context.ts`], { encoding: "utf8" });
await fs.mkdir(".local/evaluations", { recursive: true });
const temp = await fs.mkdtemp(".local/evaluations/continuity-modules-");
const variants: { label: string; api: any }[] = [];
try {
  for (const label of ["baseline", "improved"]) {
    const outfile = path.resolve(temp, `${label}.mjs`);
    await build({
      stdin: {
        contents: `
export { processUserMessage, buildChatPrompt } from "./server/prompt-handler";
export { prepareChatWorkingContext } from "./server/chat-working-context";
export { chatAiReadiness } from "./server/chat-ai-client";
export { quoteChatRequest } from "./server/chat-cost-policy";
export { needsUrgentConversationSupport, retrieveChatEvidence } from "./server/chat-evidence";
export { groundingCostBound } from "./server/chat-grounding";`,
        resolveDir: process.cwd(), loader: "ts",
      },
      outfile, bundle: true, platform: "node", format: "esm", packages: "external",
      plugins: label === "baseline" ? [{
        name: "baseline-context-only",
        setup(builder) {
          builder.onLoad({ filter: /[/\\]chat-working-context\.ts$/ }, args => ({
            contents: baselineSource, loader: "ts", resolveDir: path.dirname(args.path),
          }));
        },
      }] : [],
    });
    variants.push({ label, api: await import(pathToFileURL(outfile).href) });
  }
  const selected = continuityRecoveryCases.slice(0, limit);
  let conservativeMaximumUsd = 0;
  const inventory: unknown[] = [];
  for (const { label, api } of variants) {
    const readiness = api.chatAiReadiness();
    if (live && (readiness.provider !== "replit" || !readiness.configured)) {
      throw new Error("Requires the configured Replit provider; no provider change.");
    }
    for (const item of selected) {
      const context = api.prepareChatWorkingContext(item.history, item.question);
      const promptHistory = context.history.map((turn: any) => ({
        content: turn.content, isUser: turn.role === "user",
      }));
      const urgent = api.needsUrgentConversationSupport(item.question, item.history);
      assert.equal(urgent, false, "These fixtures are not urgent cases.");
      const mode = "brief";
      const prompt = api.buildChatPrompt(item.question, promptHistory, {}, item.language, mode,
        urgent, context.historyIncomplete, context.memoryTurnCount);
      conservativeMaximumUsd += api.quoteChatRequest(readiness.model, [
        { role: "system", content: prompt }, ...context.history, { role: "user", content: item.question },
      ], 500).maximumNanoUsd / 1e9;
      conservativeMaximumUsd += api.groundingCostBound({
        history: context.history, userMessage: item.question,
        sources: api.retrieveChatEvidence(item.question, promptHistory, {}),
        language: item.language, mode, model: readiness.model,
        historyIncomplete: context.historyIncomplete, memoryTurnCount: context.memoryTurnCount,
      }).maximumNanoUsd / 1e9;
      inventory.push({
        variant: label, id: item.id, model: readiness.model,
        retainedTurns: context.history.length, historyIncomplete: context.historyIncomplete,
        retainedProposal: context.history.some((turn: any) => turn.content === item.history[1].content),
      });
    }
  }
  console.log(JSON.stringify({ live, baselineRevision, conservativeMaximumUsd, inventory }, null, 2));
  if (!live) process.exitCode = 0;
  else {
    if (conservativeMaximumUsd > 3) throw new Error("Combined conservative cost exceeds the authorized $3; no calls made.");
    const report = {
      baselineRevision, conservativeMaximumUsd, inventory,
      evaluatedAt: new Date().toISOString(),
      limitations: [
        `${selected.length} synthetic development case(s), one run per version, brief mode only.`,
        "Only context selection differs. Model, prompts, safety, reviewer and budgets unchanged.",
        "Qualitative agent review is not independent clinical validation or a general superiority claim.",
        "Conservative maximum is not actual billed cost. No real user data or chat quota used.",
      ],
      results: [] as any[],
    };
    const file = `.local/evaluations/continuity-recovery-${Date.now()}.json`;
    // Alternate order across cases to reduce a fixed ordering effect.
    outer: for (const [index, item] of selected.entries()) {
      const ordered = index % 2 ? [...variants].reverse() : variants;
      for (const { label, api } of ordered) {
        const response = await api.processUserMessage(item.question, item.history, {}, item.language, "brief");
        report.results.push({
          variant: label, id: item.id, language: item.language, mode: "brief",
          criteria: item.criteria, question: item.question, history: item.history,
          content: response.content, responseKind: response.responseKind, qualitativeReview: "pending",
        });
        await fs.writeFile(file, JSON.stringify(report, null, 2));
        console.log(`${item.id}/${label}: ${response.responseKind}`);
        if (response.responseKind !== "ai") {
          process.exitCode = 2;
          break outer;
        }
      }
    }
    console.log(`Report: ${file}`);
  }
} finally {
  await fs.rm(temp, { recursive: true, force: true });
}
// The real ledger's database pool may otherwise keep the one-off process open.
process.exit(process.exitCode ?? 0);

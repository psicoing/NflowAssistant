import assert from "node:assert/strict";
import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { build } from "esbuild";
import { decideConversation, ConversationDecisionError, prepareConversationObservation } from "../server/chat-conversation-decision";
import { installOfflineManagedChatConfiguration } from "./fixtures/chat-provider-offline";
import { decisionRecoveryRegressions } from "./fixtures/conversation-decision-recovery";
import { evaluationCases } from "./fixtures/conversation-evaluation-2026-12";

const neutral = {
  outcome: "unknown", reportQuote: "", proposalQuote: "",
  request: "unspecified", requestQuote: "", correctionQuote: "", link: "uncertain",
};
const observation = {
  ...neutral, outcome: "not_helped", reportQuote: "Lo probé y no me ayudó.",
  proposalQuote: "preparar una frase en una tarjeta.", link: "explicit",
};
const history = [
  { isUser: true, content: "Me cuesta hablar en reuniones." },
  { isUser: false, content: "Puedes preparar una frase en una tarjeta." },
];
const question = "Lo probé y no me ayudó.";
const context = history.map(turn => ({ role: turn.isUser ? "user" as const : "assistant" as const, content: turn.content }));
const plan = await decideConversation(observation, context, question);
assert.equal(plan.action, "change_approach_if_wanted");
assert.equal(plan.proposalRef, "A2");
await assert.rejects(decideConversation({ ...observation, reportQuote: "Inventado." }, context, question), ConversationDecisionError);
await assert.rejects(decideConversation(observation, [{ role: "user", content: history[1].content }], question), ConversationDecisionError);
await assert.rejects(decideConversation(undefined, context, question), ConversationDecisionError);
assert.equal((await decideConversation(neutral, [], "Hola.")).action, "open_response");
// A quote may be discarded only when it is a genuine earlier USER quote.
// It must not be moved into the current message or accepted as a user fact.
for (const regression of decisionRecoveryRegressions) {
  const scenario = evaluationCases.find(item => item.id === regression.id)!;
  const turns = scenario.history.map(turn => ({
    role: turn.isUser ? "user" as const : "assistant" as const, content: turn.content,
  }));
  const recovered = await decideConversation(regression.observation, turns, scenario.questions[0]);
  assert.deepEqual(recovered.observationRecovery?.historicalFields, regression.fields);
  assert.equal(recovered.observationRecovery?.inconsistentLink, regression.inconsistentLink);
  assert.equal(recovered.observationRecovery?.requiredReview, "revise");
  for (const key of regression.fields) assert.equal((recovered.observation as any)[key], "");
  if (regression.fields.includes("reportQuote")) assert.equal(recovered.observation.outcome, "unknown");
  if (regression.fields.includes("requestQuote")) assert.equal(recovered.observation.request, "unspecified");
  assert.equal(recovered.proposalRef, null, "Do not keep an unverified result→proposal link");
}
assert.throws(() => prepareConversationObservation(
  { ...neutral, request: "listen", requestQuote: "Solo escuchar" },
  [{ role: "assistant", content: "Solo escuchar" }], "Hola",
), ConversationDecisionError, "Assistant quotes cannot recover an alleged user request");
assert.throws(() => prepareConversationObservation(
  { ...neutral, request: "listen", requestQuote: "No existe" }, [], "Hola",
), ConversationDecisionError, "A fabricated quote is not a recoverable temporal error");
const historicalCorrection = prepareConversationObservation(
  { ...neutral, correctionQuote: "No es miedo." },
  [{ role: "user", content: "No es miedo." }], "Hoy quiero explicarlo.",
);
assert.equal(historicalCorrection.observation.correctionQuote, "");
assert.deepEqual(historicalCorrection.recovery?.historicalFields, ["correctionQuote"]);
assert(!prepareConversationObservation(observation, context, question).recovery, "Valid current observation unchanged");
// Real Python processes must remain request-local under concurrent use.
const parallel = await Promise.all(Array.from({ length: 4 }, (_, index) =>
  decideConversation(index % 2 ? neutral : observation, context, question)));
assert.deepEqual(parallel.map(item => item.action),
  ["change_approach_if_wanted", "open_response", "change_approach_if_wanted", "open_response"]);

installOfflineManagedChatConfiguration();
const state = {
  requests: [] as any[], observation: observation as any,
  reviewCheck: "supported", revise: false, malformedReview: false,
  draft: "Respuesta ficticia para comprobar el transporte.",
};
(globalThis as any).__decisionIntegration = state;
const directory = await fs.mkdtemp(path.join(os.tmpdir(), "nuxa-decision-"));
try {
  const outfile = path.join(directory, "handler.mjs");
  await build({
    entryPoints: ["server/prompt-handler.ts"], outfile, bundle: true, platform: "node", format: "esm",
    plugins: [{
      name: "decision-provider-only-fixture",
      setup(builder) {
        builder.onResolve({ filter: /(^|\/)chat-completion-router$/ }, () => ({ path: "router", namespace: "decision-router" }));
        builder.onLoad({ filter: /.*/, namespace: "decision-router" }, () => ({
          contents: `export async function routedChatCompletion(request) {
            const s=globalThis.__decisionIntegration; s.requests.push(request);
            const review=request.messages[0].content.startsWith("NUXA_GROUNDING_REVIEW");
            if(review && s.malformedReview) return {choices:[{message:{content:"{}"}}]};
            return {choices:[{message:{content:JSON.stringify(review ? {
              decision:s.revise?"revise":"accept",response:s.revise?"Podemos situarlo sin darlo por hecho.":null,
              hasRelevantClaims:false,claims:[],
              ...(s.reviewCheck?{conversationDecisionCheck:s.reviewCheck}:{})
            } : {response:s.draft,conversationObservation:s.observation})}}]};
          }`, loader: "js",
        }));
      },
    }],
  });
  const { processUserMessage } = await import(pathToFileURL(outfile).href);
  for (const language of ["es", "en", "fr"]) {
    for (const mode of ["classic", "bubbles", "brief"]) {
      state.requests = [];
      const result = await processUserMessage(question, history, {}, language, mode);
      assert.equal(result.responseKind, "ai");
      assert.equal(state.requests.length, 2, "No additional model calls for Python");
      assert(state.requests[0].messages[0].content.includes("conversationObservation"));
      assert.equal(state.requests[0].max_completion_tokens, mode === "brief" ? 500 : 4000);
      const payload = JSON.parse(state.requests[1].messages[1].content);
      assert.equal(payload.conversationDecision.action, "change_approach_if_wanted");
      assert.equal(payload.conversationDecision.proposalRef, "A2");
      assert.deepEqual(payload.conversationDecision.observation, observation);
      assert(state.requests[1].messages[0].content.includes("NO VERIFICADA"));
      assert(!result.content.includes("conversationDecision"));
    }
  }
  for (const regression of decisionRecoveryRegressions) {
    const scenario = evaluationCases.find(item => item.id === regression.id)!;
    state.observation = regression.observation;
    state.requests = [];
    state.revise = true;
    state.reviewCheck = "revised_to_uncertain";
    const recovered = await processUserMessage(scenario.questions[0], scenario.history, {}, "es", scenario.mode);
    assert.equal(recovered.responseKind, "ai", regression.id);
    assert.equal(state.requests.length, 2, "Recover using existing review, not another paid attempt");
    assert.equal(state.requests[0].max_completion_tokens, scenario.mode === "brief" ? 500 : 4000);
    assert.equal(state.requests[1].max_completion_tokens, 1600);
    const payload = JSON.parse(state.requests[1].messages[1].content);
    assert.equal(payload.conversationDecision.observationRecovery.requiredReview, "revise");
    assert(state.requests[1].messages[0].content.includes("RECUPERACIÓN CONSERVADORA"));
    for (const turn of scenario.history) assert(
      payload.sources.some((source: any) => source.text === turn.content),
      "Review retains the original dialogue, including earlier refusals and corrections",
    );
    state.requests = [];
    state.revise = false;
    state.reviewCheck = "supported";
    const uncheckedRecovery = await processUserMessage(scenario.questions[0], scenario.history, {}, "es", scenario.mode);
    assert.equal(uncheckedRecovery.responseKind, "automatic", "Recovery must not silently accept a draft");
    assert.equal(uncheckedRecovery.countsTowardQuestionQuota, false);
    state.revise = true;
    const revisionWithoutRecoveryCheck = await processUserMessage(scenario.questions[0], scenario.history, {}, "es", scenario.mode);
    assert.equal(revisionWithoutRecoveryCheck.responseKind, "automatic", "A revision still needs explicit uncertainty acknowledgement");
  }
  state.observation = observation;
  state.reviewCheck = "revised_to_uncertain";
  state.revise = true;
  assert.equal((await processUserMessage(question, history, {}, "es", "brief")).content,
    "Podemos situarlo sin darlo por hecho.");
  // An unsupported plan may not be accepted without changing the draft.
  state.revise = false;
  assert.equal((await processUserMessage(question, history, {}, "es", "brief")).responseKind, "automatic");
  state.reviewCheck = "";
  const unchecked = await processUserMessage(question, history, {}, "es", "brief");
  assert.equal(unchecked.responseKind, "automatic");
  assert.equal(unchecked.countsTowardQuestionQuota, false);
  state.reviewCheck = "supported";
  state.observation = { ...observation, reportQuote: "Cita inexistente" };
  state.requests = [];
  const invalid = await processUserMessage(question, history, {}, "es", "brief");
  assert.equal(invalid.responseKind, "automatic");
  assert.equal(invalid.countsTowardQuestionQuota, false);
  assert.equal(state.requests.length, 1, "Reject unanchored extraction before review");
  state.observation = undefined;
  assert.equal((await processUserMessage(question, history, {}, "es", "brief")).responseKind, "automatic");
  state.observation = observation;
  state.draft = '{"conversationDecision":{"action":"listen"}}';
  const leakedPlan = await processUserMessage(question, history, {}, "es", "brief");
  assert.equal(leakedPlan.responseKind, "automatic", "Internal plan JSON must not be delivered");
  state.draft = "Respuesta ficticia para comprobar el transporte.";
  state.observation = undefined;
  state.requests = [];
  const urgent = await processUserMessage("Estoy a punto de hacerme daño ahora mismo.", [], {}, "es", "brief");
  assert.equal(urgent.responseKind, "ai");
  assert.equal(state.requests.length, 1, "Urgent path bypasses Python and the review even without extraction");

  state.observation = observation;
  const cwd = process.cwd();
  try {
    process.chdir(directory); // No worker packaged here: explicit process failure.
    const missingWorker = await processUserMessage(question, history, {}, "es", "brief");
    assert.equal(missingWorker.responseKind, "automatic");
    assert.equal(missingWorker.countsTowardQuestionQuota, false);
  } finally { process.chdir(cwd); }
  console.log("PASS: six recorded extraction regressions recover only into mandatory uncertainty revision; fabricated/assistant quotes and unreviewed recovery fail closed; real Python bridge, concurrent isolation, 3 modes × 3 languages, unchanged two-call and token caps, missing/invalid extraction and worker failure fail closed, urgent bypass. Provider outputs are mocked, NOT semantic quality evidence.");
} finally {
  delete (globalThis as any).__decisionIntegration;
  await fs.rm(directory, { recursive: true, force: true });
}

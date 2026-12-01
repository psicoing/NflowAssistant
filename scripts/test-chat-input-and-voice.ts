import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import type { Request, Response } from "express";
import { MAX_CHAT_QUESTION_LENGTH, isValidChatQuestion } from "../shared/chat-limits";
import { createTtsHandler, resolveTtsConfig } from "../server/chat-tts";
import { ChatAudioPlayer, speechText, type AudioPlatform, type AudioState } from "../client/src/lib/chat-audio";

// All provider/audio objects below are fakes. No DB, model or paid TTS calls.
assert.equal(MAX_CHAT_QUESTION_LENGTH, 3000);
for (const value of ["x", "a".repeat(501), "a".repeat(3000), "é日本中文\n".repeat(100)]) {
  assert.equal(isValidChatQuestion(value), true);
}
for (const value of ["", " \n ", "a".repeat(3001), null, {}, 123]) {
  assert.equal(isValidChatQuestion(value), false);
}
for (const mode of ["interface", "bubble-interface", "brief-interface"]) {
  const source = readFileSync(`client/src/components/ui/chat-${mode}.tsx`, "utf8");
  assert.match(source, /chat-question-input/);
  assert.match(source, /ChatAudioControl messages=/);
  assert.match(source, /MAX_CHAT_QUESTION_LENGTH/);
  assert.doesNotMatch(source, /maxLength=\{500\}|fetch\('\/api\/tts'/);
}
const routes = readFileSync("server/routes.ts", "utf8");
assert.ok(routes.indexOf("isValidChatQuestion(content)") < routes.indexOf("trialQuota.reserveQuestion(userId)",
  routes.indexOf('app.post("/api/conversations/:id/messages"')));
const chatRoute = routes.slice(routes.indexOf('app.post("/api/chat"'));
assert.ok(chatRoute.indexOf("isValidChatQuestion(message)") < chatRoute.indexOf("trialQuota.reserveQuestion(userId)"));

const direct = { OPENAI_API_KEY: "fake-direct", AI_INTEGRATIONS_OPENAI_API_KEY: "fake-managed",
  AI_INTEGRATIONS_OPENAI_BASE_URL: "https://managed.invalid/v1" };
assert.deepEqual(resolveTtsConfig(direct), { apiKey: "fake-direct", baseURL: "https://api.openai.com/v1" });
assert.deepEqual(resolveTtsConfig({ ...direct, OPENAI_API_KEY: undefined }),
  { apiKey: "fake-managed", baseURL: "https://managed.invalid/v1" });
assert.equal(resolveTtsConfig({ AI_INTEGRATIONS_OPENAI_API_KEY: "fake-managed" }), null);
assert.equal(resolveTtsConfig({}), null);

async function requestTts(body: unknown, authenticated: boolean, env = direct, fail = false) {
  let generated = 0;
  const result = { status: 200, body: undefined as unknown, headers: {} as Record<string, string> };
  const response = {
    set(key: string, value: string) { result.headers[key] = value; return this; },
    status(code: number) { result.status = code; return this; },
    json(body: unknown) { result.body = body; return this; },
    type(type: string) { result.headers["Content-Type"] = type; return this; },
    send(body: unknown) { result.body = body; return this; },
  } as unknown as Response;
  await createTtsHandler(env, async (config, text, voice) => {
    generated++;
    assert.equal(config.baseURL, "https://api.openai.com/v1");
    assert.equal(voice, "nova");
    assert.ok(text.length <= 4096);
    if (fail) throw new Error("private-provider-response");
    return Buffer.from([0x49, 0x44, 0x33]);
  })({ body, session: authenticated ? { userId: 1 } : {} } as Request, response);
  return { ...result, generated };
}
assert.equal((await requestTts({ text: "Synthetic text" }, false)).status, 401);
for (const body of [{}, { text: "" }, { text: {} }, { text: "x".repeat(4097) }, { text: "x", voice: "bad" }]) {
  const result = await requestTts(body, true);
  assert.equal(result.status, 400);
  assert.equal(result.generated, 0);
}
const audioResponse = await requestTts({ text: "x".repeat(4096) }, true);
assert.equal(audioResponse.status, 200);
assert.equal(audioResponse.generated, 1);
assert.equal(audioResponse.headers["Cache-Control"], "no-store");
assert.equal(audioResponse.headers["Content-Type"], "audio/mpeg");
const unavailable = await requestTts({ text: "Synthetic text" }, true, direct, true);
assert.equal(unavailable.status, 503);
assert.deepEqual(unavailable.body, { code: "TTS_UNAVAILABLE" });
const missing = await requestTts({ text: "Synthetic text" }, true, {} as typeof direct);
assert.equal(missing.status, 503);
assert.equal(missing.generated, 0);

function fixture(response: () => Promise<globalThis.Response> = async () =>
  new globalThis.Response(new Blob(["fake audio"], { type: "audio/mpeg" }))) {
  const states: AudioState[] = [];
  let calls = 0, plays = 0, pauses = 0, revoked = 0, rejectPlay = false, spoken = 0;
  const audio = {
    src: "", currentTime: 0, preload: "", onended: null, onerror: null,
    pause() { pauses++; },
    async play() {
      plays++;
      if (rejectPlay) throw new DOMException("Gesture required", "NotAllowedError");
    },
  } as unknown as HTMLAudioElement;
  let speech: SpeechSynthesisUtterance | undefined;
  const platform: AudioPlatform = {
    fetch: (async () => { calls++; return response(); }) as typeof fetch,
    audio: () => audio,
    createUrl: () => "blob:fake-audio",
    revokeUrl: () => { revoked++; },
    synthesis: {
      getVoices: () => [{ lang: "fr-FR" }], resume() {}, cancel() {},
      speak(utterance: SpeechSynthesisUtterance) { spoken++; speech = utterance; utterance.onstart?.({} as SpeechSynthesisEvent); },
    } as unknown as SpeechSynthesis,
    utterance: (text) => ({ text }) as SpeechSynthesisUtterance,
  };
  const player = new ChatAudioPlayer(platform, state => states.push(state));
  return { states, player, audio, platform, reject: (value: boolean) => { rejectPlay = value; },
    stats: () => ({ calls, plays, pauses, revoked, spoken, speech }), last: () => states.at(-1)! };
}

assert.equal(speechText("**Hola** [enlace](https://example.org)"), "Hola enlace");
assert.equal(speechText("a".repeat(5000)).length, 4000);
{
  const f = fixture();
  await f.player.play("Synthetic response", "es");
  assert.equal(f.last().status, "playing");
  f.audio.onended?.({} as Event);
  assert.equal(f.last().status, "idle");
  await f.player.play("Synthetic response", "es");
  assert.equal(f.stats().calls, 1, "Replay reuses audio, no new paid generation");
  f.player.stop(true);
  assert.equal(f.stats().revoked, 1);
  assert.equal(f.last().status, "idle");
}
{
  const f = fixture();
  f.reject(true);
  await f.player.play("Autoplay blocked", "en");
  assert.deepEqual(f.last(), { status: "blocked", source: "server", error: "blocked" });
  f.reject(false);
  const retry = f.player.play("Autoplay blocked", "en");
  assert.equal(f.stats().plays, 2, "Cached replay starts within the manual gesture");
  await retry;
  assert.equal(f.stats().calls, 1);
  assert.equal(f.last().status, "playing");
  f.player.stop(true);
}
{
  const f = fixture(async () => new globalThis.Response("unavailable", { status: 503 }));
  await f.player.play("Synthetic response", "fr");
  assert.deepEqual(f.last(), { status: "playing", source: "device" });
  assert.equal(f.stats().speech?.lang, "fr-FR");
  f.player.stop(true);
}
{
  const f = fixture(async () => new globalThis.Response("expired", { status: 401 }));
  await f.player.play("Synthetic response", "es");
  assert.deepEqual(f.last(), { status: "error", error: "auth" });
  assert.equal(f.stats().spoken, 0);
  f.player.stop(true);
}
{
  const f = fixture(async () => new globalThis.Response("unavailable", { status: 503 }));
  f.platform.synthesis = undefined;
  await f.player.play("Synthetic response", "es");
  assert.deepEqual(f.last(), { status: "error", error: "unavailable" });
  f.player.stop(true);
}
{
  let resolve!: (response: globalThis.Response) => void;
  const f = fixture(() => new Promise(done => { resolve = done; }));
  const pending = f.player.play("Cancelled response", "es");
  f.player.stop(true);
  resolve(new globalThis.Response(new Blob(["fake audio"], { type: "audio/mpeg" })));
  await pending;
  assert.equal(f.stats().plays, 0, "Cancelled requests never start playback");
  assert.equal(f.last().status, "idle");
}
{
  const f = fixture();
  await f.player.play("Local only", "en", true);
  assert.equal(f.stats().calls, 0);
  assert.equal(f.stats().speech?.lang, "en-US");
  f.player.stop(true);
}
console.log("PASS: 3,000-character limits, three composers, pre-quota validation, provider pairing, TTS auth/errors/audio, replay, autoplay block, device fallback and cancellation. No paid calls.");

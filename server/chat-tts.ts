import type { Request, Response } from "express";
import OpenAI from "openai";

type VoiceEnvironment = Record<string, string | undefined>;

// Never send a direct OpenAI key to the integration's host, or the reverse.
export function resolveTtsConfig(env: VoiceEnvironment) {
  if (env.OPENAI_API_KEY) {
    return { apiKey: env.OPENAI_API_KEY, baseURL: "https://api.openai.com/v1" };
  }
  if (env.AI_INTEGRATIONS_OPENAI_API_KEY && env.AI_INTEGRATIONS_OPENAI_BASE_URL) {
    return { apiKey: env.AI_INTEGRATIONS_OPENAI_API_KEY, baseURL: env.AI_INTEGRATIONS_OPENAI_BASE_URL };
  }
  return null;
}

const voices = new Set(["alloy", "echo", "fable", "onyx", "nova", "shimmer"]);
type GenerateAudio = (config: NonNullable<ReturnType<typeof resolveTtsConfig>>, text: string, voice: string) => Promise<Buffer>;

const generateAudio: GenerateAudio = async (config, text, voice) => {
  const client = new OpenAI({ ...config, timeout: 20_000, maxRetries: 0 });
  const response = await client.audio.speech.create({
    model: "tts-1",
    voice: voice as "nova",
    input: text,
    response_format: "mp3",
  });
  return Buffer.from(await response.arrayBuffer());
};

export function createTtsHandler(env: VoiceEnvironment = process.env, generate: GenerateAudio = generateAudio) {
  return async (req: Request, res: Response) => {
    res.set("Cache-Control", "no-store");
    if (!req.session?.userId) return res.status(401).json({ code: "TTS_AUTH_REQUIRED" });
    const { text, voice = "nova" } = req.body || {};
    if (typeof text !== "string" || !text.trim() || text.length > 4096 || !voices.has(voice)) {
      return res.status(400).json({ code: "TTS_INVALID_INPUT" });
    }
    const config = resolveTtsConfig(env);
    if (!config) return res.status(503).json({ code: "TTS_UNAVAILABLE" });
    try {
      const audio = await generate(config, text, voice);
      if (!audio.length) throw new Error("Empty audio");
      return res.type("audio/mpeg").send(audio);
    } catch {
      // No provider payload, credentials or conversation text in logs or responses.
      console.warn("[chat-tts] audio generation unavailable");
      return res.status(503).json({ code: "TTS_UNAVAILABLE" });
    }
  };
}

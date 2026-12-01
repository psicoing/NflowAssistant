export type AudioState = {
  status: "idle" | "loading" | "playing" | "blocked" | "error";
  source?: "server" | "device";
  error?: "auth" | "unavailable" | "blocked";
};

export function speechText(text: string) {
  return text.replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
    .replace(/[*#_`☐]/g, "").slice(0, 4000);
}

export interface AudioPlatform {
  fetch: typeof fetch;
  audio: () => HTMLAudioElement;
  createUrl: (blob: Blob) => string;
  revokeUrl: (url: string) => void;
  synthesis?: SpeechSynthesis;
  utterance?: (text: string) => SpeechSynthesisUtterance;
}

/** One cancellable player per chat, including cached replay after autoplay is blocked. */
export class ChatAudioPlayer {
  private generation = 0;
  private controller?: AbortController;
  private audio?: HTMLAudioElement;
  private url?: string;
  private cachedText?: string;
  private deviceTimer?: ReturnType<typeof setTimeout>;
  private utterance?: SpeechSynthesisUtterance;

  constructor(private platform: AudioPlatform, private notify: (state: AudioState) => void) {}

  stop(clearCache = false) {
    this.generation++;
    this.controller?.abort();
    this.controller = undefined;
    if (this.deviceTimer) clearTimeout(this.deviceTimer);
    if (this.audio) {
      this.audio.pause();
      this.audio.onended = null;
      this.audio.onerror = null;
    }
    if (this.utterance) {
      this.utterance.onstart = null;
      this.utterance.onend = null;
      this.utterance.onerror = null;
      this.platform.synthesis?.cancel();
      this.utterance = undefined;
    }
    if (clearCache) {
      if (this.url) this.platform.revokeUrl(this.url);
      this.url = this.cachedText = undefined;
      this.audio = undefined;
    }
    this.notify({ status: "idle" });
  }

  private device(text: string, language: string, token: number) {
    const { synthesis, utterance } = this.platform;
    if (!synthesis || !utterance) {
      this.notify({ status: "error", error: "unavailable" });
      return;
    }
    const speech = utterance(text);
    this.utterance = speech; // Retain until finished (required by some mobile browsers).
    speech.lang = language === "fr" ? "fr-FR" : language === "en" ? "en-US" : "es-ES";
    const voice = synthesis.getVoices().find(v => v.lang.startsWith(speech.lang.slice(0, 2)));
    if (voice) speech.voice = voice;
    const current = () => token === this.generation;
    speech.onstart = () => {
      if (!current()) return;
      clearTimeout(this.deviceTimer);
      this.notify({ status: "playing", source: "device" });
    };
    speech.onend = () => {
      if (!current()) return;
      clearTimeout(this.deviceTimer);
      this.notify({ status: "idle", source: "device" });
    };
    speech.onerror = () => {
      if (!current()) return;
      clearTimeout(this.deviceTimer);
      this.notify({ status: "blocked", source: "device", error: "blocked" });
    };
    this.notify({ status: "loading", source: "device" });
    this.deviceTimer = setTimeout(() => {
      if (!current()) return;
      synthesis.cancel();
      this.notify({ status: "blocked", source: "device", error: "blocked" });
    }, 6000);
    try {
      synthesis.resume();
      synthesis.speak(speech);
    } catch {
      clearTimeout(this.deviceTimer);
      this.notify({ status: "error", error: "unavailable" });
    }
  }

  async play(content: string, language: string, deviceOnly = false) {
    this.stop();
    const token = this.generation;
    const text = speechText(content);
    if (!text.trim()) return;
    if (deviceOnly) {
      this.device(text, language, token);
      return;
    }
    this.notify({ status: "loading", source: "server" });
    let timer: ReturnType<typeof setTimeout> | undefined;
    try {
      if (!this.audio || !this.url || this.cachedText !== text) {
        if (this.url) this.platform.revokeUrl(this.url);
        this.url = this.cachedText = undefined;
        const controller = new AbortController();
        this.controller = controller;
        timer = setTimeout(() => controller.abort(), 20_000);
        const response = await this.platform.fetch("/api/tts", {
          method: "POST", headers: { "Content-Type": "application/json" },
          credentials: "include", body: JSON.stringify({ text, voice: "nova" }),
          signal: controller.signal,
        });
        if (token !== this.generation) return;
        if (response.status === 401) {
          this.notify({ status: "error", error: "auth" });
          return;
        }
        if (!response.ok) throw new Error("Audio unavailable");
        const blob = await response.blob();
        if (token !== this.generation) return;
        if (!blob.size || !blob.type.startsWith("audio/")) throw new Error("Invalid audio");
        this.url = this.platform.createUrl(blob);
        this.cachedText = text;
        this.audio = this.platform.audio();
        this.audio.src = this.url;
        this.audio.preload = "auto";
      }
      clearTimeout(timer);
      const audio = this.audio;
      audio.currentTime = 0;
      audio.onended = () => {
        if (token === this.generation) this.notify({ status: "idle", source: "server" });
      };
      audio.onerror = () => {
        if (token === this.generation) this.notify({ status: "error", error: "unavailable" });
      };
      // Cached playback calls play synchronously within the retry tap on iOS.
      await audio.play();
      if (token === this.generation) this.notify({ status: "playing", source: "server" });
    } catch (error) {
      if (token !== this.generation) return;
      if (error instanceof Error && error.name === "NotAllowedError") {
        this.notify({ status: "blocked", source: "server", error: "blocked" });
      } else {
        this.device(text, language, token);
      }
    } finally {
      clearTimeout(timer);
    }
  }
}

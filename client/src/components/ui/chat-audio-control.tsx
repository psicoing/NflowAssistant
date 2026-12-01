import { useEffect, useRef, useState } from "react";
import { Play, Square, Loader2 } from "lucide-react";
import type { Message } from "@shared/schema";
import { ChatAudioPlayer, type AudioState } from "@/lib/chat-audio";

const labels = {
  es: { play: "Escuchar respuesta", stop: "Detener", loading: "Preparando voz…", blocked: "El navegador ha bloqueado el audio. Pulsa Escuchar respuesta.", error: "No se ha podido reproducir la voz.", auth: "Inicia sesión de nuevo para generar el audio.", device: "Usar voz del dispositivo", deviceActive: "Voz del dispositivo", truncated: "Lectura limitada a los primeros 4.000 caracteres." },
  en: { play: "Listen to response", stop: "Stop", loading: "Preparing audio…", blocked: "Your browser blocked audio. Tap Listen to response.", error: "Audio could not be played.", auth: "Sign in again to generate audio.", device: "Use device voice", deviceActive: "Device voice", truncated: "Reading is limited to the first 4,000 characters." },
  fr: { play: "Écouter la réponse", stop: "Arrêter", loading: "Préparation audio…", blocked: "Le navigateur a bloqué le son. Appuyez sur Écouter la réponse.", error: "La lecture audio a échoué.", auth: "Reconnectez-vous pour générer le son.", device: "Utiliser la voix de l’appareil", deviceActive: "Voix de l’appareil", truncated: "Lecture limitée aux 4 000 premiers caractères." },
};

export function ChatAudioControl({ messages, enabled, loading, hydrating = false, language = "es" }: {
  messages: Message[]; enabled: boolean; loading: boolean; hydrating?: boolean; language?: string;
}) {
  const copy = labels[language as keyof typeof labels] || labels.es;
  const [state, setState] = useState<AudioState>({ status: "idle" });
  const player = useRef<ChatAudioPlayer>();
  const previous = useRef<{ id?: number; enabled: boolean; hydrating: boolean; conversation?: number }>();
  const latest = [...messages].reverse().find(message => !message.isUser && message.content);
  const last = messages[messages.length - 1];

  useEffect(() => {
    player.current = new ChatAudioPlayer({
      fetch: window.fetch.bind(window),
      audio: () => new Audio(),
      createUrl: blob => URL.createObjectURL(blob),
      revokeUrl: url => URL.revokeObjectURL(url),
      synthesis: window.speechSynthesis,
      utterance: typeof SpeechSynthesisUtterance !== "undefined"
        ? text => new SpeechSynthesisUtterance(text) : undefined,
    }, setState);
    return () => { player.current?.stop(true); };
  }, []);

  useEffect(() => {
    const prev = previous.current;
    previous.current = { id: latest?.id, enabled, hydrating, conversation: latest?.conversationId ?? undefined };
    // Wait until the final reply arrives; do not auto-read loaded history.
    if (hydrating || prev?.hydrating || loading || last?.isUser
      || (prev?.conversation !== undefined && prev.conversation !== latest?.conversationId)) {
      player.current?.stop(true);
      return;
    }
    if (!enabled) {
      player.current?.stop();
      return;
    }
    if (prev && latest && (prev.id !== latest.id || !prev.enabled)) {
      void player.current?.play(latest.content, language);
    }
  }, [latest?.id, enabled, loading, hydrating, last?.isUser, language]);

  if (!latest) return null;
  const busy = state.status === "loading" || state.status === "playing";
  return <div className="mb-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500 dark:text-slate-300">
    <button type="button"
      disabled={loading || hydrating}
      onClick={() => busy ? player.current?.stop() : void player.current?.play(latest.content, language)}
      className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-current/20 px-2 py-1 hover:bg-emerald-500/10 disabled:opacity-50">
      {state.status === "loading" ? <Loader2 aria-hidden className="h-3.5 w-3.5 animate-spin" />
        : busy ? <Square aria-hidden className="h-3.5 w-3.5" /> : <Play aria-hidden className="h-3.5 w-3.5" />}
      {state.status === "loading" ? `${copy.loading} · ${copy.stop}` : busy ? copy.stop : copy.play}
    </button>
    <span role="status" aria-live="polite">
      {state.error === "auth" ? copy.auth : state.status === "blocked" ? copy.blocked
        : state.status === "error" ? copy.error : state.source === "device" ? copy.deviceActive : ""}
    </span>
    {(state.status === "error" || state.status === "blocked") && state.error !== "auth" &&
      <button type="button" className="min-h-9 underline underline-offset-2"
        onClick={() => void player.current?.play(latest.content, language, true)}>{copy.device}</button>}
    {latest.content.length > 4000 && <span>{copy.truncated}</span>}
  </div>;
}

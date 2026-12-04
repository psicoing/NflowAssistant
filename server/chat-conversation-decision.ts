import { spawn } from "node:child_process";
import path from "node:path";
import { z } from "zod";
import type { CostedChatMessage } from "./chat-cost-policy";

export const observationSchema = z.object({
  outcome: z.enum(["unknown", "not_tried", "helped", "partial", "not_helped", "worse", "declined"]),
  reportQuote: z.string().max(240),
  proposalQuote: z.string().max(240),
  request: z.enum(["unspecified", "listen", "practical", "explain"]),
  requestQuote: z.string().max(240),
  correctionQuote: z.string().max(240),
  link: z.enum(["uncertain", "explicit"]),
}).strict();
export type ConversationObservation = z.infer<typeof observationSchema>;
const planSchema = z.object({
  version: z.literal(1),
  action: z.enum(["repair_understanding", "stop_and_review", "listen", "explain", "respect_refusal",
    "situate_untried_proposal", "clarify_reference_if_needed", "adjust_helpful_part",
    "change_approach_if_wanted", "acknowledge_specific_result", "offer_optional_step", "open_response"]),
  reason: z.string().max(80),
  proposalRef: z.string().regex(/^A\d+$/).nullable(),
  link: z.enum(["literal_candidate", "uncertain"]),
  observation: observationSchema,
  constraints: z.array(z.string().max(100)).max(12),
  requiresSemanticReview: z.literal(true),
}).strict();
type ObservationField = keyof ConversationObservation;
export interface ObservationRecovery {
  historicalFields: ObservationField[];
  inconsistentLink: boolean;
  requiredReview: "revise";
}
export type ConversationDecision = z.infer<typeof planSchema> & {
  observationRecovery?: ObservationRecovery;
};

export class ConversationDecisionError extends Error {
  readonly code = "NUXA_CONVERSATION_DECISION_UNVERIFIED";
  constructor() {
    super("Conversational decision could not be checked; no unchecked response was delivered.");
    this.name = "ConversationDecisionError";
  }
}

export function conversationDecisionInstructions(): string {
  return `CONTRATO INTERNO DE COORDINACIÓN (no mostrar al usuario):
Además de response, devuelve conversationObservation con estas claves exactas:
{"outcome":"unknown","reportQuote":"","proposalQuote":"","request":"unspecified","requestQuote":"","correctionQuote":"","link":"uncertain"}.
No incluyas razonamiento interno: solo etiquetas y citas literales de hasta 240 caracteres.
outcome: unknown|not_tried|helped|partial|not_helped|worse|declined. Etiqueta únicamente un intento/resultado/rechazo expresado por la persona EN EL MENSAJE ACTUAL, no por el asistente. Aceptar probar no acredita intento; ausencia de resultado es unknown. Preguntas, ejemplos, citas de terceros y negaciones no acreditan un resultado propio. reportQuote debe ser un fragmento literal del mensaje actual que respalde sujeto, negación y tiempo; si unknown, vacío.
request: unspecified|listen|practical|explain; salvo unspecified, requestQuote debe citar una petición explícita actual. No conviertas emociones en peticiones implícitas.
correctionQuote: fragmento literal de una corrección actual de la interpretación, o vacío.
proposalQuote: fragmento literal de una propuesta del ASISTENTE en el historial disponible, o vacío. link=explicit solo si el mensaje actual identifica inequívocamente esa propuesta como referente del resultado; si hay varias posibles, dudas o falta la propuesta, uncertain. No rellenes huecos. proposalQuote no acredita que se haya probado.
Estas observaciones son provisionales: Python aplica prioridades y el revisor comprueba su respaldo semántico antes de entregar la respuesta. No conviertas el contrato en apartados visibles.`;
}

let inFlight = 0;
const MAX_PARALLEL = 8;
const MAX_INPUT_BYTES = 40000;

/**
 * Do not promote an earlier quote to a current observation. Only a quote
 * actually present in an authorized user turn can be discarded conservatively;
 * invented quotes and assistant-as-user attributions still fail closed.
 * Any recovery requires a revised response from the existing semantic reviewer.
 */
export function prepareConversationObservation(
  observation: unknown, history: CostedChatMessage[], currentMessage: string,
): { observation: ConversationObservation; recovery?: ObservationRecovery } {
  const parsed = observationSchema.safeParse(observation);
  if (!parsed.success) throw new ConversationDecisionError();
  const clean = { ...parsed.data };
  const recovery: ObservationRecovery = {
    historicalFields: [], inconsistentLink: false, requiredReview: "revise",
  };
  for (const key of ["reportQuote", "requestQuote", "correctionQuote"] as const) {
    const quote = clean[key];
    if (!quote) continue;
    if (!quote.trim()) throw new ConversationDecisionError();
    if (currentMessage.includes(quote)) continue;
    if (!history.some(turn => turn.role === "user" && turn.content.includes(quote))) {
      throw new ConversationDecisionError();
    }
    recovery.historicalFields.push(key);
    clean[key] = "";
    if (key === "reportQuote") clean.outcome = "unknown";
    if (key === "requestQuote") clean.request = "unspecified";
  }
  if (clean.proposalQuote && (!clean.proposalQuote.trim() ||
      !history.some(turn => turn.role === "assistant" && turn.content.includes(clean.proposalQuote)))) {
    throw new ConversationDecisionError();
  }
  // No result means no demonstrable result→proposal link. Drop the link,
  // never manufacture a result or borrow one from an older message.
  if (clean.link === "explicit" && !clean.reportQuote &&
      clean.outcome === "unknown" && clean.proposalQuote) {
    clean.link = "uncertain";
    recovery.inconsistentLink = true;
  }
  return {
    observation: clean,
    ...(recovery.historicalFields.length || recovery.inconsistentLink ? { recovery } : {}),
  };
}

export async function decideConversation(
  observation: unknown, history: CostedChatMessage[], currentMessage: string,
): Promise<ConversationDecision> {
  if (inFlight >= MAX_PARALLEL) throw new ConversationDecisionError();
  const prepared = prepareConversationObservation(observation, history, currentMessage);
  const payload = JSON.stringify({
    observation: prepared.observation, currentMessage,
    // Only the already authorized, bounded conversation; no profile, database,
    // credentials, file arguments or user-controlled executable/path.
    assistantTurns: history.flatMap((turn, index) => turn.role === "assistant"
      ? [{ id: `A${index + 1}`, content: turn.content }] : []),
  });
  if (Buffer.byteLength(payload, "utf8") > MAX_INPUT_BYTES) throw new ConversationDecisionError();
  const worker = path.resolve(process.cwd(), process.env.NODE_ENV === "production"
    ? "dist/neuropsi/decision_engine.py" : "server/neuropsi/decision_engine.py");
  inFlight++;
  try {
    const output = await new Promise<string>((resolve, reject) => {
      // Python is short-lived and receives no API keys or database environment.
      const child = spawn("python3", ["-I", "-B", worker], {
        shell: false, env: { PATH: process.env.PATH, LANG: "C.UTF-8" },
        stdio: ["pipe", "pipe", "pipe"],
      });
      let stdout = "";
      let settled = false;
      const fail = () => {
        if (settled) return;
        settled = true;
        clearTimeout(timer);
        child.kill("SIGKILL");
        reject(new ConversationDecisionError());
      };
      const timer = setTimeout(fail, 1000);
      child.on("error", fail);
      child.stdin.on("error", fail);
      // Never collect or log potentially sensitive subprocess diagnostics.
      child.stderr.resume();
      child.stdout.setEncoding("utf8");
      child.stdout.on("data", (chunk: string) => {
        stdout += chunk;
        if (Buffer.byteLength(stdout, "utf8") > 8192) fail();
      });
      child.on("close", (code) => {
        clearTimeout(timer);
        if (settled) return;
        settled = true;
        if (code !== 0) reject(new ConversationDecisionError());
        else resolve(stdout);
      });
      child.stdin.end(payload);
    });
    const plan = planSchema.parse(JSON.parse(output));
    if (JSON.stringify(plan.observation) !== JSON.stringify(prepared.observation)) throw new ConversationDecisionError();
    return {
      ...plan,
      ...(prepared.recovery ? { observationRecovery: prepared.recovery } : {}),
    };
  } catch {
    throw new ConversationDecisionError();
  } finally {
    inFlight--;
  }
}

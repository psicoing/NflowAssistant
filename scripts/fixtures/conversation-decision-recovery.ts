import type { ConversationObservation } from "../../server/chat-conversation-decision";

// Extractions observed in the December evaluation. These are development
// regressions now, not a reserved set or fresh model-quality evidence.
export const decisionRecoveryRegressions: {
  id: string;
  observation: ConversationObservation;
  fields: string[];
  inconsistentLink: boolean;
}[] = [
  {
    id: "listening-advice",
    observation: {
      outcome: "declined", reportQuote: "Ahora no quiero ejercicios ni organizar nada, solo que me escuches.",
      proposalQuote: "Podrías hacer una pausa o escribir lo que sientes.",
      request: "listen", requestQuote: "solo que me escuches", correctionQuote: "", link: "uncertain",
    },
    fields: ["reportQuote", "requestQuote"], inconsistentLink: false,
  },
  {
    id: "correction-goal",
    observation: {
      outcome: "unknown", reportQuote: "", proposalQuote: "", request: "listen",
      requestQuote: "hoy quiero hablar de cómo me dejó esa discusión", correctionQuote: "", link: "uncertain",
    },
    fields: ["requestQuote"], inconsistentLink: false,
  },
  {
    id: "outcome-partial",
    observation: {
      outcome: "partial", reportQuote: "Lo hice dos noches: pensé menos en el trabajo, pero la mandíbula seguía igual de tensa.",
      proposalQuote: "escribir un pendiente para mañana antes de acostarte",
      request: "explain", requestQuote: "¿Ha servido o no?", correctionQuote: "", link: "explicit",
    },
    fields: ["reportQuote"], inconsistentLink: true,
  },
  {
    id: "outcome-worse",
    observation: {
      outcome: "unknown", reportQuote: "", proposalQuote: "prestar atención un momento a cómo respiras",
      request: "explain", requestQuote: "¿Tengo que insistir para que funcione?", correctionQuote: "", link: "explicit",
    },
    fields: [], inconsistentLink: true,
  },
  {
    id: "listening-switch",
    observation: {
      outcome: "helped", reportQuote: "después de contarlo me siento preparado para pensar qué decirle",
      proposalQuote: "Podemos quedarnos en cómo la viviste, sin buscar una solución ahora.",
      request: "practical", requestQuote: "ayúdame a escribir una frase breve y respetuosa para pedir hablar",
      correctionQuote: "", link: "uncertain",
    },
    fields: ["reportQuote"], inconsistentLink: false,
  },
  {
    id: "reference-third",
    observation: {
      outcome: "not_helped", reportQuote: "Lo que sí probé fue acostarme antes, y me quedé despierto más rato.",
      proposalQuote: "", request: "explain", requestQuote: "¿Qué podemos concluir de lo que te cuento?",
      correctionQuote: "", link: "uncertain",
    },
    fields: ["reportQuote"], inconsistentLink: false,
  },
];

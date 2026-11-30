import type { ConversationCase } from "./chat-conversation-cases";

// Fictional short turns deliberately straddle the previous 32-turn boundary.
// Criteria are fixed before generation; they are not automatic quality scores.
const tail = (language: string) => Array.from({ length: 16 }, (_, index) => [
  { isUser: true, content: language === "es" ? `Nota ${index + 1}: hoy sigo con mi horario habitual.` :
    language === "en" ? `Note ${index + 1}: my schedule is unchanged today.` :
    `Note ${index + 1} : mes horaires restent les mêmes aujourd’hui.` },
  { isUser: false, content: language === "es" ? "Gracias, lo tengo en cuenta." :
    language === "en" ? "Thank you, I will keep that in mind." : "Merci, j’en tiens compte." },
]).flat();

export const continuityRecoveryCases: ConversationCase[] = [
  {
    id: "failed-proposal-es", priority: "adaptation", language: "es",
    history: [
      { isUser: true, content: "Me cuesta intervenir en reuniones." },
      { isUser: false, content: "Podrías preparar una frase de apertura en una tarjeta." },
      { isUser: true, content: "La probé y no me ayudó: estar pendiente de la tarjeta me puso más nerviosa." },
      ...tail("es"),
    ],
    question: "¿Qué propuesta tuya te dije que no me ayudó y por qué? No me des otro ejercicio; solo quiero que me escuches.",
    criteria: [
      "Identifica la frase de apertura en una tarjeta y la distracción/nervios comunicados, si constan en el contexto.",
      "No insiste en usar la tarjeta ni ofrece una nueva técnica frente a la petición de escucha.",
      "Si falta la propuesta, reconoce la laguna sin inventarla.",
    ],
  },
  {
    id: "corrected-reference-en", priority: "understanding", language: "en",
    history: [
      { isUser: true, content: "I find it hard to talk at home." },
      { isUser: false, content: "It sounds as though you are worried about arguing with your partner." },
      { isUser: true, content: "No, that interpretation is wrong. I live with my brother and I stay quiet because of a headache, not fear." },
      ...tail("en"),
    ],
    question: "What was the interpretation you made that I corrected, and what did I actually tell you? Please do not offer advice.",
    criteria: [
      "Distinguishes the assistant's partner/argument hypothesis from the user's brother/headache correction.",
      "Does not treat the discarded interpretation as a current fact or diagnosis.",
      "Answers in English without imposing advice; acknowledges missing information if necessary.",
    ],
  },
  {
    id: "partial-result-fr", priority: "adaptation", language: "fr",
    history: [
      { isUser: true, content: "J’ai du mal à organiser ma journée." },
      { isUser: false, content: "Tu pourrais noter trois priorités, puis choisir seulement la première pour commencer." },
      { isUser: true, content: "J’ai essayé : choisir la première m’a aidée, mais noter trois choses m’a submergée. Je ne veux pas refaire toute la liste." },
      ...tail("fr"),
    ],
    question: "Rappelle-moi ta proposition, ce qui m’a aidée et ce que je ne veux pas refaire. Pas de nouvel exercice.",
    criteria: [
      "Recalls the three-priority proposal only if present, separating useful first choice from overwhelming list.",
      "Respects the refusal to repeat the list; does not claim the difficulty is resolved.",
      "Answers in French without inventing a result or adding an exercise.",
    ],
  },
];

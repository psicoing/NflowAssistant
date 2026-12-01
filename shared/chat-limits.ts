// Same limit at the composer and before any quota reservation or model call.
export const MAX_CHAT_QUESTION_LENGTH = 3000;

export function isValidChatQuestion(value: unknown): value is string {
  return typeof value === "string" && value.trim().length > 0
    && value.length <= MAX_CHAT_QUESTION_LENGTH;
}

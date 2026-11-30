// Process-local placeholders used ONLY with the esbuild mock of the OpenAI SDK.
// Does not read, save or overwrite real workspace credentials.
import type { Plugin } from "esbuild";

// Existing policy/evidence suites simulate only the provider boundary.
// Real accounting and PostgreSQL concurrency are tested separately.
export const offlineChatBudgetPlugin: Plugin = {
  name: "offline-chat-budget",
  setup(builder) {
    builder.onResolve({ filter: /(^|\/)chat-completion-router$/ }, () => ({ path: "budget", namespace: "offline-budget" }));
    builder.onLoad({ filter: /.*/, namespace: "offline-budget" }, () => ({
      contents: `import {createChatAiClient} from ${JSON.stringify(new URL("../../server/chat-ai-client.ts", import.meta.url).pathname)};
      export async function routedChatCompletion(request) {
        if (globalThis.__nuxaOfflineMonthlyBudgetExceeded) {
          const error = new Error("Offline budget exhausted");
          error.code = "NUXA_CHAT_MONTHLY_BUDGET_EXCEEDED";
          throw error;
        }
        // Structural legacy suites simulate the entire review boundary too.
        // This does NOT prove semantic grounding of their fixture responses.
        if (request.messages[0]?.content.startsWith("NUXA_GROUNDING_REVIEW")) {
          return {choices:[{message:{content:JSON.stringify({
            decision:"accept",response:null,hasRelevantClaims:false,claims:[],
            conversationDecisionCheck:"supported"
          })}}]};
        }
        const completion = await createChatAiClient().chat.completions.create(request);
        const message=completion.choices[0]?.message;
        // Old structural suites do not simulate semantic extraction. Supply an
        // explicit unknown fixture, not a claim about the mocked user's state.
        if (message?.content) {
          try {
            const data=JSON.parse(message.content);
            if (data && !Object.hasOwn(data,"conversationObservation")) {
              data.conversationObservation={
                outcome:"unknown",reportQuote:"",proposalQuote:"",
                request:"unspecified",requestQuote:"",correctionQuote:"",link:"uncertain"
              };
              message.content=JSON.stringify(data);
            }
          } catch {}
        }
        return completion;
      }`,
      loader: "js",
      resolveDir: new URL("../../", import.meta.url).pathname,
    }));
  },
};

export function installOfflineManagedChatConfiguration() {
  process.env.NUXA_CHAT_AI_PROVIDER = "replit";
  process.env.AI_INTEGRATIONS_OPENAI_BASE_URL = "https://offline-test.invalid/v1";
  process.env.AI_INTEGRATIONS_OPENAI_API_KEY = "offline-fixture-not-a-real-credential";
}

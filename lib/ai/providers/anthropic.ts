import "server-only";

import Anthropic from "@anthropic-ai/sdk";
import type { AiProvider, AiProviderPrompt } from "@/lib/ai/types";

const apiKey = process.env.ANTHROPIC_API_KEY?.trim();
const model = process.env.ANTHROPIC_MODEL?.trim() || "claude-3-5-sonnet-latest";

let client: Anthropic | null = null;

function getClient() {
  if (!apiKey) return null;
  if (!client) {
    client = new Anthropic({ apiKey });
  }
  return client;
}

async function generateText(prompt: AiProviderPrompt) {
  const sdk = getClient();
  if (!sdk) {
    throw new Error("Anthropic is not configured.");
  }

  const response = await sdk.messages.create({
    model,
    system: prompt.systemPrompt,
    temperature: prompt.temperature ?? 0.3,
    max_tokens: prompt.maxTokens ?? 420,
    messages: [
      {
        role: "user",
        content: prompt.userPrompt,
      },
    ],
  });

  return response.content
    .filter((block) => block.type === "text")
    .map((block) => block.text)
    .join("\n")
    .trim();
}

export const anthropicProvider: AiProvider = {
  name: "anthropic",
  isConfigured: Boolean(apiKey),
  generateText,
};


import "server-only";

import OpenAI from "openai";
import type { AiProvider, AiProviderPrompt } from "@/lib/ai/types";

const apiKey = process.env.OPENAI_API_KEY?.trim();
const model = process.env.OPENAI_MODEL?.trim() || "gpt-4o-mini";

let client: OpenAI | null = null;

function getClient() {
  if (!apiKey) return null;
  if (!client) {
    client = new OpenAI({ apiKey });
  }
  return client;
}

async function generateText(prompt: AiProviderPrompt) {
  const sdk = getClient();
  if (!sdk) {
    throw new Error("OpenAI is not configured.");
  }

  const response = await sdk.responses.create({
    model,
    instructions: prompt.systemPrompt,
    input: prompt.userPrompt,
    temperature: prompt.temperature ?? 0.3,
    max_output_tokens: prompt.maxTokens ?? 420,
  });

  return response.output_text?.trim() || "";
}

export const openAiProvider: AiProvider = {
  name: "openai",
  isConfigured: Boolean(apiKey),
  generateText,
};


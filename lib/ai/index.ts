import "server-only";

import { anthropicProvider } from "@/lib/ai/providers/anthropic";
import { openAiProvider } from "@/lib/ai/providers/openai";
import type {
  AiExecutionResult,
  AiInsightContent,
  AiInsightRequest,
  AiProvider,
  AiProviderName,
  ComparisonSummaryInput,
  InsightKind,
  OptionSummaryInput,
  ScenarioInsightInput,
  WhatChangedInsightInput,
} from "@/lib/ai/types";

const JSON_RESPONSE_RULES = [
  "Return only valid JSON.",
  "Use this exact shape:",
  '{"title":"string","summary":"string","keyDrivers":["string"],"risks":["string"],"recommendation":"string","changedFactors":["string"]}',
  "Keep summary and recommendation concise.",
  "Never mention being an AI.",
  "Do not invent facts beyond the payload.",
].join("\n");

function cleanText(value: unknown, maxLength = 220) {
  if (typeof value !== "string") return "";
  return value.replace(/\s+/g, " ").trim().slice(0, maxLength);
}

function cleanList(value: unknown, maxItems = 4, maxLength = 120) {
  if (!Array.isArray(value)) return [];
  return value
    .map((item) => cleanText(item, maxLength))
    .filter(Boolean)
    .slice(0, maxItems);
}

function normalizeInsight(raw: unknown, fallback: AiInsightContent): AiInsightContent {
  if (!raw || typeof raw !== "object") return fallback;

  const candidate = raw as Record<string, unknown>;
  const summary = cleanText(candidate.summary, 320);
  const recommendation = cleanText(candidate.recommendation, 180);

  return {
    title: cleanText(candidate.title, 80) || fallback.title,
    summary: summary || fallback.summary,
    keyDrivers: cleanList(candidate.keyDrivers, 4, 120).length
      ? cleanList(candidate.keyDrivers, 4, 120)
      : fallback.keyDrivers,
    risks: cleanList(candidate.risks, 3, 120).length
      ? cleanList(candidate.risks, 3, 120)
      : fallback.risks,
    recommendation: recommendation || fallback.recommendation,
    changedFactors: cleanList(candidate.changedFactors, 4, 120).length
      ? cleanList(candidate.changedFactors, 4, 120)
      : fallback.changedFactors,
  };
}

function extractJsonObject(text: string) {
  const trimmed = text.trim();
  try {
    return JSON.parse(trimmed);
  } catch {
    const start = trimmed.indexOf("{");
    const end = trimmed.lastIndexOf("}");
    if (start === -1 || end === -1 || end <= start) {
      throw new Error("No JSON object in response.");
    }
    return JSON.parse(trimmed.slice(start, end + 1));
  }
}

function buildProviderOrder(): AiProvider[] {
  const configured = [openAiProvider, anthropicProvider].filter((provider) => provider.isConfigured);
  const preferred = process.env.AI_PROVIDER?.trim() as AiProviderName | undefined;

  if (preferred === "anthropic") {
    return configured.sort((left, right) => Number(right.name === "anthropic") - Number(left.name === "anthropic"));
  }

  return configured.sort((left, right) => Number(right.name === "openai") - Number(left.name === "openai"));
}

function compactPayload(payload: unknown) {
  return JSON.stringify(payload);
}

function buildScenarioFallback(input: ScenarioInsightInput): AiInsightContent {
  const topOption = input.topOption;
  return {
    title: topOption ? `${topOption.name} is setting the pace` : "Signal is still forming",
    summary: topOption
      ? `${topOption.name} is leading because it holds up best on ${topOption.strongestDimension?.toLowerCase() ?? "the highest-pressure criteria"} while the overall field stays weakest on ${input.fragileCriterion?.toLowerCase() ?? "its most fragile criterion"}.`
      : "Add clearer option data to generate a stronger scenario read.",
    keyDrivers: [
      topOption?.strongestDimension || input.dominantCriterion || "Highest-weight criteria",
      input.dominantCriterion || "Current decision weighting",
      `Ranking spread ${input.rankingSpread.toFixed(1)}`,
    ].filter(Boolean),
    risks: [
      topOption?.weakestDimension ? `${topOption.name} gives back ground on ${topOption.weakestDimension.toLowerCase()}.` : "",
      input.fragileCriterion ? `${input.fragileCriterion} remains the least convincing dimension across the field.` : "",
    ].filter(Boolean),
    recommendation: topOption
      ? `Use ${topOption.name} as the planning default, then pressure-test its weakest dimension before committing.`
      : "Tighten the scenario framing before using this output for a decision.",
    changedFactors: [],
  };
}

function buildWhatChangedFallback(input: WhatChangedInsightInput): AiInsightContent {
  return {
    title: input.headline || "The ranking has shifted",
    summary: input.detail,
    keyDrivers: input.optionImpacts
      .filter((impact) => impact.rankDelta !== 0)
      .slice(0, 3)
      .map((impact) => `${impact.name} moved ${impact.rankDelta > 0 ? "up" : "down"} to #${impact.activeRank}`),
    risks: input.changes
      .filter((change) => change.tone === "warning")
      .slice(0, 3)
      .map((change) => change.title),
    recommendation: "Keep watching the factors with the biggest weight shift before treating the new rank order as stable.",
    changedFactors: input.criterionShifts
      .filter((shift) => shift.delta !== 0)
      .slice(0, 4)
      .map((shift) => `${shift.name} ${shift.delta > 0 ? "up" : "down"} ${Math.abs(shift.delta)}`),
  };
}

function buildOptionFallback(input: OptionSummaryInput): AiInsightContent {
  return {
    title: `${input.option.name} in one read`,
    summary: input.option.explanation || `${input.option.name} performs best on ${input.option.strongestDimension?.toLowerCase() ?? "its leading dimension"} but is exposed on ${input.option.weakestDimension?.toLowerCase() ?? "its weaker dimension"}.`,
    keyDrivers: input.topContributions.slice(0, 3).map((entry) => `${entry.name} is carrying the score`),
    risks: [
      input.option.weakestDimension ? `${input.option.weakestDimension} is the soft spot.` : "",
      ...input.option.constraintDetails.slice(0, 2),
    ].filter(Boolean),
    recommendation:
      input.leader && input.leader.name !== input.option.name
        ? `Close the gap to ${input.leader.name} by strengthening the weakest dimension first.`
        : "Use this option as the working lead, but test whether its weak spot becomes more important under a new scenario.",
    changedFactors: [],
  };
}

function buildComparisonFallback(input: ComparisonSummaryInput): AiInsightContent {
  const biggestGap = input.keyGaps[0];
  return {
    title: biggestGap ? `${biggestGap.criterionName} is separating the field` : "Comparison signal is limited",
    summary: biggestGap
      ? `${biggestGap.criterionName} has the widest spread across the selected options, with ${biggestGap.leader} currently setting the pace there.`
      : "Select at least two options to generate a more useful comparison summary.",
    keyDrivers: input.keyGaps.slice(0, 3).map((gap) => `${gap.criterionName} spread ${gap.spread.toFixed(1)}`),
    risks: input.selectedOptions
      .slice(0, 3)
      .map((option) =>
        option.weakestDimension ? `${option.name} is softest on ${option.weakestDimension.toLowerCase()}.` : "",
      )
      .filter(Boolean),
    recommendation: "Read the widest spreads first; that is usually where the real decision tradeoff lives.",
    changedFactors: input.comparisonScenarioName ? [`Compared against ${input.comparisonScenarioName}`] : [],
  };
}

function buildScenarioPrompt(input: ScenarioInsightInput) {
  return {
    schemaName: "scenario_insight",
    systemPrompt: [
      "You write embedded strategic insight for Signal, a structured decision simulator.",
      "Your tone is concise, strategic, and product-minded.",
      "Explain why the current scenario is producing this ranking.",
      JSON_RESPONSE_RULES,
    ].join("\n"),
    userPrompt: [
      "Write a short scenario insight using only this payload.",
      "Focus on why the lead option is winning, where the decision is fragile, and what should be pressure-tested next.",
      compactPayload(input),
    ].join("\n\n"),
  };
}

function buildWhatChangedPrompt(input: WhatChangedInsightInput) {
  return {
    schemaName: "what_changed_insight",
    systemPrompt: [
      "You write crisp change explanations for a decision simulator.",
      "Explain movement, momentum, and the factors that changed the rank order.",
      JSON_RESPONSE_RULES,
    ].join("\n"),
    userPrompt: [
      "Write a concise 'what changed' summary using only this payload.",
      "Call out the most important movement and the weight shifts behind it.",
      compactPayload(input),
    ].join("\n\n"),
  };
}

function buildOptionPrompt(input: OptionSummaryInput) {
  return {
    schemaName: "option_summary",
    systemPrompt: [
      "You write short product strategy reads for a single option inside a decision simulator.",
      "Highlight where the option is strong, where it is weak, and what would make it more supportable.",
      JSON_RESPONSE_RULES,
    ].join("\n"),
    userPrompt: [
      "Write a concise option summary using only this payload.",
      "Avoid repeating obvious numbers unless they materially change the advice.",
      compactPayload(input),
    ].join("\n\n"),
  };
}

function buildComparisonPrompt(input: ComparisonSummaryInput) {
  return {
    schemaName: "comparison_summary",
    systemPrompt: [
      "You write tradeoff summaries for side-by-side strategic comparisons.",
      "Emphasize the clearest separations, not generic commentary.",
      JSON_RESPONSE_RULES,
    ].join("\n"),
    userPrompt: [
      "Write a concise comparison summary using only this payload.",
      "State where the decision really separates and what to scan first.",
      compactPayload(input),
    ].join("\n\n"),
  };
}

async function executeInsight(
  kind: InsightKind,
  providers: AiProvider[],
  promptBuilder: () => {
    schemaName: string;
    systemPrompt: string;
    userPrompt: string;
  },
  fallback: AiInsightContent,
): Promise<AiExecutionResult> {
  if (!providers.length) {
    return {
      status: "no_provider",
      provider: null,
      insight: fallback,
      message: "No AI provider is configured, so Signal is showing the local strategic read instead.",
    };
  }

  for (const provider of providers) {
    try {
      const prompt = promptBuilder();
      const text = await provider.generateText(prompt);
      const parsed = extractJsonObject(text);

      return {
        status: "success",
        provider: provider.name,
        insight: normalizeInsight(parsed, fallback),
      };
    } catch {
      continue;
    }
  }

  return {
    status: "fallback",
    provider: null,
    insight: fallback,
    message: `Signal could not reach a configured provider for ${kind} insight, so it fell back to a local summary.`,
  };
}

export async function generateScenarioInsight(input: ScenarioInsightInput) {
  const fallback = buildScenarioFallback(input);
  return executeInsight("scenario", buildProviderOrder(), () => buildScenarioPrompt(input), fallback);
}

export async function generateWhatChangedInsight(input: WhatChangedInsightInput) {
  const fallback = buildWhatChangedFallback(input);
  return executeInsight("whatChanged", buildProviderOrder(), () => buildWhatChangedPrompt(input), fallback);
}

export async function generateOptionSummary(input: OptionSummaryInput) {
  const fallback = buildOptionFallback(input);
  return executeInsight("option", buildProviderOrder(), () => buildOptionPrompt(input), fallback);
}

export async function generateComparisonSummary(input: ComparisonSummaryInput) {
  const fallback = buildComparisonFallback(input);
  return executeInsight("comparison", buildProviderOrder(), () => buildComparisonPrompt(input), fallback);
}

export async function generateInsight(request: AiInsightRequest) {
  switch (request.kind) {
    case "scenario":
      return generateScenarioInsight(request.payload);
    case "whatChanged":
      return generateWhatChangedInsight(request.payload);
    case "option":
      return generateOptionSummary(request.payload);
    case "comparison":
      return generateComparisonSummary(request.payload);
  }
}


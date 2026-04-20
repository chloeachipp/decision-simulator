import { NextResponse } from "next/server";
import { generateInsight } from "@/lib/ai";
import type {
  AiInsightContent,
  AiInsightRequest,
  AiInsightResponse,
  ComparisonSummaryInput,
  OptionSummaryInput,
  ScenarioInsightInput,
  WhatChangedInsightInput,
} from "@/lib/ai/types";

function clampNumber(value: unknown, min: number, max: number) {
  const numeric = typeof value === "number" ? value : Number(value);
  if (!Number.isFinite(numeric)) return min;
  return Math.min(Math.max(numeric, min), max);
}

function sanitizeText(value: unknown, maxLength = 240) {
  if (typeof value !== "string") return "";
  return value.replace(/\s+/g, " ").trim().slice(0, maxLength);
}

function sanitizeNullableText(value: unknown, maxLength = 120) {
  const cleaned = sanitizeText(value, maxLength);
  return cleaned || null;
}

function sanitizeStringArray(value: unknown, maxItems = 6, maxLength = 140) {
  if (!Array.isArray(value)) return [];
  return value
    .map((item) => sanitizeText(item, maxLength))
    .filter(Boolean)
    .slice(0, maxItems);
}

function defaultInsight(title: string): AiInsightContent {
  return {
    title,
    summary: "Signal could not build this insight from the current payload.",
    keyDrivers: [],
    risks: [],
    recommendation: "Adjust the scenario data and try again.",
    changedFactors: [],
  };
}

function parseScenarioInput(value: unknown): ScenarioInsightInput | null {
  if (!value || typeof value !== "object") return null;
  const payload = value as Record<string, unknown>;
  const options = Array.isArray(payload.options) ? payload.options : [];

  return {
    decision: sanitizeText(payload.decision, 180),
    scenarioName: sanitizeText(payload.scenarioName, 80),
    scenarioDescription: sanitizeText(payload.scenarioDescription, 360),
    narrative: sanitizeText(payload.narrative, 360),
    rankingSpread: clampNumber(payload.rankingSpread, 0, 100),
    dominantCriterion: sanitizeNullableText(payload.dominantCriterion, 100),
    fragileCriterion: sanitizeNullableText(payload.fragileCriterion, 100),
    topOption:
      payload.topOption && typeof payload.topOption === "object"
        ? {
            name: sanitizeText((payload.topOption as Record<string, unknown>).name, 80),
            rank: clampNumber((payload.topOption as Record<string, unknown>).rank, 1, 20),
            score: clampNumber((payload.topOption as Record<string, unknown>).score, 0, 100),
            strongestDimension: sanitizeNullableText((payload.topOption as Record<string, unknown>).strongestDimension, 100),
            weakestDimension: sanitizeNullableText((payload.topOption as Record<string, unknown>).weakestDimension, 100),
            confidenceLabel: sanitizeNullableText((payload.topOption as Record<string, unknown>).confidenceLabel, 80),
            riskLabel: sanitizeNullableText((payload.topOption as Record<string, unknown>).riskLabel, 80),
            constraintFailures: clampNumber((payload.topOption as Record<string, unknown>).constraintFailures, 0, 10),
          }
        : null,
    options: options.slice(0, 6).map((option) => {
      const candidate = option as Record<string, unknown>;
      return {
        name: sanitizeText(candidate.name, 80),
        rank: clampNumber(candidate.rank, 1, 20),
        score: clampNumber(candidate.score, 0, 100),
        strongestDimension: sanitizeNullableText(candidate.strongestDimension, 100),
        weakestDimension: sanitizeNullableText(candidate.weakestDimension, 100),
        confidenceLabel: sanitizeNullableText(candidate.confidenceLabel, 80),
        riskLabel: sanitizeNullableText(candidate.riskLabel, 80),
        constraintFailures: clampNumber(candidate.constraintFailures, 0, 10),
      };
    }),
  };
}

function parseWhatChangedInput(value: unknown): WhatChangedInsightInput | null {
  if (!value || typeof value !== "object") return null;
  const payload = value as Record<string, unknown>;
  const changes = Array.isArray(payload.changes) ? payload.changes : [];
  const optionImpacts = Array.isArray(payload.optionImpacts) ? payload.optionImpacts : [];
  const criterionShifts = Array.isArray(payload.criterionShifts) ? payload.criterionShifts : [];

  return {
    scenarioName: sanitizeText(payload.scenarioName, 80),
    comparisonScenarioName: sanitizeNullableText(payload.comparisonScenarioName, 80),
    headline: sanitizeText(payload.headline, 120),
    detail: sanitizeText(payload.detail, 320),
    changes: changes.slice(0, 5).map((change) => {
      const candidate = change as Record<string, unknown>;
      const tone = candidate.tone === "positive" || candidate.tone === "warning" ? candidate.tone : "neutral";
      return {
        title: sanitizeText(candidate.title, 120),
        detail: sanitizeText(candidate.detail, 220),
        tone,
      };
    }),
    optionImpacts: optionImpacts.slice(0, 6).map((impact) => {
      const candidate = impact as Record<string, unknown>;
      const movement =
        candidate.movement === "up" ||
        candidate.movement === "down" ||
        candidate.movement === "steady" ||
        candidate.movement === "new"
          ? candidate.movement
          : "steady";
      return {
        name: sanitizeText(candidate.name, 80),
        activeRank: clampNumber(candidate.activeRank, 1, 20),
        comparisonRank:
          candidate.comparisonRank === null || candidate.comparisonRank === undefined
            ? null
            : clampNumber(candidate.comparisonRank, 1, 20),
        rankDelta: clampNumber(candidate.rankDelta, -20, 20),
        scoreDelta: clampNumber(candidate.scoreDelta, -100, 100),
        movement,
      };
    }),
    criterionShifts: criterionShifts.slice(0, 6).map((shift) => {
      const candidate = shift as Record<string, unknown>;
      return {
        name: sanitizeText(candidate.name, 100),
        activeWeight: clampNumber(candidate.activeWeight, 1, 10),
        comparisonWeight: clampNumber(candidate.comparisonWeight, 1, 10),
        delta: clampNumber(candidate.delta, -10, 10),
      };
    }),
  };
}

function parseOptionSummaryInput(value: unknown): OptionSummaryInput | null {
  if (!value || typeof value !== "object") return null;
  const payload = value as Record<string, unknown>;
  if (!payload.option || typeof payload.option !== "object") return null;
  const option = payload.option as Record<string, unknown>;
  const topContributions = Array.isArray(payload.topContributions) ? payload.topContributions : [];

  return {
    decision: sanitizeText(payload.decision, 180),
    scenarioName: sanitizeText(payload.scenarioName, 80),
    option: {
      name: sanitizeText(option.name, 80),
      rank: clampNumber(option.rank, 1, 20),
      score: clampNumber(option.score, 0, 100),
      strongestDimension: sanitizeNullableText(option.strongestDimension, 100),
      weakestDimension: sanitizeNullableText(option.weakestDimension, 100),
      confidenceLabel: sanitizeNullableText(option.confidenceLabel, 80),
      riskLabel: sanitizeNullableText(option.riskLabel, 80),
      constraintFailures: clampNumber(option.constraintFailures, 0, 10),
      explanation: sanitizeText(option.explanation, 320),
      notes: sanitizeText(option.notes, 360),
      constraintDetails: sanitizeStringArray(option.constraintDetails, 4, 140),
    },
    topContributions: topContributions.slice(0, 5).map((entry) => {
      const candidate = entry as Record<string, unknown>;
      return {
        name: sanitizeText(candidate.name, 100),
        score: clampNumber(candidate.score, 0, 10),
        weight: clampNumber(candidate.weight, 1, 10),
        weightedContribution: clampNumber(candidate.weightedContribution, 0, 100),
      };
    }),
    leader:
      payload.leader && typeof payload.leader === "object"
        ? {
            name: sanitizeText((payload.leader as Record<string, unknown>).name, 80),
            score: clampNumber((payload.leader as Record<string, unknown>).score, 0, 100),
          }
        : null,
  };
}

function parseComparisonInput(value: unknown): ComparisonSummaryInput | null {
  if (!value || typeof value !== "object") return null;
  const payload = value as Record<string, unknown>;
  const selectedOptions = Array.isArray(payload.selectedOptions) ? payload.selectedOptions : [];
  const keyGaps = Array.isArray(payload.keyGaps) ? payload.keyGaps : [];

  return {
    scenarioName: sanitizeText(payload.scenarioName, 80),
    comparisonScenarioName: sanitizeNullableText(payload.comparisonScenarioName, 80),
    selectedOptions: selectedOptions.slice(0, 5).map((option) => {
      const candidate = option as Record<string, unknown>;
      return {
        name: sanitizeText(candidate.name, 80),
        rank: clampNumber(candidate.rank, 1, 20),
        score: clampNumber(candidate.score, 0, 100),
        strongestDimension: sanitizeNullableText(candidate.strongestDimension, 100),
        weakestDimension: sanitizeNullableText(candidate.weakestDimension, 100),
        confidenceLabel: sanitizeNullableText(candidate.confidenceLabel, 80),
        riskLabel: sanitizeNullableText(candidate.riskLabel, 80),
        constraintFailures: clampNumber(candidate.constraintFailures, 0, 10),
      };
    }),
    keyGaps: keyGaps.slice(0, 6).map((gap) => {
      const candidate = gap as Record<string, unknown>;
      return {
        criterionName: sanitizeText(candidate.criterionName, 100),
        spread: clampNumber(candidate.spread, 0, 10),
        leader: sanitizeText(candidate.leader, 80),
      };
    }),
  };
}

function parseRequest(body: unknown): AiInsightRequest | null {
  if (!body || typeof body !== "object") return null;
  const request = body as Record<string, unknown>;

  if (request.kind === "scenario") {
    const payload = parseScenarioInput(request.payload);
    return payload ? { kind: "scenario", payload } : null;
  }

  if (request.kind === "whatChanged") {
    const payload = parseWhatChangedInput(request.payload);
    return payload ? { kind: "whatChanged", payload } : null;
  }

  if (request.kind === "option") {
    const payload = parseOptionSummaryInput(request.payload);
    return payload ? { kind: "option", payload } : null;
  }

  if (request.kind === "comparison") {
    const payload = parseComparisonInput(request.payload);
    return payload ? { kind: "comparison", payload } : null;
  }

  return null;
}

export async function POST(request: Request) {
  let body: unknown;

  try {
    body = await request.json();
  } catch {
    const response: AiInsightResponse = {
      ok: false,
      kind: "scenario",
      status: "invalid_request",
      provider: null,
      insight: defaultInsight("Insight unavailable"),
      message: "Signal could not read the insight request.",
    };
    return NextResponse.json(response, { status: 400 });
  }

  const parsed = parseRequest(body);

  if (!parsed) {
    const response: AiInsightResponse = {
      ok: false,
      kind: "scenario",
      status: "invalid_request",
      provider: null,
      insight: defaultInsight("Insight unavailable"),
      message: "Signal rejected the insight request payload.",
    };
    return NextResponse.json(response, { status: 400 });
  }

  try {
    const result = await generateInsight(parsed);
    const response: AiInsightResponse = {
      ok: result.status === "success",
      kind: parsed.kind,
      status: result.status,
      provider: result.provider,
      insight: result.insight,
      message: result.message,
    };

    return NextResponse.json(response, {
      status: result.status === "success" ? 200 : 200,
    });
  } catch {
    const response: AiInsightResponse = {
      ok: false,
      kind: parsed.kind,
      status: "error",
      provider: null,
      insight: defaultInsight("Insight unavailable"),
      message: "Signal could not generate this insight right now.",
    };
    return NextResponse.json(response, { status: 500 });
  }
}

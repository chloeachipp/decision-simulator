export type AiProviderName = "openai" | "anthropic";

export type InsightKind =
  | "scenario"
  | "whatChanged"
  | "option"
  | "comparison";

export type InsightTone = "positive" | "neutral" | "warning";

export type AiInsightContent = {
  title: string;
  summary: string;
  keyDrivers: string[];
  risks: string[];
  recommendation: string;
  changedFactors: string[];
};

export type RankedOptionSnapshot = {
  name: string;
  rank: number;
  score: number;
  strongestDimension: string | null;
  weakestDimension: string | null;
  confidenceLabel: string | null;
  riskLabel: string | null;
  constraintFailures: number;
};

export type ScenarioInsightInput = {
  decision: string;
  scenarioName: string;
  scenarioDescription: string;
  narrative: string;
  rankingSpread: number;
  dominantCriterion: string | null;
  fragileCriterion: string | null;
  topOption: RankedOptionSnapshot | null;
  options: RankedOptionSnapshot[];
};

export type WhatChangedInsightInput = {
  scenarioName: string;
  comparisonScenarioName: string | null;
  headline: string;
  detail: string;
  changes: Array<{
    title: string;
    detail: string;
    tone: InsightTone;
  }>;
  optionImpacts: Array<{
    name: string;
    activeRank: number;
    comparisonRank: number | null;
    rankDelta: number;
    scoreDelta: number;
    movement: "up" | "down" | "steady" | "new";
  }>;
  criterionShifts: Array<{
    name: string;
    activeWeight: number;
    comparisonWeight: number;
    delta: number;
  }>;
};

export type OptionSummaryInput = {
  decision: string;
  scenarioName: string;
  option: RankedOptionSnapshot & {
    explanation: string;
    notes: string;
    constraintDetails: string[];
  };
  topContributions: Array<{
    name: string;
    score: number;
    weight: number;
    weightedContribution: number;
  }>;
  leader: {
    name: string;
    score: number;
  } | null;
};

export type ComparisonSummaryInput = {
  scenarioName: string;
  comparisonScenarioName: string | null;
  selectedOptions: RankedOptionSnapshot[];
  keyGaps: Array<{
    criterionName: string;
    spread: number;
    leader: string;
  }>;
};

export type AiInsightRequest =
  | {
      kind: "scenario";
      payload: ScenarioInsightInput;
    }
  | {
      kind: "whatChanged";
      payload: WhatChangedInsightInput;
    }
  | {
      kind: "option";
      payload: OptionSummaryInput;
    }
  | {
      kind: "comparison";
      payload: ComparisonSummaryInput;
    };

export type AiInsightResponse = {
  ok: boolean;
  kind: InsightKind;
  status: "success" | "fallback" | "no_provider" | "invalid_request" | "error";
  provider: AiProviderName | null;
  insight: AiInsightContent;
  message?: string;
};

export type AiProviderPrompt = {
  schemaName: string;
  systemPrompt: string;
  userPrompt: string;
  temperature?: number;
  maxTokens?: number;
};

export type AiProvider = {
  name: AiProviderName;
  isConfigured: boolean;
  generateText: (prompt: AiProviderPrompt) => Promise<string>;
};

export type AiExecutionResult = {
  status: "success" | "fallback" | "no_provider";
  provider: AiProviderName | null;
  insight: AiInsightContent;
  message?: string;
};


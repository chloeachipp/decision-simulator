export type SignalView = "overview" | "criteria" | "options" | "compare" | "scenarios";

export type Criterion = {
  id: string;
  name: string;
  description: string;
  weight: number;
  hardConstraint: boolean;
  minThreshold: number | null;
};

export type DecisionOption = {
  id: string;
  name: string;
  notes: string;
  scores: Record<string, number>;
};

export type Scenario = {
  id: string;
  name: string;
  decision: string;
  description: string;
  criteria: Criterion[];
  options: DecisionOption[];
  lastUpdated: string;
};

export type ChangeInsight = {
  id: string;
  title: string;
  detail: string;
  tone: "positive" | "neutral" | "warning";
};

export type DimensionContribution = {
  criterionId: string;
  name: string;
  score: number;
  weight: number;
  weightedContribution: number;
};

export type ConstraintFailure = {
  criterionId: string;
  name: string;
  score: number;
  threshold: number;
};

export type SignalIndicator = {
  label: string;
  score: number;
  tone: "positive" | "neutral" | "warning" | "critical";
  detail: string;
};

export type EvaluatedOption = DecisionOption & {
  baseScore: number;
  weightedTotal: number;
  penalty: number;
  rank: number;
  averageScore: number;
  consistency: number;
  strongestDimension: DimensionContribution | null;
  weakestDimension: DimensionContribution | null;
  contributions: DimensionContribution[];
  constraintFailures: ConstraintFailure[];
  risk: SignalIndicator;
  confidence: SignalIndicator;
  explanation: string;
};

export type CriterionHealth = {
  criterionId: string;
  name: string;
  averageScore: number;
};

export type ScenarioEvaluation = {
  scenarioId: string;
  rankedOptions: EvaluatedOption[];
  topOption: EvaluatedOption | null;
  totalWeight: number;
  rankingSpread: number;
  weightDistribution: Array<{ name: string; weight: number }>;
  scoreDistribution: Array<{ name: string; score: number; rank: number }>;
  criterionHealth: CriterionHealth[];
  dominantCriterion: CriterionHealth | null;
  fragileCriterion: CriterionHealth | null;
  narrative: string;
};

export type ScenarioDeltaDatum = {
  optionId: string;
  name: string;
  active: number;
  comparison: number;
  delta: number;
  activeRank: number;
  comparisonRank: number | null;
};

export type CriterionShift = {
  criterionId: string;
  name: string;
  activeWeight: number;
  comparisonWeight: number;
  delta: number;
};

export type ScenarioImpact = {
  optionId: string;
  name: string;
  activeRank: number;
  comparisonRank: number | null;
  rankDelta: number;
  scoreDelta: number;
  movement: "up" | "down" | "steady" | "new";
};

export type ScenarioImpactSummary = {
  optionImpacts: ScenarioImpact[];
  criterionShifts: CriterionShift[];
  headline: string;
  detail: string;
};

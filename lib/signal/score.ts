import { clamp } from "@/lib/utils";
import type {
  CriterionShift,
  ConstraintFailure,
  DimensionContribution,
  Scenario,
  ScenarioDeltaDatum,
  ScenarioEvaluation,
  ScenarioImpact,
  ScenarioImpactSummary,
  SignalIndicator,
} from "@/lib/signal/types";

const HARD_CONSTRAINT_BASE_PENALTY = 12;
const HARD_CONSTRAINT_STEP_PENALTY = 3;

function summarizeRisk(score: number): SignalIndicator {
  if (score <= 30) {
    return { label: "Low risk", score, tone: "positive", detail: "Stable delivery profile." };
  }
  if (score <= 55) {
    return { label: "Measured risk", score, tone: "neutral", detail: "Watch execution tradeoffs." };
  }
  if (score <= 75) {
    return { label: "Elevated risk", score, tone: "warning", detail: "Needs active mitigation." };
  }

  return { label: "High risk", score, tone: "critical", detail: "Constraint pressure is visible." };
}

function summarizeConfidence(score: number): SignalIndicator {
  if (score >= 82) {
    return { label: "High confidence", score, tone: "positive", detail: "Strong across the board." };
  }
  if (score >= 64) {
    return { label: "Steady confidence", score, tone: "neutral", detail: "Supportable with care." };
  }
  if (score >= 45) {
    return { label: "Fragile confidence", score, tone: "warning", detail: "Some tradeoffs feel exposed." };
  }

  return { label: "Low confidence", score, tone: "critical", detail: "The plan needs reinforcement." };
}

function standardDeviation(values: number[]) {
  if (!values.length) return 0;
  const mean = values.reduce((sum, value) => sum + value, 0) / values.length;
  const variance =
    values.reduce((sum, value) => sum + Math.pow(value - mean, 2), 0) / values.length;

  return Math.sqrt(variance);
}

function buildExplanation(
  optionName: string,
  strongest: DimensionContribution | null,
  weakest: DimensionContribution | null,
  failures: ConstraintFailure[],
) {
  const leadingLine = strongest
    ? `${optionName} leads on ${strongest.name.toLowerCase()}`
    : `${optionName} has limited signal`;
  const weakLine = weakest
    ? `but gives back ground on ${weakest.name.toLowerCase()}`
    : "with no clear weak spot yet";
  const constraintLine = failures.length
    ? ` It misses ${failures.length} hard ${failures.length === 1 ? "constraint" : "constraints"}.`
    : ".";

  return `${leadingLine}, ${weakLine}${constraintLine}`;
}

export function evaluateScenario(scenario: Scenario): ScenarioEvaluation {
  const totalWeight = scenario.criteria.reduce((sum, criterion) => sum + criterion.weight, 0);

  const rankedOptions = scenario.options
    .map((option) => {
      const contributions = scenario.criteria.map<DimensionContribution>((criterion) => {
        const score = clamp(option.scores[criterion.id] ?? 5, 1, 10);
        const weightedContribution =
          totalWeight === 0 ? 0 : (score * criterion.weight * 100) / (totalWeight * 10);

        return {
          criterionId: criterion.id,
          name: criterion.name,
          score,
          weight: criterion.weight,
          weightedContribution,
        };
      });

      const constraintFailures = scenario.criteria.reduce<ConstraintFailure[]>((failures, criterion) => {
        const score = clamp(option.scores[criterion.id] ?? 5, 1, 10);
        if (criterion.hardConstraint && criterion.minThreshold !== null && score < criterion.minThreshold) {
          failures.push({
            criterionId: criterion.id,
            name: criterion.name,
            score,
            threshold: criterion.minThreshold,
          });
        }

        return failures;
      }, []);

      const baseScore = contributions.reduce((sum, contribution) => sum + contribution.weightedContribution, 0);
      const penalty = constraintFailures.reduce(
        (sum, failure) =>
          sum +
          HARD_CONSTRAINT_BASE_PENALTY +
          Math.max(0, failure.threshold - failure.score) * HARD_CONSTRAINT_STEP_PENALTY,
        0,
      );
      const weightedTotal = clamp(baseScore - penalty, 0, 100);
      const rawScores = contributions.map((contribution) => contribution.score);
      const averageScore =
        rawScores.length === 0 ? 0 : rawScores.reduce((sum, score) => sum + score, 0) / rawScores.length;
      const consistency = clamp(100 - standardDeviation(rawScores) * 18, 0, 100);
      const riskScore = clamp(
        100 - (weightedTotal * 0.58 + consistency * 0.22 + averageScore * 4) + constraintFailures.length * 18,
        5,
        95,
      );
      const confidenceScore = clamp(
        weightedTotal * 0.7 + consistency * 0.22 + (constraintFailures.length === 0 ? 9 : -constraintFailures.length * 8),
        8,
        98,
      );
      const strongestDimension =
        contributions.reduce<DimensionContribution | null>((best, contribution) => {
          if (!best || contribution.weightedContribution > best.weightedContribution) {
            return contribution;
          }
          return best;
        }, null) ?? null;
      const weakestDimension =
        contributions.reduce<DimensionContribution | null>((weakest, contribution) => {
          if (!weakest || contribution.weightedContribution < weakest.weightedContribution) {
            return contribution;
          }
          return weakest;
        }, null) ?? null;

      return {
        ...option,
        baseScore,
        weightedTotal,
        penalty,
        rank: 0,
        averageScore,
        consistency,
        strongestDimension,
        weakestDimension,
        contributions,
        constraintFailures,
        risk: summarizeRisk(riskScore),
        confidence: summarizeConfidence(confidenceScore),
        explanation: buildExplanation(option.name, strongestDimension, weakestDimension, constraintFailures),
      };
    })
    .sort((left, right) => {
      if (right.weightedTotal !== left.weightedTotal) return right.weightedTotal - left.weightedTotal;
      if (left.constraintFailures.length !== right.constraintFailures.length) {
        return left.constraintFailures.length - right.constraintFailures.length;
      }

      return right.confidence.score - left.confidence.score;
    })
    .map((option, index) => ({ ...option, rank: index + 1 }));

  const topOption = rankedOptions[0] ?? null;
  const bottomOption = rankedOptions[rankedOptions.length - 1] ?? null;
  const criterionHealth = scenario.criteria
    .map((criterion) => {
      const scores = scenario.options.map((option) => clamp(option.scores[criterion.id] ?? 5, 1, 10));
      const averageScore =
        scores.length === 0 ? 0 : scores.reduce((sum, score) => sum + score, 0) / scores.length;

      return {
        criterionId: criterion.id,
        name: criterion.name,
        averageScore,
      };
    })
    .sort((left, right) => right.averageScore - left.averageScore);

  const dominantCriterion =
    [...criterionHealth].sort((left, right) => {
      const leftWeight = scenario.criteria.find((criterion) => criterion.id === left.criterionId)?.weight ?? 0;
      const rightWeight = scenario.criteria.find((criterion) => criterion.id === right.criterionId)?.weight ?? 0;
      return rightWeight - leftWeight;
    })[0] ?? null;

  const fragileCriterion = [...criterionHealth].sort((left, right) => left.averageScore - right.averageScore)[0] ?? null;
  const rankingSpread =
    topOption && bottomOption ? clamp(topOption.weightedTotal - bottomOption.weightedTotal, 0, 100) : 0;
  const narrative = topOption
    ? `${topOption.name} is leading because it stays strongest in ${topOption.strongestDimension?.name.toLowerCase() ?? "the highest-weight criteria"} while keeping confidence steadier than the field.`
    : "Add criteria and options to start generating a ranking.";

  return {
    scenarioId: scenario.id,
    rankedOptions,
    topOption,
    totalWeight,
    rankingSpread,
    weightDistribution: scenario.criteria.map((criterion) => ({
      name: criterion.name,
      weight: criterion.weight,
    })),
    scoreDistribution: rankedOptions.map((option) => ({
      name: option.name,
      score: option.weightedTotal,
      rank: option.rank,
    })),
    criterionHealth,
    dominantCriterion,
    fragileCriterion,
    narrative,
  };
}

export function buildScenarioDelta(
  activeScenario: Scenario,
  comparisonScenario: Scenario | null,
): ScenarioDeltaDatum[] {
  const active = evaluateScenario(activeScenario);
  const comparison = comparisonScenario ? evaluateScenario(comparisonScenario) : null;

  return active.rankedOptions.map((option) => {
    const comparisonOption = comparison?.rankedOptions.find((entry) => entry.id === option.id);

    return {
      optionId: option.id,
      name: option.name,
      active: option.weightedTotal,
      comparison: comparisonOption?.weightedTotal ?? 0,
      delta: option.weightedTotal - (comparisonOption?.weightedTotal ?? 0),
      activeRank: option.rank,
      comparisonRank: comparisonOption?.rank ?? null,
    };
  });
}

export function summarizeScenarioImpact(
  activeScenario: Scenario,
  comparisonScenario: Scenario | null,
): ScenarioImpactSummary {
  const active = evaluateScenario(activeScenario);
  const comparison = comparisonScenario ? evaluateScenario(comparisonScenario) : null;

  const optionImpacts = active.rankedOptions.map<ScenarioImpact>((option) => {
    const comparisonOption = comparison?.rankedOptions.find((entry) => entry.id === option.id);
    const comparisonRank = comparisonOption?.rank ?? null;
    const rankDelta = comparisonRank ? comparisonRank - option.rank : 0;
    const scoreDelta = option.weightedTotal - (comparisonOption?.weightedTotal ?? 0);

    return {
      optionId: option.id,
      name: option.name,
      activeRank: option.rank,
      comparisonRank,
      rankDelta,
      scoreDelta,
      movement: !comparisonOption
        ? "new"
        : rankDelta > 0
          ? "up"
          : rankDelta < 0
            ? "down"
            : "steady",
    };
  });

  const criterionShifts = activeScenario.criteria
    .map<CriterionShift>((criterion) => {
      const comparisonWeight =
        comparisonScenario?.criteria.find((entry) => entry.id === criterion.id)?.weight ?? criterion.weight;

      return {
        criterionId: criterion.id,
        name: criterion.name,
        activeWeight: criterion.weight,
        comparisonWeight,
        delta: criterion.weight - comparisonWeight,
      };
    })
    .sort((left, right) => Math.abs(right.delta) - Math.abs(left.delta));

  if (!comparison) {
    return {
      optionImpacts,
      criterionShifts,
      headline: `${active.topOption?.name ?? "No option"} is setting the pace`,
      detail: "Choose a comparison scenario to see how rank order and momentum move when the decision frame shifts.",
    };
  }

  const biggestMover = [...optionImpacts].sort((left, right) => {
    const movementDelta = Math.abs(right.rankDelta) - Math.abs(left.rankDelta);
    if (movementDelta !== 0) return movementDelta;
    return Math.abs(right.scoreDelta) - Math.abs(left.scoreDelta);
  })[0];
  const biggestWeightShift = criterionShifts[0];

  const headline = biggestMover
    ? biggestMover.rankDelta > 0
      ? `${biggestMover.name} gains momentum in this scenario`
      : biggestMover.rankDelta < 0
        ? `${biggestMover.name} loses ground in this scenario`
        : `${active.topOption?.name ?? biggestMover.name} holds the lead`
    : `${active.topOption?.name ?? "No option"} holds the lead`;
  const detail = biggestWeightShift
    ? `${biggestWeightShift.name} changed by ${Math.abs(biggestWeightShift.delta)} weight point${
        Math.abs(biggestWeightShift.delta) === 1 ? "" : "s"
      }, which is doing most of the work in the current rank movement.`
    : "The two scenarios are using nearly identical priorities, so movement is limited.";

  return {
    optionImpacts,
    criterionShifts,
    headline,
    detail,
  };
}

import { createId } from "@/lib/utils";
import { evaluateScenario } from "@/lib/signal/score";
import type { ChangeInsight, Scenario, ScenarioEvaluation } from "@/lib/signal/types";

function createInsight(
  tone: ChangeInsight["tone"],
  title: string,
  detail: string,
): ChangeInsight {
  return {
    id: createId("change"),
    tone,
    title,
    detail,
  };
}

function getContributionDelta(
  before: ScenarioEvaluation,
  after: ScenarioEvaluation,
  optionId: string,
  criterionId: string,
) {
  const beforeOption = before.rankedOptions.find((option) => option.id === optionId);
  const afterOption = after.rankedOptions.find((option) => option.id === optionId);
  const beforeContribution =
    beforeOption?.contributions.find((contribution) => contribution.criterionId === criterionId)?.weightedContribution ?? 0;
  const afterContribution =
    afterOption?.contributions.find((contribution) => contribution.criterionId === criterionId)?.weightedContribution ?? 0;

  return afterContribution - beforeContribution;
}

export function describeScenarioChanges(beforeScenario: Scenario, afterScenario: Scenario): ChangeInsight[] {
  const before = evaluateScenario(beforeScenario);
  const after = evaluateScenario(afterScenario);
  const insights: ChangeInsight[] = [];

  if (before.topOption?.id !== after.topOption?.id && after.topOption) {
    insights.push(
      createInsight(
        "positive",
        `${after.topOption.name} moved into first`,
        `${after.topOption.name} overtook ${before.topOption?.name ?? "the previous leader"} after the latest weighting and score changes.`,
      ),
    );
  }

  const movement = after.rankedOptions
    .map((option) => {
      const previousRank = before.rankedOptions.find((entry) => entry.id === option.id)?.rank ?? option.rank;
      return { option, delta: previousRank - option.rank, previousRank };
    })
    .sort((left, right) => Math.abs(right.delta) - Math.abs(left.delta))[0];

  if (movement && movement.delta !== 0) {
    const direction = movement.delta > 0 ? "climbed" : "slipped";
    insights.push(
      createInsight(
        movement.delta > 0 ? "positive" : "warning",
        `${movement.option.name} ${direction} ${Math.abs(movement.delta)} place${Math.abs(movement.delta) === 1 ? "" : "s"}`,
        `${movement.option.name} moved from #${movement.previousRank} to #${movement.option.rank}, with ${movement.option.strongestDimension?.name.toLowerCase() ?? "key criteria"} driving the change.`,
      ),
    );
  }

  const weightChange = afterScenario.criteria
    .map((criterion) => {
      const previousWeight =
        beforeScenario.criteria.find((entry) => entry.id === criterion.id)?.weight ?? criterion.weight;
      return {
        criterion,
        delta: criterion.weight - previousWeight,
      };
    })
    .filter((entry) => entry.delta !== 0)
    .sort((left, right) => Math.abs(right.delta) - Math.abs(left.delta))[0];

  if (weightChange) {
    const mostImpacted = after.rankedOptions
      .map((option) => ({
        option,
        delta: getContributionDelta(before, after, option.id, weightChange.criterion.id),
      }))
      .sort((left, right) => Math.abs(right.delta) - Math.abs(left.delta))[0];

    insights.push(
      createInsight(
        weightChange.delta > 0 ? "neutral" : "warning",
        `${weightChange.criterion.name} ${weightChange.delta > 0 ? "gained" : "lost"} emphasis`,
        `${mostImpacted?.option.name ?? "The ranking"} reacted most to this shift, changing its weighted contribution by ${Math.abs(
          mostImpacted?.delta ?? 0,
        ).toFixed(1)} points.`,
      ),
    );
  }

  const scoreChanges = afterScenario.options.flatMap((option) =>
    Object.entries(option.scores).map(([criterionId, score]) => {
      const previousOption = beforeScenario.options.find((entry) => entry.id === option.id);
      const previousScore = previousOption?.scores[criterionId] ?? score;
      return {
        optionName: option.name,
        criterionName:
          afterScenario.criteria.find((criterion) => criterion.id === criterionId)?.name ?? "Unnamed criterion",
        delta: score - previousScore,
      };
    }),
  );

  const scoreChange = scoreChanges
    .filter((entry) => entry.delta !== 0)
    .sort((left, right) => Math.abs(right.delta) - Math.abs(left.delta))[0];

  if (scoreChange) {
    insights.push(
      createInsight(
        scoreChange.delta > 0 ? "positive" : "warning",
        `${scoreChange.optionName} changed on ${scoreChange.criterionName.toLowerCase()}`,
        `${scoreChange.optionName} moved ${scoreChange.delta > 0 ? "up" : "down"} by ${Math.abs(
          scoreChange.delta,
        )} point${Math.abs(scoreChange.delta) === 1 ? "" : "s"} on ${scoreChange.criterionName.toLowerCase()}.`,
      ),
    );
  }

  if (!insights.length) {
    insights.push(
      createInsight(
        "neutral",
        "Signals are holding steady",
        "The current adjustment changed the mix, but not enough to create a meaningful rank move yet.",
      ),
    );
  }

  return insights.slice(0, 3);
}


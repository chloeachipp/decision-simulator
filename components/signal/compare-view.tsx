import { motion } from "framer-motion";
import { ArrowDownRight, ArrowUpRight, Scale, SplitSquareVertical } from "lucide-react";
import { AiInsightCard } from "@/components/signal/ai-insight-card";
import { CompareTable } from "@/components/signal/compare-table";
import { ComparisonRadarChart } from "@/components/signal/tradeoff-charts";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { summarizeScenarioImpact } from "@/lib/signal/score";
import { cn, formatScore } from "@/lib/utils";
import type { Scenario, ScenarioEvaluation } from "@/lib/signal/types";
import type { AiInsightRequest } from "@/lib/ai/types";

type CompareViewProps = {
  activeScenario: Scenario;
  evaluation: ScenarioEvaluation;
  comparisonScenario: Scenario | null;
  selectedCompareIds: string[];
  onSetCompareSelection: (ids: string[]) => void;
};

export function CompareView({
  activeScenario,
  evaluation,
  comparisonScenario,
  selectedCompareIds,
  onSetCompareSelection,
}: CompareViewProps) {
  const selectedOptions = evaluation.rankedOptions.filter((option) => selectedCompareIds.includes(option.id));
  const keyGaps = activeScenario.criteria
    .map((criterion) => {
      const optionScores = selectedOptions.map((option) => ({
        optionName: option.name,
        score: option.scores[criterion.id] ?? 0,
      }));
      const max = optionScores.length > 0 ? Math.max(...optionScores.map((entry) => entry.score)) : 0;
      const min = optionScores.length > 0 ? Math.min(...optionScores.map((entry) => entry.score)) : 0;
      return {
        criterionName: criterion.name,
        spread: max - min,
        leader: optionScores.find((entry) => entry.score === max)?.optionName ?? "None",
      };
    })
    .sort((left, right) => right.spread - left.spread)
    .slice(0, 4);
  const scenarioImpact = summarizeScenarioImpact(activeScenario, comparisonScenario);
  const comparisonInsightRequest: AiInsightRequest = {
    kind: "comparison",
    payload: {
      scenarioName: activeScenario.name,
      comparisonScenarioName: comparisonScenario?.name ?? null,
      selectedOptions: selectedOptions.map((option) => ({
        name: option.name,
        rank: option.rank,
        score: option.weightedTotal,
        strongestDimension: option.strongestDimension?.name ?? null,
        weakestDimension: option.weakestDimension?.name ?? null,
        confidenceLabel: option.confidence.label,
        riskLabel: option.risk.label,
        constraintFailures: option.constraintFailures.length,
      })),
      keyGaps,
    },
  };

  const toggleSelection = (optionId: string) => {
    const next = selectedCompareIds.includes(optionId)
      ? selectedCompareIds.filter((id) => id !== optionId)
      : [...selectedCompareIds, optionId];
    onSetCompareSelection(next);
  };

  return (
    <div className="space-y-6">
      <Card className="noise-sheen rounded-[38px]">
        <CardContent className="px-6 pb-6 pt-6 lg:px-8 lg:pb-8 lg:pt-8">
          <div className="grid gap-8 xl:grid-cols-[1.08fr_0.92fr]">
            <div>
              <p className="eyebrow">Compare</p>
              <h1 className="display-font mt-4 text-[3.25rem] leading-[0.94] text-[var(--text)] sm:text-[4.6rem]">
                See the tradeoffs without losing the plot.
              </h1>
              <p className="mt-5 max-w-2xl text-base leading-8 text-[var(--muted)]">
                The compare view is tuned for scan speed: pick a few strategic paths, then read where the ranking gaps actually come from.
              </p>
            </div>

            <div className="grid gap-4 sm:grid-cols-3 xl:grid-cols-1">
              <div className="hero-stat rounded-[28px] p-5">
                <p className="eyebrow">Selected set</p>
                <p className="display-font mt-4 text-5xl text-[var(--text)]">{selectedOptions.length}</p>
                <p className="mt-3 text-sm leading-6 text-[var(--muted)]">Choose at least two options for a meaningful comparison.</p>
              </div>
              <div className="hero-stat rounded-[28px] p-5">
                <p className="eyebrow">Largest gap</p>
                <p className="mt-4 text-xl font-medium tracking-[-0.03em] text-[var(--text)]">
                  {keyGaps[0]?.criterionName ?? "Waiting for a comparison"}
                </p>
                <p className="mt-3 text-sm leading-6 text-[var(--muted)]">
                  Spread {formatScore(keyGaps[0]?.spread ?? 0)}
                </p>
              </div>
              <div className="hero-stat rounded-[28px] p-5">
                <p className="eyebrow">Scenario context</p>
                <p className="mt-4 text-sm leading-6 text-[var(--muted)]">
                  {comparisonScenario ? `Momentum is being compared against ${comparisonScenario.name}.` : "Pair a comparison scenario to see movement cues."}
                </p>
              </div>
            </div>
          </div>

          <div className="mt-8 grid gap-3 lg:grid-cols-2 2xl:grid-cols-4">
            {evaluation.rankedOptions.map((option) => {
              const selected = selectedCompareIds.includes(option.id);
              return (
                <motion.button
                  key={option.id}
                  whileHover={{ y: -2 }}
                  whileTap={{ scale: 0.99 }}
                  onClick={() => toggleSelection(option.id)}
                  className={cn(
                    "focus-ring rounded-[26px] border p-4 text-left transition duration-200",
                    selected
                      ? "border-[rgba(142,167,157,0.24)] bg-[linear-gradient(135deg,rgba(142,167,157,0.14),rgba(255,255,255,0.03))]"
                      : "border-white/8 bg-white/[0.03] hover:border-white/14 hover:bg-white/[0.05]",
                  )}
                >
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <p className="text-[11px] uppercase tracking-[0.22em] text-white/35">#{option.rank}</p>
                      <p className="mt-3 text-lg font-medium tracking-[-0.03em] text-[var(--text)]">{option.name}</p>
                    </div>
                    <span className="rounded-full bg-black/15 px-3 py-1 text-xs text-[var(--muted-strong)]">
                      {formatScore(option.weightedTotal)}
                    </span>
                  </div>
                  <p className="mt-3 text-sm leading-6 text-[var(--muted)]">
                    Strongest on {option.strongestDimension?.name.toLowerCase() ?? "core signal"}.
                  </p>
                </motion.button>
              );
            })}
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-6 xl:grid-cols-[1.12fr_0.88fr]">
        <CompareTable criteria={activeScenario.criteria} options={selectedOptions} />

        <div className="space-y-6">
          <AiInsightCard eyebrow="Strategic read" title="Comparison Insight" request={comparisonInsightRequest} />

          <Card className="rounded-[32px]">
            <CardHeader>
              <p className="eyebrow">Selected options</p>
              <CardTitle>How the profiles separate</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {selectedOptions.map((option) => {
                const movement = scenarioImpact.optionImpacts.find((entry) => entry.optionId === option.id);
                return (
                  <div key={option.id} className="rounded-[24px] border border-white/8 bg-white/[0.03] p-4">
                    <div className="flex items-center justify-between gap-4">
                      <div>
                        <p className="text-lg font-medium tracking-[-0.03em] text-[var(--text)]">{option.name}</p>
                        <p className="mt-1 text-sm text-[var(--muted)]">
                          Wins on {option.strongestDimension?.name.toLowerCase() ?? "core signal"} and gives back ground on{" "}
                          {option.weakestDimension?.name.toLowerCase() ?? "weaker areas"}.
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="display-font text-4xl text-[var(--text)]">{formatScore(option.weightedTotal)}</p>
                        {movement ? (
                          <div
                            className={cn(
                              "mt-2 inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-medium",
                              movement.rankDelta > 0
                                ? "bg-[rgba(142,167,157,0.16)] text-[var(--accent-strong)]"
                                : movement.rankDelta < 0
                                  ? "bg-[rgba(210,157,105,0.16)] text-[var(--warning)]"
                                  : "bg-white/[0.06] text-[var(--muted-strong)]",
                            )}
                          >
                            {movement.rankDelta > 0 ? <ArrowUpRight className="h-3.5 w-3.5" /> : null}
                            {movement.rankDelta < 0 ? <ArrowDownRight className="h-3.5 w-3.5" /> : null}
                            {movement.rankDelta === 0 ? <Scale className="h-3.5 w-3.5" /> : null}
                            {movement.comparisonRank ? `${movement.comparisonRank} -> ${movement.activeRank}` : "steady"}
                          </div>
                        ) : null}
                      </div>
                    </div>
                  </div>
                );
              })}
            </CardContent>
          </Card>

          <Card className="rounded-[32px]">
            <CardHeader>
              <p className="eyebrow">Scan first</p>
              <CardTitle>Where the options really diverge</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {keyGaps.map((gap) => (
                <div key={gap.criterionName} className="rounded-[22px] border border-white/8 bg-white/[0.03] p-4">
                  <div className="flex items-center justify-between gap-4">
                    <div className="flex items-center gap-3">
                      <div className="flex h-9 w-9 items-center justify-center rounded-[16px] border border-white/8 bg-white/[0.03]">
                        <SplitSquareVertical className="h-4 w-4 text-[var(--accent-strong)]" />
                      </div>
                      <div>
                        <p className="text-sm font-medium text-[var(--text)]">{gap.criterionName}</p>
                        <p className="mt-1 text-xs text-[var(--muted)]">Leader: {gap.leader}</p>
                      </div>
                    </div>
                    <span className="display-font text-4xl text-[var(--text)]">{formatScore(gap.spread)}</span>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      </div>

      <ComparisonRadarChart criteria={activeScenario.criteria} options={selectedOptions} />
    </div>
  );
}

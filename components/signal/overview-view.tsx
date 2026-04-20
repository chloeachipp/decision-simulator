import { LayoutGroup, motion } from "framer-motion";
import { ArrowRight, ShieldAlert, Sparkles, TrendingUp } from "lucide-react";
import { AiInsightCard } from "@/components/signal/ai-insight-card";
import { DriverStack } from "@/components/signal/driver-stack";
import { ScenarioImpactStrip } from "@/components/signal/scenario-impact-strip";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { TradeoffCharts, ScenarioDeltaChart } from "@/components/signal/tradeoff-charts";
import { formatScore } from "@/lib/utils";
import { summarizeScenarioImpact } from "@/lib/signal/score";
import type { Scenario, ScenarioEvaluation } from "@/lib/signal/types";
import type { AiInsightRequest } from "@/lib/ai/types";

type OverviewViewProps = {
  activeScenario: Scenario;
  evaluation: ScenarioEvaluation;
  comparisonScenario: Scenario | null;
};

export function OverviewView({ activeScenario, evaluation, comparisonScenario }: OverviewViewProps) {
  const impact = summarizeScenarioImpact(activeScenario, comparisonScenario);
  const topOption = evaluation.topOption;
  const scenarioInsightRequest: AiInsightRequest = {
    kind: "scenario",
    payload: {
      decision: activeScenario.decision,
      scenarioName: activeScenario.name,
      scenarioDescription: activeScenario.description,
      narrative: evaluation.narrative,
      rankingSpread: evaluation.rankingSpread,
      dominantCriterion: evaluation.dominantCriterion?.name ?? null,
      fragileCriterion: evaluation.fragileCriterion?.name ?? null,
      topOption: topOption
        ? {
            name: topOption.name,
            rank: topOption.rank,
            score: topOption.weightedTotal,
            strongestDimension: topOption.strongestDimension?.name ?? null,
            weakestDimension: topOption.weakestDimension?.name ?? null,
            confidenceLabel: topOption.confidence.label,
            riskLabel: topOption.risk.label,
            constraintFailures: topOption.constraintFailures.length,
          }
        : null,
      options: evaluation.rankedOptions.slice(0, 4).map((option) => ({
        name: option.name,
        rank: option.rank,
        score: option.weightedTotal,
        strongestDimension: option.strongestDimension?.name ?? null,
        weakestDimension: option.weakestDimension?.name ?? null,
        confidenceLabel: option.confidence.label,
        riskLabel: option.risk.label,
        constraintFailures: option.constraintFailures.length,
      })),
    },
  };

  return (
    <div className="space-y-6">
      <Card className="noise-sheen overflow-hidden rounded-[40px]">
        <CardContent className="px-6 pb-6 pt-6 lg:px-8 lg:pb-8 lg:pt-8">
          <div className="grid gap-8 xl:grid-cols-[1.08fr_0.92fr]">
            <div>
              <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-3 py-2 text-[11px] uppercase tracking-[0.24em] text-white/45">
                <Sparkles className="h-3.5 w-3.5" />
                Simulation overview
              </div>
              <h1 className="display-font mt-6 text-[3.5rem] leading-[0.92] text-[var(--text)] sm:text-[5.2rem]">
                {activeScenario.decision}
              </h1>
              <p className="mt-5 max-w-2xl text-base leading-8 text-[var(--muted)]">{activeScenario.description}</p>
              <div className="mt-8 flex flex-wrap gap-3">
                <div className="rounded-full border border-white/8 bg-white/[0.04] px-4 py-2 text-sm text-[var(--muted-strong)]">
                  {activeScenario.name}
                </div>
                <div className="rounded-full border border-white/8 bg-white/[0.04] px-4 py-2 text-sm text-[var(--muted-strong)]">
                  {activeScenario.criteria.length} criteria
                </div>
                <div className="rounded-full border border-white/8 bg-white/[0.04] px-4 py-2 text-sm text-[var(--muted-strong)]">
                  {activeScenario.options.length} launch paths
                </div>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-3 xl:grid-cols-1">
              <div className="hero-stat rounded-[30px] p-5">
                <p className="eyebrow">Current lead</p>
                <p className="display-font mt-4 text-5xl leading-none text-[var(--text)]">
                  {topOption?.name ?? "No leader"}
                </p>
                <p className="mt-3 text-sm leading-6 text-[var(--muted)]">
                  Winning on {topOption?.strongestDimension?.name.toLowerCase() ?? "signal quality"} with a weighted score of{" "}
                  {formatScore(topOption?.weightedTotal ?? 0)}.
                </p>
              </div>
              <div className="hero-stat rounded-[30px] p-5">
                <p className="eyebrow">Decision tension</p>
                <p className="display-font mt-4 text-5xl text-[var(--text)]">{formatScore(evaluation.rankingSpread)}</p>
                <p className="mt-3 text-sm leading-6 text-[var(--muted)]">
                  A wider spread means the current priorities are producing a more decisive answer.
                </p>
              </div>
              <div className="hero-stat rounded-[30px] p-5">
                <p className="eyebrow">Constraint pressure</p>
                <p className="display-font mt-4 text-5xl text-[var(--text)]">
                  {evaluation.rankedOptions.reduce((sum, option) => sum + option.constraintFailures.length, 0)}
                </p>
                <p className="mt-3 text-sm leading-6 text-[var(--muted)]">
                  Hard-constraint misses are dragging exposed options back.
                </p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      <ScenarioImpactStrip impact={impact} comparisonLabel={comparisonScenario?.name ?? null} />

      <div className="grid gap-6 xl:grid-cols-[1.08fr_0.92fr]">
        <Card className="rounded-[34px]">
          <CardHeader>
            <p className="eyebrow">Ranking board</p>
            <CardTitle>Why the current order holds</CardTitle>
            <p className="text-sm leading-7 text-[var(--muted)]">{evaluation.narrative}</p>
          </CardHeader>
          <CardContent>
            <LayoutGroup>
              <div className="space-y-4">
                {evaluation.rankedOptions.map((option) => {
                  const driverPreview = [...option.contributions]
                    .sort((left, right) => right.weightedContribution - left.weightedContribution)
                    .slice(0, 2)
                    .map((entry) => entry.name)
                    .join(" and ");

                  return (
                    <motion.article
                      layout
                      key={option.id}
                      transition={{ duration: 0.24, ease: "easeOut" }}
                      whileHover={{ y: -2 }}
                      className="rounded-[28px] border border-white/8 bg-[linear-gradient(180deg,rgba(255,255,255,0.04),rgba(255,255,255,0.028))] p-5"
                    >
                      <div className="flex flex-col gap-5">
                        <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                          <div className="flex items-start gap-4">
                            <div className="display-font text-[3.5rem] leading-none text-[var(--muted-strong)]">
                              #{option.rank}
                            </div>
                            <div className="min-w-0">
                              <div className="flex flex-wrap items-center gap-3">
                                <h3 className="text-2xl font-medium tracking-[-0.04em] text-[var(--text)]">
                                  {option.name}
                                </h3>
                                <span className="rounded-full bg-white/[0.06] px-3 py-1 text-xs text-[var(--muted-strong)]">
                                  {formatScore(option.weightedTotal)}
                                </span>
                              </div>
                              <p className="mt-3 max-w-2xl text-sm leading-7 text-[var(--muted)]">{option.explanation}</p>
                              <div className="mt-3 flex flex-wrap gap-2">
                                <span className="rounded-full bg-[rgba(142,167,157,0.14)] px-3 py-1 text-xs text-[var(--accent-strong)]">
                                  Drives on {driverPreview || "core criteria"}
                                </span>
                                <span className="rounded-full bg-white/[0.06] px-3 py-1 text-xs text-[var(--muted-strong)]">
                                  Weakest: {option.weakestDimension?.name ?? "None"}
                                </span>
                                {option.constraintFailures.length > 0 ? (
                                  <span className="rounded-full bg-[rgba(210,157,105,0.16)] px-3 py-1 text-xs text-[var(--warning)]">
                                    {option.constraintFailures.length} constraint miss
                                  </span>
                                ) : null}
                              </div>
                            </div>
                          </div>

                          <div className="grid gap-2 sm:grid-cols-2 lg:min-w-[210px] lg:grid-cols-1">
                            <div className="rounded-[20px] border border-white/8 bg-white/[0.03] px-4 py-3">
                              <p className="text-[11px] uppercase tracking-[0.22em] text-white/35">Confidence</p>
                              <p className="mt-1 text-lg font-medium text-[var(--text)]">{option.confidence.label}</p>
                            </div>
                            <div className="rounded-[20px] border border-white/8 bg-white/[0.03] px-4 py-3">
                              <p className="text-[11px] uppercase tracking-[0.22em] text-white/35">Risk read</p>
                              <p className="mt-1 text-lg font-medium text-[var(--text)]">{option.risk.label}</p>
                            </div>
                          </div>
                        </div>

                        <DriverStack contributions={option.contributions} />
                      </div>
                    </motion.article>
                  );
                })}
              </div>
            </LayoutGroup>
          </CardContent>
        </Card>

        <div className="space-y-6">
          <AiInsightCard eyebrow="AI support" title="Scenario Read" request={scenarioInsightRequest} />

          <Card className="rounded-[34px]">
            <CardHeader>
              <p className="eyebrow">Outcome read</p>
              <CardTitle>What is driving the answer</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="rounded-[24px] border border-white/8 bg-white/[0.03] p-4">
                <div className="flex items-center gap-3">
                  <TrendingUp className="h-4 w-4 text-[var(--accent-strong)]" />
                  <p className="text-sm font-medium text-[var(--text)]">
                    Dominant criterion: {evaluation.dominantCriterion?.name ?? "Not enough data"}
                  </p>
                </div>
                <p className="mt-3 text-sm leading-7 text-[var(--muted)]">
                  This is the strongest weighting force in the current model, so options that perform here keep their lead more easily.
                </p>
              </div>
              <div className="rounded-[24px] border border-white/8 bg-white/[0.03] p-4">
                <div className="flex items-center gap-3">
                  <ShieldAlert className="h-4 w-4 text-[var(--warning)]" />
                  <p className="text-sm font-medium text-[var(--text)]">
                    Pressure point: {evaluation.fragileCriterion?.name ?? "Not enough data"}
                  </p>
                </div>
                <p className="mt-3 text-sm leading-7 text-[var(--muted)]">
                  This is where the field feels weakest overall, so tightening this criterion changes confidence quickly.
                </p>
              </div>
              {topOption ? (
                <div className="rounded-[24px] border border-white/8 bg-[linear-gradient(135deg,rgba(142,167,157,0.08),rgba(255,255,255,0.03))] p-4">
                  <p className="text-[11px] uppercase tracking-[0.22em] text-white/35">Winning profile</p>
                  <p className="mt-2 text-lg font-medium tracking-[-0.03em] text-[var(--text)]">
                    {topOption.name} is the most supportable call right now
                  </p>
                  <p className="mt-3 text-sm leading-7 text-[var(--muted)]">
                    It is absorbing weight where the model is most opinionated, without triggering the same penalty pressure as the more aggressive options.
                  </p>
                  <div className="mt-4 flex items-center gap-2 text-sm text-[var(--accent-strong)]">
                    Read the strongest dimension
                    <ArrowRight className="h-4 w-4" />
                    {topOption.strongestDimension?.name ?? "No driver"}
                  </div>
                </div>
              ) : null}
            </CardContent>
          </Card>

          <ScenarioDeltaChart activeScenario={activeScenario} comparisonScenario={comparisonScenario} />
        </div>
      </div>

      <TradeoffCharts criteria={activeScenario.criteria} evaluation={evaluation} />
    </div>
  );
}

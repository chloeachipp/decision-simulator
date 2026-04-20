import { motion } from "framer-motion";
import {
  Activity,
  ArrowRight,
  GitCompareArrows,
  LayoutGrid,
  Layers3,
  SlidersHorizontal,
  Target,
} from "lucide-react";
import type { ComponentType, ReactNode } from "react";
import { CollapsiblePanel } from "@/components/signal/collapsible-panel";
import { DriverStack } from "@/components/signal/driver-stack";
import { AiInsightCard } from "@/components/signal/ai-insight-card";
import { SignalMeter } from "@/components/signal/signal-meter";
import { Button } from "@/components/ui/button";
import { cn, formatScore } from "@/lib/utils";
import type { ChangeInsight, Scenario, ScenarioEvaluation, SignalView } from "@/lib/signal/types";
import { summarizeScenarioImpact } from "@/lib/signal/score";
import type { AiInsightRequest } from "@/lib/ai/types";

type AppShellProps = {
  activeView: SignalView;
  onViewChange: (view: SignalView) => void;
  onDuplicateScenario: () => void;
  activeScenario: Scenario;
  evaluation: ScenarioEvaluation;
  comparisonScenario: Scenario | null;
  changeInsights: ChangeInsight[];
  children: ReactNode;
};

const viewItems: Array<{
  id: SignalView;
  label: string;
  subtitle: string;
  icon: ComponentType<{ className?: string }>;
}> = [
  { id: "overview", label: "Overview", subtitle: "See the current signal", icon: LayoutGrid },
  { id: "criteria", label: "Criteria", subtitle: "Tune decision pressure", icon: SlidersHorizontal },
  { id: "options", label: "Options", subtitle: "Score strategic paths", icon: Layers3 },
  { id: "compare", label: "Compare", subtitle: "Scan tradeoffs directly", icon: GitCompareArrows },
  { id: "scenarios", label: "Scenarios", subtitle: "Model alternate frames", icon: Activity },
];

export function AppShell({
  activeView,
  onViewChange,
  onDuplicateScenario,
  activeScenario,
  evaluation,
  comparisonScenario,
  changeInsights,
  children,
}: AppShellProps) {
  return (
    <div className="mx-auto max-w-[1800px] px-4 py-4 sm:px-6 lg:px-8">
      <div className="studio-shell grid gap-6 xl:grid-cols-[minmax(0,272px)_minmax(0,1fr)] 2xl:grid-cols-[minmax(0,272px)_minmax(0,1fr)_minmax(0,332px)]">
        <aside className="min-w-0 space-y-4 xl:sticky xl:top-6 xl:h-fit">
          <div className="panel noise-sheen rounded-[36px] p-5">
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="flex h-12 w-12 items-center justify-center rounded-[22px] border border-white/10 bg-[linear-gradient(135deg,rgba(142,167,157,0.18),rgba(255,255,255,0.03))]">
                  <Target className="h-5 w-5 text-[var(--accent-strong)]" />
                </div>
                <div>
                  <p className="eyebrow">Signal</p>
                  <p className="mt-1 text-sm text-[var(--muted)]">Decision simulator</p>
                </div>
              </div>
              <span className="inline-flex items-center gap-2 rounded-full border border-white/8 bg-white/[0.04] px-3 py-1.5 text-[11px] uppercase tracking-[0.22em] text-white/42">
                <span className="signal-dot" />
                Live model
              </span>
            </div>

            <div className="accent-rule my-5" />

            <div className="rounded-[28px] border border-white/8 bg-white/[0.03] p-4">
              <p className="text-[11px] uppercase tracking-[0.22em] text-white/35">Active scenario</p>
              <p className="mt-3 text-[1.45rem] font-medium leading-tight tracking-[-0.04em] text-[var(--text)]">
                {activeScenario.name}
              </p>
              <p className="mt-3 text-sm leading-6 text-[var(--muted)]">{activeScenario.decision}</p>
            </div>

            <div className="mt-4 grid gap-3 sm:grid-cols-3 xl:grid-cols-1">
              <div className="hero-stat rounded-[24px] p-4">
                <p className="text-[11px] uppercase tracking-[0.2em] text-white/35">Lead</p>
                <p className="mt-2 text-base font-medium tracking-[-0.03em] text-[var(--text)]">
                  {evaluation.topOption?.name ?? "No leader"}
                </p>
              </div>
              <div className="hero-stat rounded-[24px] p-4">
                <p className="text-[11px] uppercase tracking-[0.2em] text-white/35">Spread</p>
                <p className="display-font mt-1 text-4xl text-[var(--text)]">{formatScore(evaluation.rankingSpread)}</p>
              </div>
              <div className="hero-stat rounded-[24px] p-4">
                <p className="text-[11px] uppercase tracking-[0.2em] text-white/35">Compare</p>
                <p className="mt-2 text-sm leading-6 text-[var(--muted)]">{comparisonScenario?.name ?? "No paired scenario"}</p>
              </div>
            </div>
          </div>

          <nav className="panel rounded-[30px] p-3">
            <div className="flex gap-2 overflow-x-auto overflow-y-hidden xl:block xl:overflow-visible xl:space-y-2">
              {viewItems.map((item) => {
                const Icon = item.icon;
                const active = item.id === activeView;
                return (
                  <motion.button
                    key={item.id}
                    layout
                    whileHover={{ y: -1 }}
                    whileTap={{ scale: 0.99 }}
                    className={cn(
                      "focus-ring flex min-w-fit items-center gap-3 rounded-[24px] border px-4 py-3 text-left transition duration-200 xl:w-full",
                      active
                        ? "border-[rgba(142,167,157,0.24)] bg-[linear-gradient(135deg,rgba(142,167,157,0.13),rgba(255,255,255,0.03))] text-[var(--text)]"
                        : "border-transparent bg-transparent text-[var(--muted)] hover:border-white/8 hover:bg-white/[0.04] hover:text-[var(--text)]",
                    )}
                    onClick={() => onViewChange(item.id)}
                  >
                    <div className="flex h-10 w-10 items-center justify-center rounded-[18px] border border-white/8 bg-white/[0.03]">
                      <Icon className="h-4 w-4" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-medium">{item.label}</p>
                      <p className="truncate text-xs text-white/40">{item.subtitle}</p>
                    </div>
                  </motion.button>
                );
              })}
            </div>
          </nav>

          <div className="panel-soft rounded-[30px] p-4">
            <p className="eyebrow">Studio move</p>
            <p className="mt-3 text-sm leading-6 text-[var(--muted)]">
              Fork the current frame before pushing the weights into a more opinionated direction.
            </p>
            <Button className="mt-4 w-full justify-between" onClick={onDuplicateScenario}>
              Create scenario variant
              <ArrowRight className="h-4 w-4" />
            </Button>
          </div>
        </aside>

        <main className="min-w-0 overflow-x-clip">{children}</main>

        <aside className="min-w-0 space-y-4 xl:col-start-2 xl:row-start-2 2xl:col-start-auto 2xl:row-start-auto 2xl:sticky 2xl:top-6 2xl:h-fit">
          <SummaryRail
            activeScenario={activeScenario}
            evaluation={evaluation}
            comparisonScenario={comparisonScenario}
            changeInsights={changeInsights}
          />
        </aside>
      </div>
    </div>
  );
}

function SummaryRail({
  activeScenario,
  evaluation,
  comparisonScenario,
  changeInsights,
}: {
  activeScenario: Scenario;
  evaluation: ScenarioEvaluation;
  comparisonScenario: Scenario | null;
  changeInsights: ChangeInsight[];
}) {
  const topOption = evaluation.topOption;
  const scenarioImpact = summarizeScenarioImpact(activeScenario, comparisonScenario);
  const optionInsightRequest: AiInsightRequest | null = topOption
    ? {
        kind: "option",
        payload: {
          decision: activeScenario.decision,
          scenarioName: activeScenario.name,
          option: {
            name: topOption.name,
            rank: topOption.rank,
            score: topOption.weightedTotal,
            strongestDimension: topOption.strongestDimension?.name ?? null,
            weakestDimension: topOption.weakestDimension?.name ?? null,
            confidenceLabel: topOption.confidence.label,
            riskLabel: topOption.risk.label,
            constraintFailures: topOption.constraintFailures.length,
            explanation: topOption.explanation,
            notes: topOption.notes,
            constraintDetails: topOption.constraintFailures.map(
              (failure) => `${failure.name} is under the ${failure.threshold}/10 threshold.`,
            ),
          },
          topContributions: topOption.contributions.slice(0, 4),
          leader: {
            name: topOption.name,
            score: topOption.weightedTotal,
          },
        },
      }
    : null;
  const whatChangedRequest: AiInsightRequest = {
    kind: "whatChanged",
    payload: {
      scenarioName: activeScenario.name,
      comparisonScenarioName: comparisonScenario?.name ?? null,
      headline: scenarioImpact.headline,
      detail: scenarioImpact.detail,
      changes: changeInsights.map((insight) => ({
        title: insight.title,
        detail: insight.detail,
        tone: insight.tone,
      })),
      optionImpacts: scenarioImpact.optionImpacts.slice(0, 4).map((impact) => ({
        name: impact.name,
        activeRank: impact.activeRank,
        comparisonRank: impact.comparisonRank,
        rankDelta: impact.rankDelta,
        scoreDelta: impact.scoreDelta,
        movement: impact.movement,
      })),
      criterionShifts: scenarioImpact.criterionShifts.slice(0, 4).map((shift) => ({
        name: shift.name,
        activeWeight: shift.activeWeight,
        comparisonWeight: shift.comparisonWeight,
        delta: shift.delta,
      })),
    },
  };

  return (
    <div className="space-y-4">
      <div className="panel noise-sheen rounded-[34px] p-5">
        <p className="eyebrow">Simulation readout</p>
        <h2 className="display-font mt-4 text-[3.4rem] leading-[0.94] text-[var(--text)]">
          {topOption?.name ?? "No leader"}
        </h2>
        <p className="mt-3 text-sm leading-7 text-[var(--muted)]">
          {topOption?.explanation ?? "Add criteria and options to see which strategic path starts to dominate."}
        </p>

        <div className="mt-5 grid gap-3 sm:grid-cols-2 xl:grid-cols-1">
          <div className="hero-stat rounded-[26px] p-4">
            <p className="text-[11px] uppercase tracking-[0.22em] text-white/35">Weighted score</p>
            <p className="display-font mt-2 text-5xl text-[var(--text)]">{formatScore(topOption?.weightedTotal ?? 0)}</p>
            <p className="mt-2 text-sm text-[var(--muted)]">
              {activeScenario.options.length} options across {activeScenario.criteria.length} decision lenses.
            </p>
          </div>
          <div className="hero-stat rounded-[26px] p-4">
            <p className="text-[11px] uppercase tracking-[0.22em] text-white/35">Lead condition</p>
            <p className="mt-2 text-sm leading-6 text-[var(--muted)]">
              {topOption?.strongestDimension?.name ?? "No dominant driver yet"} is doing the most work in the current ranking.
            </p>
          </div>
        </div>

        {topOption ? (
          <div className="mt-4 grid gap-4">
            <SignalMeter label="Confidence" indicator={topOption.confidence} />
            <SignalMeter label="Risk" indicator={topOption.risk} inverse />
          </div>
        ) : null}
      </div>

      <AiInsightCard
        eyebrow="Strategic read"
        title="Why This Is Leading"
        request={optionInsightRequest}
      />

      <CollapsiblePanel title="Outcome drivers" eyebrow="Why it wins" defaultOpen>
        {topOption ? (
          <div className="space-y-4">
            <p className="text-sm leading-6 text-[var(--muted)]">
              The leading option is winning because these weighted dimensions are contributing the most to its final total.
            </p>
            <DriverStack contributions={topOption.contributions} mode="positive" />
          </div>
        ) : (
          <p className="text-sm leading-6 text-[var(--muted)]">No lead option yet.</p>
        )}
      </CollapsiblePanel>

      <CollapsiblePanel title="Scenario framing" eyebrow="Current frame" defaultOpen={false}>
        <div className="space-y-4">
          <div className="rounded-[22px] border border-white/8 bg-white/[0.03] p-4">
            <p className="text-sm font-medium tracking-[-0.03em] text-[var(--text)]">{activeScenario.name}</p>
            <p className="mt-2 text-sm leading-6 text-[var(--muted)]">{activeScenario.description}</p>
          </div>
          <div className="rounded-[22px] border border-white/8 bg-white/[0.03] p-4">
            <p className="text-[11px] uppercase tracking-[0.22em] text-white/35">Comparison pair</p>
            <p className="mt-2 text-sm text-[var(--muted-strong)]">
              {comparisonScenario ? comparisonScenario.name : "No comparison scenario selected"}
            </p>
          </div>
        </div>
      </CollapsiblePanel>

      <CollapsiblePanel title="What changed" eyebrow="Live explanation" defaultOpen>
        <div className="space-y-3">
          <AiInsightCard title="Change interpretation" request={whatChangedRequest} />
          {changeInsights.map((insight) => (
            <motion.div
              key={insight.id}
              layout
              className="rounded-[22px] border border-white/8 bg-white/[0.03] p-4"
            >
              <p
                className={cn(
                  "text-sm font-medium",
                  insight.tone === "positive"
                    ? "text-[var(--accent-strong)]"
                    : insight.tone === "warning"
                      ? "text-[var(--warning)]"
                      : "text-[var(--text)]",
                )}
              >
                {insight.title}
              </p>
              <p className="mt-2 text-sm leading-6 text-[var(--muted)]">{insight.detail}</p>
            </motion.div>
          ))}
        </div>
      </CollapsiblePanel>
    </div>
  );
}

import { motion } from "framer-motion";
import { Copy, RotateCcw } from "lucide-react";
import { ScenarioImpactStrip } from "@/components/signal/scenario-impact-strip";
import { evaluateScenario } from "@/lib/signal/score";
import { summarizeScenarioImpact } from "@/lib/signal/score";
import type { Scenario, ScenarioEvaluation } from "@/lib/signal/types";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { ScenarioChip } from "@/components/signal/scenario-chip";
import { ScenarioDeltaChart } from "@/components/signal/tradeoff-charts";

type ScenariosViewProps = {
  scenarios: Scenario[];
  activeScenario: Scenario;
  activeEvaluation: ScenarioEvaluation;
  activeScenarioId: string;
  comparisonScenarioId: string | null;
  onSelectScenario: (id: string) => void;
  onSetComparisonScenario: (id: string | null) => void;
  onDuplicateScenario: (id?: string) => void;
  onUpdateScenarioMeta: (patch: Partial<Pick<Scenario, "name" | "decision" | "description">>) => void;
  onResetToSamples: () => void;
};

export function ScenariosView({
  scenarios,
  activeScenario,
  activeEvaluation,
  activeScenarioId,
  comparisonScenarioId,
  onSelectScenario,
  onSetComparisonScenario,
  onDuplicateScenario,
  onUpdateScenarioMeta,
  onResetToSamples,
}: ScenariosViewProps) {
  const scenarioEvaluations = scenarios.map((scenario) => ({
    scenario,
    evaluation: evaluateScenario(scenario),
  }));
  const comparisonScenario = scenarios.find((scenario) => scenario.id === comparisonScenarioId) ?? null;
  const impact = summarizeScenarioImpact(activeScenario, comparisonScenario);

  return (
    <div className="space-y-6">
      <Card className="noise-sheen rounded-[38px]">
        <CardContent className="px-6 pb-6 pt-6 lg:px-8 lg:pb-8 lg:pt-8">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <p className="eyebrow">Scenarios</p>
              <h1 className="display-font mt-4 text-[3.35rem] leading-[0.94] text-[var(--text)] sm:text-[4.7rem]">
                Shift the premise, not just the score.
              </h1>
              <p className="mt-4 max-w-2xl text-base leading-8 text-[var(--muted)]">
                Save alternate launch frames, then watch how the winner, score spread, and strategic momentum change when the decision lens moves.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Button size="lg" onClick={() => onDuplicateScenario()}>
                <Copy className="h-4 w-4" />
                Duplicate active
              </Button>
              <Button size="lg" variant="outline" onClick={onResetToSamples}>
                <RotateCcw className="h-4 w-4" />
                Restore samples
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      <ScenarioImpactStrip impact={impact} comparisonLabel={comparisonScenario?.name ?? null} />

      <div className="grid gap-4 lg:grid-cols-2 2xl:grid-cols-3">
        {scenarioEvaluations.map(({ scenario, evaluation }) => (
          <ScenarioChip
            key={scenario.id}
            name={scenario.name}
            updatedAt={scenario.lastUpdated}
            leaderName={evaluation.topOption?.name ?? "No leader yet"}
            leaderScore={evaluation.topOption?.weightedTotal ?? 0}
            spread={evaluation.rankingSpread}
            isActive={scenario.id === activeScenarioId}
            isComparison={scenario.id === comparisonScenarioId}
            onSelect={() => onSelectScenario(scenario.id)}
            onDuplicate={() => onDuplicateScenario(scenario.id)}
            onUseAsComparison={() => onSetComparisonScenario(scenario.id)}
          />
        ))}
      </div>

      <div className="grid gap-6 xl:grid-cols-[0.9fr_1.1fr]">
        <Card className="rounded-[32px]">
          <CardHeader>
            <p className="eyebrow">Active scenario</p>
            <CardTitle>Edit framing</CardTitle>
          </CardHeader>
          <CardContent className="space-y-5">
            <div className="space-y-2">
              <label className="text-xs uppercase tracking-[0.2em] text-white/40">Scenario name</label>
              <Input value={activeScenario.name} onChange={(event) => onUpdateScenarioMeta({ name: event.target.value })} />
            </div>
            <div className="space-y-2">
              <label className="text-xs uppercase tracking-[0.2em] text-white/40">Decision</label>
              <Input
                value={activeScenario.decision}
                onChange={(event) => onUpdateScenarioMeta({ decision: event.target.value })}
              />
            </div>
            <div className="space-y-2">
              <label className="text-xs uppercase tracking-[0.2em] text-white/40">Description</label>
              <Textarea
                value={activeScenario.description}
                onChange={(event) => onUpdateScenarioMeta({ description: event.target.value })}
              />
            </div>

            <div className="rounded-[24px] border border-white/8 bg-white/[0.03] p-4">
              <p className="text-xs uppercase tracking-[0.22em] text-white/40">Current leader</p>
              <p className="mt-2 text-2xl font-medium tracking-[-0.03em] text-[var(--text)]">
                {activeEvaluation.topOption?.name ?? "No leader"}
              </p>
              <p className="mt-2 text-sm text-[var(--muted)]">
                Weighted total: {activeEvaluation.topOption ? activeEvaluation.topOption.weightedTotal.toFixed(1) : "0.0"}
              </p>
            </div>
          </CardContent>
        </Card>

        <motion.div layout transition={{ duration: 0.24, ease: "easeOut" }}>
          <ScenarioDeltaChart activeScenario={activeScenario} comparisonScenario={comparisonScenario} />
        </motion.div>
      </div>
    </div>
  );
}

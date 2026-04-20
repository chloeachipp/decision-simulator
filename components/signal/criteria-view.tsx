import { Plus } from "lucide-react";
import type { Scenario, ScenarioEvaluation } from "@/lib/signal/types";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { CriteriaRow } from "@/components/signal/criteria-row";

type CriteriaViewProps = {
  activeScenario: Scenario;
  evaluation: ScenarioEvaluation;
  onAddCriterion: () => void;
  onUpdateCriterion: (criterionId: string, patch: Partial<Scenario["criteria"][number]>) => void;
  onRemoveCriterion: (criterionId: string) => void;
};

export function CriteriaView({
  activeScenario,
  evaluation,
  onAddCriterion,
  onUpdateCriterion,
  onRemoveCriterion,
}: CriteriaViewProps) {
  const hardConstraintCount = activeScenario.criteria.filter((criterion) => criterion.hardConstraint).length;

  return (
    <div className="space-y-6">
      <Card className="rounded-[32px]">
        <CardContent className="px-6 pb-6 pt-6 lg:px-8 lg:pb-8 lg:pt-8">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <p className="eyebrow">Criteria</p>
              <h1 className="display-font mt-4 text-5xl text-[var(--text)]">Set the decision frame</h1>
              <p className="mt-4 max-w-2xl text-base leading-8 text-[var(--muted)]">
                Weights decide where the model listens hardest. Hard constraints create non-negotiables that can override raw speed or upside.
              </p>
            </div>
            <Button size="lg" onClick={onAddCriterion}>
              <Plus className="h-4 w-4" />
              Add criterion
            </Button>
          </div>
          <div className="mt-8 grid gap-4 sm:grid-cols-3">
            <div className="rounded-[26px] border border-white/8 bg-white/[0.04] p-5">
              <p className="eyebrow">Total weight</p>
              <p className="display-font mt-4 text-5xl text-[var(--text)]">{evaluation.totalWeight}</p>
            </div>
            <div className="rounded-[26px] border border-white/8 bg-white/[0.04] p-5">
              <p className="eyebrow">Hard constraints</p>
              <p className="display-font mt-4 text-5xl text-[var(--text)]">{hardConstraintCount}</p>
            </div>
            <div className="rounded-[26px] border border-white/8 bg-white/[0.04] p-5">
              <p className="eyebrow">Top priority</p>
              <p className="mt-4 text-xl font-medium tracking-[-0.03em] text-[var(--text)]">
                {[...activeScenario.criteria].sort((left, right) => right.weight - left.weight)[0]?.name ?? "None yet"}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {activeScenario.criteria.length > 0 ? (
        <div className="space-y-4">
          {activeScenario.criteria.map((criterion) => (
            <CriteriaRow
              key={criterion.id}
              criterion={criterion}
              canRemove={activeScenario.criteria.length > 1}
              onUpdate={(patch) => onUpdateCriterion(criterion.id, patch)}
              onRemove={() => onRemoveCriterion(criterion.id)}
            />
          ))}
        </div>
      ) : (
        <Card className="rounded-[30px]">
          <CardHeader>
            <p className="eyebrow">No criteria</p>
            <CardTitle>Build the model from first principles</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="max-w-xl text-sm leading-6 text-[var(--muted)]">
              Add the first criterion to begin shaping the tradeoff space. Each one can carry its own weight, description, and threshold.
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

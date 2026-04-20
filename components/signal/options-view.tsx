import { Plus } from "lucide-react";
import type { Scenario, ScenarioEvaluation } from "@/lib/signal/types";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { OptionCard } from "@/components/signal/option-card";

type OptionsViewProps = {
  activeScenario: Scenario;
  evaluation: ScenarioEvaluation;
  onAddOption: () => void;
  onUpdateOption: (optionId: string, patch: Partial<Scenario["options"][number]>) => void;
  onUpdateOptionScore: (optionId: string, criterionId: string, score: number) => void;
  onRemoveOption: (optionId: string) => void;
};

export function OptionsView({
  activeScenario,
  evaluation,
  onAddOption,
  onUpdateOption,
  onUpdateOptionScore,
  onRemoveOption,
}: OptionsViewProps) {
  return (
    <div className="space-y-6">
      <Card className="rounded-[32px]">
        <CardContent className="px-6 pb-6 pt-6 lg:px-8 lg:pb-8 lg:pt-8">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <p className="eyebrow">Options</p>
              <h1 className="display-font mt-4 text-5xl text-[var(--text)]">Score the paths forward</h1>
              <p className="mt-4 max-w-2xl text-base leading-8 text-[var(--muted)]">
                Each option carries raw scores, notes, and structured confidence signals. As you change a score, the ranking updates instantly.
              </p>
            </div>
            <Button size="lg" onClick={onAddOption}>
              <Plus className="h-4 w-4" />
              Add option
            </Button>
          </div>

          <div className="mt-8 grid gap-4 sm:grid-cols-3">
            <div className="rounded-[26px] border border-white/8 bg-white/[0.04] p-5">
              <p className="eyebrow">Top ranked</p>
              <p className="mt-4 text-xl font-medium tracking-[-0.03em] text-[var(--text)]">
                {evaluation.topOption?.name ?? "No leader"}
              </p>
            </div>
            <div className="rounded-[26px] border border-white/8 bg-white/[0.04] p-5">
              <p className="eyebrow">Option count</p>
              <p className="display-font mt-4 text-5xl text-[var(--text)]">{activeScenario.options.length}</p>
            </div>
            <div className="rounded-[26px] border border-white/8 bg-white/[0.04] p-5">
              <p className="eyebrow">Average confidence</p>
              <p className="display-font mt-4 text-5xl text-[var(--text)]">
                {Math.round(
                  evaluation.rankedOptions.reduce((sum, option) => sum + option.confidence.score, 0) /
                    Math.max(evaluation.rankedOptions.length, 1),
                )}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {evaluation.rankedOptions.length > 0 ? (
        <div className="space-y-5">
          {evaluation.rankedOptions.map((option) => (
            <OptionCard
              key={option.id}
              option={option}
              criteria={activeScenario.criteria}
              canRemove={activeScenario.options.length > 1}
              onUpdateName={(name) => onUpdateOption(option.id, { name })}
              onUpdateNotes={(notes) => onUpdateOption(option.id, { notes })}
              onUpdateScore={(criterionId, score) => onUpdateOptionScore(option.id, criterionId, score)}
              onRemove={() => onRemoveOption(option.id)}
            />
          ))}
        </div>
      ) : (
        <Card className="rounded-[30px]">
          <CardContent className="px-6 py-10">
            <p className="text-lg font-medium text-[var(--text)]">No options yet</p>
            <p className="mt-3 max-w-xl text-sm leading-6 text-[var(--muted)]">
              Add the first option to start comparing strategies. Each option gets notes, per-criterion scores, and structured risk and confidence signals.
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}


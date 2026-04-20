import type { Criterion, EvaluatedOption } from "@/lib/signal/types";
import { formatScore } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Slider } from "@/components/ui/slider";
import { Textarea } from "@/components/ui/textarea";
import { SignalMeter } from "@/components/signal/signal-meter";
import { Trash2 } from "lucide-react";

type OptionCardProps = {
  option: EvaluatedOption;
  criteria: Criterion[];
  canRemove: boolean;
  onUpdateName: (name: string) => void;
  onUpdateNotes: (notes: string) => void;
  onUpdateScore: (criterionId: string, score: number) => void;
  onRemove: () => void;
};

export function OptionCard({
  option,
  criteria,
  canRemove,
  onUpdateName,
  onUpdateNotes,
  onUpdateScore,
  onRemove,
}: OptionCardProps) {
  return (
    <article className="panel rounded-[30px] p-5">
      <div className="flex flex-col gap-5">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
          <div className="min-w-0 flex-1 space-y-2">
            <label className="text-xs uppercase tracking-[0.2em] text-white/40">Option</label>
            <Input value={option.name} onChange={(event) => onUpdateName(event.target.value)} className="text-base" />
            <p className="text-sm leading-6 text-[var(--muted)]">{option.explanation}</p>
          </div>

          <div className="flex items-center gap-3 self-start">
            <div className="rounded-[24px] border border-white/8 bg-white/[0.04] px-4 py-3 text-right">
              <p className="text-[11px] uppercase tracking-[0.22em] text-white/35">Weighted total</p>
              <p className="display-font mt-1 text-5xl text-[var(--text)]">{formatScore(option.weightedTotal)}</p>
            </div>
            <Button variant="ghost" size="icon" disabled={!canRemove} onClick={onRemove} aria-label={`Remove ${option.name}`}>
              <Trash2 className="h-4 w-4" />
            </Button>
          </div>
        </div>

        <div className="grid gap-4 lg:grid-cols-2">
          <SignalMeter label="Confidence" indicator={option.confidence} />
          <SignalMeter label="Risk" indicator={option.risk} inverse />
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          <div className="rounded-[24px] border border-white/8 bg-white/[0.03] p-4">
            <p className="text-xs uppercase tracking-[0.22em] text-white/40">Strongest dimension</p>
            <p className="mt-2 text-lg font-medium text-[var(--text)]">{option.strongestDimension?.name ?? "Not enough data"}</p>
            <p className="mt-2 text-sm text-[var(--muted)]">
              Contribution: {option.strongestDimension ? formatScore(option.strongestDimension.weightedContribution) : "0.0"}
            </p>
          </div>
          <div className="rounded-[24px] border border-white/8 bg-white/[0.03] p-4">
            <p className="text-xs uppercase tracking-[0.22em] text-white/40">Weakest dimension</p>
            <p className="mt-2 text-lg font-medium text-[var(--text)]">{option.weakestDimension?.name ?? "Not enough data"}</p>
            <p className="mt-2 text-sm text-[var(--muted)]">
              Contribution: {option.weakestDimension ? formatScore(option.weakestDimension.weightedContribution) : "0.0"}
            </p>
          </div>
        </div>

        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <p className="text-xs uppercase tracking-[0.22em] text-white/40">Criterion scores</p>
            {option.constraintFailures.length > 0 ? (
              <p className="text-xs font-medium text-[var(--warning)]">
                {option.constraintFailures.length} hard {option.constraintFailures.length === 1 ? "constraint" : "constraints"} missed
              </p>
            ) : (
              <p className="text-xs font-medium text-[var(--accent-strong)]">All hard constraints pass</p>
            )}
          </div>

          <div className="grid gap-3">
            {criteria.map((criterion) => {
              const score = option.scores[criterion.id] ?? 5;
              return (
                <div key={criterion.id} className="rounded-[22px] border border-white/8 bg-white/[0.03] px-4 py-3">
                  <div className="flex items-center justify-between gap-4">
                    <div>
                      <p className="text-sm font-medium text-[var(--text)]">{criterion.name}</p>
                      <p className="text-xs text-[var(--muted)]">Weight {criterion.weight}</p>
                    </div>
                    <span className="display-font text-3xl text-[var(--text)]">{score}</span>
                  </div>
                  <div className="mt-3">
                    <Slider min={1} max={10} step={1} value={[score]} onValueChange={([value]) => onUpdateScore(criterion.id, value)} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="space-y-2">
          <label className="text-xs uppercase tracking-[0.2em] text-white/40">Notes</label>
          <Textarea value={option.notes} onChange={(event) => onUpdateNotes(event.target.value)} />
        </div>
      </div>
    </article>
  );
}


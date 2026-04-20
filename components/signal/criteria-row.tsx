import { Trash2 } from "lucide-react";
import type { Criterion } from "@/lib/signal/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";

type CriteriaRowProps = {
  criterion: Criterion;
  canRemove: boolean;
  onUpdate: (patch: Partial<Criterion>) => void;
  onRemove: () => void;
};

export function CriteriaRow({ criterion, canRemove, onUpdate, onRemove }: CriteriaRowProps) {
  return (
    <article className="panel-soft rounded-[28px] p-5">
      <div className="grid gap-5 xl:grid-cols-[1.1fr_0.9fr]">
        <div className="space-y-4">
          <div className="space-y-2">
            <label className="text-xs uppercase tracking-[0.2em] text-white/40">Criterion</label>
            <Input value={criterion.name} onChange={(event) => onUpdate({ name: event.target.value })} />
          </div>
          <div className="space-y-2">
            <label className="text-xs uppercase tracking-[0.2em] text-white/40">Description</label>
            <Textarea
              value={criterion.description}
              onChange={(event) => onUpdate({ description: event.target.value })}
              className="min-h-[96px]"
            />
          </div>
        </div>

        <div className="space-y-5">
          <div className="rounded-[24px] border border-white/8 bg-white/[0.03] p-4">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-xs uppercase tracking-[0.2em] text-white/40">Weight</p>
                <p className="mt-1 text-sm text-[var(--muted)]">How much this criterion should influence the ranking.</p>
              </div>
              <span className="display-font text-4xl text-[var(--text)]">{criterion.weight}</span>
            </div>
            <div className="mt-5">
              <Slider
                min={1}
                max={10}
                step={1}
                value={[criterion.weight]}
                onValueChange={([value]) => onUpdate({ weight: value })}
              />
            </div>
          </div>

          <div className="rounded-[24px] border border-white/8 bg-white/[0.03] p-4">
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="text-sm font-medium text-[var(--text)]">Hard constraint</p>
                <p className="mt-1 text-sm leading-6 text-[var(--muted)]">
                  Failing this threshold applies a penalty to the final score.
                </p>
              </div>
              <Switch
                checked={criterion.hardConstraint}
                onCheckedChange={(checked) =>
                  onUpdate({
                    hardConstraint: checked,
                    minThreshold: checked ? criterion.minThreshold ?? 6 : null,
                  })
                }
              />
            </div>
            <div className="mt-4 flex items-end gap-4">
              <div className="flex-1 space-y-2">
                <label className="text-xs uppercase tracking-[0.2em] text-white/40">Minimum threshold</label>
                <Input
                  type="number"
                  min={1}
                  max={10}
                  disabled={!criterion.hardConstraint}
                  value={criterion.minThreshold ?? 6}
                  onChange={(event) =>
                    onUpdate({
                      minThreshold: Number(event.target.value),
                    })
                  }
                />
              </div>
              <Button variant="ghost" size="icon" disabled={!canRemove} onClick={onRemove} aria-label={`Remove ${criterion.name}`}>
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </div>
      </div>
    </article>
  );
}


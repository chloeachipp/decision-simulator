import type { DimensionContribution } from "@/lib/signal/types";
import { cn, formatScore } from "@/lib/utils";

type DriverStackProps = {
  contributions: DimensionContribution[];
  limit?: number;
  mode?: "positive" | "mixed";
};

export function DriverStack({ contributions, limit = 4, mode = "mixed" }: DriverStackProps) {
  const visible = [...contributions].sort((left, right) => right.weightedContribution - left.weightedContribution).slice(0, limit);
  const max = visible[0]?.weightedContribution ?? 1;

  return (
    <div className="space-y-3">
      {visible.map((contribution, index) => (
        <div key={contribution.criterionId} className="space-y-1.5">
          <div className="flex items-center justify-between gap-3 text-sm">
            <div className="min-w-0">
              <p className="truncate text-[var(--text)]">{contribution.name}</p>
              <p className="text-xs text-[var(--muted)]">Score {contribution.score} × weight {contribution.weight}</p>
            </div>
            <span className="text-xs text-[var(--muted-strong)]">{formatScore(contribution.weightedContribution)}</span>
          </div>
          <div className="h-2 rounded-full bg-white/[0.05]">
            <div
              className={cn(
                "h-full rounded-full transition-all duration-300",
                mode === "positive"
                  ? "bg-[linear-gradient(90deg,rgba(142,167,157,0.95),rgba(214,225,216,0.92))]"
                  : index === visible.length - 1
                    ? "bg-[linear-gradient(90deg,rgba(200,160,120,0.82),rgba(210,157,105,0.92))]"
                    : "bg-[linear-gradient(90deg,rgba(142,167,157,0.95),rgba(214,225,216,0.92))]",
              )}
              style={{ width: `${Math.max((contribution.weightedContribution / max) * 100, 12)}%` }}
            />
          </div>
        </div>
      ))}
    </div>
  );
}


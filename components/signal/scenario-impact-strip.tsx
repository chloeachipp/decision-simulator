import { ArrowDownRight, ArrowRight, ArrowUpRight, Sparkles } from "lucide-react";
import type { ScenarioImpactSummary } from "@/lib/signal/types";
import { cn, formatScore } from "@/lib/utils";

type ScenarioImpactStripProps = {
  impact: ScenarioImpactSummary;
  comparisonLabel?: string | null;
};

export function ScenarioImpactStrip({ impact, comparisonLabel }: ScenarioImpactStripProps) {
  const topMoves = impact.optionImpacts.slice(0, 4);

  return (
    <section className="panel noise-sheen overflow-hidden rounded-[32px] p-5 lg:p-6">
      <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
        <div className="max-w-2xl">
          <div className="flex items-center gap-2 text-[11px] uppercase tracking-[0.24em] text-white/40">
            <Sparkles className="h-3.5 w-3.5" />
            Scenario impact
          </div>
          <h3 className="mt-3 text-2xl font-medium tracking-[-0.04em] text-[var(--text)]">{impact.headline}</h3>
          <p className="mt-3 text-sm leading-7 text-[var(--muted)]">
            {comparisonLabel ? `Against ${comparisonLabel}, ` : ""}
            {impact.detail}
          </p>
        </div>

        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {topMoves.map((move) => (
            <div key={move.optionId} className="hero-stat rounded-[24px] p-4">
              <div className="flex items-center justify-between gap-3">
                <span className="text-sm text-[var(--muted-strong)]">#{move.activeRank}</span>
                <span
                  className={cn(
                    "inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-medium",
                    move.movement === "up"
                      ? "bg-[rgba(142,167,157,0.16)] text-[var(--accent-strong)]"
                      : move.movement === "down"
                        ? "bg-[rgba(210,157,105,0.16)] text-[var(--warning)]"
                        : "bg-white/[0.06] text-[var(--muted-strong)]",
                  )}
                >
                  {move.movement === "up" ? <ArrowUpRight className="h-3.5 w-3.5" /> : null}
                  {move.movement === "down" ? <ArrowDownRight className="h-3.5 w-3.5" /> : null}
                  {move.movement === "steady" ? <ArrowRight className="h-3.5 w-3.5" /> : null}
                  {move.comparisonRank ? `${move.comparisonRank} -> ${move.activeRank}` : "new"}
                </span>
              </div>
              <p className="mt-3 text-base font-medium tracking-[-0.03em] text-[var(--text)]">{move.name}</p>
              <p className="mt-2 text-sm text-[var(--muted)]">
                Score delta {move.scoreDelta >= 0 ? "+" : ""}
                {formatScore(move.scoreDelta)}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}


import { motion } from "framer-motion";
import { Copy, MoveRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn, formatDate, formatScore } from "@/lib/utils";

type ScenarioChipProps = {
  name: string;
  updatedAt: string;
  leaderName: string;
  leaderScore: number;
  spread: number;
  isActive: boolean;
  isComparison: boolean;
  onSelect: () => void;
  onDuplicate: () => void;
  onUseAsComparison: () => void;
};

export function ScenarioChip({
  name,
  updatedAt,
  leaderName,
  leaderScore,
  spread,
  isActive,
  isComparison,
  onSelect,
  onDuplicate,
  onUseAsComparison,
}: ScenarioChipProps) {
  return (
    <motion.article
      whileHover={{ y: -2 }}
      className={cn(
        "panel-soft rounded-[28px] p-4 transition duration-200",
        isActive && "border-[rgba(142,167,157,0.28)] bg-[rgba(142,167,157,0.09)]",
      )}
    >
      <button className="w-full text-left" onClick={onSelect}>
        <div className="flex flex-wrap items-center gap-2">
          {isActive ? (
            <span className="rounded-full bg-[rgba(142,167,157,0.16)] px-2.5 py-1 text-[11px] font-medium text-[var(--accent-strong)]">
              Active
            </span>
          ) : null}
          {isComparison ? (
            <span className="rounded-full bg-white/[0.06] px-2.5 py-1 text-[11px] font-medium text-[var(--muted-strong)]">
              Comparison
            </span>
          ) : null}
        </div>
        <h3 className="mt-4 text-lg font-medium tracking-[-0.03em] text-[var(--text)]">{name}</h3>
        <p className="mt-2 text-sm text-[var(--muted)]">Leader: {leaderName}</p>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          <div className="rounded-[18px] border border-white/8 bg-white/[0.03] px-3 py-3">
            <p className="text-[11px] uppercase tracking-[0.2em] text-white/35">Lead score</p>
            <p className="mt-2 text-lg font-medium text-[var(--text)]">{formatScore(leaderScore)}</p>
          </div>
          <div className="rounded-[18px] border border-white/8 bg-white/[0.03] px-3 py-3">
            <p className="text-[11px] uppercase tracking-[0.2em] text-white/35">Spread</p>
            <p className="mt-2 text-lg font-medium text-[var(--text)]">{formatScore(spread)}</p>
          </div>
        </div>
        <p className="mt-3 text-xs uppercase tracking-[0.18em] text-white/35">{formatDate(updatedAt)}</p>
      </button>

      <div className="mt-4 flex flex-wrap gap-2">
        <Button variant="subtle" size="sm" onClick={onDuplicate}>
          <Copy className="h-3.5 w-3.5" />
          Duplicate
        </Button>
        <Button variant="ghost" size="sm" onClick={onUseAsComparison}>
          <MoveRight className="h-3.5 w-3.5" />
          Compare from here
        </Button>
      </div>
    </motion.article>
  );
}

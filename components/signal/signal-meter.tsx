import type { SignalIndicator } from "@/lib/signal/types";
import { cn } from "@/lib/utils";

const toneMap: Record<SignalIndicator["tone"], string> = {
  positive: "bg-[rgba(141,177,160,0.22)] text-[var(--accent-strong)]",
  neutral: "bg-white/[0.07] text-[var(--muted-strong)]",
  warning: "bg-[rgba(210,157,105,0.18)] text-[var(--warning)]",
  critical: "bg-[rgba(185,112,104,0.18)] text-[var(--danger)]",
};

const barToneMap: Record<SignalIndicator["tone"], string> = {
  positive: "bg-[linear-gradient(90deg,rgba(141,177,160,0.8),rgba(204,216,207,0.9))]",
  neutral: "bg-[linear-gradient(90deg,rgba(255,255,255,0.45),rgba(255,255,255,0.75))]",
  warning: "bg-[linear-gradient(90deg,rgba(210,157,105,0.75),rgba(232,183,129,0.88))]",
  critical: "bg-[linear-gradient(90deg,rgba(185,112,104,0.75),rgba(216,147,138,0.88))]",
};

type SignalMeterProps = {
  label: string;
  indicator: SignalIndicator;
  inverse?: boolean;
};

export function SignalMeter({ label, indicator, inverse = false }: SignalMeterProps) {
  const fill = inverse ? 100 - indicator.score : indicator.score;

  return (
    <div className="panel-soft rounded-[24px] p-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs uppercase tracking-[0.22em] text-white/40">{label}</p>
          <p className="mt-1 text-sm font-medium text-[var(--text)]">{indicator.label}</p>
        </div>
        <span className={cn("rounded-full px-2.5 py-1 text-[11px] font-medium", toneMap[indicator.tone])}>
          {Math.round(inverse ? 100 - indicator.score : indicator.score)}
        </span>
      </div>
      <div className="mt-4 h-2 rounded-full bg-white/[0.06]">
        <div
          className={cn("h-full rounded-full transition-all duration-300", barToneMap[indicator.tone])}
          style={{ width: `${Math.max(fill, 8)}%` }}
        />
      </div>
      <p className="mt-3 text-xs leading-5 text-[var(--muted)]">{indicator.detail}</p>
    </div>
  );
}


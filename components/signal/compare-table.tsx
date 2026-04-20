import type { Criterion, EvaluatedOption } from "@/lib/signal/types";
import { formatScore } from "@/lib/utils";

type CompareTableProps = {
  criteria: Criterion[];
  options: EvaluatedOption[];
};

export function CompareTable({ criteria, options }: CompareTableProps) {
  if (options.length < 2) {
    return (
      <div className="panel rounded-[30px] p-6">
        <p className="eyebrow">Compare</p>
        <h3 className="mt-3 text-2xl font-medium tracking-[-0.03em] text-[var(--text)]">Pick at least two options</h3>
        <p className="mt-3 max-w-xl text-sm leading-6 text-[var(--muted)]">
          Signal compares options side by side, showing where one plan pulls ahead or gives up ground criterion by criterion.
        </p>
      </div>
    );
  }

  return (
    <div className="panel overflow-hidden rounded-[34px]">
      <div className="border-b border-white/7 px-6 py-5">
        <p className="eyebrow">Compare</p>
        <h3 className="mt-3 text-2xl font-medium tracking-[-0.03em] text-[var(--text)]">Criterion-by-criterion pressure map</h3>
      </div>

      <div className="scrollbar-subtle overflow-x-auto">
        <table className="min-w-full text-left">
          <thead>
            <tr className="border-b border-white/7 text-xs uppercase tracking-[0.18em] text-white/40">
              <th className="px-6 py-4 font-medium">Criterion</th>
              {options.map((option) => (
                <th key={option.id} className="px-4 py-4 font-medium">
                  {option.name}
                </th>
              ))}
              <th className="px-4 py-4 font-medium">Spread</th>
            </tr>
          </thead>
          <tbody>
            {criteria.map((criterion) => {
              const scores = options.map((option) => option.scores[criterion.id] ?? 0);
              const best = Math.max(...scores);
              const spread = best - Math.min(...scores);

              return (
                <tr key={criterion.id} className="border-b border-white/6 align-top">
                  <td className="px-6 py-5">
                    <p className="text-sm font-medium text-[var(--text)]">{criterion.name}</p>
                    <p className="mt-1 text-xs text-[var(--muted)]">Weight {criterion.weight}</p>
                    <div className="mt-3 h-1.5 w-24 rounded-full bg-white/[0.06]">
                      <div
                        className="h-full rounded-full bg-[linear-gradient(90deg,rgba(142,167,157,0.92),rgba(214,225,216,0.92))]"
                        style={{ width: `${criterion.weight * 10}%` }}
                      />
                    </div>
                  </td>
                  {options.map((option) => {
                    const score = option.scores[criterion.id] ?? 0;
                    const isBest = score === best;
                    return (
                      <td key={option.id} className="px-4 py-5">
                        <div className="space-y-2">
                          <div className="flex items-center gap-3">
                            <span
                              className={`rounded-full px-3 py-1 text-sm font-medium ${
                                isBest ? "bg-[rgba(142,167,157,0.18)] text-[var(--accent-strong)]" : "bg-white/[0.05] text-[var(--muted-strong)]"
                              }`}
                            >
                              {score}
                            </span>
                            <span className="text-xs text-[var(--muted)]">
                              {isBest ? "leading" : `-${best - score}`}
                            </span>
                          </div>
                          <span
                            className={`block h-1.5 rounded-full ${
                              isBest
                                ? "bg-[linear-gradient(90deg,rgba(142,167,157,0.9),rgba(214,225,216,0.92))]"
                                : "bg-white/[0.12]"
                            }`}
                            style={{ width: `${Math.max(score * 10, 12)}%` }}
                          />
                        </div>
                      </td>
                    );
                  })}
                  <td className="px-4 py-5 text-sm text-[var(--muted-strong)]">
                    <div>{formatScore(spread)}</div>
                    <div className="mt-2 h-1.5 w-20 rounded-full bg-white/[0.05]">
                      <div
                        className="h-full rounded-full bg-[linear-gradient(90deg,rgba(200,160,120,0.85),rgba(210,157,105,0.92))]"
                        style={{ width: `${Math.max(spread * 10, 6)}%` }}
                      />
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

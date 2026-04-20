"use client";

import { useSyncExternalStore } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  PolarAngleAxis,
  PolarGrid,
  Radar,
  RadarChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { buildScenarioDelta } from "@/lib/signal/score";
import type { Criterion, EvaluatedOption, Scenario, ScenarioEvaluation } from "@/lib/signal/types";
import { formatScore } from "@/lib/utils";

const palette = ["#cfd9d1", "#8ea79d", "#d29d69", "#95aab4"];

function useChartsReady() {
  return useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );
}

function ChartPlaceholder({ label }: { label: string }) {
  return (
    <div className="flex h-full items-center justify-center rounded-[24px] border border-dashed border-white/10 bg-white/[0.02] text-center">
      <div>
        <p className="text-base font-medium text-[var(--text)]">{label}</p>
        <p className="mt-2 text-sm leading-6 text-[var(--muted)]">Charts appear as soon as the workspace is interactive.</p>
      </div>
    </div>
  );
}

function ChartTooltip({
  active,
  payload,
  label,
}: {
  active?: boolean;
  payload?: Array<{ name?: string; value?: number; color?: string }>;
  label?: string;
}) {
  if (!active || !payload?.length) return null;

  return (
    <div className="chart-tooltip rounded-[22px] px-4 py-3">
      <p className="text-sm font-medium text-[var(--text)]">{label}</p>
      <div className="mt-2 space-y-1.5">
        {payload.map((entry) => (
          <div key={entry.name} className="flex items-center justify-between gap-6 text-xs text-[var(--muted)]">
            <span>{entry.name}</span>
            <span style={{ color: entry.color ?? "var(--text)" }}>{formatScore(entry.value ?? 0)}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

export function TradeoffCharts({
  criteria,
  evaluation,
}: {
  criteria: Criterion[];
  evaluation: ScenarioEvaluation;
}) {
  const chartsReady = useChartsReady();
  const featuredOptions = evaluation.rankedOptions.slice(0, 3);
  const radarData = criteria.map((criterion) => ({
    criterion: criterion.name,
    ...Object.fromEntries(featuredOptions.map((option) => [option.name, option.scores[criterion.id] ?? 0])),
  }));

  return (
    <div className="grid gap-6 xl:grid-cols-2">
      <Card className="rounded-[30px]">
        <CardHeader>
          <p className="eyebrow">Results</p>
          <CardTitle>Weighted totals</CardTitle>
        </CardHeader>
        <CardContent className="h-[320px]">
          {chartsReady ? (
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={evaluation.scoreDistribution} layout="vertical" margin={{ left: 8, right: 8 }}>
                <CartesianGrid stroke="rgba(255,255,255,0.06)" horizontal={false} />
                <XAxis type="number" domain={[0, 100]} tick={{ fill: "rgba(255,255,255,0.4)", fontSize: 12 }} axisLine={false} tickLine={false} />
                <YAxis
                  type="category"
                  dataKey="name"
                  width={110}
                  tick={{ fill: "rgba(243,239,230,0.82)", fontSize: 12 }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip cursor={{ fill: "rgba(255,255,255,0.03)" }} content={<ChartTooltip />} />
                <Bar dataKey="score" radius={[0, 12, 12, 0]}>
                  {evaluation.scoreDistribution.map((entry, index) => (
                    <Cell key={entry.name} fill={palette[index % palette.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <ChartPlaceholder label="Preparing weighted score view" />
          )}
        </CardContent>
      </Card>

      <Card className="rounded-[30px]">
        <CardHeader>
          <p className="eyebrow">Priority mix</p>
          <CardTitle>Weight distribution</CardTitle>
        </CardHeader>
        <CardContent className="h-[320px]">
          {chartsReady ? (
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={evaluation.weightDistribution} margin={{ left: 0, right: 8 }}>
                <CartesianGrid stroke="rgba(255,255,255,0.05)" vertical={false} />
                <XAxis
                  dataKey="name"
                  tick={{ fill: "rgba(255,255,255,0.42)", fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                  interval={0}
                  angle={-18}
                  textAnchor="end"
                  height={70}
                />
                <YAxis tick={{ fill: "rgba(255,255,255,0.4)", fontSize: 12 }} axisLine={false} tickLine={false} />
                <Tooltip content={<ChartTooltip />} />
                <Bar dataKey="weight" radius={[12, 12, 0, 0]} fill="#8ea79d" />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <ChartPlaceholder label="Preparing weight distribution view" />
          )}
        </CardContent>
      </Card>

      <Card className="rounded-[30px] xl:col-span-2">
        <CardHeader>
          <p className="eyebrow">Tradeoff map</p>
          <CardTitle>Shape of the leading options</CardTitle>
        </CardHeader>
        <CardContent className="h-[360px]">
          {chartsReady ? (
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart data={radarData}>
                <PolarGrid stroke="rgba(255,255,255,0.08)" />
                <PolarAngleAxis dataKey="criterion" tick={{ fill: "rgba(243,239,230,0.78)", fontSize: 12 }} />
                <Tooltip content={<ChartTooltip />} />
                <Legend wrapperStyle={{ color: "rgba(255,255,255,0.68)", fontSize: 12 }} />
                {featuredOptions.map((option, index) => (
                  <Radar
                    key={option.id}
                    name={option.name}
                    dataKey={option.name}
                    stroke={palette[index % palette.length]}
                    fill={palette[index % palette.length]}
                    fillOpacity={0.16}
                    strokeWidth={2}
                  />
                ))}
              </RadarChart>
            </ResponsiveContainer>
          ) : (
            <ChartPlaceholder label="Preparing tradeoff radar" />
          )}
        </CardContent>
      </Card>
    </div>
  );
}

export function ComparisonRadarChart({
  criteria,
  options,
}: {
  criteria: Criterion[];
  options: EvaluatedOption[];
}) {
  const chartsReady = useChartsReady();
  const radarData = criteria.map((criterion) => ({
    criterion: criterion.name,
    ...Object.fromEntries(options.map((option) => [option.name, option.scores[criterion.id] ?? 0])),
  }));

  return (
    <Card className="rounded-[30px]">
        <CardHeader>
          <p className="eyebrow">Shared view</p>
          <CardTitle>Tradeoff radar</CardTitle>
        </CardHeader>
        <CardContent className="h-[420px]">
          {chartsReady ? (
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart data={radarData}>
                <PolarGrid stroke="rgba(255,255,255,0.08)" />
                <PolarAngleAxis dataKey="criterion" tick={{ fill: "rgba(243,239,230,0.78)", fontSize: 11 }} />
                <Tooltip content={<ChartTooltip />} />
                <Legend wrapperStyle={{ color: "rgba(255,255,255,0.68)", fontSize: 12 }} />
                {options.map((option, index) => (
                  <Radar
                    key={option.id}
                    name={option.name}
                    dataKey={option.name}
                    stroke={palette[index % palette.length]}
                    fill={palette[index % palette.length]}
                    fillOpacity={0.14}
                    strokeWidth={2}
                  />
                ))}
              </RadarChart>
            </ResponsiveContainer>
          ) : (
            <ChartPlaceholder label="Preparing comparison radar" />
          )}
        </CardContent>
      </Card>
  );
}

export function ScenarioDeltaChart({
  activeScenario,
  comparisonScenario,
}: {
  activeScenario: Scenario;
  comparisonScenario: Scenario | null;
}) {
  const chartsReady = useChartsReady();
  const data = buildScenarioDelta(activeScenario, comparisonScenario);

  return (
    <Card className="rounded-[30px]">
      <CardHeader>
        <p className="eyebrow">Scenario delta</p>
        <CardTitle>How rankings shift</CardTitle>
      </CardHeader>
      <CardContent className="h-[360px]">
        {comparisonScenario ? (
          chartsReady ? (
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data} margin={{ left: 0, right: 8 }}>
                <CartesianGrid stroke="rgba(255,255,255,0.05)" vertical={false} />
                <XAxis
                  dataKey="name"
                  tick={{ fill: "rgba(255,255,255,0.42)", fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                  interval={0}
                  angle={-15}
                  textAnchor="end"
                  height={64}
                />
                <YAxis tick={{ fill: "rgba(255,255,255,0.4)", fontSize: 12 }} axisLine={false} tickLine={false} />
                <Tooltip content={<ChartTooltip />} />
                <Legend wrapperStyle={{ color: "rgba(255,255,255,0.68)", fontSize: 12 }} />
                <Bar dataKey="comparison" fill="rgba(255,255,255,0.25)" radius={[10, 10, 0, 0]} name={comparisonScenario.name} />
                <Bar dataKey="active" fill="#8ea79d" radius={[10, 10, 0, 0]} name={activeScenario.name} />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <ChartPlaceholder label="Preparing scenario delta view" />
          )
        ) : (
          <div className="flex h-full items-center justify-center rounded-[24px] border border-dashed border-white/10 bg-white/[0.02] text-center">
            <div>
              <p className="text-lg font-medium text-[var(--text)]">No comparison scenario selected</p>
              <p className="mt-3 max-w-sm text-sm leading-6 text-[var(--muted)]">
                Pick another scenario to see how each option moves when the decision frame changes.
              </p>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

"use client";

import { useDeferredValue, useEffect, useState } from "react";
import { AlertCircle, BrainCircuit, LoaderCircle, Orbit } from "lucide-react";
import { cn } from "@/lib/utils";
import type { AiInsightRequest, AiInsightResponse } from "@/lib/ai/types";

type AiInsightCardProps = {
  eyebrow?: string;
  title: string;
  request: AiInsightRequest | null;
  className?: string;
};

const insightCache = new Map<string, AiInsightResponse>();

function statusLabel(response: AiInsightResponse | null, loading: boolean) {
  if (loading) return { label: "Refreshing", icon: LoaderCircle, tone: "neutral" as const };
  if (!response) return { label: "Unavailable", icon: AlertCircle, tone: "warning" as const };
  if (response.status === "success") {
    return {
      label: response.provider === "anthropic" ? "Anthropic" : "OpenAI",
      icon: BrainCircuit,
      tone: "positive" as const,
    };
  }
  if (response.status === "no_provider") {
    return { label: "Local read", icon: Orbit, tone: "neutral" as const };
  }
  if (response.status === "fallback") {
    return { label: "Fallback", icon: Orbit, tone: "neutral" as const };
  }

  return { label: "Unavailable", icon: AlertCircle, tone: "warning" as const };
}

export function AiInsightCard({ eyebrow, title, request, className }: AiInsightCardProps) {
  const requestKey = request ? JSON.stringify(request) : null;
  const deferredRequestKey = useDeferredValue(requestKey);
  const [responseState, setResponseState] = useState<{ key: string; data: AiInsightResponse } | null>(null);
  const [loading, setLoading] = useState(false);
  const [networkError, setNetworkError] = useState<string | null>(null);
  const resolvedResponse = deferredRequestKey
    ? responseState?.key === deferredRequestKey
      ? responseState.data
      : insightCache.get(deferredRequestKey) ?? null
    : null;
  const resolvedLoading = deferredRequestKey ? loading : false;
  const resolvedNetworkError = deferredRequestKey ? networkError : null;
  const shouldShowPending = Boolean(deferredRequestKey && !resolvedResponse && !resolvedNetworkError);

  useEffect(() => {
    if (!deferredRequestKey || !request) {
      return;
    }

    const cached = insightCache.get(deferredRequestKey);
    if (cached) {
      return;
    }

    const controller = new AbortController();
    const timeout = window.setTimeout(async () => {
      setLoading(true);
      setNetworkError(null);

      try {
        const apiResponse = await fetch("/api/ai/insight", {
          method: "POST",
          cache: "no-store",
          headers: {
            "Content-Type": "application/json",
          },
          body: deferredRequestKey,
          signal: controller.signal,
        });

        const data = (await apiResponse.json()) as AiInsightResponse;
        insightCache.set(deferredRequestKey, data);
        setResponseState({ key: deferredRequestKey, data });
      } catch {
        if (!controller.signal.aborted) {
          setNetworkError("Signal could not reach the insight service right now.");
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }, 260);

    return () => {
      controller.abort();
      window.clearTimeout(timeout);
    };
  }, [deferredRequestKey, request]);

  const status = statusLabel(resolvedResponse, resolvedLoading || shouldShowPending);
  const StatusIcon = status.icon;

  return (
    <section className={cn("panel-soft rounded-[28px] p-4", className)}>
      <div className="flex items-start justify-between gap-4">
        <div>
          {eyebrow ? <p className="eyebrow">{eyebrow}</p> : null}
          <h3 className="mt-2 text-lg font-medium tracking-[-0.03em] text-[var(--text)]">{title}</h3>
        </div>
        <span
          className={cn(
            "inline-flex items-center gap-2 rounded-full px-2.5 py-1 text-[11px] font-medium",
            status.tone === "positive"
              ? "bg-[rgba(142,167,157,0.16)] text-[var(--accent-strong)]"
              : status.tone === "warning"
                ? "bg-[rgba(210,157,105,0.16)] text-[var(--warning)]"
                : "bg-white/[0.06] text-[var(--muted-strong)]",
          )}
        >
          <StatusIcon className={cn("h-3.5 w-3.5", loading && "animate-spin")} />
          {status.label}
        </span>
      </div>

      {shouldShowPending ? (
        <div className="mt-5 space-y-3">
          <div className="h-4 w-2/3 animate-pulse rounded-full bg-white/[0.06]" />
          <div className="h-4 w-full animate-pulse rounded-full bg-white/[0.05]" />
          <div className="h-4 w-5/6 animate-pulse rounded-full bg-white/[0.05]" />
        </div>
      ) : resolvedNetworkError && !resolvedResponse ? (
        <div className="mt-5 rounded-[22px] border border-white/8 bg-white/[0.03] p-4">
          <p className="text-sm font-medium text-[var(--text)]">Insight unavailable</p>
          <p className="mt-2 text-sm leading-6 text-[var(--muted)]">{resolvedNetworkError}</p>
        </div>
      ) : resolvedResponse ? (
        <div className="mt-5 space-y-4">
          <div>
            <p className="text-base font-medium tracking-[-0.03em] text-[var(--text)]">{resolvedResponse.insight.title}</p>
            <p className="mt-2 text-sm leading-7 text-[var(--muted)]">{resolvedResponse.insight.summary}</p>
            {resolvedResponse.message ? <p className="mt-2 text-xs leading-6 text-white/42">{resolvedResponse.message}</p> : null}
          </div>

          {resolvedResponse.insight.keyDrivers.length > 0 ? (
            <div>
              <p className="text-[11px] uppercase tracking-[0.22em] text-white/35">Key drivers</p>
              <div className="mt-3 flex flex-wrap gap-2">
                {resolvedResponse.insight.keyDrivers.map((driver) => (
                  <span
                    key={driver}
                    className="rounded-full border border-white/8 bg-white/[0.03] px-3 py-1 text-xs text-[var(--muted-strong)]"
                  >
                    {driver}
                  </span>
                ))}
              </div>
            </div>
          ) : null}

          {resolvedResponse.insight.risks.length > 0 ? (
            <div>
              <p className="text-[11px] uppercase tracking-[0.22em] text-white/35">Watchouts</p>
              <ul className="mt-3 space-y-2">
                {resolvedResponse.insight.risks.map((risk) => (
                  <li key={risk} className="text-sm leading-6 text-[var(--muted)]">
                    {risk}
                  </li>
                ))}
              </ul>
            </div>
          ) : null}

          <div className="rounded-[22px] border border-white/8 bg-white/[0.03] p-4">
            <p className="text-[11px] uppercase tracking-[0.22em] text-white/35">Recommendation</p>
            <p className="mt-2 text-sm leading-6 text-[var(--muted-strong)]">{resolvedResponse.insight.recommendation}</p>
          </div>

          {resolvedResponse.insight.changedFactors.length > 0 ? (
            <div>
              <p className="text-[11px] uppercase tracking-[0.22em] text-white/35">Changed factors</p>
              <div className="mt-3 flex flex-wrap gap-2">
                {resolvedResponse.insight.changedFactors.map((factor) => (
                  <span
                    key={factor}
                    className="rounded-full bg-[rgba(200,160,120,0.14)] px-3 py-1 text-xs text-[var(--warning)]"
                  >
                    {factor}
                  </span>
                ))}
              </div>
            </div>
          ) : null}
        </div>
      ) : (
        <div className="mt-5 rounded-[22px] border border-white/8 bg-white/[0.03] p-4">
          <p className="text-sm font-medium text-[var(--text)]">Insight unavailable</p>
          <p className="mt-2 text-sm leading-6 text-[var(--muted)]">
            Signal needs a valid scenario snapshot before it can render this read.
          </p>
        </div>
      )}
    </section>
  );
}

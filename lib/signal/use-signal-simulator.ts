"use client";

import { startTransition, useEffect, useEffectEvent, useState } from "react";
import { cloneScenario, createBlankCriterion, createBlankOption, createDefaultScenarios } from "@/lib/signal/default-data";
import { describeScenarioChanges } from "@/lib/signal/changes";
import { createId } from "@/lib/utils";
import type { ChangeInsight, Scenario, SignalView } from "@/lib/signal/types";

const STORAGE_KEY = "signal-simulator-state";

type StoredState = {
  activeScenarioId: string;
  comparisonScenarioId: string | null;
  activeView: SignalView;
  selectedCompareIds: string[];
  scenarios: Scenario[];
};

type SimulatorState = StoredState & {
  changeInsights: ChangeInsight[];
  hydrated: boolean;
};

function createInitialState(): SimulatorState {
  const scenarios = createDefaultScenarios();
  const activeScenario = scenarios[0];

  return {
    activeScenarioId: activeScenario.id,
    comparisonScenarioId: scenarios[1]?.id ?? null,
    activeView: "overview",
    selectedCompareIds: activeScenario.options.slice(0, 2).map((option) => option.id),
    scenarios,
    changeInsights: [
      {
        id: createId("change"),
        tone: "neutral",
        title: "Sample scenarios are ready",
        detail: "Start with the baseline, then duplicate a scenario to test how the ranking changes under new priorities.",
      },
    ],
    hydrated: false,
  };
}

function reconcileCompareSelection(scenario: Scenario, ids: string[]) {
  const valid = ids.filter((id) => scenario.options.some((option) => option.id === id));
  if (valid.length >= 2 || scenario.options.length < 2) return valid;

  return scenario.options.slice(0, 2).map((option) => option.id);
}

function parseStoredState(value: string | null): StoredState | null {
  if (!value) return null;

  try {
    const parsed = JSON.parse(value) as StoredState;
    if (!Array.isArray(parsed.scenarios) || !parsed.activeScenarioId || !parsed.activeView) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export function useSignalSimulator() {
  const [state, setState] = useState<SimulatorState>(() => createInitialState());

  useEffect(() => {
    const parsed = parseStoredState(window.localStorage.getItem(STORAGE_KEY));
    // localStorage is an external source, so we hydrate from it once on mount.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setState((current) => ({
      ...(parsed
        ? (() => {
            const activeScenario =
              parsed.scenarios.find((scenario) => scenario.id === parsed.activeScenarioId) ?? parsed.scenarios[0];

            if (!activeScenario) {
              return { ...current, hydrated: true };
            }

            return {
              ...current,
              ...parsed,
              activeScenarioId: activeScenario.id,
              comparisonScenarioId:
                parsed.comparisonScenarioId && parsed.scenarios.some((scenario) => scenario.id === parsed.comparisonScenarioId)
                  ? parsed.comparisonScenarioId
                  : parsed.scenarios[1]?.id ?? null,
              selectedCompareIds: reconcileCompareSelection(activeScenario, parsed.selectedCompareIds ?? []),
              hydrated: true,
            };
          })()
        : { ...current, hydrated: true }),
    }));
  }, []);

  const persistState = useEffectEvent((snapshot: SimulatorState) => {
    const storedState: StoredState = {
      activeScenarioId: snapshot.activeScenarioId,
      comparisonScenarioId: snapshot.comparisonScenarioId,
      activeView: snapshot.activeView,
      selectedCompareIds: snapshot.selectedCompareIds,
      scenarios: snapshot.scenarios,
    };

    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(storedState));
  });

  useEffect(() => {
    if (!state.hydrated) return;
    persistState(state);
  }, [state]);

  const activeScenario =
    state.scenarios.find((scenario) => scenario.id === state.activeScenarioId) ?? state.scenarios[0] ?? null;
  const comparisonScenario =
    state.scenarios.find((scenario) => scenario.id === state.comparisonScenarioId) ?? null;

  const mutateActiveScenario = (
    mutator: (scenario: Scenario) => void,
    fallback: Pick<ChangeInsight, "tone" | "title" | "detail">,
  ) => {
    setState((current) => {
      const currentScenario =
        current.scenarios.find((scenario) => scenario.id === current.activeScenarioId) ?? current.scenarios[0];
      if (!currentScenario) return current;

      const before = structuredClone(currentScenario);
      const nextScenario = structuredClone(currentScenario);

      mutator(nextScenario);
      nextScenario.lastUpdated = new Date().toISOString();

      const nextScenarios = current.scenarios.map((scenario) =>
        scenario.id === nextScenario.id ? nextScenario : scenario,
      );
      const nextCompareIds = reconcileCompareSelection(nextScenario, current.selectedCompareIds);
      const changes = describeScenarioChanges(before, nextScenario);

      return {
        ...current,
        scenarios: nextScenarios,
        selectedCompareIds: nextCompareIds,
        changeInsights:
          changes.length > 0
            ? changes
            : [
                {
                  id: createId("change"),
                  ...fallback,
                },
              ],
      };
    });
  };

  return {
    ...state,
    activeScenario,
    comparisonScenario,
    setView(view: SignalView) {
      startTransition(() => {
        setState((current) => ({ ...current, activeView: view }));
      });
    },
    setActiveScenario(id: string) {
      startTransition(() => {
        setState((current) => {
          const nextScenario = current.scenarios.find((scenario) => scenario.id === id) ?? current.scenarios[0];
          if (!nextScenario) return current;

          return {
            ...current,
            activeScenarioId: nextScenario.id,
            selectedCompareIds: reconcileCompareSelection(nextScenario, current.selectedCompareIds),
          };
        });
      });
    },
    setComparisonScenario(id: string | null) {
      startTransition(() => {
        setState((current) => ({ ...current, comparisonScenarioId: id }));
      });
    },
    setCompareSelection(ids: string[]) {
      setState((current) => {
        const scenario =
          current.scenarios.find((entry) => entry.id === current.activeScenarioId) ?? current.scenarios[0];
        if (!scenario) return current;

        return {
          ...current,
          selectedCompareIds: reconcileCompareSelection(scenario, ids),
        };
      });
    },
    updateScenarioMeta(patch: Partial<Pick<Scenario, "name" | "decision" | "description">>) {
      mutateActiveScenario(
        (scenario) => {
          Object.assign(scenario, patch);
        },
        {
          tone: "neutral",
          title: "Scenario details updated",
          detail: "The framing changed, but the ranking stayed structurally similar.",
        },
      );
    },
    addCriterion() {
      mutateActiveScenario(
        (scenario) => {
          const criterion = createBlankCriterion(scenario.criteria.length + 1);
          scenario.criteria.push(criterion);
          scenario.options = scenario.options.map((option) => ({
            ...option,
            scores: {
              ...option.scores,
              [criterion.id]: 5,
            },
          }));
        },
        {
          tone: "neutral",
          title: "A new criterion was added",
          detail: "Every option starts at a neutral score until you sharpen the tradeoff.",
        },
      );
    },
    updateCriterion(criterionId: string, patch: Partial<Scenario["criteria"][number]>) {
      mutateActiveScenario(
        (scenario) => {
          scenario.criteria = scenario.criteria.map((criterion) =>
            criterion.id === criterionId
              ? {
                  ...criterion,
                  ...patch,
                  minThreshold:
                    patch.hardConstraint === false
                      ? null
                      : patch.minThreshold === undefined
                        ? criterion.minThreshold
                        : patch.minThreshold,
                }
              : criterion,
          );
        },
        {
          tone: "neutral",
          title: "Criterion updated",
          detail: "The score model has a new emphasis.",
        },
      );
    },
    removeCriterion(criterionId: string) {
      mutateActiveScenario(
        (scenario) => {
          scenario.criteria = scenario.criteria.filter((criterion) => criterion.id !== criterionId);
          scenario.options = scenario.options.map((option) => {
            const nextScores = { ...option.scores };
            delete nextScores[criterionId];
            return { ...option, scores: nextScores };
          });
        },
        {
          tone: "warning",
          title: "A criterion was removed",
          detail: "The ranking just lost one of its decision lenses.",
        },
      );
    },
    addOption() {
      mutateActiveScenario(
        (scenario) => {
          scenario.options.push(createBlankOption(scenario.criteria, scenario.options.length + 1));
        },
        {
          tone: "neutral",
          title: "A new option joined the set",
          detail: "Score it against each criterion to see where it lands.",
        },
      );
    },
    updateOption(optionId: string, patch: Partial<Scenario["options"][number]>) {
      mutateActiveScenario(
        (scenario) => {
          scenario.options = scenario.options.map((option) =>
            option.id === optionId
              ? {
                  ...option,
                  ...patch,
                }
              : option,
          );
        },
        {
          tone: "neutral",
          title: "Option updated",
          detail: "The scenario has new context, but no major movement yet.",
        },
      );
    },
    updateOptionScore(optionId: string, criterionId: string, score: number) {
      mutateActiveScenario(
        (scenario) => {
          scenario.options = scenario.options.map((option) =>
            option.id === optionId
              ? {
                  ...option,
                  scores: {
                    ...option.scores,
                    [criterionId]: score,
                  },
                }
              : option,
          );
        },
        {
          tone: "neutral",
          title: "Scores adjusted",
          detail: "The ranking is rebalancing around the new signal.",
        },
      );
    },
    removeOption(optionId: string) {
      mutateActiveScenario(
        (scenario) => {
          scenario.options = scenario.options.filter((option) => option.id !== optionId);
        },
        {
          tone: "warning",
          title: "An option was removed",
          detail: "The comparison set is tighter now.",
        },
      );
    },
    duplicateScenario(id?: string) {
      setState((current) => {
        const source =
          current.scenarios.find((scenario) => scenario.id === (id ?? current.activeScenarioId)) ??
          current.scenarios[0];
        if (!source) return current;

        const duplicate = cloneScenario(source, `${source.name} variant`);
        return {
          ...current,
          scenarios: [duplicate, ...current.scenarios],
          activeScenarioId: duplicate.id,
          activeView: "scenarios",
          selectedCompareIds: reconcileCompareSelection(duplicate, duplicate.options.slice(0, 2).map((option) => option.id)),
          comparisonScenarioId: source.id,
          changeInsights: [
            {
              id: createId("change"),
              tone: "positive",
              title: `${duplicate.name} created`,
              detail: "This scenario is a live copy, so you can push weights and constraints without losing the original.",
            },
          ],
        };
      });
    },
    resetToSamples() {
      const nextState = createInitialState();
      setState({
        ...nextState,
        hydrated: true,
      });
    },
  };
}

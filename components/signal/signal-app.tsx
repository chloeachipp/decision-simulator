"use client";

import { AnimatePresence, MotionConfig, motion } from "framer-motion";
import { useEffect, useState, useSyncExternalStore } from "react";
import { AppShell } from "@/components/signal/app-shell";
import { CompareView } from "@/components/signal/compare-view";
import { CriteriaView } from "@/components/signal/criteria-view";
import { IntroOverlay } from "@/components/signal/intro-overlay";
import { LoadingWorkspace } from "@/components/signal/loading-workspace";
import { OptionsView } from "@/components/signal/options-view";
import { OverviewView } from "@/components/signal/overview-view";
import { ScenariosView } from "@/components/signal/scenarios-view";
import { evaluateScenario } from "@/lib/signal/score";
import { useSignalSimulator } from "@/lib/signal/use-signal-simulator";

const INTRO_STORAGE_KEY = "signal-intro-dismissed";

function subscribeToStorage(callback: () => void) {
  window.addEventListener("storage", callback);
  return () => window.removeEventListener("storage", callback);
}

function getIntroSnapshot() {
  return window.localStorage.getItem(INTRO_STORAGE_KEY) === "true";
}

export function SignalApp() {
  const simulator = useSignalSimulator();
  const [introDismissed, setIntroDismissed] = useState(false);
  const introSeen = useSyncExternalStore(subscribeToStorage, getIntroSnapshot, () => true);
  const activeScenario = simulator.activeScenario;
  const introOpen = simulator.hydrated && !introSeen && !introDismissed;

  useEffect(() => {
    document.body.style.overflow = introOpen ? "hidden" : "";

    return () => {
      document.body.style.overflow = "";
    };
  }, [introOpen]);

  if (!simulator.hydrated || !activeScenario) {
    return <LoadingWorkspace />;
  }

  const evaluation = evaluateScenario(activeScenario);

  const dismissIntro = () => {
    window.localStorage.setItem(INTRO_STORAGE_KEY, "true");
    setIntroDismissed(true);
  };

  return (
    <MotionConfig reducedMotion="user">
      <IntroOverlay open={introOpen} onDismiss={dismissIntro} />
      <AppShell
        activeView={simulator.activeView}
        onViewChange={simulator.setView}
        onDuplicateScenario={() => simulator.duplicateScenario()}
        activeScenario={activeScenario}
        evaluation={evaluation}
        comparisonScenario={simulator.comparisonScenario}
        changeInsights={simulator.changeInsights}
      >
        <AnimatePresence mode="wait">
          <motion.div
            key={`${simulator.activeView}-${activeScenario.id}`}
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.28, ease: "easeOut" }}
          >
            {simulator.activeView === "overview" ? (
              <OverviewView
                activeScenario={activeScenario}
                evaluation={evaluation}
                comparisonScenario={simulator.comparisonScenario}
              />
            ) : null}

            {simulator.activeView === "criteria" ? (
              <CriteriaView
                activeScenario={activeScenario}
                evaluation={evaluation}
                onAddCriterion={simulator.addCriterion}
                onUpdateCriterion={simulator.updateCriterion}
                onRemoveCriterion={simulator.removeCriterion}
              />
            ) : null}

            {simulator.activeView === "options" ? (
              <OptionsView
                activeScenario={activeScenario}
                evaluation={evaluation}
                onAddOption={simulator.addOption}
                onUpdateOption={simulator.updateOption}
                onUpdateOptionScore={simulator.updateOptionScore}
                onRemoveOption={simulator.removeOption}
              />
            ) : null}

            {simulator.activeView === "compare" ? (
              <CompareView
                activeScenario={activeScenario}
                evaluation={evaluation}
                comparisonScenario={simulator.comparisonScenario}
                selectedCompareIds={simulator.selectedCompareIds}
                onSetCompareSelection={simulator.setCompareSelection}
              />
            ) : null}

            {simulator.activeView === "scenarios" ? (
              <ScenariosView
                scenarios={simulator.scenarios}
                activeScenario={activeScenario}
                activeEvaluation={evaluation}
                activeScenarioId={simulator.activeScenarioId}
                comparisonScenarioId={simulator.comparisonScenarioId}
                onSelectScenario={simulator.setActiveScenario}
                onSetComparisonScenario={simulator.setComparisonScenario}
                onDuplicateScenario={simulator.duplicateScenario}
                onUpdateScenarioMeta={simulator.updateScenarioMeta}
                onResetToSamples={simulator.resetToSamples}
              />
            ) : null}
          </motion.div>
        </AnimatePresence>
      </AppShell>
    </MotionConfig>
  );
}

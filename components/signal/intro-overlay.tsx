"use client";

import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, Orbit, SlidersHorizontal, Sparkles, Target } from "lucide-react";
import { Button } from "@/components/ui/button";

type IntroOverlayProps = {
  open: boolean;
  onDismiss: () => void;
};

const featureLines = [
  "Tune weighted criteria in real time",
  "Watch rankings shift across scenarios",
  "Read tradeoffs without leaving the canvas",
];

export function IntroOverlay({ open, onDismiss }: IntroOverlayProps) {
  return (
    <AnimatePresence>
      {open ? (
        <motion.div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[rgba(4,5,5,0.82)] p-4 backdrop-blur-2xl"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <motion.div
            initial={{ opacity: 0, y: 24, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -12, scale: 0.98 }}
            transition={{ duration: 0.28, ease: "easeOut" }}
            className="panel noise-sheen relative w-full max-w-5xl overflow-hidden rounded-[40px] p-6 lg:p-10"
          >
            <div className="grid gap-8 lg:grid-cols-[1.15fr_0.85fr]">
              <div>
                <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-3 py-2 text-[11px] uppercase tracking-[0.24em] text-white/45">
                  <Target className="h-3.5 w-3.5" />
                  Signal
                </div>
                <h1 className="display-font mt-6 text-[3.4rem] leading-[0.94] text-[var(--text)] sm:text-[4.7rem]">
                  A decision studio for high-stakes launch choices.
                </h1>
                <p className="mt-5 max-w-2xl text-base leading-8 text-[var(--muted)]">
                  Not another scorecard. Signal is built to pressure-test strategic options, expose weak assumptions,
                  and make tradeoffs legible while the team is still deciding.
                </p>
                <div className="mt-8 flex flex-wrap gap-3">
                  <Button size="lg" onClick={onDismiss}>
                    Enter the studio
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                  <Button size="lg" variant="outline" onClick={onDismiss}>
                    Explore sample launch case
                  </Button>
                </div>
              </div>

              <div className="grid gap-4">
                <div className="hero-stat rounded-[30px] p-5">
                  <div className="flex items-center gap-3 text-sm text-[var(--muted-strong)]">
                    <Orbit className="h-4 w-4" />
                    Simulation-led workspace
                  </div>
                  <p className="mt-4 text-sm leading-7 text-[var(--muted)]">
                    Built for product, strategy, and launch teams who need to explore how priorities change the answer,
                    not just record a final score.
                  </p>
                </div>
                <div className="hero-stat rounded-[30px] p-5">
                  <div className="flex items-center gap-3 text-sm text-[var(--muted-strong)]">
                    <SlidersHorizontal className="h-4 w-4" />
                    What makes it different
                  </div>
                  <div className="mt-4 space-y-3">
                    {featureLines.map((line) => (
                      <div key={line} className="flex items-center gap-3 text-sm text-[var(--muted)]">
                        <span className="signal-dot" />
                        {line}
                      </div>
                    ))}
                  </div>
                </div>
                <div className="rounded-[30px] border border-white/8 bg-[linear-gradient(135deg,rgba(142,167,157,0.14),rgba(255,255,255,0.03))] p-5">
                  <div className="flex items-center gap-3 text-sm text-[var(--accent-strong)]">
                    <Sparkles className="h-4 w-4" />
                    Portfolio concept
                  </div>
                  <p className="mt-4 text-sm leading-7 text-[var(--muted)]">
                    Calm, editorial, and systems-minded. The interface is designed to feel like a serious planning tool,
                    not a generic admin surface.
                  </p>
                </div>
              </div>
            </div>
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}


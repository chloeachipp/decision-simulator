"use client";

import { AnimatePresence, motion } from "framer-motion";
import { ChevronDown } from "lucide-react";
import { useState } from "react";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

type CollapsiblePanelProps = {
  title: string;
  eyebrow?: string;
  defaultOpen?: boolean;
  className?: string;
  children: ReactNode;
};

export function CollapsiblePanel({
  title,
  eyebrow,
  defaultOpen = true,
  className,
  children,
}: CollapsiblePanelProps) {
  const [open, setOpen] = useState(defaultOpen);

  return (
    <section className={cn("panel-soft overflow-hidden rounded-[30px]", className)}>
      <button
        className="focus-ring flex w-full items-center justify-between gap-4 px-5 py-4 text-left"
        onClick={() => setOpen((current) => !current)}
      >
        <div>
          {eyebrow ? <p className="eyebrow">{eyebrow}</p> : null}
          <h3 className="mt-2 text-lg font-medium tracking-[-0.03em] text-[var(--text)]">{title}</h3>
        </div>
        <motion.span animate={{ rotate: open ? 0 : -90 }} transition={{ duration: 0.2, ease: "easeOut" }}>
          <ChevronDown className="h-4 w-4 text-[var(--muted-strong)]" />
        </motion.span>
      </button>
      <AnimatePresence initial={false}>
        {open ? (
          <motion.div
            key="content"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.22, ease: "easeOut" }}
            className="overflow-hidden"
          >
            <div className="border-t border-white/6 px-5 pb-5 pt-4">{children}</div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </section>
  );
}

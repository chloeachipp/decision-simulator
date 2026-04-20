import * as React from "react";
import { cn } from "@/lib/utils";

const Input = React.forwardRef<HTMLInputElement, React.ComponentProps<"input">>(({ className, ...props }, ref) => {
  return (
    <input
      ref={ref}
      className={cn(
        "focus-ring h-11 w-full rounded-2xl border border-white/10 bg-white/[0.04] px-4 text-sm text-[var(--text)] placeholder:text-white/30",
        className,
      )}
      {...props}
    />
  );
});
Input.displayName = "Input";

export { Input };


import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "focus-ring inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-full border text-sm font-medium transition duration-200 disabled:pointer-events-none disabled:opacity-50",
  {
    variants: {
      variant: {
        default:
          "border-[rgba(255,255,255,0.08)] bg-[rgba(142,167,157,0.12)] text-[var(--text)] hover:border-[rgba(142,167,157,0.4)] hover:bg-[rgba(142,167,157,0.18)]",
        outline:
          "border-[rgba(255,255,255,0.1)] bg-transparent text-[var(--muted-strong)] hover:border-[rgba(255,255,255,0.18)] hover:bg-white/[0.04]",
        ghost: "border-transparent bg-transparent text-[var(--muted-strong)] hover:bg-white/[0.05] hover:text-[var(--text)]",
        subtle:
          "border-[rgba(255,255,255,0.06)] bg-white/[0.04] text-[var(--text)] hover:bg-white/[0.08]",
      },
      size: {
        default: "h-11 px-4",
        sm: "h-9 px-3 text-xs",
        lg: "h-12 px-5",
        icon: "h-11 w-11",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  },
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : "button";
    return <Comp className={cn(buttonVariants({ variant, size, className }))} ref={ref} {...props} />;
  },
);
Button.displayName = "Button";

export { Button, buttonVariants };


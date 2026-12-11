import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-semibold transition-colors",
  {
    variants: {
      variant: {
        default: "bg-ivory-active text-bronze",
        gold: "bg-gold/15 text-bronze border border-gold/30",
        neutral: "bg-offday-surface text-taupe-ink",
        success: "bg-emerald-50 text-emerald-800 border border-emerald-200",
        destructive: "bg-red-50 text-red-800 border border-red-200",
        outline: "border border-champagne text-espresso bg-white",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof badgeVariants> {}

function Badge({ className, variant, ...props }: BadgeProps) {
  return (
    <span className={cn(badgeVariants({ variant }), className)} {...props} />
  );
}

export { Badge, badgeVariants };

import { cva, type VariantProps } from "class-variance-authority";
import type { HTMLAttributes } from "react";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-medium whitespace-nowrap transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
  {
    variants: {
      variant: {
        default: "border-transparent bg-primary text-primary-foreground",
        secondary: "border-border bg-surface-muted text-foreground",
        outline: "border-border bg-surface text-foreground",
        verified: "border-verified/25 bg-verified-bg text-verified",
        official: "border-official/25 bg-official-bg text-official",
        discovery: "border-discovery/25 bg-discovery-bg text-discovery",
        dev: "border-dev/25 bg-dev-bg text-dev",
        warning: "border-warning/25 bg-warning-bg text-warning",
        danger: "border-danger/25 bg-danger-bg text-danger",
      },
    },
    defaultVariants: {
      variant: "secondary",
    },
  },
);

export interface BadgeProps
  extends HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof badgeVariants> {}

export function Badge({ className, variant, ...props }: BadgeProps) {
  return (
    <span className={cn(badgeVariants({ variant }), className)} {...props} />
  );
}

export { badgeVariants };

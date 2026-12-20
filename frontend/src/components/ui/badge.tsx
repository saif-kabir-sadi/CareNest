import type { ComponentProps } from "react"
import { cn } from "@/lib/utils"
import { cva, type VariantProps } from "class-variance-authority"

export const badgeVariants = cva(
  "inline-flex min-w-0 shrink-0 items-center gap-1 whitespace-nowrap rounded-full border px-2.5 py-1 text-xs font-semibold",
  {
    variants: {
      variant: {
        default: "border-primary/30 bg-primary/10 text-primary",
        secondary: "bg-secondary text-secondary-foreground",
        outline: "text-foreground",
        destructive: "border-rose-500/30 bg-rose-500/10 text-rose-800 dark:text-rose-300",
        success: "border-emerald-500/30 bg-emerald-500/10 text-emerald-800 dark:text-emerald-300",
        warning: "border-amber-500/30 bg-amber-500/10 text-amber-800 dark:text-amber-300",
        info: "border-sky-500/30 bg-sky-500/10 text-sky-800 dark:text-sky-300",
        purple: "border-violet-500/30 bg-violet-500/10 text-violet-800 dark:text-violet-300",
      },
    },
    defaultVariants: { variant: "default" },
  },
)

export type BadgeProps = ComponentProps<"div"> & VariantProps<typeof badgeVariants>

export function Badge({ className, variant, ...props }: BadgeProps) {
  return <div className={cn(badgeVariants({ variant }), className)} {...props} />
}

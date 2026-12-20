import type { ComponentProps } from "react"
import { cn } from "@/lib/utils"
import * as RadixLabel from "@radix-ui/react-label"

export function Input({ className, ...props }: ComponentProps<"input">) {
  return <input className={cn("h-10 block min-w-0 w-full rounded-md border border-input bg-background px-3 py-2 text-sm placeholder:text-muted-foreground aria-invalid:border-destructive focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-50 disabled:pointer-events-none", className)} {...props} />
}

export function Textarea({ className, ...props }: ComponentProps<"textarea">) {
  return <textarea className={cn("min-h-24 block min-w-0 w-full rounded-md border border-input bg-background px-3 py-2 text-sm placeholder:text-muted-foreground aria-invalid:border-destructive focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-50 disabled:pointer-events-none", className)} {...props} />
}

export function NativeSelect({ className, ...props }: ComponentProps<"select">) {
  return <select className={cn("h-10 truncate block min-w-0 w-full rounded-md border border-input bg-background px-3 py-2 text-sm placeholder:text-muted-foreground aria-invalid:border-destructive focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-50 disabled:pointer-events-none", className)} {...props} />
}

export function Label({ className, ...props }: ComponentProps<typeof RadixLabel.Root>) {
  return <RadixLabel.Root className={cn("text-sm font-medium break-words", className)} {...props} />
}

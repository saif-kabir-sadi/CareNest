import type { ComponentProps } from "react"
import { cn } from "@/lib/utils"
import * as Tab from "@radix-ui/react-tabs"
import * as Toggle from "@radix-ui/react-switch"
import * as Line from "@radix-ui/react-separator"
import * as Meter from "@radix-ui/react-progress"
import * as Photo from "@radix-ui/react-avatar"
import * as Tip from "@radix-ui/react-tooltip"
import * as Menu from "@radix-ui/react-dropdown-menu"

export const Tabs = Tab.Root
export const AvatarImage = Photo.Image
export const TooltipProvider = Tip.Provider
export const Tooltip = Tip.Root
export const TooltipTrigger = Tip.Trigger
export const DropdownMenu = Menu.Root
export const DropdownMenuTrigger = Menu.Trigger

export function TabsList({ className, ...props }: ComponentProps<typeof Tab.List>) {
  return <Tab.List className={cn("flex min-w-0 max-w-full gap-1 overflow-x-auto rounded-md bg-muted p-1", className)} {...props} />
}

export function TabsTrigger({ className, ...props }: ComponentProps<typeof Tab.Trigger>) {
  return <Tab.Trigger className={cn("shrink-0 whitespace-nowrap rounded-md px-3 py-2 text-sm data-[state=active]:bg-card focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-50 disabled:pointer-events-none", className)} {...props} />
}

export function TabsContent({ className, ...props }: ComponentProps<typeof Tab.Content>) {
  return <Tab.Content className={cn("mt-4 min-w-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-50 disabled:pointer-events-none", className)} {...props} />
}

export function Avatar({ className, ...props }: ComponentProps<typeof Photo.Root>) {
  return <Photo.Root className={cn("flex min-w-0 size-9 shrink-0 overflow-hidden rounded-full", className)} {...props} />
}

export function AvatarFallback({ className, ...props }: ComponentProps<typeof Photo.Fallback>) {
  return <Photo.Fallback className={cn("grid min-w-0 size-full place-items-center bg-secondary text-sm font-bold", className)} {...props} />
}

export function Separator({ className, ...props }: ComponentProps<typeof Line.Root>) {
  return <Line.Root className={cn("shrink-0 bg-border data-[orientation=horizontal]:h-px data-[orientation=vertical]:h-full data-[orientation=vertical]:w-px", className)} {...props} />
}

export function Switch({ className, ...props }: ComponentProps<typeof Toggle.Root>) {
  return (
    <Toggle.Root className={cn("block w-9 shrink-0 rounded-full bg-input p-0.5 data-[state=checked]:bg-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-50 disabled:pointer-events-none", className)} {...props}>
      <Toggle.Thumb className="block size-4 rounded-full bg-white shadow data-[state=checked]:translate-x-4" />
    </Toggle.Root>
  )
}

export function Progress({ value, max = 100, className, indicatorClassName, ...props }:
  ComponentProps<typeof Meter.Root> & { indicatorClassName?: string }) {
  const percent = Math.min(100, Math.max(0, (value ?? 0) / max * 100))
  return (
    <Meter.Root value={value} max={max} className={cn("h-2 w-full overflow-hidden rounded-full bg-muted", className)} {...props}>
      <Meter.Indicator className={cn("h-full bg-primary", indicatorClassName)} style={{ width: `${percent}%` }} />
    </Meter.Root>
  )
}

export function TooltipContent({ className, sideOffset = 6, ...props }: ComponentProps<typeof Tip.Content>) {
  return (
    <Tip.Portal>
      <Tip.Content
        sideOffset={sideOffset}
        className={cn("z-50 max-w-[calc(100vw-2rem)] break-words rounded-md border bg-popover text-popover-foreground shadow-lg px-3 py-2 text-xs", className)}
        {...props}
      />
    </Tip.Portal>
  )
}

export function DropdownMenuContent({ className, sideOffset = 6, ...props }: ComponentProps<typeof Menu.Content>) {
  return (
    <Menu.Portal>
      <Menu.Content
        sideOffset={sideOffset}
        className={cn("z-50 max-w-[calc(100vw-2rem)] break-words rounded-md border bg-popover text-popover-foreground shadow-lg min-w-40 max-h-[var(--radix-dropdown-menu-content-available-height)] overflow-y-auto p-1", className)}
        {...props}
      />
    </Menu.Portal>
  )
}

export function DropdownMenuItem({ className, ...props }: ComponentProps<typeof Menu.Item>) {
  return <Menu.Item className={cn("flex min-w-0 cursor-pointer items-center gap-2 rounded-md p-2 text-sm outline-none data-[highlighted]:bg-accent data-[disabled]:opacity-50", className)} {...props} />
}

export function DropdownMenuLabel({ className, ...props }: ComponentProps<typeof Menu.Label>) {
  return <Menu.Label className={cn("break-words p-2 text-xs font-semibold", className)} {...props} />
}

export function DropdownMenuSeparator({ className, ...props }: ComponentProps<typeof Menu.Separator>) {
  return <Menu.Separator className={cn("my-1 h-px bg-border", className)} {...props} />
}

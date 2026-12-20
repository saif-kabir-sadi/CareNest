import { Badge, type BadgeProps } from "@/components/ui/badge"

const variants: Record<string, BadgeProps["variant"]> = {
  PENDING: "warning", CONFIRMED: "info", COMPLETED: "success", CANCELLED: "destructive",
  NORMAL: "success", ABNORMAL: "warning", CRITICAL: "destructive", ACTIVE: "success", INACTIVE: "secondary",
}

export function StatusBadge({ status }: { status: string }) {
  return <Badge variant={variants[status.toUpperCase()] ?? "secondary"}>{status.replaceAll("_", " ")}</Badge>
}

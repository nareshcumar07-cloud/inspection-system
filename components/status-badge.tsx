import { cn } from "@/lib/utils"
import { resultMeta, kindPillClass, kindDotClass, type StatusKind } from "@/lib/status"
import type { ScreeningResult, FieldStatus } from "@/lib/types"

interface StatusBadgeProps {
  status: ScreeningResult | FieldStatus | "INFO"
  className?: string
  showDot?: boolean
  label?: string
}

export function StatusBadge({ status, className, showDot = true, label }: StatusBadgeProps) {
  const meta = resultMeta(status)
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap",
        kindPillClass[meta.kind],
        className,
      )}
    >
      {showDot && <span className={cn("size-1.5 rounded-full", kindDotClass[meta.kind])} />}
      {label ?? meta.label}
    </span>
  )
}

export function KindPill({
  kind,
  children,
  className,
  showDot = true,
}: {
  kind: StatusKind
  children: React.ReactNode
  className?: string
  showDot?: boolean
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap",
        kindPillClass[kind],
        className,
      )}
    >
      {showDot && <span className={cn("size-1.5 rounded-full", kindDotClass[kind])} />}
      {children}
    </span>
  )
}

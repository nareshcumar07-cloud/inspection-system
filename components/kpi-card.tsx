import { cn } from "@/lib/utils"
import { Card } from "@/components/ui/card"
import { type LucideIcon, TrendingUp, TrendingDown } from "lucide-react"
import type { StatusKind } from "@/lib/status"

const iconWrapClass: Record<StatusKind, string> = {
  success: "bg-success-muted text-success",
  warning: "bg-warning-muted text-warning-foreground",
  issue: "bg-issue-muted text-issue",
  info: "bg-info-muted text-info",
  neutral: "bg-secondary text-primary",
}

export function KpiCard({
  label,
  value,
  icon: Icon,
  kind = "neutral",
  trend,
  trendLabel,
  className,
}: {
  label: string
  value: string | number
  icon: LucideIcon
  kind?: StatusKind
  trend?: number
  trendLabel?: string
  className?: string
}) {
  const positive = (trend ?? 0) >= 0
  return (
    <Card className={cn("[--card-spacing:--spacing(5)] gap-0", className)}>
      <div className="px-5">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="truncate text-sm font-medium text-muted-foreground">{label}</p>
            <p className="mt-2 font-mono text-3xl font-bold tabular-nums tracking-tight">{value}</p>
          </div>
          <span className={cn("flex size-10 shrink-0 items-center justify-center rounded-lg", iconWrapClass[kind])}>
            <Icon className="size-5" />
          </span>
        </div>
        {trend !== undefined && (
          <div className="mt-3 flex items-center gap-1.5 text-xs">
            <span className={cn("inline-flex items-center gap-0.5 font-semibold", positive ? "text-success" : "text-issue")}>
              {positive ? <TrendingUp className="size-3.5" /> : <TrendingDown className="size-3.5" />}
              {positive ? "+" : ""}
              {trend}%
            </span>
            {trendLabel && <span className="text-muted-foreground">{trendLabel}</span>}
          </div>
        )}
      </div>
    </Card>
  )
}

import { cn } from "@/lib/utils"
import { confidenceKind, kindDotClass, kindTextClass } from "@/lib/status"

export function ConfidenceMeter({
  value,
  className,
  showBar = true,
}: {
  value: number
  className?: string
  showBar?: boolean
}) {
  const kind = confidenceKind(value)
  return (
    <div className={cn("flex items-center gap-2", className)}>
      {showBar && (
        <div className="h-1.5 w-16 overflow-hidden rounded-full bg-muted">
          <div
            className={cn("h-full rounded-full", kindDotClass[kind])}
            style={{ width: `${value}%` }}
          />
        </div>
      )}
      <span className={cn("font-mono text-xs font-semibold tabular-nums", kindTextClass[kind])}>
        {value}%
      </span>
    </div>
  )
}

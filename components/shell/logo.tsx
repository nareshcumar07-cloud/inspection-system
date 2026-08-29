import { cn } from "@/lib/utils"

export function Logo({ className, iconOnly = false }: { className?: string; iconOnly?: boolean }) {
  return (
    <div className={cn("flex items-center gap-2.5", className)}>
      <span className="relative flex size-9 shrink-0 items-center justify-center rounded-lg bg-sidebar-primary text-sidebar-primary-foreground shadow-sm">
        <svg
          viewBox="0 0 24 24"
          fill="none"
          className="size-5"
          aria-hidden="true"
        >
          {/* package box */}
          <path
            d="M12 2.5 3.5 7v10L12 21.5 20.5 17V7L12 2.5Z"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
          <path d="M3.5 7 12 11.5 20.5 7M12 11.5v10" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
          {/* check mark */}
          <path d="m9.2 12.4 1.9 1.9 3.7-3.7" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </span>
      {!iconOnly && (
        <span className="flex flex-col leading-none">
          <span className="text-[15px] font-bold tracking-tight text-sidebar-foreground">
            Legal<span className="text-sidebar-primary">MetriX</span>
          </span>
          <span className="mt-0.5 text-[10px] font-medium tracking-wide text-sidebar-foreground/60">
            Package Compliance
          </span>
        </span>
      )}
    </div>
  )
}

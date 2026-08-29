import type { ScreeningResult, FieldStatus, IssueStatus } from "./types"

export type StatusKind = "success" | "warning" | "issue" | "info" | "neutral"

interface StatusMeta {
  label: string
  kind: StatusKind
}

const RESULT_META: Record<string, StatusMeta> = {
  PASS: { label: "Pass", kind: "success" },
  REVIEW: { label: "Review Required", kind: "warning" },
  ISSUE: { label: "Issue Detected", kind: "issue" },
  INFO: { label: "Information", kind: "info" },
}

export function resultMeta(result: ScreeningResult | FieldStatus | "INFO"): StatusMeta {
  return RESULT_META[result] ?? { label: String(result), kind: "neutral" }
}

export function issueStatusKind(status: IssueStatus): StatusKind {
  switch (status) {
    case "Resolved":
      return "success"
    case "Under Review":
      return "info"
    case "Pending Review":
    default:
      return "warning"
  }
}

/** Tailwind classes for a soft status pill by kind. */
export const kindPillClass: Record<StatusKind, string> = {
  success: "bg-success-muted text-success border border-success/25",
  warning: "bg-warning-muted text-warning-foreground border border-warning/40",
  issue: "bg-issue-muted text-issue border border-issue/25",
  info: "bg-info-muted text-info border border-info/25",
  neutral: "bg-muted text-muted-foreground border border-border",
}

/** Solid dot color per kind. */
export const kindDotClass: Record<StatusKind, string> = {
  success: "bg-success",
  warning: "bg-warning",
  issue: "bg-issue",
  info: "bg-info",
  neutral: "bg-muted-foreground",
}

/** Foreground text color per kind. */
export const kindTextClass: Record<StatusKind, string> = {
  success: "text-success",
  warning: "text-warning-foreground",
  issue: "text-issue",
  info: "text-info",
  neutral: "text-muted-foreground",
}

export function confidenceKind(confidence: number): StatusKind {
  if (confidence >= 85) return "success"
  if (confidence >= 65) return "warning"
  return "issue"
}

/** Recharts hex-ish values are resolved via CSS vars; expose chart color tokens. */
export const CHART_COLORS = {
  pass: "var(--success)",
  review: "var(--warning)",
  issue: "var(--issue)",
  info: "var(--info)",
  primary: "var(--primary)",
}

"use client"

import { useState } from "react"
import Image from "next/image"
import {
  CheckCircle2,
  AlertTriangle,
  AlertCircle,
  FileText,
  ScanEye,
  ListChecks,
  BookOpen,
  X,
} from "lucide-react"
import { cn } from "@/lib/utils"
import { resultMeta, kindDotClass, kindTextClass, confidenceKind, type StatusKind } from "@/lib/status"
import { StatusBadge } from "@/components/status-badge"
import { ConfidenceMeter } from "@/components/confidence-meter"
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription } from "@/components/ui/sheet"
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs"
import type { Inspection, ChecklistItem, ExtractedField } from "@/lib/types"

const statusIcon: Record<StatusKind, typeof CheckCircle2> = {
  success: CheckCircle2,
  warning: AlertTriangle,
  issue: AlertCircle,
  info: CheckCircle2,
  neutral: CheckCircle2,
}

const boxBorder: Record<StatusKind, string> = {
  success: "border-success shadow-[0_0_0_1px_var(--success)]",
  warning: "border-warning shadow-[0_0_0_1px_var(--warning)]",
  issue: "border-issue shadow-[0_0_0_1px_var(--issue)]",
  info: "border-info",
  neutral: "border-border",
}

const boxFill: Record<StatusKind, string> = {
  success: "bg-success/10",
  warning: "bg-warning/10",
  issue: "bg-issue/15",
  info: "bg-info/10",
  neutral: "bg-muted/10",
}

export function PackageAnalysis({ inspection }: { inspection: Inspection }) {
  const [activeField, setActiveField] = useState<string | null>(null)
  const [drawerItem, setDrawerItem] = useState<ChecklistItem | null>(null)

  const flagged = inspection.checklist.filter((c) => c.status !== "PASS")
  const passed = inspection.checklist.filter((c) => c.status === "PASS")

  return (
    <div className="grid grid-cols-1 gap-4 xl:grid-cols-5">
      {/* Left: annotated image + summary */}
      <div className="space-y-4 xl:col-span-2">
        <Card className="overflow-hidden">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <ScanEye className="size-4 text-primary" />
              Annotated Label
            </CardTitle>
            <CardDescription>Detected declaration regions with confidence overlays</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="relative aspect-[4/5] w-full overflow-hidden rounded-lg border border-border bg-secondary">
              <Image
                src={inspection.image || "/placeholder.svg"}
                alt={`Package label for ${inspection.product}`}
                fill
                className="object-cover"
                sizes="(max-width: 1280px) 100vw, 40vw"
              />
              {inspection.fields.map((f) => {
                const kind = f.status === "PASS" ? confidenceKind(f.confidence) : resultMeta(f.status).kind
                const active = activeField === f.key
                return (
                  <button
                    key={f.key}
                    type="button"
                    onMouseEnter={() => setActiveField(f.key)}
                    onMouseLeave={() => setActiveField(null)}
                    onFocus={() => setActiveField(f.key)}
                    onBlur={() => setActiveField(null)}
                    className={cn(
                      "absolute rounded border-2 transition-all",
                      boxBorder[kind],
                      boxFill[kind],
                      active ? "z-10 opacity-100" : "opacity-70 hover:opacity-100",
                    )}
                    style={{
                      left: `${f.box[0]}%`,
                      top: `${f.box[1]}%`,
                      width: `${f.box[2]}%`,
                      height: `${f.box[3]}%`,
                    }}
                    aria-label={`${f.label}: ${f.value}, ${f.confidence}% confidence`}
                  >
                    <span
                      className={cn(
                        "absolute -top-5 left-0 rounded px-1 py-0.5 text-[10px] font-semibold whitespace-nowrap text-primary-foreground",
                        kind === "success" && "bg-success",
                        kind === "warning" && "bg-warning text-warning-foreground",
                        kind === "issue" && "bg-issue",
                        active ? "opacity-100" : "opacity-0",
                      )}
                    >
                      {f.label} · {f.confidence}%
                    </span>
                  </button>
                )
              })}
            </div>
            <p className="mt-3 text-xs text-muted-foreground">
              Hover a region to inspect the extracted declaration and OCR confidence.
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Screening Summary</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <SummaryRow label="Overall Result">
              <StatusBadge status={inspection.result} />
            </SummaryRow>
            <SummaryRow label="Checks Passed">
              <span className="font-mono text-sm font-semibold tabular-nums">
                {inspection.checksPassed} / {inspection.checksTotal}
              </span>
            </SummaryRow>
            <SummaryRow label="Overall Confidence">
              <ConfidenceMeter value={inspection.confidence} />
            </SummaryRow>
            <SummaryRow label="Issues Flagged">
              <span className={cn("font-mono text-sm font-semibold tabular-nums", flagged.length ? "text-issue" : "text-success")}>
                {flagged.length}
              </span>
            </SummaryRow>
            <SummaryRow label="Category">
              <span className="text-sm">{inspection.category}</span>
            </SummaryRow>
          </CardContent>
        </Card>
      </div>

      {/* Right: extracted fields + checklist */}
      <div className="xl:col-span-3">
        <Tabs defaultValue="checklist">
          <TabsList>
            <TabsTrigger value="checklist">
              <ListChecks className="size-4" />
              Compliance Checklist
            </TabsTrigger>
            <TabsTrigger value="fields">
              <FileText className="size-4" />
              Extracted Fields
            </TabsTrigger>
          </TabsList>

          <TabsContent value="checklist">
            <Card>
              <CardHeader>
                <CardTitle>Legal Metrology Checklist</CardTitle>
                <CardDescription>
                  {passed.length} passed, {flagged.length} require attention. Select an item to see why it was flagged.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-2">
                {flagged.length > 0 && (
                  <div className="mb-3 rounded-lg border border-warning/40 bg-warning-muted px-4 py-3">
                    <p className="flex items-center gap-2 text-sm font-semibold text-warning-foreground">
                      <AlertTriangle className="size-4" />
                      {flagged.length} declaration{flagged.length > 1 ? "s" : ""} need review
                    </p>
                    <p className="mt-1 text-xs text-warning-foreground/80">
                      These items fell below the confidence threshold or could not be verified against the rules.
                    </p>
                  </div>
                )}
                {[...flagged, ...passed].map((item) => (
                  <ChecklistRow key={item.id} item={item} onClick={() => setDrawerItem(item)} />
                ))}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="fields">
            <Card>
              <CardHeader>
                <CardTitle>Extracted Declarations</CardTitle>
                <CardDescription>Fields detected via OCR with confidence scores</CardDescription>
              </CardHeader>
              <CardContent className="space-y-2">
                {inspection.fields.map((f) => (
                  <FieldRow key={f.key} field={f} onHover={setActiveField} active={activeField === f.key} />
                ))}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>

      <IssueDrawer item={drawerItem} onClose={() => setDrawerItem(null)} />
    </div>
  )
}

function SummaryRow({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-3">
      <span className="text-sm text-muted-foreground">{label}</span>
      {children}
    </div>
  )
}

function ChecklistRow({ item, onClick }: { item: ChecklistItem; onClick: () => void }) {
  const kind = item.status === "PASS" ? "success" : resultMeta(item.status).kind
  const Icon = statusIcon[kind]
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex w-full items-center gap-3 rounded-lg border border-border px-3 py-2.5 text-left transition-colors hover:border-primary/40 hover:bg-muted/50"
    >
      <Icon className={cn("size-4 shrink-0", kindTextClass[kind])} />
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-medium">{item.label}</p>
        <p className="truncate text-xs text-muted-foreground">{item.requirement}</p>
      </div>
      <ConfidenceMeter value={item.confidence} showBar={false} />
      <BookOpen className="size-3.5 shrink-0 text-muted-foreground" />
    </button>
  )
}

function FieldRow({
  field,
  onHover,
  active,
}: {
  field: ExtractedField
  onHover: (k: string | null) => void
  active: boolean
}) {
  const kind = field.status === "PASS" ? confidenceKind(field.confidence) : resultMeta(field.status).kind
  return (
    <div
      onMouseEnter={() => onHover(field.key)}
      onMouseLeave={() => onHover(null)}
      className={cn(
        "flex items-center gap-3 rounded-lg border px-3 py-2.5 transition-colors",
        active ? "border-primary/50 bg-muted/60" : "border-border",
      )}
    >
      <span className={cn("size-2 shrink-0 rounded-full", kindDotClass[kind])} />
      <div className="min-w-0 flex-1">
        <p className="text-xs text-muted-foreground">{field.label}</p>
        <p className="truncate text-sm font-medium">{field.value}</p>
      </div>
      <ConfidenceMeter value={field.confidence} />
    </div>
  )
}

function IssueDrawer({ item, onClose }: { item: ChecklistItem | null; onClose: () => void }) {
  const kind = item ? (item.status === "PASS" ? "success" : resultMeta(item.status).kind) : "neutral"
  return (
    <Sheet open={!!item} onOpenChange={(o) => !o && onClose()}>
      <SheetContent className="w-full gap-0 sm:max-w-md">
        {item && (
          <>
            <SheetHeader>
              <div className="flex items-center gap-2">
                <StatusBadge status={item.status} />
                <ConfidenceMeter value={item.confidence} />
              </div>
              <SheetTitle className="text-balance">{item.label}</SheetTitle>
              <SheetDescription>{item.requirement}</SheetDescription>
            </SheetHeader>
            <div className="flex-1 space-y-5 overflow-y-auto px-4 pb-6">
              <DrawerSection title="Why this was flagged">
                <p className="text-sm leading-relaxed text-foreground/90">{item.explanation}</p>
              </DrawerSection>
              <DrawerSection title="Rule reference">
                <div className="rounded-lg border border-border bg-secondary/50 p-3">
                  <p className="flex items-center gap-2 text-sm font-semibold">
                    <BookOpen className="size-4 text-primary" />
                    {item.source}
                  </p>
                </div>
              </DrawerSection>
              <DrawerSection title="Confidence">
                <div className="h-2 w-full overflow-hidden rounded-full bg-muted">
                  <div className={cn("h-full rounded-full", kindDotClass[kind])} style={{ width: `${item.confidence}%` }} />
                </div>
                <p className="mt-1.5 text-xs text-muted-foreground">
                  Detection confidence for this declaration is {item.confidence}%.
                  {item.confidence < 65
                    ? " Below the reliable threshold — manual verification recommended."
                    : item.confidence < 85
                      ? " Moderate — a quick human check is advised."
                      : " High — automated verification is reliable."}
                </p>
              </DrawerSection>
              <div className="flex gap-2 pt-2">
                <Button variant="outline" className="flex-1" onClick={onClose}>
                  Close
                </Button>
                <Button className="flex-1">Send to Review</Button>
              </div>
            </div>
          </>
        )}
      </SheetContent>
    </Sheet>
  )
}

function DrawerSection({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <h4 className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">{title}</h4>
      {children}
    </div>
  )
}

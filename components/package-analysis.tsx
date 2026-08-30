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
import type { Inspection, ChecklistItem } from "@/lib/types"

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
  const [activeImageIndex, setActiveImageIndex] = useState<number>(0)

  const flagged = inspection.checklist.filter((c) => c.status !== "PASS")
  const passed = inspection.checklist.filter((c) => c.status === "PASS")
  
  const mainImage = inspection.thumbnails && inspection.thumbnails.length > 0 
    ? inspection.thumbnails[activeImageIndex] 
    : (inspection.image || "/placeholder.svg");

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
      {/* Left: annotated image + thumbnails */}
      <div className="space-y-4">
        <div>
          <h2 className="text-lg font-semibold flex items-center gap-2 mb-3">
            <ScanEye className="size-5" />
            Scanned Image with OCR
          </h2>
          <p className="text-sm text-muted-foreground mb-4">Detected text regions with confidence scores</p>
          <div className="relative aspect-[4/5] w-full overflow-hidden rounded-lg border border-border bg-secondary shadow-sm">
            <Image
              src={mainImage}
              alt={`Package label for ${inspection.product}`}
              fill
              className="object-cover"
              sizes="(max-width: 1024px) 100vw, 50vw"
            />
            {inspection.fields.map((f) => {
              if (!f.box || f.box.length < 4 || f.box[2] === 0 || f.box[3] === 0) return null;
              
              const imgIndex = Math.floor(f.box[0] / 100);
              if (imgIndex !== activeImageIndex) return null;
              
              const leftPos = f.box[0] % 100;
              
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
                    left: `${leftPos}%`,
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
        </div>

        {/* Thumbnails */}
        {inspection.thumbnails && inspection.thumbnails.length > 0 && (
          <div>
            <h3 className="text-sm font-medium mb-2">Scanned Thumbnails</h3>
            <div className="flex gap-2 overflow-x-auto pb-2">
              {inspection.thumbnails.map((thumb, idx) => (
                <button 
                  key={idx} 
                  type="button"
                  onClick={() => setActiveImageIndex(idx)}
                  className={cn(
                    "relative size-16 sm:size-20 rounded-md border shrink-0 overflow-hidden cursor-pointer transition-all",
                    activeImageIndex === idx ? "border-primary ring-2 ring-primary/50" : "border-border hover:border-primary/50"
                  )}
                >
                  <Image src={thumb} alt={`Thumbnail ${idx + 1}`} fill className="object-cover" />
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Right: extracted fields table + compliance summary */}
      <div className="space-y-6">
        <div>
          <h2 className="text-lg font-semibold flex items-center gap-2 mb-1">
            <FileText className="size-5" />
            Extracted Information
          </h2>
          <p className="text-sm text-muted-foreground mb-4">Important declarations identified from the package</p>
          
          <div className="rounded-lg border border-border bg-card shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="border-b bg-muted/40 text-muted-foreground">
                  <tr>
                    <th className="px-4 py-3 text-left font-medium">Field</th>
                    <th className="px-4 py-3 text-left font-medium">Extracted Value</th>
                    <th className="px-4 py-3 text-center font-medium">Confidence</th>
                    <th className="px-4 py-3 text-center font-medium">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {inspection.fields.map((f) => {
                    const isLowConf = f.confidence < 85;
                    const statusText = f.uiStatus || (f.status === "PASS" ? (isLowConf ? "Low Confidence" : "Detected") : "Review");
                    
                    let statusColor = "";
                    if (statusText === "Validated" || statusText === "Detected") {
                       statusColor = "bg-success/10 text-success border-success/20";
                    } else if (statusText === "Conflict" || statusText === "Not Detected") {
                       statusColor = "bg-issue/10 text-issue border-issue/20";
                    } else {
                       statusColor = "bg-warning/10 text-warning-foreground border-warning/20";
                    }
                    
                    const active = activeField === f.key;

                    return (
                      <tr 
                        key={f.key} 
                        className={cn("transition-colors hover:bg-muted/30 cursor-default", active && "bg-muted/50")}
                        onMouseEnter={() => setActiveField(f.key)}
                        onMouseLeave={() => setActiveField(null)}
                      >
                        <td className="px-4 py-3 font-medium">{f.label}</td>
                        <td className="px-4 py-3">{f.value}</td>
                        <td className="px-4 py-3 text-center">{f.confidence}%</td>
                        <td className="px-4 py-3 text-center">
                          <span className={cn("inline-flex items-center px-2 py-0.5 rounded text-xs font-medium border", statusColor)}>
                            {statusText}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        <Card>
          <CardHeader className="pb-4 border-b">
            <CardTitle className="flex items-center gap-2 text-base">
              <CheckCircle2 className="size-5 text-success" />
              Compliance Summary
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-6">
            <div className="flex flex-col sm:flex-row gap-6 items-center justify-between">
              <div className="flex-1 text-center sm:text-left">
                <div className="flex items-center justify-center sm:justify-start gap-3 mb-1">
                  <span className="font-semibold text-sm">Overall Compliance</span>
                  <StatusBadge status={inspection.result} />
                </div>
                <p className="text-sm text-muted-foreground">
                  {inspection.result === "PASS" ? "All essential declarations are present." : "Some declarations require review."}
                </p>
              </div>
              <div className="flex gap-8">
                <div className="text-center">
                  <p className="text-xs text-muted-foreground mb-1">Detected Fields</p>
                  <p className="text-xl font-bold font-mono tabular-nums">{inspection.checksPassed} / {inspection.checksTotal}</p>
                </div>
                <div className="text-center">
                  <p className="text-xs text-muted-foreground mb-1">Compliance Score</p>
                  <p className={cn("text-xl font-bold font-mono tabular-nums", inspection.confidence >= 80 ? "text-success" : "text-warning")}>
                    {inspection.confidence.toFixed(1)}%
                  </p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <IssueDrawer item={drawerItem} onClose={() => setDrawerItem(null)} />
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
                  {item.confidence < 60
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

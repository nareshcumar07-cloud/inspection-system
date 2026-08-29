"use client"

import { useState } from "react"
import Image from "next/image"
import { AlertCircle, CheckCircle2, ChevronDown, ChevronRight, FileText, Sparkles, Scale, Info } from "lucide-react"
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription } from "@/components/ui/sheet"
import { Button } from "@/components/ui/button"
import { StatusBadge } from "@/components/status-badge"
import { ConfidenceMeter } from "@/components/confidence-meter"

interface IssueDrawerProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  issue: any
}

export function IssueDrawer({ open, onOpenChange, issue }: IssueDrawerProps) {
  const [whyExpanded, setWhyExpanded] = useState(true)

  if (!issue) return null

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="w-full sm:max-w-md md:max-w-lg lg:max-w-xl overflow-y-auto">
        <SheetHeader className="mb-6 border-b border-border pb-4">
          <SheetTitle className="flex items-center gap-2 text-xl">
            <AlertCircle className="size-5 text-warning" />
            Potential Issue
          </SheetTitle>
          <SheetDescription>
            {issue.title || "Manufacturer / Address Information"}
          </SheetDescription>
        </SheetHeader>

        <div className="space-y-6">
          <div className="grid grid-cols-2 gap-4 rounded-lg border border-border bg-muted/20 p-4">
            <div>
              <p className="mb-1 text-xs text-muted-foreground">Status</p>
              <StatusBadge status={issue.status || "REVIEW"} />
            </div>
            <div>
              <p className="mb-1 text-xs text-muted-foreground">Confidence</p>
              <ConfidenceMeter value={issue.confidence || 61} />
            </div>
          </div>

          <div>
            <h4 className="mb-2 text-sm font-semibold">Detected Information</h4>
            <div className="rounded-md border border-border bg-muted/30 p-3 text-sm">
              <p>{issue.detected || "ABC Foods Pvt Ltd\nChennai"}</p>
            </div>
          </div>

          <div>
            <h4 className="mb-2 text-sm font-semibold">Reason</h4>
            <p className="text-sm text-muted-foreground">
              {issue.reason || "The system could not confidently determine whether the required information is complete as per Legal Metrology Rules."}
            </p>
          </div>

          <div>
            <h4 className="mb-2 text-sm font-semibold">Evidence</h4>
            <div className="relative overflow-hidden rounded-md border border-border">
              <Image 
                src={issue.image || "/placeholder.svg"} 
                alt="Evidence" 
                width={500} 
                height={300} 
                className="w-full h-auto object-cover opacity-90"
              />
              <div className="absolute inset-0 bg-black/5" />
              {/* Fake bounding box highlight */}
              <div className="absolute top-[30%] left-[20%] w-[40%] h-[15%] border-2 border-warning bg-warning/20 shadow-[0_0_0_9999px_rgba(0,0,0,0.5)]" />
            </div>
          </div>

          <div className="flex flex-wrap gap-3 pt-2">
            <Button variant="outline" className="flex-1">
              Highlight on Package
            </Button>
            <Button className="flex-1 bg-success hover:bg-success/90 text-success-foreground">
              <CheckCircle2 className="mr-2 size-4" />
              Mark Reviewed
            </Button>
            <Button variant="secondary" className="flex-1">
              Request Re-scan
            </Button>
          </div>

          {/* Why was this flagged UI */}
          <div className="mt-8 rounded-lg border border-border overflow-hidden">
            <button
              onClick={() => setWhyExpanded(!whyExpanded)}
              className="flex w-full items-center justify-between bg-muted/40 p-4 text-left transition-colors hover:bg-muted/60"
            >
              <div className="flex items-center gap-2">
                <Sparkles className="size-4 text-primary" />
                <span className="font-semibold text-sm">Why was this flagged?</span>
              </div>
              {whyExpanded ? <ChevronDown className="size-4" /> : <ChevronRight className="size-4" />}
            </button>
            
            {whyExpanded && (
              <div className="p-4 bg-card space-y-4">
                <div className="inline-flex items-center gap-1.5 rounded-full bg-primary/10 px-2.5 py-0.5 text-xs font-medium text-primary">
                  <Info className="size-3" />
                  Source-grounded explanation
                </div>
                
                <div>
                  <h5 className="text-sm font-medium mb-1">Applicable Requirement</h5>
                  <p className="text-sm text-muted-foreground">Every package must bear the name and complete address of the manufacturer, or where the manufacturer is not the packer, the name and address of the manufacturer and packer.</p>
                </div>
                
                <div>
                  <h5 className="text-sm font-medium mb-1">Source</h5>
                  <div className="flex items-start gap-2 text-sm text-muted-foreground">
                    <Scale className="size-4 mt-0.5 shrink-0" />
                    <p>Legal Metrology (Packaged Commodities) Rules, 2011 - Rule 6(1)(a)</p>
                  </div>
                </div>

                <div className="flex flex-wrap gap-2 pt-3 border-t border-border mt-3">
                  <Button variant="outline" size="sm" className="h-8 text-xs">
                    <FileText className="mr-1.5 size-3" />
                    View Source
                  </Button>
                  <Button variant="outline" size="sm" className="h-8 text-xs">
                    <Scale className="mr-1.5 size-3" />
                    View Rule
                  </Button>
                  <Button variant="secondary" size="sm" className="h-8 text-xs">
                    <Sparkles className="mr-1.5 size-3" />
                    Ask About Rule
                  </Button>
                </div>
              </div>
            )}
          </div>

        </div>
      </SheetContent>
    </Sheet>
  )
}

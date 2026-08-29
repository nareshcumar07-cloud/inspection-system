"use client"

import { useState, useCallback, useRef } from "react"
import Link from "next/link"
import Image from "next/image"
import { UploadCloud, Layers, Play, CheckCircle2, AlertTriangle, Clock, RotateCcw, ImageIcon, Loader2 } from "lucide-react"
import { cn } from "@/lib/utils"
import { PageHeader } from "@/components/page-header"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { StatusBadge } from "@/components/status-badge"
import { ConfidenceMeter } from "@/components/confidence-meter"
import { inspections } from "@/lib/mock-data"
import type { Inspection } from "@/lib/types"

type Phase = "idle" | "analyzing" | "done"
type Filter = "all" | "pass" | "review" | "issue"

// Mock batch stats
const TOTAL = 100
const MOCK_RESULTS = {
  pass: 72,
  review: 18,
  issue: 10
}

export function BatchClient() {
  const [phase, setPhase] = useState<Phase>("idle")
  const [progress, setProgress] = useState(0)
  const [filter, setFilter] = useState<Filter>("all")
  const [dragging, setDragging] = useState(false)
  const fileRef = useRef<HTMLInputElement>(null)

  const startAnalysis = useCallback(() => {
    setPhase("analyzing")
    setProgress(0)
    let count = 0
    const timer = setInterval(() => {
      count += Math.floor(Math.random() * 5) + 2
      if (count >= TOTAL) {
        setProgress(TOTAL)
        clearInterval(timer)
        setTimeout(() => setPhase("done"), 500)
      } else {
        setProgress(count)
      }
    }, 100)
  }, [])

  const handleFile = useCallback(
    (files?: FileList | null) => {
      if (!files || files.length === 0) return
      startAnalysis()
    },
    [startAnalysis],
  )

  const reset = () => {
    setPhase("idle")
    setProgress(0)
    setFilter("all")
  }

  // Use the mock inspections data for the table, multiplied to fake a larger list, then filter
  let displayData = [...inspections, ...inspections, ...inspections].map((ins, i) => ({
    ...ins,
    id: `INS-20${100 + i}`,
  }))

  if (filter === "pass") displayData = displayData.filter(d => d.result === "PASS")
  if (filter === "review") displayData = displayData.filter(d => d.result === "REVIEW")
  if (filter === "issue") displayData = displayData.filter(d => d.result === "ISSUE")

  return (
    <div>
      <PageHeader
        title="Batch Inspection"
        description="Screen multiple packages automatically and focus your attention on flagged cases."
      >
        {phase === "done" && (
          <Button variant="outline" onClick={reset}>
            <RotateCcw className="size-4" />
            Upload New Batch
          </Button>
        )}
      </PageHeader>

      {phase === "idle" && (
        <div className="mx-auto max-w-3xl">
          <Card>
            <CardContent>
              <div
                onDragOver={(e) => {
                  e.preventDefault()
                  setDragging(true)
                }}
                onDragLeave={() => setDragging(false)}
                onDrop={(e) => {
                  e.preventDefault()
                  setDragging(false)
                  handleFile(e.dataTransfer.files)
                }}
                className={cn(
                  "flex flex-col items-center justify-center rounded-xl border-2 border-dashed px-6 py-14 text-center transition-colors",
                  dragging ? "border-primary bg-primary/5" : "border-border bg-secondary/40",
                )}
              >
                <span className="flex size-14 items-center justify-center rounded-full bg-primary/10 text-primary">
                  <Layers className="size-7" />
                </span>
                <p className="mt-4 text-base font-semibold">Upload Multiple Package Images</p>
                <p className="mt-1 text-sm text-muted-foreground">Select up to 500 images (PNG, JPG) for bulk screening.</p>
                <Button className="mt-5" onClick={() => fileRef.current?.click()}>
                  <UploadCloud className="size-4" />
                  Select Images
                </Button>
                <input
                  ref={fileRef}
                  type="file"
                  multiple
                  accept="image/*"
                  className="sr-only"
                  onChange={(e) => handleFile(e.target.files)}
                />
              </div>

              <div className="mt-6 flex justify-center">
                <Button variant="secondary" onClick={startAnalysis}>
                  <Play className="size-4" />
                  Load Demo Batch (100 Packages)
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {phase === "analyzing" && (
        <div className="mx-auto max-w-3xl">
          <Card>
            <CardContent className="flex flex-col items-center gap-6 py-14">
              <div className="flex size-20 items-center justify-center rounded-full bg-primary/10">
                <Loader2 className="size-10 animate-spin text-primary" />
              </div>
              <div className="w-full max-w-md text-center">
                <h3 className="mb-2 text-xl font-semibold">Analyzing Packages...</h3>
                <p className="mb-6 text-muted-foreground">Running computer vision and AI compliance checks.</p>
                
                <div className="mb-2 flex justify-between text-sm font-medium">
                  <span>Progress</span>
                  <span>{progress} / {TOTAL}</span>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-secondary">
                  <div 
                    className="h-full bg-primary transition-all duration-200 ease-out" 
                    style={{ width: `${(progress / TOTAL) * 100}%` }}
                  />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {phase === "done" && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <Card className="border-success/30 bg-success/5">
              <CardContent className="flex items-center gap-4 p-6">
                <div className="flex size-12 shrink-0 items-center justify-center rounded-full bg-success/20">
                  <CheckCircle2 className="size-6 text-success" />
                </div>
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Pass</p>
                  <p className="text-3xl font-bold text-success">{MOCK_RESULTS.pass}</p>
                </div>
              </CardContent>
            </Card>
            <Card className="border-warning/30 bg-warning/5">
              <CardContent className="flex items-center gap-4 p-6">
                <div className="flex size-12 shrink-0 items-center justify-center rounded-full bg-warning/20">
                  <Clock className="size-6 text-warning" />
                </div>
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Review Required</p>
                  <p className="text-3xl font-bold text-warning">{MOCK_RESULTS.review}</p>
                </div>
              </CardContent>
            </Card>
            <Card className="border-issue/30 bg-issue/5">
              <CardContent className="flex items-center gap-4 p-6">
                <div className="flex size-12 shrink-0 items-center justify-center rounded-full bg-issue/20">
                  <AlertTriangle className="size-6 text-issue" />
                </div>
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Issue Detected</p>
                  <p className="text-3xl font-bold text-issue">{MOCK_RESULTS.issue}</p>
                </div>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <CardTitle>Batch Results</CardTitle>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <div className="flex rounded-md border border-border p-1">
                  {(["all", "pass", "review", "issue"] as Filter[]).map((f) => (
                    <button
                      key={f}
                      onClick={() => setFilter(f)}
                      className={cn(
                        "rounded px-3 py-1 text-xs font-medium capitalize transition-colors",
                        filter === f ? "bg-muted text-foreground" : "text-muted-foreground hover:text-foreground"
                      )}
                    >
                      {f}
                    </button>
                  ))}
                </div>
                <Button render={<Link href="/review" />}>
                  Review Flagged Cases
                </Button>
              </div>
            </CardHeader>
            <CardContent className="px-0">
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-y border-border bg-muted/30 text-left">
                      <th className="px-6 py-3 font-medium text-muted-foreground">Package</th>
                      <th className="px-6 py-3 font-medium text-muted-foreground">Category</th>
                      <th className="px-6 py-3 font-medium text-muted-foreground">Result</th>
                      <th className="px-6 py-3 font-medium text-muted-foreground">Confidence</th>
                      <th className="px-6 py-3 font-medium text-muted-foreground">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {displayData.slice(0, 15).map((ins) => (
                      <tr key={ins.id} className="transition-colors hover:bg-muted/30">
                        <td className="px-6 py-3">
                          <div className="flex items-center gap-3">
                            <Image
                              src={ins.image || "/placeholder.svg"}
                              alt=""
                              width={32}
                              height={32}
                              className="size-8 rounded border border-border object-cover"
                            />
                            <div>
                              <p className="font-medium">{ins.product}</p>
                              <p className="text-xs text-muted-foreground">{ins.id}</p>
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-3 text-muted-foreground">{ins.category}</td>
                        <td className="px-6 py-3">
                          <StatusBadge status={ins.result} />
                        </td>
                        <td className="px-6 py-3">
                          <ConfidenceMeter value={ins.confidence} />
                        </td>
                        <td className="px-6 py-3">
                          <Button variant="ghost" size="sm" render={<Link href={`/inspections/${ins.id}`} />}>
                            View
                          </Button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  )
}

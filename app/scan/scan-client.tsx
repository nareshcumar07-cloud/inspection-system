"use client"

import { useState, useCallback, useRef } from "react"
import Image from "next/image"
import Link from "next/link"
import { UploadCloud, ScanLine, Loader2, RotateCcw, ArrowRight, ImageIcon } from "lucide-react"
import { cn } from "@/lib/utils"
import { PageHeader } from "@/components/page-header"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { PackageAnalysis } from "@/components/package-analysis"
import { inspections } from "@/lib/mock-data"
import type { Inspection } from "@/lib/types"

type Phase = "idle" | "analyzing" | "done"

const ANALYSIS_STEPS = [
  "Uploading image",
  "Detecting label regions",
  "Running OCR on declarations",
  "Extracting mandatory fields",
  "Matching against Legal Metrology rules",
  "Scoring confidence & compiling checklist",
]

const SAMPLES = [inspections[0], inspections[2]]

export function ScanClient() {
  const [phase, setPhase] = useState<Phase>("idle")
  const [preview, setPreview] = useState<string | null>(null)
  const [result, setResult] = useState<Inspection | null>(null)
  const [step, setStep] = useState(0)
  const [dragging, setDragging] = useState(false)
  const fileRef = useRef<HTMLInputElement>(null)

  const runAnalysis = useCallback((inspection: Inspection, image: string) => {
    setPreview(image)
    setResult(inspection)
    setPhase("analyzing")
    setStep(0)
    let i = 0
    const timer = setInterval(() => {
      i += 1
      if (i >= ANALYSIS_STEPS.length) {
        clearInterval(timer)
        setPhase("done")
      } else {
        setStep(i)
      }
    }, 550)
  }, [])

  const handleFile = useCallback(
    (file?: File) => {
      if (!file) return
      const url = URL.createObjectURL(file)
      // Simulate analysis using the first sample inspection's data
      runAnalysis({ ...SAMPLES[0], image: url }, url)
    },
    [runAnalysis],
  )

  const reset = () => {
    setPhase("idle")
    setPreview(null)
    setResult(null)
    setStep(0)
  }

  return (
    <div>
      <PageHeader
        title="Scan Product"
        description="Upload a package image to automatically screen its label declarations for Legal Metrology compliance."
      >
        {phase === "done" && (
          <>
            <Button variant="outline" onClick={reset}>
              <RotateCcw className="size-4" />
              Scan Another
            </Button>
            <Button asChild>
              <Link href="/reports">
                Generate Report
                <ArrowRight className="size-4" />
              </Link>
            </Button>
          </>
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
                  handleFile(e.dataTransfer.files?.[0])
                }}
                className={cn(
                  "flex flex-col items-center justify-center rounded-xl border-2 border-dashed px-6 py-14 text-center transition-colors",
                  dragging ? "border-primary bg-primary/5" : "border-border bg-secondary/40",
                )}
              >
                <span className="flex size-14 items-center justify-center rounded-full bg-primary/10 text-primary">
                  <UploadCloud className="size-7" />
                </span>
                <p className="mt-4 text-base font-semibold">Drop a package image here</p>
                <p className="mt-1 text-sm text-muted-foreground">PNG or JPG of the product label. Max 10 MB.</p>
                <Button className="mt-5" onClick={() => fileRef.current?.click()}>
                  <ImageIcon className="size-4" />
                  Choose Image
                </Button>
                <input
                  ref={fileRef}
                  type="file"
                  accept="image/*"
                  className="sr-only"
                  onChange={(e) => handleFile(e.target.files?.[0] ?? undefined)}
                />
              </div>

              <div className="mt-6">
                <p className="mb-3 text-sm font-medium text-muted-foreground">Or try a sample package</p>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {SAMPLES.map((s) => (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => runAnalysis(s, s.image)}
                      className="flex items-center gap-3 rounded-lg border border-border p-3 text-left transition-colors hover:border-primary/50 hover:bg-muted/50"
                    >
                      <Image
                        src={s.image || "/placeholder.svg"}
                        alt=""
                        width={56}
                        height={56}
                        className="size-14 rounded-md border border-border object-cover"
                      />
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold">{s.product}</p>
                        <p className="truncate text-xs text-muted-foreground">{s.category} · {s.manufacturer}</p>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {phase === "analyzing" && (
        <div className="mx-auto max-w-3xl">
          <Card>
            <CardContent className="flex flex-col items-center gap-6 py-10">
              <div className="relative">
                {preview && (
                  <Image
                    src={preview || "/placeholder.svg"}
                    alt=""
                    width={180}
                    height={225}
                    className="h-56 w-44 rounded-lg border border-border object-cover opacity-90"
                  />
                )}
                <div className="pointer-events-none absolute inset-0 overflow-hidden rounded-lg">
                  <div className="scan-line absolute inset-x-0 h-16 bg-gradient-to-b from-transparent via-primary/30 to-transparent" />
                </div>
              </div>
              <div className="w-full max-w-md">
                <p className="mb-4 flex items-center justify-center gap-2 text-sm font-semibold">
                  <Loader2 className="size-4 animate-spin text-primary" />
                  Analyzing package label…
                </p>
                <ol className="space-y-2.5">
                  {ANALYSIS_STEPS.map((label, i) => {
                    const state = i < step ? "done" : i === step ? "active" : "pending"
                    return (
                      <li key={label} className="flex items-center gap-3 text-sm">
                        <span
                          className={cn(
                            "flex size-5 shrink-0 items-center justify-center rounded-full text-[10px] font-bold",
                            state === "done" && "bg-success text-primary-foreground",
                            state === "active" && "bg-primary text-primary-foreground",
                            state === "pending" && "bg-muted text-muted-foreground",
                          )}
                        >
                          {state === "done" ? "✓" : i + 1}
                        </span>
                        <span className={cn(state === "pending" ? "text-muted-foreground" : "text-foreground")}>
                          {label}
                        </span>
                        {state === "active" && <Loader2 className="ml-auto size-3.5 animate-spin text-primary" />}
                      </li>
                    )
                  })}
                </ol>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {phase === "done" && result && (
        <div>
          <div className="mb-4 flex items-center gap-2 rounded-lg border border-success/30 bg-success-muted px-4 py-3">
            <ScanLine className="size-4 text-success" />
            <p className="text-sm font-medium text-success">
              Analysis complete — {result.checksPassed} of {result.checksTotal} checks passed.
            </p>
          </div>
          <PackageAnalysis inspection={result} />
        </div>
      )}
    </div>
  )
}

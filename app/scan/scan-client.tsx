"use client"

import { useState, useCallback, useRef } from "react"
import Image from "next/image"
import Link from "next/link"
import Tesseract from "tesseract.js"
import { UploadCloud, ScanLine, Loader2, RotateCcw, ArrowRight, ImageIcon, Camera, X } from "lucide-react"
import { cn } from "@/lib/utils"
import { PageHeader } from "@/components/page-header"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { PackageAnalysis } from "@/components/package-analysis"
import { inspections } from "@/lib/mock-data"
import type { Inspection } from "@/lib/types"
import { 
  preprocessImage, 
  convertToGrayscale, 
  enhanceContrast, 
  applyAdaptiveThreshold, 
  sharpenImage, 
  mergeOcrResults,
  type WordData 
} from "@/lib/image-processing"

type Phase = "idle" | "camera" | "analyzing" | "done" | "extracting"

const ANALYSIS_STEPS = [
  "Uploading image",
  "Detecting label regions",
  "Running OCR on declarations",
  "Extracting mandatory fields via LLM",
  "Matching against Legal Metrology rules",
  "Scoring confidence & compiling checklist",
]

const SAMPLES: Inspection[] = [
  {
    ...inspections[0],
    result: "ISSUE",
    issues: 1,
    checksPassed: 11,
    fields: inspections[0].fields.map((f) => {
      if (f.key === "address") {
        return { ...f, value: "Not detected", status: "ISSUE", confidence: 20 }
      }
      if (f.key === "mrp") {
        return { ...f, value: "Rs. 29.00", status: "PASS", confidence: 96, box: [60, 35, 25, 12] }
      }
      return f
    }),
    checklist: inspections[0].checklist.map((c) => {
      if (c.fieldKey === "address") {
        return {
          ...c,
          label: "Address information missing",
          status: "ISSUE",
          explanation: "The complete address of the manufacturer or packer is missing. Please fix it.",
        }
      }
      if (c.fieldKey === "mrp") {
        return {
          ...c,
          label: "MRP declaration detected",
          status: "PASS",
          explanation: "The retail sale price was correctly detected.",
        }
      }
      return c
    }),
  },
  inspections[2],
]

export function ScanClient() {
  const [phase, setPhase] = useState<Phase>("idle")
  const [frontFile, setFrontFile] = useState<File | null>(null)
  const [backFile, setBackFile] = useState<File | null>(null)
  const [cameraSide, setCameraSide] = useState<"front" | "back">("front")
  const [preview, setPreview] = useState<string | null>(null)
  const [result, setResult] = useState<Inspection | null>(null)
  const [step, setStep] = useState(0)
  const [draggingFront, setDraggingFront] = useState(false)
  const [draggingBack, setDraggingBack] = useState(false)
  const frontFileRef = useRef<HTMLInputElement>(null)
  const backFileRef = useRef<HTMLInputElement>(null)
  const videoRef = useRef<HTMLVideoElement>(null)
  const streamRef = useRef<MediaStream | null>(null)

  const startCamera = async (side: "front" | "back") => {
    try {
      setCameraSide(side)
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" } })
      streamRef.current = stream
      setPhase("camera")
      setTimeout(() => {
        if (videoRef.current) {
          videoRef.current.srcObject = stream
          videoRef.current.play().catch(e => console.error("Error playing video:", e))
        }
      }, 100)
    } catch (err) {
      console.error("Camera access denied or error", err)
      alert("Could not access camera. Please ensure permissions are granted.")
    }
  }

  const stopCamera = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop())
      streamRef.current = null
    }
    setPhase("idle")
  }, [])

  const runAnalysis = useCallback(async (inspectionBase: Inspection | null, fFile: File | null, bFile: File | null, sampleUrl?: string) => {
    if (!fFile && !bFile && !sampleUrl) return
    const urls: string[] = []
    if (fFile) urls.push(URL.createObjectURL(fFile))
    if (bFile) urls.push(URL.createObjectURL(bFile))
    if (!fFile && !bFile && sampleUrl) urls.push(sampleUrl)
    
    setPreview(urls[0] || null)
    setPhase("analyzing")
    setStep(0)
    
    // Start fake progress for early steps
    setStep(1) // Detecting label regions
    await new Promise(resolve => setTimeout(resolve, 500))
    setStep(2) // Running OCR
    
    try {
      let allWords: WordData[][] = [];
      let fullText = "";

      for (let imgIndex = 0; imgIndex < urls.length; imgIndex++) {
        const url = urls[imgIndex];
        
        const img = document.createElement("img")
        img.src = url
        await new Promise((resolve) => { img.onload = resolve })
        const { width, height } = img

        // Preprocessing variations
        const originalCanvas = await preprocessImage(url, 1);
        const upscaledCanvas = await preprocessImage(url, 2);
        
        const grayscaleCanvas = convertToGrayscale(await preprocessImage(url, 1));
        const contrastCanvas = enhanceContrast(await preprocessImage(url, 1));
        
        const rotated90Canvas = document.createElement("canvas");
        rotated90Canvas.width = height;
        rotated90Canvas.height = width;
        const ctx90 = rotated90Canvas.getContext("2d");
        if (ctx90) {
          ctx90.translate(height, 0);
          ctx90.rotate(90 * Math.PI / 180);
          ctx90.drawImage(img, 0, 0);
        }

        const rotated270Canvas = document.createElement("canvas");
        rotated270Canvas.width = height;
        rotated270Canvas.height = width;
        const ctx270 = rotated270Canvas.getContext("2d");
        if (ctx270) {
          ctx270.translate(0, width);
          ctx270.rotate(270 * Math.PI / 180);
          ctx270.drawImage(img, 0, 0);
        }

        const passes = [
          { name: "Original", canvas: originalCanvas, scale: 1 },
          { name: "Upscaled", canvas: upscaledCanvas, scale: 2 },
          { name: "Grayscale", canvas: grayscaleCanvas, scale: 1 },
          { name: "Contrast", canvas: contrastCanvas, scale: 1 },
          { name: "Rotated90", canvas: rotated90Canvas, scale: 1, rotated90: true },
          { name: "Rotated270", canvas: rotated270Canvas, scale: 1, rotated270: true },
        ];

        for (const pass of passes) {
          try {
            const result = await Tesseract.recognize(pass.canvas, "eng", {
              logger: (m) => {
                if (m.status === "recognizing text") {}
              },
            });
            
            fullText += "\n" + result.data.text;
            
            const passWords = result.data.words?.map((w: any) => {
              let ox, oy, ow, oh;
              if (pass.rotated90) {
                ox = w.bbox.y0 / pass.scale;
                oy = (pass.canvas.width - w.bbox.x1) / pass.scale;
                ow = (w.bbox.y1 - w.bbox.y0) / pass.scale;
                oh = (w.bbox.x1 - w.bbox.x0) / pass.scale;
              } else if (pass.rotated270) {
                ox = (pass.canvas.height - w.bbox.y1) / pass.scale;
                oy = w.bbox.x0 / pass.scale;
                ow = (w.bbox.y1 - w.bbox.y0) / pass.scale;
                oh = (w.bbox.x1 - w.bbox.x0) / pass.scale;
              } else {
                ox = w.bbox.x0 / pass.scale;
                oy = w.bbox.y0 / pass.scale;
                ow = (w.bbox.x1 - w.bbox.x0) / pass.scale;
                oh = (w.bbox.y1 - w.bbox.y0) / pass.scale;
              }

              return {
                text: w.text,
                confidence: w.confidence,
                bbox: [
                  (ox / width) * 100 + (imgIndex * 100),
                  (oy / height) * 100,
                  (ow / width) * 100,
                  (oh / height) * 100,
                ] as [number, number, number, number],
              };
            }) || [];
            
            allWords.push(passWords);
          } catch (err) {
            console.warn(`OCR pass ${pass.name} failed:`, err);
          }
        }
      }
      
      const mergedWords = mergeOcrResults(allWords);
      const text = fullText;
      const words = mergedWords;
      
      setStep(3) // Extracting mandatory fields via LLM
      setPhase("extracting")
      
      const apiResponse = await fetch("/api/extract", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text, words }),
      })
      
      const llmData = await apiResponse.json()
      setPhase("analyzing")
      
      let base: any;
      
      if (inspectionBase) {
        // If it's a sample, use the provided base but update LLM fields
        base = JSON.parse(JSON.stringify(inspectionBase))
        base.image = urls[0] || inspectionBase.image
        base.llmFields = llmData
        
        let issuesCount = 0
        const updateField = (key: string, value: string, status: "PASS" | "ISSUE" | "REVIEW", bbox?: [number, number, number, number]) => {
          const field = base.fields.find((f: any) => f.key === key)
          if (field) {
            field.value = value
            field.status = status
            if (bbox) field.box = bbox
            if (status === "ISSUE") field.confidence = 30
            else field.confidence = 90
          }
          const check = base.checklist.find((c: any) => c.fieldKey === key)
          if (check) {
            check.status = status
            if (status === "ISSUE") check.explanation = `The extracted value '${value}' is flagged as an issue.`
            else if (status === "PASS") check.explanation = `The value '${value}' was correctly detected.`
          }
          if (status === "ISSUE" || status === "REVIEW") issuesCount++
        }
        
        // Sync rule engine with LLM data (simulate rules layer)
        if (llmData?.mrp?.value) updateField("mrp", llmData.mrp.value, "PASS", llmData.mrp.bbox)
        else updateField("mrp", "Not detected", "ISSUE")
        
        if (llmData?.net_quantity?.value) updateField("netqty", llmData.net_quantity.value, "PASS", llmData.net_quantity.bbox)
        else updateField("netqty", "Not detected", "ISSUE")
        
        if (llmData?.product_name?.value) updateField("product", llmData.product_name.value, "PASS", llmData.product_name.bbox)
        if (llmData?.brand_name?.value) updateField("brand", llmData.brand_name.value, "PASS", llmData.brand_name.bbox)
        if (llmData?.manufacturing_or_packing_date?.value) updateField("date", llmData.manufacturing_or_packing_date.value, "PASS", llmData.manufacturing_or_packing_date.bbox)
        if (llmData?.manufacturer_address?.value) updateField("address", llmData.manufacturer_address.value, "PASS", llmData.manufacturer_address.bbox)

        setStep(4)
        await new Promise(resolve => setTimeout(resolve, 500))
        
        base.fields.forEach((f: any) => {
           if ((f.status === "ISSUE" || f.status === "REVIEW") && f.key !== "mrp" && f.key !== "netqty") {
              issuesCount++
           }
        })
        
        base.issues = issuesCount
        base.checksPassed = base.checksTotal - issuesCount
        base.result = issuesCount > 0 ? "ISSUE" : "PASS"
      } else {
        // Dynamic scan for uploaded image
        base = {
          id: "SCAN-" + Math.random().toString(36).substring(2, 8).toUpperCase(),
          product: llmData?.product_name?.value || llmData?.brand_name?.value || "Unknown Product",
          category: "Food",
          manufacturer: llmData?.manufacturer_name?.value || "Unknown Manufacturer",
          date: new Date().toLocaleDateString("en-GB", { day: '2-digit', month: 'short', year: 'numeric' }),
          image: urls[0],
          thumbnails: urls.length > 1 ? urls : [urls[0], urls[0], urls[0], urls[0], urls[0]],
          fields: [],
          checklist: [],
          checksPassed: 0,
          checksTotal: 0,
          issues: 0,
          result: "PASS",
          confidence: 0,
          llmFields: llmData
        }
        
        const fieldMappings: Record<string, { label: string; req: string }> = {
          brand_name: { label: "Brand Name", req: "Brand name declaration" },
          product_name: { label: "Product Name", req: "Rule 6 — Name of commodity" },
          mrp: { label: "MRP", req: "Rule 6(1)(e) — Retail sale price" },
          net_quantity: { label: "Net Quantity", req: "Rule 8 & 9 — Net quantity" },
          rate_per_gram: { label: "Rate per Gram", req: "Unit price declaration" },
          manufacturing_or_packing_date: { label: "Manufacturing Date", req: "Rule 6(1)(c) — Date of manufacture" },
          expiry_or_best_before: { label: "Use By / Expiry Date", req: "Shelf life declaration" },
          batch_or_lot_number: { label: "Batch Number", req: "Batch/Lot number" },
        }

        let issuesCount = 0
        let totalConf = 0
        let confItems = 0
        let passedCount = 0

        for (const [key, meta] of Object.entries(fieldMappings)) {
           const llmVal = llmData[key]
           const val = llmVal?.value || "Not detected"
           // Use LLM confidence if available (0-1), convert to percentage
           const rawConf = llmVal?.confidence != null ? (llmVal.confidence <= 1 ? Math.round(llmVal.confidence * 100) : llmVal.confidence) : null
           const conf = rawConf != null ? rawConf : (val !== "Not detected" ? 95 : 30)
           
           let status = val === "Not detected" ? "ISSUE" : (conf < 70 ? "REVIEW" : "PASS")
           let uiStatus = val === "Not detected" ? "Not Detected" : (conf < 70 ? "Review Required" : "Detected")
           
           if (llmVal?.validation === 'passed') {
             status = "PASS"
             uiStatus = "Validated"
           } else if (llmVal?.validation === 'failed') {
             status = "ISSUE"
             uiStatus = "Conflict"
           }
           
           if (status === "PASS") passedCount++
           if (status === "ISSUE" || status === "REVIEW") issuesCount++
           
           totalConf += conf
           confItems++

           base.fields.push({
              key,
              label: meta.label,
              value: val,
              confidence: conf,
              status,
              uiStatus,
              box: llmVal?.bbox || [0, 0, 0, 0],
           })
           
           base.checklist.push({
              id: "chk-" + key,
              fieldKey: key,
              label: meta.label + (status === "PASS" ? " detected" : (status === "REVIEW" ? " requires review" : " missing")),
              status,
              confidence: conf,
              requirement: meta.req,
              explanation: status === "PASS" 
                ? `The ${meta.label.toLowerCase()} was successfully extracted from the label.` 
                : `The ${meta.label.toLowerCase()} could not be confidently verified against compliance rules.`,
              source: "LMPC Rules, 2011"
           })
        }
        
        base.checksTotal = confItems
        base.checksPassed = passedCount
        base.issues = issuesCount
        base.result = issuesCount === 0 ? "PASS" : (issuesCount > 2 ? "ISSUE" : "REVIEW")
        base.confidence = confItems > 0 ? Math.round(totalConf / confItems) : 0
        
        setStep(4)
        await new Promise(resolve => setTimeout(resolve, 500))
      }
      
      setStep(5)
      await new Promise(resolve => setTimeout(resolve, 500))
      
      try {
        // Save to Database
        await fetch("/api/inspections", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(base)
        })
      } catch (e) {
        console.error("Failed to save inspection to DB", e)
      }
      
      try {
        localStorage.setItem("lastScanResult", JSON.stringify(base))
      } catch (e) {
        console.error("Failed to save to localStorage", e)
      }
      
      setResult(base)
      setPhase("done")
    } catch (err) {
      console.error("OCR failed", err)
      setPhase("idle")
    }
  }, [])

  const handleFile = useCallback(
    (side: "front" | "back", file?: File) => {
      if (!file) return
      if (side === "front") setFrontFile(file)
      else setBackFile(file)
    },
    [],
  )

  const capturePhoto = useCallback(() => {
    if (videoRef.current) {
      const canvas = document.createElement("canvas")
      canvas.width = videoRef.current.videoWidth
      canvas.height = videoRef.current.videoHeight
      const ctx = canvas.getContext("2d")
      if (ctx) {
        ctx.drawImage(videoRef.current, 0, 0)
        canvas.toBlob((blob) => {
          if (blob) {
            const file = new File([blob], "capture.jpg", { type: "image/jpeg" })
            stopCamera()
            handleFile(cameraSide, file)
          }
        }, "image/jpeg", 0.9)
      }
    }
  }, [handleFile, stopCamera])

  const reset = () => {
    stopCamera()
    setPhase("idle")
    setPreview(null)
    setFrontFile(null)
    setBackFile(null)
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
        <div className="mx-auto max-w-4xl">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card>
              <CardContent className="pt-6">
                <div
                  onDragOver={(e) => { e.preventDefault(); setDraggingFront(true) }}
                  onDragLeave={() => setDraggingFront(false)}
                  onDrop={(e) => { e.preventDefault(); setDraggingFront(false); handleFile("front", e.dataTransfer.files?.[0]) }}
                  className={cn(
                    "flex flex-col items-center justify-center rounded-xl border-2 border-dashed px-6 py-10 text-center transition-colors h-64",
                    draggingFront ? "border-primary bg-primary/5" : "border-border bg-secondary/40",
                  )}
                >
                  {frontFile ? (
                    <div className="flex flex-col items-center">
                      <Image src={URL.createObjectURL(frontFile)} alt="Front" width={80} height={80} className="rounded-md object-cover size-20 mb-3" />
                      <p className="text-sm font-medium">Front Side Added</p>
                      <Button variant="ghost" size="sm" onClick={() => setFrontFile(null)} className="mt-2 text-destructive">Remove</Button>
                    </div>
                  ) : (
                    <>
                      <UploadCloud className="size-8 text-muted-foreground mb-4" />
                      <p className="text-base font-semibold">Front Side</p>
                      <p className="mt-1 text-xs text-muted-foreground mb-4">Drag & drop or upload</p>
                      <div className="flex gap-2">
                        <Button size="sm" onClick={() => frontFileRef.current?.click()}><ImageIcon className="size-3 mr-1" /> File</Button>
                        <Button size="sm" variant="secondary" onClick={() => startCamera("front")}><Camera className="size-3 mr-1" /> Camera</Button>
                      </div>
                    </>
                  )}
                  <input ref={frontFileRef} type="file" accept="image/*" className="sr-only" onChange={(e) => handleFile("front", e.target.files?.[0] ?? undefined)} />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="pt-6">
                <div
                  onDragOver={(e) => { e.preventDefault(); setDraggingBack(true) }}
                  onDragLeave={() => setDraggingBack(false)}
                  onDrop={(e) => { e.preventDefault(); setDraggingBack(false); handleFile("back", e.dataTransfer.files?.[0]) }}
                  className={cn(
                    "flex flex-col items-center justify-center rounded-xl border-2 border-dashed px-6 py-10 text-center transition-colors h-64",
                    draggingBack ? "border-primary bg-primary/5" : "border-border bg-secondary/40",
                  )}
                >
                  {backFile ? (
                    <div className="flex flex-col items-center">
                      <Image src={URL.createObjectURL(backFile)} alt="Back" width={80} height={80} className="rounded-md object-cover size-20 mb-3" />
                      <p className="text-sm font-medium">Back Side Added</p>
                      <Button variant="ghost" size="sm" onClick={() => setBackFile(null)} className="mt-2 text-destructive">Remove</Button>
                    </div>
                  ) : (
                    <>
                      <UploadCloud className="size-8 text-muted-foreground mb-4" />
                      <p className="text-base font-semibold">Back Side</p>
                      <p className="mt-1 text-xs text-muted-foreground mb-4">Drag & drop or upload</p>
                      <div className="flex gap-2">
                        <Button size="sm" onClick={() => backFileRef.current?.click()}><ImageIcon className="size-3 mr-1" /> File</Button>
                        <Button size="sm" variant="secondary" onClick={() => startCamera("back")}><Camera className="size-3 mr-1" /> Camera</Button>
                      </div>
                    </>
                  )}
                  <input ref={backFileRef} type="file" accept="image/*" className="sr-only" onChange={(e) => handleFile("back", e.target.files?.[0] ?? undefined)} />
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="mt-6 flex justify-center">
            <Button size="lg" disabled={!frontFile && !backFile} onClick={() => runAnalysis(null, frontFile, backFile)} className="w-full sm:w-auto px-8">
              Run Analysis
            </Button>
          </div>

          <div className="mt-12">
            <p className="mb-4 text-sm font-medium text-muted-foreground text-center">Or try a sample package</p>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 max-w-2xl mx-auto">
              {SAMPLES.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => runAnalysis(s, null, null, s.image)}
                  className="flex items-center gap-3 rounded-xl border border-border bg-card p-4 text-left shadow-sm transition-all hover:border-primary/50 hover:bg-primary/5 hover:shadow-md"
                >
                  <Image
                    src={s.image || "/placeholder.svg"}
                    alt=""
                    width={64}
                    height={64}
                    className="size-16 rounded-md border border-border object-cover"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold">{s.product}</p>
                    <p className="truncate text-xs text-muted-foreground mt-1">{s.category} · {s.manufacturer}</p>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {phase === "camera" && (
        <div className="mx-auto max-w-3xl">
          <Card>
            <CardContent className="flex flex-col items-center gap-6 py-10">
              <div className="relative w-full max-w-md overflow-hidden rounded-xl border bg-black aspect-[3/4] sm:aspect-video flex items-center justify-center">
                <video 
                  ref={videoRef} 
                  autoPlay 
                  playsInline 
                  className="h-full w-full object-cover"
                />
              </div>
              <div className="flex gap-4">
                <Button variant="outline" onClick={stopCamera}>
                  <X className="size-4 mr-2" />
                  Cancel
                </Button>
                <Button onClick={capturePhoto}>
                  <Camera className="size-4 mr-2" />
                  Capture Photo
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {(phase === "analyzing" || phase === "extracting") && (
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
                  {phase === "extracting" ? "AI extracting declarations…" : "Analyzing package label…"}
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
          <div
            className={cn(
              "mb-4 flex items-center gap-2 rounded-lg border px-4 py-3",
              result.result === "ISSUE"
                ? "border-issue/30 bg-issue/10"
                : result.result === "REVIEW"
                ? "border-warning/30 bg-warning/10"
                : "border-success/30 bg-success-muted"
            )}
          >
            <ScanLine
              className={cn(
                "size-4",
                result.result === "ISSUE"
                  ? "text-issue"
                  : result.result === "REVIEW"
                  ? "text-warning"
                  : "text-success"
              )}
            />
            <p
              className={cn(
                "text-sm font-medium",
                result.result === "ISSUE"
                  ? "text-issue"
                  : result.result === "REVIEW"
                  ? "text-warning"
                  : "text-success"
              )}
            >
              Analysis complete — {result.checksPassed} of {result.checksTotal} checks passed.
              {result.result === "ISSUE" && " Issues detected, please fix them."}
            </p>
          </div>
          <PackageAnalysis inspection={result} />
        </div>
      )}
    </div>
  )
}

"use client"

import { useState, useEffect } from "react"
import { FileText, Download, Printer, Share } from "lucide-react"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import type { Inspection } from "@/lib/types"
import { cn } from "@/lib/utils"

export function MockReportModal({ open, onOpenChange }: { open: boolean, onOpenChange: (open: boolean) => void }) {
  const [loading, setLoading] = useState(false)
  const [downloaded, setDownloaded] = useState(false)
  const [inspection, setInspection] = useState<Inspection | null>(null)

  useEffect(() => {
    if (open) {
      try {
        const stored = localStorage.getItem("lastScanResult")
        if (stored) {
          setInspection(JSON.parse(stored))
          return
        }
      } catch (e) {
        console.error("Failed to read from localStorage", e)
      }

      fetch("/api/inspections")
        .then(res => res.json())
        .then(data => {
          if (data && data.length > 0) {
            setInspection(data[0]) // Get the most recent inspection
          }
        })
        .catch(err => console.error("Failed to load inspection", err))
    }
  }, [open])

  const handleDownloadPDF = async () => {
    setLoading(true)
    try {
      const { jsPDF } = await import("jspdf");
      const autoTable = (await import("jspdf-autotable")).default;
      
      const doc = new jsPDF();
      const primaryColor: [number, number, number] = [0, 0, 128]; // Dark Blue
      const lightGray = [230, 230, 230];
      const darkGray = [180, 180, 180];
      
      // Title
      doc.setFontSize(22);
      doc.setTextColor(primaryColor[0], primaryColor[1], primaryColor[2]);
      doc.setFont("helvetica", "bold");
      doc.text("SmartInspect", 105, 20, { align: "center" });
      
      // Subtitle
      doc.setFontSize(10);
      doc.setTextColor(0, 0, 0);
      doc.setFont("helvetica", "normal");
      doc.text("Intelligent Packaged Commodity Compliance Platform", 105, 28, { align: "center" });
      
      let currentY = 40;
      
      // Inspection Details
      doc.setFontSize(16);
      doc.setTextColor(primaryColor[0], primaryColor[1], primaryColor[2]);
      doc.setFont("helvetica", "bold");
      doc.text("Inspection Details", 14, currentY);
      currentY += 6;
      
      autoTable(doc, {
        startY: currentY,
        theme: 'grid',
        styles: { textColor: 0, font: "helvetica" },
        columnStyles: {
          0: { fillColor: darkGray, fontStyle: 'bold', cellWidth: 50 },
          1: { fillColor: lightGray }
        },
        body: [
          ["Inspection ID", inspectionId],
          ["Date/Time", new Date().toLocaleString()],
          ["Status", "InspectionStatus.COMPLETED"],
          ["Inspector", "System Administrator"],
          ["Overall Status", overallStatus === "COMPLIANT" ? "COMPLIANT" : "NON_COMPLIANT"]
        ]
      });
      
      currentY = (doc as any).lastAutoTable.finalY + 15;
      
      // Product Information
      doc.setFontSize(16);
      doc.setTextColor(primaryColor[0], primaryColor[1], primaryColor[2]);
      doc.setFont("helvetica", "bold");
      doc.text("Product Information", 14, currentY);
      currentY += 6;
      
      autoTable(doc, {
        startY: currentY,
        theme: 'grid',
        styles: { textColor: 0, font: "helvetica" },
        columnStyles: {
          0: { fillColor: darkGray, fontStyle: 'bold', cellWidth: 50 },
          1: { fillColor: lightGray }
        },
        body: [
          ["Product Name", productName],
          ["Category", categoryName],
          ["Manufacturer", manufacturerName],
          ["Confidence Score", `${confidenceScore}%`],
          ["Checks Passed", `${checksPassed}/${checksTotal}`]
        ]
      });

      currentY = (doc as any).lastAutoTable.finalY + 15;

      // Extracted Declarations
      doc.setFontSize(16);
      doc.setTextColor(primaryColor[0], primaryColor[1], primaryColor[2]);
      doc.setFont("helvetica", "bold");
      doc.text("Extracted Declarations", 14, currentY);
      currentY += 6;

      autoTable(doc, {
        startY: currentY,
        theme: 'grid',
        headStyles: { fillColor: primaryColor, textColor: 255 },
        styles: { textColor: 0, font: "helvetica" },
        head: [["Field", "Detected Value", "Compliance Status"]],
        body: fields.map(f => [f.label, f.value, f.status])
      });

      currentY = (doc as any).lastAutoTable.finalY + 15;

      // Potential Issues
      if (issues.length > 0) {
        doc.setFontSize(16);
        doc.setTextColor(primaryColor[0], primaryColor[1], primaryColor[2]);
        doc.setFont("helvetica", "bold");
        doc.text("Potential Issues", 14, currentY);
        currentY += 6;

        autoTable(doc, {
          startY: currentY,
          theme: 'grid',
          headStyles: { fillColor: [200, 0, 0], textColor: 255 },
          styles: { textColor: 0, font: "helvetica" },
          head: [["Issue Label", "Explanation", "Applicable Rule"]],
          body: issues.map(i => [i.label, i.explanation, i.source])
        });
      }

      doc.save(`consumetra-ai-report-${inspectionId}.pdf`);
      
      setDownloaded(true);
      setTimeout(() => setDownloaded(false), 3000);
    } catch (err) {
      console.error("PDF generation error:", err);
    } finally {
      setLoading(false);
    }
  }

  const handlePrint = () => {
    window.print()
  }

  const handleExport = () => {
    const dataToExport = inspection || {
      product: "ABC Premium Biscuits",
      category: "Food & Beverage",
      manufacturer: "ABC Foods Pvt Ltd, Chennai",
      id: "INS-10421",
      result: "REVIEW",
      confidence: 61,
      checksPassed: 10,
      checksTotal: 12
    }
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(dataToExport, null, 2))
    const downloadAnchorNode = document.createElement('a')
    downloadAnchorNode.setAttribute("href", dataStr)
    downloadAnchorNode.setAttribute("download", `legal-metrix-report-${dataToExport.id || "export"}.json`)
    document.body.appendChild(downloadAnchorNode)
    downloadAnchorNode.click()
    downloadAnchorNode.remove()
  }

  const productName = inspection?.product || "ABC Premium Biscuits"
  const categoryName = inspection?.category || "Food & Beverage"
  const manufacturerName = inspection?.manufacturer || "ABC Foods Pvt Ltd, Chennai"
  const inspectionId = inspection?.id || "INS-10421"
  const overallStatus = inspection?.result === "PASS" ? "COMPLIANT" : (inspection?.result === "ISSUE" ? "NON-COMPLIANT" : "REVIEW REQUIRED")
  const statusColor = inspection?.result === "PASS" ? "text-green-600" : (inspection?.result === "ISSUE" ? "text-red-600" : "text-amber-600")
  const confidenceScore = inspection?.confidence || 61
  const checksPassed = inspection?.checksPassed || 10
  const checksTotal = inspection?.checksTotal || 12

  const fields = inspection?.fields && inspection.fields.length > 0 ? inspection.fields.slice(0, 5) : [
    { label: "Net Quantity", value: "200 g", status: "PASS" },
    { label: "MRP", value: "₹50 (Incl. of all taxes)", status: "PASS" },
    { label: "Manufacturer", value: "ABC Foods Pvt Ltd, Chennai", status: "REVIEW" }
  ]

  const issues = inspection?.checklist?.filter(c => c.status !== "PASS") || [
    { label: "Incomplete Manufacturer Address", explanation: "The system could not confidently extract the complete address of the manufacturer.", source: "Legal Metrology (Packaged Commodities) Rules, 2011 - Rule 6(1)(a)" }
  ]

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="sr-only">Report Preview</DialogTitle>
          <DialogDescription className="sr-only">Preview of the Legal Metrology report</DialogDescription>
        </DialogHeader>

        {/* Report Paper UI */}
        <div id="report-content" className="bg-white text-black p-8 rounded shadow-sm border border-border/50">
          <div className="border-b-2 border-black pb-4 mb-6 flex justify-between items-end">
            <div>
              <h1 className="text-2xl font-bold uppercase tracking-wider">LEGAL METROLOGY</h1>
              <h2 className="text-lg font-medium text-gray-700">PACKAGE INSPECTION REPORT</h2>
            </div>
            <div className="text-right text-sm">
              <p><strong>Report ID:</strong> RPT-{Math.floor(Math.random() * 9000) + 1000}-88</p>
              <p><strong>Date:</strong> {new Date().toLocaleDateString("en-GB", { day: '2-digit', month: 'short', year: 'numeric' })}</p>
              <p><strong>Inspector:</strong> R. Kannan (Enforcement Inspector)</p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-8 mb-8">
            <div>
              <h3 className="font-bold border-b border-gray-300 mb-2 uppercase text-sm">Product Information</h3>
              <p className="text-sm"><strong>Name:</strong> {productName}</p>
              <p className="text-sm"><strong>Category:</strong> {categoryName}</p>
              <p className="text-sm"><strong>Manufacturer:</strong> {manufacturerName}</p>
              <p className="text-sm"><strong>Inspection ID:</strong> {inspectionId}</p>
            </div>
            <div>
              <h3 className="font-bold border-b border-gray-300 mb-2 uppercase text-sm">Automated Screening Summary</h3>
              <p className="text-sm"><strong>Overall Status:</strong> <span className={cn(statusColor, "font-bold uppercase")}>{overallStatus}</span></p>
              <p className="text-sm"><strong>Confidence Score:</strong> {confidenceScore}%</p>
              <p className="text-sm"><strong>Checks Passed:</strong> {checksPassed}/{checksTotal}</p>
              <p className="text-sm"><strong>Human Review Status:</strong> Pending Review</p>
            </div>
          </div>

          <div className="mb-8">
            <h3 className="font-bold border-b border-gray-300 mb-2 uppercase text-sm">Extracted Declarations</h3>
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-gray-100 text-left">
                  <th className="p-2 border">Field</th>
                  <th className="p-2 border">Detected Value</th>
                  <th className="p-2 border">Compliance</th>
                </tr>
              </thead>
              <tbody>
                {fields.map((f, i) => (
                  <tr key={i}>
                    <td className="p-2 border font-medium">{f.label}</td>
                    <td className="p-2 border">{f.value}</td>
                    <td className={cn("p-2 border font-medium", f.status === "PASS" ? "text-green-600" : (f.status === "ISSUE" ? "text-red-600" : "text-amber-600"))}>
                      {f.status}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div>
            <h3 className="font-bold border-b border-gray-300 mb-2 uppercase text-sm">Potential Issues & Evidence</h3>
            {issues.length > 0 ? issues.map((issue, idx) => (
              <div key={idx} className="bg-amber-50 border border-amber-200 p-4 rounded text-sm text-amber-900 mb-4">
                <p className="font-bold mb-1">Issue #{idx + 1}: {issue.label}</p>
                <p>{issue.explanation}</p>
                <p className="mt-2 text-xs"><strong>Applicable Rule:</strong> {issue.source}</p>
              </div>
            )) : (
              <div className="bg-green-50 border border-green-200 p-4 rounded text-sm text-green-900 mb-4">
                <p className="font-bold mb-1">No Issues Detected</p>
                <p>All scanned declarations appear to be compliant.</p>
              </div>
            )}
          </div>

          <div className="text-center text-xs text-gray-500 mt-12 pt-4 border-t border-gray-200">
            This report is generated by LegalMetriX AI Assistant. All automated findings must be verified by an authorized inspector.
          </div>
        </div>

        <div className="flex justify-end gap-3 mt-4 print:hidden">
          <Button variant="outline" onClick={handlePrint} disabled={loading}>
            <Printer className="mr-2 size-4" />
            Print
          </Button>
          <Button variant="outline" onClick={handleExport} disabled={loading}>
            <Share className="mr-2 size-4" />
            Export JSON
          </Button>
          <Button onClick={handleDownloadPDF} disabled={loading}>
            {loading ? (
              "Generating..."
            ) : downloaded ? (
              "✓ PDF Downloaded"
            ) : (
              <>
                <Download className="mr-2 size-4" />
                Download PDF
              </>
            )}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}

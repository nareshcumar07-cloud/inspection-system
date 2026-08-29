"use client"

import { useState } from "react"
import { FileText, Download, Printer, Share } from "lucide-react"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"

export function MockReportModal({ open, onOpenChange }: { open: boolean, onOpenChange: (open: boolean) => void }) {
  const [loading, setLoading] = useState(false)
  const [downloaded, setDownloaded] = useState(false)

  const handleAction = () => {
    setLoading(true)
    setTimeout(() => {
      setLoading(false)
      setDownloaded(true)
      setTimeout(() => setDownloaded(false), 3000)
    }, 1500)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="sr-only">Report Preview</DialogTitle>
          <DialogDescription className="sr-only">Preview of the Legal Metrology report</DialogDescription>
        </DialogHeader>

        {/* Report Paper UI */}
        <div className="bg-white text-black p-8 rounded shadow-sm border border-border/50">
          <div className="border-b-2 border-black pb-4 mb-6 flex justify-between items-end">
            <div>
              <h1 className="text-2xl font-bold uppercase tracking-wider">LEGAL METROLOGY</h1>
              <h2 className="text-lg font-medium text-gray-700">PACKAGE INSPECTION REPORT</h2>
            </div>
            <div className="text-right text-sm">
              <p><strong>Report ID:</strong> RPT-2041-88</p>
              <p><strong>Date:</strong> 28 Aug 2026</p>
              <p><strong>Inspector:</strong> R. Kannan (Enforcement Inspector)</p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-8 mb-8">
            <div>
              <h3 className="font-bold border-b border-gray-300 mb-2 uppercase text-sm">Product Information</h3>
              <p className="text-sm"><strong>Name:</strong> ABC Premium Biscuits</p>
              <p className="text-sm"><strong>Category:</strong> Food & Beverage</p>
              <p className="text-sm"><strong>Manufacturer:</strong> ABC Foods Pvt Ltd, Chennai</p>
              <p className="text-sm"><strong>Inspection ID:</strong> INS-10421</p>
            </div>
            <div>
              <h3 className="font-bold border-b border-gray-300 mb-2 uppercase text-sm">Automated Screening Summary</h3>
              <p className="text-sm"><strong>Overall Status:</strong> <span className="text-amber-600 font-bold">REVIEW REQUIRED</span></p>
              <p className="text-sm"><strong>Confidence Score:</strong> 61%</p>
              <p className="text-sm"><strong>Checks Passed:</strong> 10/12</p>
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
                <tr>
                  <td className="p-2 border font-medium">Net Quantity</td>
                  <td className="p-2 border">200 g</td>
                  <td className="p-2 border text-green-600 font-medium">PASS</td>
                </tr>
                <tr>
                  <td className="p-2 border font-medium">MRP</td>
                  <td className="p-2 border">₹50 (Incl. of all taxes)</td>
                  <td className="p-2 border text-green-600 font-medium">PASS</td>
                </tr>
                <tr>
                  <td className="p-2 border font-medium">Manufacturer</td>
                  <td className="p-2 border">ABC Foods Pvt Ltd, Chennai</td>
                  <td className="p-2 border text-amber-600 font-medium">REVIEW</td>
                </tr>
              </tbody>
            </table>
          </div>

          <div>
            <h3 className="font-bold border-b border-gray-300 mb-2 uppercase text-sm">Potential Issues & Evidence</h3>
            <div className="bg-amber-50 border border-amber-200 p-4 rounded text-sm text-amber-900 mb-4">
              <p className="font-bold mb-1">Issue #1: Incomplete Manufacturer Address</p>
              <p>The system could not confidently extract the complete address of the manufacturer.</p>
              <p className="mt-2 text-xs"><strong>Applicable Rule:</strong> Legal Metrology (Packaged Commodities) Rules, 2011 - Rule 6(1)(a)</p>
            </div>
          </div>

          <div className="text-center text-xs text-gray-500 mt-12 pt-4 border-t border-gray-200">
            This report is generated by LegalMetriX AI Assistant. All automated findings must be verified by an authorized inspector.
          </div>
        </div>

        <div className="flex justify-end gap-3 mt-4">
          <Button variant="outline" onClick={handleAction} disabled={loading}>
            <Printer className="mr-2 size-4" />
            Print
          </Button>
          <Button variant="outline" onClick={handleAction} disabled={loading}>
            <Share className="mr-2 size-4" />
            Export
          </Button>
          <Button onClick={handleAction} disabled={loading}>
            {loading ? (
              "Generating..."
            ) : downloaded ? (
              "✓ Demo Report Downloaded"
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

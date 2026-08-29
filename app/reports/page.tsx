"use client"

import { useState } from "react"
import { FileText, Download, BarChart, Layers, Clock, AlertTriangle } from "lucide-react"
import { PageHeader } from "@/components/page-header"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { MockReportModal } from "@/components/mock-report-modal"

const REPORT_TYPES = [
  {
    id: "product",
    title: "Product Screening Report",
    description: "Detailed compliance report for a specific packaged commodity.",
    icon: FileText,
  },
  {
    id: "batch",
    title: "Batch Inspection Report",
    description: "Summary of results from a bulk upload screening session.",
    icon: Layers,
  },
  {
    id: "issues",
    title: "Issue Summary",
    description: "Aggregation of flagged issues over a specific time period.",
    icon: AlertTriangle,
  },
  {
    id: "history",
    title: "Product History Report",
    description: "Historical compliance trends for repeat offenders or specific brands.",
    icon: Clock,
  },
]

export default function ReportsPage() {
  const [modalOpen, setModalOpen] = useState(false)

  return (
    <div>
      <PageHeader
        title="Inspection Reports"
        description="Generate, download, and manage official Legal Metrology compliance reports."
      />

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        {REPORT_TYPES.map((type) => (
          <Card key={type.id} className="hover:border-primary/50 transition-colors">
            <CardHeader className="flex flex-row items-start gap-4 space-y-0">
              <div className="flex size-12 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                <type.icon className="size-6" />
              </div>
              <div className="flex-1">
                <CardTitle className="text-lg">{type.title}</CardTitle>
                <CardDescription className="mt-1.5">{type.description}</CardDescription>
              </div>
            </CardHeader>
            <CardContent>
              <div className="flex flex-col gap-2 sm:flex-row">
                <Button 
                  className="w-full sm:w-auto flex-1" 
                  onClick={() => setModalOpen(true)}
                >
                  Generate Report
                </Button>
                <Button variant="outline" className="w-full sm:w-auto" disabled>
                  <BarChart className="mr-2 size-4" />
                  Schedule
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <MockReportModal open={modalOpen} onOpenChange={setModalOpen} />
    </div>
  )
}

"use client"

import { useState } from "react"
import { Search, Filter, AlertTriangle, AlertCircle, Clock, CheckCircle2 } from "lucide-react"
import { PageHeader } from "@/components/page-header"
import { Card, CardContent } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { StatusBadge } from "@/components/status-badge"
import { ConfidenceMeter } from "@/components/confidence-meter"
import { IssueDrawer } from "@/components/issue-drawer"
import { KpiCard } from "@/components/kpi-card"

// Mock issues data
const issuesList = [
  { id: "ISS-10421", product: "Bharat Rice", category: "Missing declaration", detected: "28 Aug 2026", confidence: 68, status: "REVIEW", image: "/placeholder.svg" },
  { id: "ISS-10419", product: "CleanHome Detergent", category: "Readability", detected: "27 Aug 2026", confidence: 91, status: "ISSUE", image: "/placeholder.svg" },
  { id: "ISS-10418", product: "FreshDrop Cooking Oil", category: "Net quantity issue", detected: "26 Aug 2026", confidence: 45, status: "REVIEW", image: "/placeholder.svg" },
  { id: "ISS-10415", product: "ABC Premium Biscuits", category: "Manufacturer information", detected: "25 Aug 2026", confidence: 61, status: "REVIEW", image: "/placeholder.svg" },
  { id: "ISS-10412", product: "PureCare Shampoo", category: "Placement", detected: "24 Aug 2026", confidence: 88, status: "RESOLVED", image: "/placeholder.svg" },
]

export default function IssuesPage() {
  const [query, setQuery] = useState("")
  const [selectedIssue, setSelectedIssue] = useState<any | null>(null)

  const filtered = issuesList.filter((i) => 
    i.product.toLowerCase().includes(query.toLowerCase()) ||
    i.category.toLowerCase().includes(query.toLowerCase())
  )

  return (
    <div>
      <PageHeader
        title="Potential Issues & Review Cases"
        description="Manage packages flagged by the automated compliance screening system."
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4 mb-6">
        <KpiCard label="Total Issues" value="187" icon={AlertTriangle} kind="issue" trend={-2} />
        <KpiCard label="Pending Review" value="125" icon={Clock} kind="warning" trend={5} />
        <KpiCard label="Under Review" value="24" icon={AlertCircle} kind="info" />
        <KpiCard label="Resolved" value="38" icon={CheckCircle2} kind="success" trend={15} />
      </div>

      <Card>
        <CardContent className="p-0">
          <div className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center">
            <div className="relative flex-1 max-w-sm">
              <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="Search issues, products..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                className="pl-9"
              />
            </div>
            <Button variant="outline" className="ml-auto">
              <Filter className="mr-2 size-4" />
              Filter
            </Button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-y border-border bg-muted/30 text-left">
                  <th className="px-6 py-3 font-medium text-muted-foreground">Issue Category</th>
                  <th className="px-6 py-3 font-medium text-muted-foreground">Product</th>
                  <th className="px-6 py-3 font-medium text-muted-foreground hidden sm:table-cell">Detected</th>
                  <th className="px-6 py-3 font-medium text-muted-foreground">Confidence</th>
                  <th className="px-6 py-3 font-medium text-muted-foreground">Status</th>
                  <th className="px-6 py-3 font-medium text-muted-foreground">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {filtered.map((issue) => (
                  <tr key={issue.id} className="transition-colors hover:bg-muted/30">
                    <td className="px-6 py-4 font-medium">{issue.category}</td>
                    <td className="px-6 py-4">
                      <div>
                        <p className="font-medium">{issue.product}</p>
                        <p className="text-xs text-muted-foreground">{issue.id}</p>
                      </div>
                    </td>
                    <td className="px-6 py-4 hidden sm:table-cell text-muted-foreground">{issue.detected}</td>
                    <td className="px-6 py-4">
                      <ConfidenceMeter value={issue.confidence} />
                    </td>
                    <td className="px-6 py-4">
                      <StatusBadge status={issue.status as any} />
                    </td>
                    <td className="px-6 py-4">
                      <Button variant="secondary" size="sm" onClick={() => setSelectedIssue({
                        title: issue.category,
                        status: issue.status,
                        confidence: issue.confidence,
                        image: issue.image,
                        detected: issue.product
                      })}>
                        Review
                      </Button>
                    </td>
                  </tr>
                ))}
                {filtered.length === 0 && (
                  <tr>
                    <td colSpan={6} className="px-6 py-10 text-center text-muted-foreground">
                      No issues found matching your search.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      <IssueDrawer 
        open={!!selectedIssue} 
        onOpenChange={(open) => !open && setSelectedIssue(null)} 
        issue={selectedIssue} 
      />
    </div>
  )
}

"use client"

import { useState } from "react"
import { Calendar, PackageCheck, AlertTriangle, Clock, Layers, Timer } from "lucide-react"
import { PageHeader } from "@/components/page-header"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { KpiCard } from "@/components/kpi-card"
import { DonutChart, HorizontalBarChart, TrendAreaChart } from "@/components/charts"
import { screeningBreakdown, commonIssues, inspectionActivity } from "@/lib/mock-data"

const DONUT_COLORS = ["var(--success)", "var(--warning)", "var(--issue)"]

export default function AnalyticsPage() {
  const [dateRange, setDateRange] = useState("30")

  return (
    <div>
      <PageHeader
        title="Analytics & Insights"
        description="Deep dive into compliance trends, automated screening metrics, and issue distributions."
      >
        <div className="flex bg-muted p-1 rounded-md">
          {[
            { label: "7 Days", value: "7" },
            { label: "30 Days", value: "30" },
            { label: "90 Days", value: "90" },
            { label: "Custom", value: "custom" },
          ].map((d) => (
            <button
              key={d.value}
              onClick={() => setDateRange(d.value)}
              className={`px-3 py-1.5 text-xs font-medium rounded-sm transition-colors ${
                dateRange === d.value ? "bg-background shadow-sm text-foreground" : "text-muted-foreground hover:text-foreground"
              }`}
            >
              {d.label}
            </button>
          ))}
        </div>
        <Button variant="outline">
          <Calendar className="mr-2 size-4" />
          Generate Report
        </Button>
      </PageHeader>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5 mb-6">
        <KpiCard label="Total Inspections" value="3,492" icon={Layers} kind="info" trend={18} />
        <KpiCard label="Packages Screened" value="34,920" icon={PackageCheck} kind="success" trend={22} />
        <KpiCard label="Issues Detected" value="482" icon={AlertTriangle} kind="issue" trend={-12} />
        <KpiCard label="Review Rate" value="11.2%" icon={Clock} kind="warning" trend={1.5} />
        <KpiCard label="Avg. Processing Time" value="1.8s" icon={Timer} kind="default" trend={-0.4} trendLabel="faster" />
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2 xl:grid-cols-3">
        {/* Chart 1: Inspection Volume */}
        <Card className="xl:col-span-2">
          <CardHeader>
            <CardTitle>Inspection Volume Over Time</CardTitle>
            <CardDescription>Daily automated screening activity</CardDescription>
          </CardHeader>
          <CardContent>
            <TrendAreaChart data={inspectionActivity} height={350} />
          </CardContent>
        </Card>

        {/* Chart 2: Distribution */}
        <Card>
          <CardHeader>
            <CardTitle>Screening Distribution</CardTitle>
            <CardDescription>PASS / REVIEW / ISSUE breakdown</CardDescription>
          </CardHeader>
          <CardContent>
            <DonutChart data={screeningBreakdown} colors={DONUT_COLORS} centerValue="75%" centerLabel="Pass Rate" />
            <div className="mt-6 space-y-3">
              {screeningBreakdown.map((s, i) => (
                <div key={s.name} className="flex items-center justify-between text-sm">
                  <span className="flex items-center gap-2">
                    <span className="size-3 rounded-full" style={{ background: DONUT_COLORS[i] }} />
                    <span className="text-muted-foreground font-medium">{s.name}</span>
                  </span>
                  <span className="font-mono font-semibold">{s.value.toLocaleString()}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Chart 3: Issues by category */}
        <Card>
          <CardHeader>
            <CardTitle>Issues by Declaration Type</CardTitle>
            <CardDescription>Most frequent compliance failures</CardDescription>
          </CardHeader>
          <CardContent>
            <HorizontalBarChart data={commonIssues} color="var(--issue)" height={300} />
          </CardContent>
        </Card>

        {/* Chart 4: Product Category Distribution */}
        <Card>
          <CardHeader>
            <CardTitle>Product Category Distribution</CardTitle>
            <CardDescription>Volume of scans by commodity type</CardDescription>
          </CardHeader>
          <CardContent>
            <HorizontalBarChart 
              data={[
                { name: "Food & Beverage", value: 1250 },
                { name: "Household", value: 840 },
                { name: "Personal Care", value: 650 },
                { name: "Electronics", value: 210 },
                { name: "Others", value: 150 },
              ]} 
              color="var(--primary)" 
              height={300} 
            />
          </CardContent>
        </Card>

        {/* Chart 5: Confidence Distribution */}
        <Card>
          <CardHeader>
            <CardTitle>AI Confidence Distribution</CardTitle>
            <CardDescription>OCR and extraction confidence scores</CardDescription>
          </CardHeader>
          <CardContent>
            <HorizontalBarChart 
              data={[
                { name: "90% - 100%", value: 1840 },
                { name: "80% - 89%", value: 920 },
                { name: "70% - 79%", value: 450 },
                { name: "60% - 69%", value: 180 },
                { name: "Below 60%", value: 102 },
              ]} 
              color="var(--info)" 
              height={300} 
            />
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

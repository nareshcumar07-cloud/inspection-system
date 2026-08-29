import Link from "next/link"
import Image from "next/image"
import { ScanLine, Layers, PackageCheck, CheckCircle2, AlertTriangle, Clock } from "lucide-react"
import { PageHeader } from "@/components/page-header"
import { KpiCard } from "@/components/kpi-card"
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { StatusBadge } from "@/components/status-badge"
import { ConfidenceMeter } from "@/components/confidence-meter"
import { DonutChart, HorizontalBarChart, TrendAreaChart } from "@/components/charts"
import { TopIssueCategories } from "@/components/top-issue-categories"
import { kpis, screeningBreakdown, commonIssues, inspectionActivity, inspections } from "@/lib/mock-data"

const DONUT_COLORS = ["var(--success)", "var(--warning)", "var(--issue)"]

export default function DashboardPage() {
  const recent = inspections.slice(0, 6)
  const passRate = Math.round((kpis.checksPassed / kpis.productsScanned) * 100)

  return (
    <div>
      <PageHeader
        title="Compliance Dashboard"
        description="Automated Legal Metrology screening for pre-packaged commodities. Overview of screening activity and detected declaration issues."
      >
        <Button asChild variant="outline">
          <Link href="/batch">
            <Layers className="size-4" />
            Batch Inspection
          </Link>
        </Button>
        <Button asChild>
          <Link href="/scan">
            <ScanLine className="size-4" />
            Scan Product
          </Link>
        </Button>
      </PageHeader>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard label="Products Screened" value={kpis.productsScanned.toLocaleString()} icon={PackageCheck} kind="info" trend={12} trendLabel="vs last week" />
        <KpiCard label="Checks Passed" value={kpis.checksPassed.toLocaleString()} icon={CheckCircle2} kind="success" trend={4} trendLabel="pass rate up" />
        <KpiCard label="Issues Detected" value={kpis.issuesDetected.toLocaleString()} icon={AlertTriangle} kind="issue" trend={-6} trendLabel="fewer issues" />
        <KpiCard label="Review Required" value={kpis.reviewRequired.toLocaleString()} icon={Clock} kind="warning" trend={2} trendLabel="pending queue" />
      </div>

      <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle>Screening Breakdown</CardTitle>
            <CardDescription>Distribution of screening outcomes</CardDescription>
          </CardHeader>
          <CardContent>
            <DonutChart data={screeningBreakdown} colors={DONUT_COLORS} centerValue={`${passRate}%`} centerLabel="Pass rate" />
            <div className="mt-2 space-y-2">
              {screeningBreakdown.map((s, i) => (
                <div key={s.name} className="flex items-center justify-between text-sm">
                  <span className="flex items-center gap-2">
                    <span className="size-2.5 rounded-full" style={{ background: DONUT_COLORS[i] }} />
                    <span className="text-muted-foreground">{s.name}</span>
                  </span>
                  <span className="font-mono font-semibold tabular-nums">{s.value}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Inspection Activity</CardTitle>
            <CardDescription>Packages screened over the last 7 days</CardDescription>
          </CardHeader>
          <CardContent>
            <TrendAreaChart data={inspectionActivity} height={300} />
          </CardContent>
        </Card>
      </div>

      <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader className="flex-row items-center justify-between">
            <div>
              <CardTitle>Recent Inspections</CardTitle>
              <CardDescription>Latest screened packages</CardDescription>
            </div>
            <Button asChild variant="ghost" size="sm">
              <Link href="/inspections">View all</Link>
            </Button>
          </CardHeader>
          <CardContent className="px-0">
            <ul className="divide-y divide-border">
              {recent.map((ins) => (
                <li key={ins.id}>
                  <Link
                    href={`/inspections/${ins.id}`}
                    className="flex items-center gap-3 px-6 py-3 transition-colors hover:bg-muted/50"
                  >
                    <Image
                      src={ins.image || "/placeholder.svg"}
                      alt=""
                      width={40}
                      height={40}
                      className="size-10 shrink-0 rounded-md border border-border object-cover"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium">{ins.product}</p>
                      <p className="truncate text-xs text-muted-foreground">
                        {ins.id} · {ins.manufacturer}
                      </p>
                    </div>
                    <div className="hidden sm:block">
                      <ConfidenceMeter value={ins.confidence} />
                    </div>
                    <StatusBadge status={ins.result} />
                  </Link>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>

        <TopIssueCategories />
      </div>
    </div>
  )
}

import Link from "next/link"
import { FileText, Scale, Calendar, QrCode, Info, ArrowRight } from "lucide-react"
import { Card, CardHeader, CardTitle, CardContent, CardFooter } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"

const categories = [
  { name: "Labeling / Marking", count: 652, percentage: 35, icon: FileText, color: "text-indigo-600 dark:text-indigo-400", bg: "bg-indigo-100 dark:bg-indigo-500/20" },
  { name: "Net Quantity", count: 412, percentage: 22, icon: Scale, color: "text-blue-600 dark:text-blue-400", bg: "bg-blue-100 dark:bg-blue-500/20" },
  { name: "Mfg / Expiry Date", count: 389, percentage: 21, icon: Calendar, color: "text-orange-600 dark:text-orange-400", bg: "bg-orange-100 dark:bg-orange-500/20" },
  { name: "Barcode / QR Code", count: 267, percentage: 14, icon: QrCode, color: "text-emerald-600 dark:text-emerald-400", bg: "bg-emerald-100 dark:bg-emerald-500/20" },
  { name: "Other Issues", count: 134, percentage: 8, icon: Info, color: "text-slate-600 dark:text-slate-400", bg: "bg-slate-100 dark:bg-slate-500/20" },
]

export function TopIssueCategories() {
  return (
    <Card className="flex flex-col h-full">
      <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
        <CardTitle className="text-base font-semibold">Top Issue Categories</CardTitle>
        <Select defaultValue="this-month">
          <SelectTrigger className="w-[120px] h-8 text-xs">
            <SelectValue placeholder="Select period" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="this-week">This Week</SelectItem>
            <SelectItem value="this-month">This Month</SelectItem>
            <SelectItem value="this-year">This Year</SelectItem>
          </SelectContent>
        </Select>
      </CardHeader>
      <CardContent className="flex-1 pb-2">
        <div className="space-y-4 pt-4 border-t border-border/50">
          {categories.map((category) => (
            <div key={category.name} className="flex items-center justify-between pb-4 border-b border-border/50 last:border-0 last:pb-0">
              <div className="flex items-center gap-3">
                <div className={`flex size-8 items-center justify-center rounded-lg ${category.bg}`}>
                  <category.icon className={`size-4 ${category.color}`} />
                </div>
                <span className="text-sm font-medium">{category.name}</span>
              </div>
              <div className="flex items-center gap-4 text-sm">
                <span className="font-semibold">{category.count}</span>
                <span className="text-muted-foreground w-8 text-right">{category.percentage}%</span>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
      <CardFooter className="pt-4 pb-4 flex justify-center mt-auto border-t">
        <Link href="/issues" className="flex items-center gap-1 text-sm font-medium text-blue-600 hover:text-blue-700 dark:text-blue-500 dark:hover:text-blue-400">
          View all issues <ArrowRight className="size-4" />
        </Link>
      </CardFooter>
    </Card>
  )
}

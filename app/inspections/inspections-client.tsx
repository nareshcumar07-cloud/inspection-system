"use client"

import { useState, useMemo } from "react"
import Link from "next/link"
import Image from "next/image"
import { Search, Filter, Download, ChevronRight } from "lucide-react"
import { PageHeader } from "@/components/page-header"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from "@/components/ui/select"
import { StatusBadge } from "@/components/status-badge"
import { ConfidenceMeter } from "@/components/confidence-meter"
import { Table, TableHeader, TableRow, TableHead, TableBody, TableCell } from "@/components/ui/table"
import { inspections } from "@/lib/mock-data"
import type { ScreeningResult } from "@/lib/types"

export function InspectionsClient() {
  const [query, setQuery] = useState("")
  const [result, setResult] = useState<ScreeningResult | "all">("all")
  const [category, setCategory] = useState<string>("all")

  const categories = useMemo(() => Array.from(new Set(inspections.map((i) => i.category))), [])

  const filtered = useMemo(
    () =>
      inspections.filter((i) => {
        const q = query.toLowerCase()
        const matchQ =
          !q ||
          i.product.toLowerCase().includes(q) ||
          i.id.toLowerCase().includes(q) ||
          i.manufacturer.toLowerCase().includes(q)
        const matchR = result === "all" || i.result === result
        const matchC = category === "all" || i.category === category
        return matchQ && matchR && matchC
      }),
    [query, result, category],
  )

  return (
    <div>
      <PageHeader title="Inspections" description="History of all screened packages with their compliance outcomes.">
        <Button variant="outline">
          <Download className="size-4" />
          Export CSV
        </Button>
      </PageHeader>

      <Card>
        <CardContent className="px-0">
          <div className="flex flex-col gap-3 px-4 pb-4 sm:flex-row sm:items-center">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="Search product, ID, or manufacturer…"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                className="pl-9"
              />
            </div>
            <Select value={result} onValueChange={(v) => setResult(v as ScreeningResult | "all")}>
              <SelectTrigger className="w-full sm:w-44">
                <Filter className="size-4" />
                <SelectValue placeholder="Result" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Results</SelectItem>
                <SelectItem value="PASS">Pass</SelectItem>
                <SelectItem value="REVIEW">Review Required</SelectItem>
                <SelectItem value="ISSUE">Issue Detected</SelectItem>
              </SelectContent>
            </Select>
            <Select value={category} onValueChange={setCategory}>
              <SelectTrigger className="w-full sm:w-44">
                <SelectValue placeholder="Category" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Categories</SelectItem>
                {categories.map((c) => (
                  <SelectItem key={c} value={c}>
                    {c}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Product</TableHead>
                  <TableHead className="hidden md:table-cell">Inspection ID</TableHead>
                  <TableHead className="hidden lg:table-cell">Date</TableHead>
                  <TableHead className="hidden lg:table-cell">Confidence</TableHead>
                  <TableHead>Result</TableHead>
                  <TableHead className="w-10" />
                </TableRow>
              </TableHeader>
              <TableBody>
                {filtered.map((ins) => (
                  <TableRow key={ins.id} className="cursor-pointer">
                    <TableCell>
                      <Link href={`/inspections/${ins.id}`} className="flex items-center gap-3">
                        <Image
                          src={ins.image || "/placeholder.svg"}
                          alt=""
                          width={36}
                          height={36}
                          className="size-9 rounded-md border border-border object-cover"
                        />
                        <div className="min-w-0">
                          <p className="truncate text-sm font-medium">{ins.product}</p>
                          <p className="truncate text-xs text-muted-foreground">{ins.category}</p>
                        </div>
                      </Link>
                    </TableCell>
                    <TableCell className="hidden font-mono text-xs text-muted-foreground md:table-cell">
                      {ins.id}
                    </TableCell>
                    <TableCell className="hidden text-sm text-muted-foreground lg:table-cell">{ins.date}</TableCell>
                    <TableCell className="hidden lg:table-cell">
                      <ConfidenceMeter value={ins.confidence} />
                    </TableCell>
                    <TableCell>
                      <StatusBadge status={ins.result} />
                    </TableCell>
                    <TableCell>
                      <Link href={`/inspections/${ins.id}`} aria-label={`View ${ins.id}`}>
                        <ChevronRight className="size-4 text-muted-foreground" />
                      </Link>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>

          {filtered.length === 0 && (
            <p className="py-10 text-center text-sm text-muted-foreground">No inspections match your filters.</p>
          )}
          <div className="border-t border-border px-4 pt-3 text-xs text-muted-foreground">
            Showing {filtered.length} of {inspections.length} inspections
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

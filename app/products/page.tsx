"use client"

import { useMemo } from "react"
import Link from "next/link"
import Image from "next/image"
import { Package, Search } from "lucide-react"
import { PageHeader } from "@/components/page-header"
import { Card, CardContent } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { StatusBadge } from "@/components/status-badge"
import { Button } from "@/components/ui/button"
import { inspections } from "@/lib/mock-data"
import type { ScreeningResult } from "@/lib/types"

interface ProductStats {
  id: string
  name: string
  category: string
  manufacturer: string
  image: string
  inspectionCount: number
  lastInspection: string
  latestResult: ScreeningResult
}

export default function ProductsPage() {
  const products = useMemo(() => {
    const map = new Map<string, ProductStats>()
    for (const ins of inspections) {
      if (!map.has(ins.product)) {
        map.set(ins.product, {
          id: ins.product.toLowerCase().replace(/\s+/g, "-"),
          name: ins.product,
          category: ins.category,
          manufacturer: ins.manufacturer,
          image: ins.image || "/placeholder.svg",
          inspectionCount: 0,
          lastInspection: ins.date,
          latestResult: ins.result
        })
      }
      const stats = map.get(ins.product)!
      stats.inspectionCount++
      // Basic mock comparison to keep latest if needed, here we just assume order in mock is latest
    }
    return Array.from(map.values())
  }, [])

  return (
    <div>
      <PageHeader
        title="Product Repository"
        description="Database of all registered packaged commodities and their inspection history."
      >
        <Button>
          <Package className="size-4" />
          Add Product
        </Button>
      </PageHeader>

      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full max-w-md">
          <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input placeholder="Search products or manufacturers..." className="pl-9" />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {products.map((p) => (
          <Card key={p.id} className="overflow-hidden hover:border-primary/50 transition-colors">
            <div className="h-40 bg-muted/30 p-6 flex items-center justify-center border-b border-border">
              <Image
                src={p.image}
                alt={p.name}
                width={120}
                height={120}
                className="rounded-lg object-cover shadow-sm mix-blend-multiply dark:mix-blend-normal"
              />
            </div>
            <CardContent className="p-5">
              <div className="mb-4">
                <h3 className="font-semibold truncate text-lg" title={p.name}>{p.name}</h3>
                <p className="text-sm text-muted-foreground truncate">{p.manufacturer}</p>
              </div>
              <div className="space-y-2 text-sm mb-5">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Category</span>
                  <span className="font-medium">{p.category}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Inspections</span>
                  <span className="font-medium">{p.inspectionCount}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-muted-foreground">Latest Status</span>
                  <StatusBadge status={p.latestResult} />
                </div>
              </div>
              <Button className="w-full" variant="outline" asChild>
                <Link href={`/inspections?q=${p.name}`}>
                  View History
                </Link>
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  )
}

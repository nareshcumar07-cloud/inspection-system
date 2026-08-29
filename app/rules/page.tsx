"use client"

import { useState } from "react"
import { Search, Scale, Sparkles, Filter, BookOpen } from "lucide-react"
import { PageHeader } from "@/components/page-header"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog"

const MOCK_RULES = [
  {
    id: "R6-1-A",
    title: "Manufacturer / Packer Information",
    requirement: "Name and complete address of the manufacturer or packer must be declared.",
    conditions: "All packaged commodities. If manufacturer is not the packer, both names and addresses are required.",
    explanation: "Consumers have the right to know exactly who manufactured the product and where it was packed for accountability and feedback.",
    source: "Rule 6(1)(a) of Legal Metrology (Packaged Commodities) Rules, 2011",
    updated: "2023-11-15",
    tags: ["Manufacturer", "Address"]
  },
  {
    id: "R6-1-B",
    title: "Common or Generic Name",
    requirement: "The common or generic name of the commodity must be clearly declared.",
    conditions: "Applicable to all commodities. For packages with multiple items, the name and number/quantity of each product must be specified.",
    explanation: "Prevents deceptive packaging by requiring the true nature of the product to be stated prominently.",
    source: "Rule 6(1)(b) of Legal Metrology (Packaged Commodities) Rules, 2011",
    updated: "2022-07-20",
    tags: ["Product Name", "Declarations"]
  },
  {
    id: "R6-1-C",
    title: "Net Quantity Declaration",
    requirement: "Net quantity in terms of standard unit of weight, measure or number must be printed.",
    conditions: "Solid commodities must be in weight; liquid in volume/capacity; length in meters. Exclusions apply for very small packages (<10g/10ml).",
    explanation: "Ensures consumers get the exact quantity they pay for, eliminating under-packing fraud.",
    source: "Rule 6(1)(c) of Legal Metrology (Packaged Commodities) Rules, 2011",
    updated: "2023-01-10",
    tags: ["Net Quantity", "Weight", "Volume"]
  },
  {
    id: "R6-1-E",
    title: "Retail Sale Price (MRP)",
    requirement: "Maximum Retail Price (MRP) must be declared inclusive of all taxes.",
    conditions: "Must be printed as 'MRP Rs. XX.00 (incl. of all taxes)'.",
    explanation: "Prevents retailers from charging above the maximum prescribed price and ensures tax transparency.",
    source: "Rule 6(1)(e) of Legal Metrology (Packaged Commodities) Rules, 2011",
    updated: "2024-02-05",
    tags: ["MRP", "Price"]
  },
  {
    id: "R7-1",
    title: "Principal Display Panel Area",
    requirement: "Declarations must be grouped together and given on the principal display panel.",
    conditions: "The area of the principal display panel must not be less than 40% of total surface area for rectangular packages.",
    explanation: "Ensures critical information is immediately visible to the consumer on the front of the package.",
    source: "Rule 7(1) of Legal Metrology (Packaged Commodities) Rules, 2011",
    updated: "2021-09-30",
    tags: ["Placement", "Display Panel"]
  }
]

export default function RuleExplorerPage() {
  const [query, setQuery] = useState("")
  const [askModalOpen, setAskModalOpen] = useState(false)
  const [activeRule, setActiveRule] = useState<any>(null)

  const filteredRules = MOCK_RULES.filter(r => 
    r.title.toLowerCase().includes(query.toLowerCase()) || 
    r.tags.some(t => t.toLowerCase().includes(query.toLowerCase())) ||
    r.requirement.toLowerCase().includes(query.toLowerCase())
  )

  const handleAskAI = (rule: any) => {
    setActiveRule(rule)
    setAskModalOpen(true)
  }

  return (
    <div>
      <PageHeader
        title="Legal Metrology Rule Explorer"
        description="Search, browse, and understand packaging compliance requirements."
      />

      <div className="flex flex-col gap-3 mb-6 sm:flex-row sm:items-center">
        <div className="relative flex-1 max-w-2xl">
          <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Search requirements (e.g., MRP, Net quantity, Font size)..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="pl-9 h-12 text-base"
          />
        </div>
        <Button variant="outline" className="h-12 px-6">
          <Filter className="mr-2 size-4" />
          Filters
        </Button>
      </div>

      <div className="grid grid-cols-1 gap-6">
        {filteredRules.map((rule) => (
          <Card key={rule.id} className="overflow-hidden">
            <CardHeader className="bg-muted/30 border-b border-border pb-4">
              <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <Scale className="size-4 text-primary" />
                    <span className="text-sm font-semibold text-primary">{rule.id}</span>
                  </div>
                  <CardTitle className="text-xl">{rule.title}</CardTitle>
                </div>
                <div className="flex gap-2">
                  <Button variant="outline" size="sm" onClick={() => handleAskAI(rule)}>
                    <Sparkles className="mr-2 size-4 text-primary" />
                    Ask AI
                  </Button>
                  <Button variant="secondary" size="sm">
                    <BookOpen className="mr-2 size-4" />
                    Full Text
                  </Button>
                </div>
              </div>
            </CardHeader>
            <CardContent className="pt-6 grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-4">
                <div>
                  <h4 className="font-semibold text-sm mb-1 text-muted-foreground uppercase tracking-wider">Requirement</h4>
                  <p className="text-sm font-medium">{rule.requirement}</p>
                </div>
                <div>
                  <h4 className="font-semibold text-sm mb-1 text-muted-foreground uppercase tracking-wider">Applicable Conditions</h4>
                  <p className="text-sm">{rule.conditions}</p>
                </div>
              </div>
              <div className="space-y-4">
                <div className="bg-primary/5 p-4 rounded-lg border border-primary/10">
                  <h4 className="font-semibold text-sm mb-1 flex items-center gap-2">
                    <InfoIcon className="size-4 text-primary" />
                    Plain English Explanation
                  </h4>
                  <p className="text-sm">{rule.explanation}</p>
                </div>
                <div>
                  <h4 className="font-semibold text-sm mb-1 text-muted-foreground uppercase tracking-wider">Official Source</h4>
                  <p className="text-xs text-muted-foreground">{rule.source}</p>
                  <p className="text-xs text-muted-foreground mt-1">Last Updated: {rule.updated}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}

        {filteredRules.length === 0 && (
          <div className="text-center py-12">
            <Scale className="size-12 text-muted-foreground/30 mx-auto mb-4" />
            <h3 className="text-lg font-medium">No rules found</h3>
            <p className="text-muted-foreground">Try adjusting your search terms.</p>
          </div>
        )}
      </div>

      <Dialog open={askModalOpen} onOpenChange={setAskModalOpen}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Sparkles className="size-5 text-primary" />
              Ask AI about {activeRule?.title}
            </DialogTitle>
            <DialogDescription>
              LegalMetriX Assistant can help you interpret Rule {activeRule?.id}.
            </DialogDescription>
          </DialogHeader>
          <div className="mt-4 space-y-4">
            <div className="bg-muted p-4 rounded-lg text-sm">
              <p className="font-medium mb-2">You might ask:</p>
              <ul className="list-disc pl-5 space-y-1 text-muted-foreground">
                <li>Does this rule apply to imported goods?</li>
                <li>What is the penalty for violating this requirement?</li>
                <li>Are there any exemptions for wholesale packages?</li>
              </ul>
            </div>
            <div className="flex gap-2">
              <Input placeholder="Type your question here..." />
              <Button>Ask</Button>
            </div>
            <p className="text-xs text-center text-muted-foreground">
              This is a simulated AI interaction for demonstration purposes.
            </p>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}

function InfoIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg
      {...props}
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <circle cx="12" cy="12" r="10" />
      <path d="M12 16v-4" />
      <path d="M12 8h.01" />
    </svg>
  )
}

import type {
  Inspection,
  Product,
  IssueRecord,
  Rule,
  ReviewCase,
  AppNotification,
  ReportItem,
  ExtractedField,
  ChecklistItem,
  ScreeningResult,
} from "./types"

export const INSPECTORS = ["Inspector A", "Inspector B", "Inspector C"]

const BISCUIT_IMG = "/packages/biscuits.png"
const DETERGENT_IMG = "/packages/detergent.png"

const biscuitFields: ExtractedField[] = [
  { key: "product", label: "Product Name", value: "ABC Premium Biscuits", confidence: 96, status: "PASS", box: [22, 14, 56, 12] },
  { key: "mrp", label: "MRP", value: "\u20B950", confidence: 98, status: "PASS", box: [12, 66, 24, 9] },
  { key: "netqty", label: "Net Quantity", value: "200 g", confidence: 94, status: "PASS", box: [40, 66, 24, 9] },
  { key: "mfg", label: "Manufacturer", value: "ABC Foods Pvt. Ltd.", confidence: 71, status: "REVIEW", box: [10, 78, 60, 8] },
  { key: "address", label: "Address", value: "Chennai, Tamil Nadu", confidence: 61, status: "REVIEW", box: [10, 86, 60, 7] },
  { key: "care", label: "Consumer Care", value: "care@abcfoods.in", confidence: 89, status: "PASS", box: [68, 78, 26, 8] },
]

const biscuitChecklist: ChecklistItem[] = [
  { id: "c1", label: "Product declaration detected", status: "PASS", confidence: 96, fieldKey: "product", requirement: "Rule 6 — Name of the commodity", explanation: "The name of the commodity must be declared on the principal display panel.", source: "Legal Metrology (Packaged Commodities) Rules, 2011 — Rule 6" },
  { id: "c2", label: "Net quantity detected", status: "PASS", confidence: 94, fieldKey: "netqty", requirement: "Rule 8 & 9 — Net quantity in standard units", explanation: "Net quantity must be declared in standard units of weight or measure.", source: "LMPC Rules, 2011 — Rule 8, 9" },
  { id: "c3", label: "MRP declaration detected", status: "PASS", confidence: 98, fieldKey: "mrp", requirement: "Rule 6(1)(e) — Retail sale price", explanation: "The retail sale price must be declared as 'Maximum Retail Price ... inclusive of all taxes'.", source: "LMPC Rules, 2011 — Rule 6(1)(e)" },
  { id: "c4", label: "Manufacturer information detected", status: "PASS", confidence: 71, fieldKey: "mfg", requirement: "Rule 6(1)(a) — Name of manufacturer/packer", explanation: "Name of the manufacturer, packer or importer must be declared.", source: "LMPC Rules, 2011 — Rule 6(1)(a)" },
  { id: "c5", label: "Address information requires review", status: "REVIEW", confidence: 61, fieldKey: "address", requirement: "Rule 6(1)(a) — Complete address", explanation: "The complete address of the manufacturer or packer is required. The extracted address appears incomplete.", source: "LMPC Rules, 2011 — Rule 6(1)(a)" },
  { id: "c6", label: "Readability requires review", status: "REVIEW", confidence: 64, requirement: "Rule 7 — Declaration legibility", explanation: "Declarations must be legible and prominent. Part of the label region showed low contrast.", source: "LMPC Rules, 2011 — Rule 7" },
  { id: "c7", label: "Consumer-care information detected", status: "PASS", confidence: 89, fieldKey: "care", requirement: "Rule 6(1)(d) — Consumer care details", explanation: "Consumer care contact details (name, address, phone or email) must be declared.", source: "LMPC Rules, 2011 — Rule 6(1)(d)" },
  { id: "c8", label: "Month & year of manufacture detected", status: "PASS", confidence: 92, requirement: "Rule 6(1)(c) — Date of manufacture", explanation: "The month and year of manufacture/pre-packing must be declared.", source: "LMPC Rules, 2011 — Rule 6(1)(c)" },
  { id: "c9", label: "Country of origin detected", status: "PASS", confidence: 90, requirement: "Rule 6 — Country of origin", explanation: "Country of origin must be declared for the commodity.", source: "LMPC Rules, 2011 — Rule 6" },
  { id: "c10", label: "Unit sale price detected", status: "PASS", confidence: 88, requirement: "Rule 18A — Unit sale price", explanation: "Unit sale price must be declared where applicable.", source: "LMPC Rules, 2011 — Rule 18A" },
  { id: "c11", label: "Font size within limits", status: "PASS", confidence: 85, requirement: "Rule 9 — Minimum height of numerals/letters", explanation: "Height of numerals and letters must meet the minimum prescribed based on the net quantity.", source: "LMPC Rules, 2011 — Rule 9" },
  { id: "c12", label: "Declaration placement compliant", status: "PASS", confidence: 87, requirement: "Rule 9 — Placement on principal display panel", explanation: "Mandatory declarations should appear on the principal display panel and be grouped together.", source: "LMPC Rules, 2011 — Rule 9" },
]

const detergentFields: ExtractedField[] = [
  { key: "product", label: "Product Name", value: "CleanHome Detergent", confidence: 95, status: "PASS", box: [20, 12, 60, 14] },
  { key: "mrp", label: "MRP", value: "\u20B9120", confidence: 90, status: "PASS", box: [12, 64, 24, 9] },
  { key: "netqty", label: "Net Quantity", value: "1 kg", confidence: 55, status: "ISSUE", box: [40, 64, 24, 9] },
  { key: "mfg", label: "Manufacturer", value: "CleanHome Industries", confidence: 82, status: "PASS", box: [10, 76, 60, 8] },
  { key: "address", label: "Address", value: "Not detected", confidence: 34, status: "ISSUE", box: [10, 85, 55, 8] },
  { key: "care", label: "Consumer Care", value: "1800-200-4000", confidence: 84, status: "PASS", box: [66, 76, 28, 8] },
]

const detergentChecklist: ChecklistItem[] = [
  { id: "d1", label: "Product declaration detected", status: "PASS", confidence: 95, fieldKey: "product", requirement: "Rule 6 — Name of the commodity", explanation: "The name of the commodity must be declared on the principal display panel.", source: "LMPC Rules, 2011 — Rule 6" },
  { id: "d2", label: "Net quantity declaration unclear", status: "ISSUE", confidence: 55, fieldKey: "netqty", requirement: "Rule 8 & 9 — Net quantity in standard units", explanation: "The net quantity declaration could not be confidently verified in standard units and prominence.", source: "LMPC Rules, 2011 — Rule 8, 9" },
  { id: "d3", label: "MRP declaration detected", status: "PASS", confidence: 90, fieldKey: "mrp", requirement: "Rule 6(1)(e) — Retail sale price", explanation: "The retail sale price must be declared inclusive of all taxes.", source: "LMPC Rules, 2011 — Rule 6(1)(e)" },
  { id: "d4", label: "Manufacturer information detected", status: "PASS", confidence: 82, fieldKey: "mfg", requirement: "Rule 6(1)(a) — Name of manufacturer/packer", explanation: "Name of the manufacturer, packer or importer must be declared.", source: "LMPC Rules, 2011 — Rule 6(1)(a)" },
  { id: "d5", label: "Address information missing", status: "ISSUE", confidence: 34, fieldKey: "address", requirement: "Rule 6(1)(a) — Complete address", explanation: "The complete address of the manufacturer or packer could not be located on the label.", source: "LMPC Rules, 2011 — Rule 6(1)(a)" },
  { id: "d6", label: "Readability acceptable", status: "PASS", confidence: 80, requirement: "Rule 7 — Declaration legibility", explanation: "Declarations must be legible and prominent.", source: "LMPC Rules, 2011 — Rule 7" },
  { id: "d7", label: "Consumer-care information detected", status: "PASS", confidence: 84, fieldKey: "care", requirement: "Rule 6(1)(d) — Consumer care details", explanation: "Consumer care contact details must be declared.", source: "LMPC Rules, 2011 — Rule 6(1)(d)" },
  { id: "d8", label: "Date of manufacture detected", status: "PASS", confidence: 88, requirement: "Rule 6(1)(c) — Date of manufacture", explanation: "The month and year of manufacture/pre-packing must be declared.", source: "LMPC Rules, 2011 — Rule 6(1)(c)" },
]

export const inspections: Inspection[] = [
  { id: "INS-10421", product: "ABC Premium Biscuits", category: "Food", manufacturer: "ABC Foods Pvt. Ltd.", date: "28 Aug 2026", result: "PASS", confidence: 97, inspector: "Inspector A", issues: 0, image: BISCUIT_IMG, thumbnails: [BISCUIT_IMG, BISCUIT_IMG, BISCUIT_IMG, BISCUIT_IMG, BISCUIT_IMG], fields: biscuitFields, checklist: biscuitChecklist, checksPassed: 12, checksTotal: 12 },
  { id: "INS-10420", product: "Bharat Rice", category: "Food", manufacturer: "Bharat Agro Mills", date: "28 Aug 2026", result: "REVIEW", confidence: 68, inspector: "Inspector A", issues: 2, image: BISCUIT_IMG, fields: biscuitFields, checklist: biscuitChecklist, checksPassed: 10, checksTotal: 12 },
  { id: "INS-10419", product: "CleanHome Detergent", category: "Household", manufacturer: "CleanHome Industries", date: "27 Aug 2026", result: "ISSUE", confidence: 91, inspector: "Inspector B", issues: 2, image: DETERGENT_IMG, thumbnails: [DETERGENT_IMG, DETERGENT_IMG, DETERGENT_IMG, DETERGENT_IMG, DETERGENT_IMG], fields: detergentFields, checklist: detergentChecklist, checksPassed: 6, checksTotal: 8 },
  { id: "INS-10418", product: "FreshDrop Cooking Oil", category: "Food", manufacturer: "FreshDrop Foods", date: "27 Aug 2026", result: "PASS", confidence: 95, inspector: "Inspector C", issues: 0, image: DETERGENT_IMG, fields: detergentFields, checklist: detergentChecklist, checksPassed: 8, checksTotal: 8 },
  { id: "INS-10417", product: "PureCare Shampoo", category: "Personal Care", manufacturer: "PureCare Labs", date: "26 Aug 2026", result: "REVIEW", confidence: 72, inspector: "Inspector B", issues: 1, image: DETERGENT_IMG, fields: detergentFields, checklist: detergentChecklist, checksPassed: 7, checksTotal: 8 },
  { id: "INS-10416", product: "ABC Premium Biscuits", category: "Food", manufacturer: "ABC Foods Pvt. Ltd.", date: "26 Aug 2026", result: "PASS", confidence: 96, inspector: "Inspector A", issues: 0, image: BISCUIT_IMG, fields: biscuitFields, checklist: biscuitChecklist, checksPassed: 12, checksTotal: 12 },
  { id: "INS-10415", product: "CleanHome Detergent", category: "Household", manufacturer: "CleanHome Industries", date: "25 Aug 2026", result: "ISSUE", confidence: 88, inspector: "Inspector C", issues: 3, image: DETERGENT_IMG, fields: detergentFields, checklist: detergentChecklist, checksPassed: 5, checksTotal: 8 },
  { id: "INS-10414", product: "Bharat Rice", category: "Food", manufacturer: "Bharat Agro Mills", date: "25 Aug 2026", result: "PASS", confidence: 93, inspector: "Inspector A", issues: 0, image: BISCUIT_IMG, fields: biscuitFields, checklist: biscuitChecklist, checksPassed: 12, checksTotal: 12 },
  { id: "INS-10413", product: "PureCare Shampoo", category: "Personal Care", manufacturer: "PureCare Labs", date: "24 Aug 2026", result: "REVIEW", confidence: 66, inspector: "Inspector B", issues: 2, image: DETERGENT_IMG, fields: detergentFields, checklist: detergentChecklist, checksPassed: 6, checksTotal: 8 },
  { id: "INS-10412", product: "FreshDrop Cooking Oil", category: "Food", manufacturer: "FreshDrop Foods", date: "24 Aug 2026", result: "PASS", confidence: 94, inspector: "Inspector C", issues: 0, image: DETERGENT_IMG, fields: detergentFields, checklist: detergentChecklist, checksPassed: 8, checksTotal: 8 },
  { id: "INS-10411", product: "ABC Premium Biscuits", category: "Food", manufacturer: "ABC Foods Pvt. Ltd.", date: "23 Aug 2026", result: "PASS", confidence: 98, inspector: "Inspector A", issues: 0, image: BISCUIT_IMG, fields: biscuitFields, checklist: biscuitChecklist, checksPassed: 12, checksTotal: 12 },
  { id: "INS-10410", product: "CleanHome Detergent", category: "Household", manufacturer: "CleanHome Industries", date: "23 Aug 2026", result: "REVIEW", confidence: 70, inspector: "Inspector B", issues: 1, image: DETERGENT_IMG, fields: detergentFields, checklist: detergentChecklist, checksPassed: 7, checksTotal: 8 },
  { id: "INS-10409", product: "Bharat Rice", category: "Food", manufacturer: "Bharat Agro Mills", date: "22 Aug 2026", result: "ISSUE", confidence: 86, inspector: "Inspector C", issues: 2, image: BISCUIT_IMG, fields: biscuitFields, checklist: biscuitChecklist, checksPassed: 9, checksTotal: 12 },
  { id: "INS-10408", product: "PureCare Shampoo", category: "Personal Care", manufacturer: "PureCare Labs", date: "22 Aug 2026", result: "PASS", confidence: 92, inspector: "Inspector A", issues: 0, image: DETERGENT_IMG, fields: detergentFields, checklist: detergentChecklist, checksPassed: 8, checksTotal: 8 },
  { id: "INS-10407", product: "FreshDrop Cooking Oil", category: "Food", manufacturer: "FreshDrop Foods", date: "21 Aug 2026", result: "REVIEW", confidence: 69, inspector: "Inspector B", issues: 1, image: DETERGENT_IMG, fields: detergentFields, checklist: detergentChecklist, checksPassed: 7, checksTotal: 8 },
  { id: "INS-10406", product: "ABC Premium Biscuits", category: "Food", manufacturer: "ABC Foods Pvt. Ltd.", date: "21 Aug 2026", result: "PASS", confidence: 97, inspector: "Inspector C", issues: 0, image: BISCUIT_IMG, fields: biscuitFields, checklist: biscuitChecklist, checksPassed: 12, checksTotal: 12 },
]

export const products: Product[] = [
  { id: "PRD-001", name: "ABC Premium Biscuits", category: "Food", manufacturer: "ABC Foods Pvt. Ltd.", address: "Chennai, Tamil Nadu", lastInspection: "28 Aug 2026", inspectionCount: 4, latestResult: "PASS", image: BISCUIT_IMG, mrp: "\u20B950", netQuantity: "200 g" },
  { id: "PRD-002", name: "Bharat Rice", category: "Food", manufacturer: "Bharat Agro Mills", address: "Karnal, Haryana", lastInspection: "28 Aug 2026", inspectionCount: 3, latestResult: "REVIEW", image: BISCUIT_IMG, mrp: "\u20B9420", netQuantity: "5 kg" },
  { id: "PRD-003", name: "FreshDrop Cooking Oil", category: "Food", manufacturer: "FreshDrop Foods", address: "Indore, Madhya Pradesh", lastInspection: "27 Aug 2026", inspectionCount: 3, latestResult: "PASS", image: DETERGENT_IMG, mrp: "\u20B9210", netQuantity: "1 L" },
  { id: "PRD-004", name: "CleanHome Detergent", category: "Household", manufacturer: "CleanHome Industries", address: "Not fully detected", lastInspection: "27 Aug 2026", inspectionCount: 4, latestResult: "ISSUE", image: DETERGENT_IMG, mrp: "\u20B9120", netQuantity: "1 kg" },
  { id: "PRD-005", name: "PureCare Shampoo", category: "Personal Care", manufacturer: "PureCare Labs", address: "Pune, Maharashtra", lastInspection: "26 Aug 2026", inspectionCount: 4, latestResult: "REVIEW", image: DETERGENT_IMG, mrp: "\u20B9180", netQuantity: "340 ml" },
]

export const issues: IssueRecord[] = [
  { id: "ISS-3021", type: "Incomplete address", category: "Manufacturer information", product: "ABC Premium Biscuits", detected: "Chennai, Tamil Nadu", confidence: 61, status: "Pending Review", inspectionId: "INS-10421" },
  { id: "ISS-3020", type: "Net quantity unclear", category: "Net quantity issue", product: "CleanHome Detergent", detected: "1 kg", confidence: 55, status: "Under Review", inspectionId: "INS-10419" },
  { id: "ISS-3019", type: "Address not detected", category: "Missing declaration", product: "CleanHome Detergent", detected: "Not detected", confidence: 34, status: "Pending Review", inspectionId: "INS-10419" },
  { id: "ISS-3018", type: "Low readability region", category: "Readability", product: "Bharat Rice", detected: "Label lower band", confidence: 64, status: "Under Review", inspectionId: "INS-10420" },
  { id: "ISS-3017", type: "MRP format ambiguous", category: "MRP issue", product: "PureCare Shampoo", detected: "\u20B9180", confidence: 72, status: "Resolved", inspectionId: "INS-10417" },
  { id: "ISS-3016", type: "Font size below limit", category: "Font-size", product: "Bharat Rice", detected: "Net qty numerals", confidence: 58, status: "Pending Review", inspectionId: "INS-10409" },
  { id: "ISS-3015", type: "Declaration placement", category: "Placement", product: "CleanHome Detergent", detected: "Side panel", confidence: 67, status: "Resolved", inspectionId: "INS-10415" },
  { id: "ISS-3014", type: "OCR uncertainty", category: "OCR uncertainty", product: "FreshDrop Cooking Oil", detected: "Care line", confidence: 63, status: "Under Review", inspectionId: "INS-10407" },
  { id: "ISS-3013", type: "Incomplete information", category: "Incomplete information", product: "PureCare Shampoo", detected: "Importer line", confidence: 60, status: "Resolved", inspectionId: "INS-10413" },
]

export const rules: Rule[] = [
  { id: "R1", ruleNumber: "Rule 6(1)(a)", title: "Name & Address of Manufacturer / Packer / Importer", topic: "Manufacturer", requirement: "Every package must declare the name and complete address of the manufacturer, or where the manufacturer is not the packer, the name and address of the packer, and for imported goods, the importer.", conditions: "Applies to all pre-packaged commodities intended for retail sale.", explanation: "This identifies the responsible party and enables consumer recourse. An incomplete address is a common non-compliance.", source: "Legal Metrology (Packaged Commodities) Rules, 2011", lastUpdated: "12 Jun 2024" },
  { id: "R2", ruleNumber: "Rule 6(1)(e)", title: "Maximum Retail Price (MRP)", topic: "MRP", requirement: "The retail sale price must be declared as 'Maximum Retail Price Rs. ___ inclusive of all taxes' or 'MRP Rs. ___ incl. of all taxes'.", conditions: "Applies to all retail pre-packaged commodities.", explanation: "MRP must be printed clearly and be inclusive of all taxes; selling above MRP is prohibited.", source: "Legal Metrology (Packaged Commodities) Rules, 2011", lastUpdated: "12 Jun 2024" },
  { id: "R3", ruleNumber: "Rule 8 & 9", title: "Net Quantity Declaration", topic: "Net quantity", requirement: "Net quantity must be declared in terms of standard units of weight, measure or number.", conditions: "Applies to all commodities sold by weight, measure or number.", explanation: "The declaration must use standard units (g, kg, ml, L) and appear prominently on the principal display panel.", source: "Legal Metrology (Packaged Commodities) Rules, 2011", lastUpdated: "03 Mar 2025" },
  { id: "R4", ruleNumber: "Rule 9", title: "Minimum Height of Numerals & Letters", topic: "Font size", requirement: "The height of numerals and letters in declarations must meet minimum sizes based on the net quantity / area of the principal display panel.", conditions: "Depends on net quantity and package dimensions.", explanation: "Ensures declarations are legible to consumers. Small fonts on large packs are a frequent violation.", source: "Legal Metrology (Packaged Commodities) Rules, 2011", lastUpdated: "03 Mar 2025" },
  { id: "R5", ruleNumber: "Rule 9", title: "Placement on Principal Display Panel", topic: "Placement", requirement: "Mandatory declarations must appear grouped together on the principal display panel.", conditions: "All pre-packaged commodities.", explanation: "Grouping and placement ensure consumers can find mandatory declarations easily.", source: "Legal Metrology (Packaged Commodities) Rules, 2011", lastUpdated: "12 Jun 2024" },
  { id: "R6", ruleNumber: "Rule 7", title: "Legibility & Prominence of Declarations", topic: "Readability", requirement: "Declarations must be legible, prominent and in a colour that contrasts with the background.", conditions: "All pre-packaged commodities.", explanation: "Low contrast, faded print or cluttered layouts reduce legibility and are non-compliant.", source: "Legal Metrology (Packaged Commodities) Rules, 2011", lastUpdated: "12 Jun 2024" },
  { id: "R7", ruleNumber: "Rule 6(1)(d)", title: "Consumer Care Details", topic: "Declarations", requirement: "Consumer care details including name, address, telephone number and email of the person to be contacted must be declared.", conditions: "All pre-packaged commodities.", explanation: "Enables consumers to raise complaints and grievances.", source: "Legal Metrology (Packaged Commodities) Rules, 2011", lastUpdated: "12 Jun 2024" },
  { id: "R8", ruleNumber: "Rule 6(1)(c)", title: "Date of Manufacture / Pre-packing", topic: "Declarations", requirement: "The month and year of manufacture, pre-packing or import must be declared.", conditions: "All pre-packaged commodities.", explanation: "Allows consumers to assess freshness and shelf life.", source: "Legal Metrology (Packaged Commodities) Rules, 2011", lastUpdated: "03 Mar 2025" },
  { id: "R9", ruleNumber: "Rule 34", title: "Declaration for Imported Packages", topic: "Importer", requirement: "Imported packages must declare the name and address of the importer and the country of origin.", conditions: "Applies to imported pre-packaged commodities.", explanation: "Country of origin and importer details are mandatory for imported goods.", source: "Legal Metrology (Packaged Commodities) Rules, 2011", lastUpdated: "03 Mar 2025" },
]

export const reviewCases: ReviewCase[] = [
  { id: "RV-2041", inspectionId: "INS-10421", product: "ABC Premium Biscuits", confidence: 61, finding: "Manufacturer / address information requires review.", image: BISCUIT_IMG, status: "Pending" },
  { id: "RV-2040", inspectionId: "INS-10419", product: "CleanHome Detergent", confidence: 55, finding: "Net quantity declaration could not be confidently verified.", image: DETERGENT_IMG, status: "Pending" },
  { id: "RV-2039", inspectionId: "INS-10420", product: "Bharat Rice", confidence: 64, finding: "Low-contrast label region — readability requires review.", image: BISCUIT_IMG, status: "Pending" },
  { id: "RV-2038", inspectionId: "INS-10417", product: "PureCare Shampoo", confidence: 72, finding: "MRP declaration format ambiguous.", image: DETERGENT_IMG, status: "Confirmed" },
]

export const reports: ReportItem[] = [
  { id: "RPT-501", type: "Product Screening Report", title: "ABC Premium Biscuits — Screening", inspectionId: "INS-10421", product: "ABC Premium Biscuits", date: "28 Aug 2026", result: "PASS" },
  { id: "RPT-500", type: "Product Screening Report", title: "CleanHome Detergent — Screening", inspectionId: "INS-10419", product: "CleanHome Detergent", date: "27 Aug 2026", result: "ISSUE" },
  { id: "RPT-499", type: "Batch Inspection Report", title: "Batch BATCH-0087 — 100 packages", inspectionId: "BATCH-0087", product: "Mixed", date: "27 Aug 2026", result: "REVIEW" },
  { id: "RPT-498", type: "Issue Summary", title: "Weekly Issue Summary", inspectionId: "SUMMARY", product: "All products", date: "26 Aug 2026", result: "REVIEW" },
  { id: "RPT-497", type: "Product History Report", title: "Bharat Rice — History", inspectionId: "PRD-002", product: "Bharat Rice", date: "25 Aug 2026", result: "REVIEW" },
]

export const notifications: AppNotification[] = [
  { id: "N1", title: "5 packages require review", time: "10 min ago", type: "REVIEW", read: false },
  { id: "N2", title: "Batch inspection BATCH-0087 completed", time: "42 min ago", type: "PASS", read: false },
  { id: "N3", title: "3 low-confidence scans detected", time: "1 hour ago", type: "ISSUE", read: false },
  { id: "N4", title: "Report RPT-501 generated", time: "2 hours ago", type: "INFO", read: true },
  { id: "N5", title: "New inspection assigned to you", time: "3 hours ago", type: "INFO", read: true },
]

export const kpis = {
  productsScanned: 1248,
  checksPassed: 936,
  issuesDetected: 187,
  reviewRequired: 125,
  packagesToday: 86,
}

export const screeningBreakdown = [
  { name: "PASS", value: 936, key: "PASS" as ScreeningResult },
  { name: "REVIEW REQUIRED", value: 125, key: "REVIEW" as ScreeningResult },
  { name: "ISSUE DETECTED", value: 187, key: "ISSUE" as ScreeningResult },
]

export const commonIssues = [
  { name: "Missing declaration", value: 64 },
  { name: "Manufacturer information", value: 52 },
  { name: "Net quantity", value: 41 },
  { name: "MRP", value: 33 },
  { name: "Readability", value: 27 },
  { name: "Placement", value: 19 },
]

export const inspectionActivity = [
  { day: "22 Aug", inspections: 132 },
  { day: "23 Aug", inspections: 158 },
  { day: "24 Aug", inspections: 121 },
  { day: "25 Aug", inspections: 174 },
  { day: "26 Aug", inspections: 149 },
  { day: "27 Aug", inspections: 196 },
  { day: "28 Aug", inspections: 168 },
]

export const inspectionVolume = [
  { day: "Wk 1", inspections: 820 },
  { day: "Wk 2", inspections: 910 },
  { day: "Wk 3", inspections: 1040 },
  { day: "Wk 4", inspections: 1180 },
  { day: "Wk 5", inspections: 1248 },
]

export const confidenceDistribution = [
  { range: "50-60%", value: 34 },
  { range: "60-70%", value: 61 },
  { range: "70-80%", value: 88 },
  { range: "80-90%", value: 142 },
  { range: "90-100%", value: 398 },
]

export const categoryDistribution = [
  { name: "Food", value: 512 },
  { name: "Household", value: 286 },
  { name: "Personal Care", value: 224 },
  { name: "Beverage", value: 138 },
  { name: "Cosmetics", value: 88 },
]

export const batchPackages = Array.from({ length: 100 }).map((_, i) => {
  const roll = i % 10
  const result: ScreeningResult = roll < 7 ? "PASS" : roll < 9 ? "REVIEW" : "ISSUE"
  const names = ["ABC Premium Biscuits", "Bharat Rice", "FreshDrop Cooking Oil", "CleanHome Detergent", "PureCare Shampoo"]
  const cats = ["Food", "Food", "Food", "Household", "Personal Care"] as const
  const idx = i % names.length
  return {
    id: `PKG-${String(i + 1).padStart(3, "0")}`,
    product: names[idx],
    category: cats[idx],
    result,
    confidence: result === "PASS" ? 88 + (i % 11) : result === "REVIEW" ? 60 + (i % 12) : 78 + (i % 15),
    issues: result === "PASS" ? 0 : result === "REVIEW" ? 1 : 2,
  }
})

export const ANALYTICS_KPIS = {
  totalInspections: 1248,
  packagesScreened: 1248,
  issuesDetected: 187,
  reviewRate: "10.0%",
  avgProcessingTime: "2.4s",
}

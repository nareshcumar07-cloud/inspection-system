export type ScreeningResult = "PASS" | "REVIEW" | "ISSUE"

export type FieldStatus = "PASS" | "REVIEW" | "ISSUE"

export type IssueStatus = "Pending Review" | "Under Review" | "Resolved"

export type ProductCategory =
  | "Food"
  | "Household"
  | "Personal Care"
  | "Beverage"
  | "Cosmetics"

export interface ExtractedField {
  key: string
  label: string
  value: string
  confidence: number
  status: FieldStatus
  /** normalized bounding box in % of image [x, y, w, h] */
  box: [number, number, number, number]
}

export interface ChecklistItem {
  id: string
  label: string
  status: FieldStatus
  confidence: number
  fieldKey?: string
  requirement: string
  explanation: string
  source: string
}

export interface Inspection {
  id: string
  product: string
  category: ProductCategory
  manufacturer: string
  date: string
  result: ScreeningResult
  confidence: number
  inspector: string
  issues: number
  image: string
  fields: ExtractedField[]
  checklist: ChecklistItem[]
  checksPassed: number
  checksTotal: number
}

export interface Product {
  id: string
  name: string
  category: ProductCategory
  manufacturer: string
  address: string
  lastInspection: string
  inspectionCount: number
  latestResult: ScreeningResult
  image: string
  mrp: string
  netQuantity: string
}

export interface IssueRecord {
  id: string
  type: string
  category: string
  product: string
  detected: string
  confidence: number
  status: IssueStatus
  inspectionId: string
}

export interface Rule {
  id: string
  ruleNumber: string
  title: string
  topic: string
  requirement: string
  conditions: string
  explanation: string
  source: string
  lastUpdated: string
}

export interface ReviewCase {
  id: string
  inspectionId: string
  product: string
  confidence: number
  finding: string
  image: string
  status: "Pending" | "Confirmed" | "Rejected"
}

export interface AppNotification {
  id: string
  title: string
  time: string
  type: ScreeningResult | "INFO"
  read: boolean
}

export interface ReportItem {
  id: string
  type: string
  title: string
  inspectionId: string
  product: string
  date: string
  result: ScreeningResult
}

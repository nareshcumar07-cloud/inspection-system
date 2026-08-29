import {
  LayoutDashboard,
  ScanLine,
  Layers,
  ClipboardList,
  Package,
  AlertTriangle,
  FileText,
  BarChart3,
  BookOpen,
  UserCheck,
  type LucideIcon,
} from "lucide-react"

export interface NavItem {
  label: string
  href: string
  icon: LucideIcon
}

export const primaryNav: NavItem[] = [
  { label: "Dashboard", href: "/", icon: LayoutDashboard },
  { label: "Scan Product", href: "/scan", icon: ScanLine },
  { label: "Batch Inspection", href: "/batch", icon: Layers },
  { label: "Inspections", href: "/inspections", icon: ClipboardList },
  { label: "Products", href: "/products", icon: Package },
  { label: "Issues", href: "/issues", icon: AlertTriangle },
  { label: "Reports", href: "/reports", icon: FileText },
  { label: "Analytics", href: "/analytics", icon: BarChart3 },
  { label: "Rule Explorer", href: "/rules", icon: BookOpen },
  { label: "Human Review", href: "/review", icon: UserCheck },
]

export const mobileBottomNav: NavItem[] = [
  { label: "Dashboard", href: "/", icon: LayoutDashboard },
  { label: "Scan", href: "/scan", icon: ScanLine },
  { label: "Batch", href: "/batch", icon: Layers },
  { label: "Issues", href: "/issues", icon: AlertTriangle },
]

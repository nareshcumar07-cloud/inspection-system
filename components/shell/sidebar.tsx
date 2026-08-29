"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { Settings, HelpCircle } from "lucide-react"
import { cn } from "@/lib/utils"
import { Logo } from "./logo"
import { primaryNav } from "./nav-config"

function isActive(pathname: string, href: string) {
  if (href === "/") return pathname === "/"
  return pathname === href || pathname.startsWith(href + "/")
}

export function Sidebar() {
  const pathname = usePathname()
  return (
    <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 flex-col border-r border-sidebar-border bg-sidebar lg:flex">
      <div className="flex h-16 items-center border-b border-sidebar-border px-5">
        <Link href="/" aria-label="LegalMetriX home">
          <Logo />
        </Link>
      </div>

      <nav className="flex-1 overflow-y-auto px-3 py-4" aria-label="Primary">
        <p className="px-3 pb-2 text-[10px] font-semibold uppercase tracking-wider text-sidebar-foreground/45">
          Operations
        </p>
        <ul className="flex flex-col gap-0.5">
          {primaryNav.map((item) => {
            const active = isActive(pathname, item.href)
            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className={cn(
                    "group relative flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors",
                    active
                      ? "bg-sidebar-accent text-sidebar-accent-foreground"
                      : "text-sidebar-foreground/70 hover:bg-sidebar-accent/60 hover:text-sidebar-foreground",
                  )}
                  aria-current={active ? "page" : undefined}
                >
                  <span
                    className={cn(
                      "absolute left-0 h-6 w-1 rounded-r-full bg-sidebar-primary transition-opacity",
                      active ? "opacity-100" : "opacity-0",
                    )}
                    aria-hidden="true"
                  />
                  <item.icon className={cn("size-[18px] shrink-0", active ? "text-sidebar-primary" : "")} />
                  {item.label}
                </Link>
              </li>
            )
          })}
        </ul>
      </nav>

      <div className="border-t border-sidebar-border p-3">
        <ul className="flex flex-col gap-0.5">
          <li>
            <Link
              href="/settings"
              className="flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium text-sidebar-foreground/70 transition-colors hover:bg-sidebar-accent/60 hover:text-sidebar-foreground"
            >
              <Settings className="size-[18px]" />
              Settings
            </Link>
          </li>
          <li>
            <Link
              href="/rules"
              className="flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium text-sidebar-foreground/70 transition-colors hover:bg-sidebar-accent/60 hover:text-sidebar-foreground"
            >
              <HelpCircle className="size-[18px]" />
              Compliance Help
            </Link>
          </li>
        </ul>
        <div className="mt-3 flex items-center gap-3 rounded-lg bg-sidebar-accent/50 p-3">
          <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-sidebar-primary text-sm font-semibold text-sidebar-primary-foreground">
            RK
          </span>
          <div className="min-w-0 leading-tight">
            <p className="truncate text-sm font-semibold text-sidebar-foreground">R. Kannan</p>
            <p className="truncate text-xs text-sidebar-foreground/55">Legal Metrology Officer</p>
          </div>
        </div>
      </div>
    </aside>
  )
}

import { Sidebar } from "./sidebar"
import { Topbar } from "./topbar"
import { MobileBottomNav } from "./mobile-bottom-nav"

export function AppShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen">
      <Sidebar />
      <div className="lg:pl-64">
        <Topbar />
        <main className="mx-auto w-full max-w-[1400px] px-4 pb-24 pt-6 lg:px-6 lg:pb-10">
          {children}
        </main>
      </div>
      <MobileBottomNav />
    </div>
  )
}

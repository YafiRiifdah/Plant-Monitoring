"use client"

import { usePathname } from "next/navigation"
import { SidebarProvider } from "@/components/ui/sidebar"
import AppSidebar from "@/components/app-sidebar"
import TopNav from "@/components/top-nav"

export default function LayoutWrapper({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  const isLoginPage = pathname.toLowerCase() === "/login"

  // 🔐 Special layout untuk login (tanpa sidebar & nav)
  if (isLoginPage) {
    return (
      <main className="min-h-screen w-full flex items-center justify-center">
        {children}
      </main>
    )
  }

  return (
    <SidebarProvider>
      <div className="flex min-h-screen w-full">
        
        {/* Sidebar */}
        <AppSidebar />

        {/* Main Content */}
        <main className="flex-1 w-full overflow-x-hidden flex flex-col">
          
          {/* Top Navigation */}
          <TopNav />

          {/* Page Content */}
          <div className="flex-1 w-full p-4 md:p-6">
            {children}
          </div>

        </main>
      </div>
    </SidebarProvider>
  )
}
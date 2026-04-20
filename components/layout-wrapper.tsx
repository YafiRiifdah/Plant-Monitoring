"use client"

import { usePathname } from "next/navigation"
import { SidebarProvider } from "@/components/ui/sidebar"
import AppSidebar from "@/components/app-sidebar"
import TopNav from "@/components/top-nav"

export default function LayoutWrapper({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  const isLoginPage = pathname.toLowerCase() === "/login"  // Tambahkan .toLowerCase()

  if (isLoginPage) {
    return <main className="min-h-screen">{children}</main>
  }

  return (
    <SidebarProvider>
      <div className="flex min-h-screen">
        <AppSidebar />
        <main className="flex-1 overflow-x-hidden pt-14 md:pt-0">
          <TopNav />
          {children}
        </main>
      </div>
    </SidebarProvider>
  )
}
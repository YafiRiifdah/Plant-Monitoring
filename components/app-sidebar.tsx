"use client"

import type React from "react"

import { useState } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { BarChart3, Calendar, Droplets, History, Home, Leaf, Menu, Settings, Sun, Thermometer } from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet"
import { Sidebar, SidebarContent, SidebarHeader } from "@/components/ui/sidebar"

interface SidebarItemProps {
  href: string
  icon: React.ElementType
  title: string
  isActive?: boolean
}

function SidebarItem({ href, icon: Icon, title, isActive }: SidebarItemProps) {
  return (
    <Link href={href} className="w-full">
      <Button
        variant={isActive ? "secondary" : "ghost"}
        size="lg"
        className={cn(
          "w-full justify-start gap-3 font-normal",
          isActive ? "bg-primary/10 text-primary" : "text-muted-foreground",
        )}
      >
        <Icon className="h-5 w-5" />
        <span>{title}</span>
      </Button>
    </Link>
  )
}

export default function AppSidebar() {
  const [open, setOpen] = useState(false)
  const pathname = usePathname()

  const routes = [
    {
      href: "/",
      icon: Home,
      title: "Dashboard",
    },
    {
      href: "/temperature",
      icon: Thermometer,
      title: "Temperature",
    },
    {
      href: "/humidity",
      icon: Droplets,
      title: "Humidity",
    },
    {
      href: "/soil",
      icon: Leaf,
      title: "Soil Moisture",
    },
    {
      href: "/light",
      icon: Sun,
      title: "Light Intensity",
    },
    {
      href: "/analytics",
      icon: BarChart3,
      title: "Analytics",
    },
    {
      href: "/history",
      icon: History,
      title: "History",
    },
    {
      href: "/calendar",
      icon: Calendar,
      title: "Calendar",
    },
    {
      href: "/settings",
      icon: Settings,
      title: "Settings",
    },
  ]

  return (
    <>
      {/* Mobile Sidebar */}
      <Sheet open={open} onOpenChange={setOpen}>
        <SheetTrigger asChild className="md:hidden">
          <Button variant="ghost" size="icon" className="fixed left-4 top-4 z-40">
            <Menu className="h-6 w-6" />
            <span className="sr-only">Toggle Menu</span>
          </Button>
        </SheetTrigger>
        <SheetContent side="left" className="p-0 w-72">
          <div className="flex h-full flex-col">
            <div className="flex h-14 items-center border-b px-4">
              <div className="flex items-center gap-2 font-semibold">
                <Droplets className="h-6 w-6 text-green-500" />
                <span className="text-lg">GreenMonitor</span>
              </div>
            </div>
            <ScrollArea className="flex-1 py-2">
              <div className="flex flex-col gap-1 px-2">
                {routes.map((route) => (
                  <SidebarItem
                    key={route.href}
                    href={route.href}
                    icon={route.icon}
                    title={route.title}
                    isActive={pathname === route.href}
                  />
                ))}
              </div>
            </ScrollArea>
          </div>
        </SheetContent>
      </Sheet>

      {/* Desktop Sidebar */}
      <Sidebar className="hidden md:flex border-r">
        <SidebarHeader className="flex h-14 items-center px-4">
          <div className="flex items-center gap-2 font-semibold">
            <Droplets className="h-6 w-6 text-green-500" />
            <span className="text-lg">GreenMonitor</span>
          </div>
        </SidebarHeader>
        <SidebarContent className="px-2 py-4">
          <div className="flex flex-col gap-1">
            {routes.map((route) => (
              <SidebarItem
                key={route.href}
                href={route.href}
                icon={route.icon}
                title={route.title}
                isActive={pathname === route.href}
              />
            ))}
          </div>
        </SidebarContent>
      </Sidebar>
    </>
  )
}

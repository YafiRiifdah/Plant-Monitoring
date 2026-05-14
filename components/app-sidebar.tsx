"use client"

import type React from "react"

import { useEffect, useState } from "react"
import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import {
  BarChart3,
  Calendar,
  Droplets,
  History,
  Home,
  Leaf,
  Menu,
  Settings,
  Sun,
  Thermometer,
  Sliders,
  ChevronDown,
  Gauge,
  Zap,
  Activity,
} from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet"
import { Sidebar, SidebarContent, SidebarHeader } from "@/components/ui/sidebar"
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible"

interface SidebarItemProps {
  href: string
  icon: React.ElementType
  title: string
  isActive?: boolean
}

function SidebarItem({ href, icon: Icon, title, isActive }: SidebarItemProps) {
  return (
    <Link href={href} prefetch className="w-full">
      <Button
        variant={isActive ? "secondary" : "ghost"}
        size="lg"
        className={cn(
          "w-full justify-start gap-3 font-normal",
          isActive ? "bg-primary/10 text-primary" : "text-muted-foreground"
        )}
      >
        <Icon className="h-5 w-5" />
        <span>{title}</span>
      </Button>
    </Link>
  )
}

interface SidebarSubItemProps {
  href: string
  icon: React.ElementType
  title: string
  isActive?: boolean
}

function SidebarSubItem({ href, icon: Icon, title, isActive }: SidebarSubItemProps) {
  return (
    <Link href={href} prefetch className="w-full">
      <Button
        variant="ghost"
        size="sm"
        className={cn(
          "w-full justify-start gap-3 font-normal pl-11",
          isActive ? "bg-primary/10 text-primary" : "text-muted-foreground"
        )}
      >
        <Icon className="h-4 w-4" />
        <span>{title}</span>
      </Button>
    </Link>
  )
}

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
    href: "/activity",
    icon: Activity,
    title: "Activity Logs",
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

const controlSubRoutes = [
  {
    href: "/control",
    icon: Zap,
    title: "Device Control",
  },
  {
    href: "/control/sensors",
    icon: Gauge,
    title: "Sensor Control",
  },
]

const prefetchRoutes = [...routes, ...controlSubRoutes].map((route) => route.href)

export default function AppSidebar() {
  const [open, setOpen] = useState(false)
  const [controlOpen, setControlOpen] = useState(true)
  const pathname = usePathname()
  const router = useRouter()

  useEffect(() => {
    const warmRoutes = () => {
      for (const href of prefetchRoutes) {
        if (href !== pathname) router.prefetch(href)
      }
    }

    if (typeof window.requestIdleCallback === "function") {
      const idleId = window.requestIdleCallback(warmRoutes, { timeout: 2000 })
      return () => window.cancelIdleCallback(idleId)
    }

    const timeoutId = setTimeout(warmRoutes, 800)
    return () => clearTimeout(timeoutId)
  }, [pathname, router])

  const isControlActive = pathname.startsWith("/control")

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
                {routes.slice(0, 1).map((route) => (
                  <SidebarItem
                    key={route.href}
                    href={route.href}
                    icon={route.icon}
                    title={route.title}
                    isActive={pathname === route.href}
                  />
                ))}

                {/* Control Collapsible */}
                <Collapsible open={controlOpen} onOpenChange={setControlOpen}>
                  <CollapsibleTrigger asChild>
                    <Button
                      variant={isControlActive ? "secondary" : "ghost"}
                      size="lg"
                      className={cn(
                        "w-full justify-start gap-3 font-normal",
                        isControlActive
                          ? "bg-primary/10 text-primary"
                          : "text-muted-foreground"
                      )}
                    >
                      <Sliders className="h-5 w-5" />
                      <span>Control</span>
                      <ChevronDown
                        className={cn(
                          "ml-auto h-4 w-4 transition-transform",
                          controlOpen && "rotate-180"
                        )}
                      />
                    </Button>
                  </CollapsibleTrigger>
                  <CollapsibleContent className="pt-1">
                    <div className="flex flex-col gap-1">
                      {controlSubRoutes.map((route) => (
                        <SidebarSubItem
                          key={route.href}
                          href={route.href}
                          icon={route.icon}
                          title={route.title}
                          isActive={pathname === route.href}
                        />
                      ))}
                    </div>
                  </CollapsibleContent>
                </Collapsible>

                {routes.slice(1).map((route) => (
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
            {routes.slice(0, 1).map((route) => (
              <SidebarItem
                key={route.href}
                href={route.href}
                icon={route.icon}
                title={route.title}
                isActive={pathname === route.href}
              />
            ))}

            {/* Control Collapsible */}
            <Collapsible open={controlOpen} onOpenChange={setControlOpen}>
              <CollapsibleTrigger asChild>
                <Button
                  variant={isControlActive ? "secondary" : "ghost"}
                  size="lg"
                  className={cn(
                    "w-full justify-start gap-3 font-normal",
                    isControlActive
                      ? "bg-primary/10 text-primary"
                      : "text-muted-foreground"
                  )}
                >
                  <Sliders className="h-5 w-5" />
                  <span>Control</span>
                  <ChevronDown
                    className={cn(
                      "ml-auto h-4 w-4 transition-transform",
                      controlOpen && "rotate-180"
                    )}
                  />
                </Button>
              </CollapsibleTrigger>
              <CollapsibleContent className="pt-1">
                <div className="flex flex-col gap-1">
                  {controlSubRoutes.map((route) => (
                    <SidebarSubItem
                      key={route.href}
                      href={route.href}
                      icon={route.icon}
                      title={route.title}
                      isActive={pathname === route.href}
                    />
                  ))}
                </div>
              </CollapsibleContent>
            </Collapsible>

            {routes.slice(1).map((route) => (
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

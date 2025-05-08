"use client"

import { ModeToggle } from "@/components/mode-toggle"
import NotificationBell from "@/components/notification-bell"

export default function TopNav() {
  return (
    <div className="fixed top-0 right-0 z-50 flex items-center gap-2 p-4">
      <ModeToggle />
      <NotificationBell />
    </div>
  )
}

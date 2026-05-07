"use client"

import { useEffect, useState } from "react"
import { AlertTriangle, Bell, CheckCircle2, Info, XCircle } from "lucide-react"
import { Button } from "@/components/ui/button"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { Badge } from "@/components/ui/badge"
import { getActivityLogs, type ActivityLog } from "@/lib/backend"
import { getRealtimeSocket } from "@/lib/realtime-socket"

interface AlertNotificationPayload {
  deviceId: string
  type: string
  message: string
  level: "success" | "info" | "warning" | "error"
  timestamp: string
}

interface NotificationItem extends AlertNotificationPayload {
  id: string
  read: boolean
}

const maxNotifications = 20
const leadingEmojiPattern = /^[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\u{FE0F}\u{200D}\s]+/u

function cleanMessage(message: string) {
  return message.replace(leadingEmojiPattern, "").trim()
}

function getActivityLogLevel(type: string): NotificationItem["level"] {
  if (type === "error") return "error"
  if (type === "warning") return "warning"
  if (type === "success") return "success"
  return "info"
}

function formatLogTimestamp(date: string) {
  return new Date(date).toLocaleTimeString("id-ID", {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  })
}

function mapActivityLogToNotification(log: ActivityLog): NotificationItem {
  return {
    id: String(log.id ?? log.created_at),
    deviceId: "system",
    type: log.type,
    message: log.description || log.title,
    level: getActivityLogLevel(log.type),
    timestamp: formatLogTimestamp(log.created_at),
    read: true,
  }
}

export default function NotificationBell() {
  const [notifications, setNotifications] = useState<NotificationItem[]>([])
  const [connected, setConnected] = useState(false)

  useEffect(() => {
    getActivityLogs(maxNotifications)
      .then((logs) => {
        setNotifications(logs.map(mapActivityLogToNotification))
      })
      .catch((error) => {
        console.warn("Unable to fetch activity logs:", error)
      })
  }, [])

  useEffect(() => {
    const socket = getRealtimeSocket()

    const handleConnect = () => setConnected(true)
    const handleDisconnect = () => setConnected(false)
    const handleAlertNotification = (payload: AlertNotificationPayload) => {
      setNotifications((current) => [
        {
          ...payload,
          id: `${Date.now()}-${Math.random().toString(36).slice(2)}`,
          read: false,
        },
        ...current,
      ].slice(0, maxNotifications))
    }

    setConnected(socket.connected)
    socket.on("connect", handleConnect)
    socket.on("disconnect", handleDisconnect)
    socket.on("alert_notification", handleAlertNotification)
    socket.connect()

    return () => {
      socket.off("connect", handleConnect)
      socket.off("disconnect", handleDisconnect)
      socket.off("alert_notification", handleAlertNotification)
    }
  }, [])

  const unreadCount = notifications.filter((n) => !n.read).length

  const markAllAsRead = () => {
    setNotifications((current) => current.map((n) => ({ ...n, read: true })))
  }

  const getLevelClassName = (level: NotificationItem["level"]) => {
    switch (level) {
      case "success":
        return "text-green-500"
      case "warning":
        return "text-amber-500"
      case "error":
        return "text-red-500"
      default:
        return "text-blue-500"
    }
  }

  const getLevelIcon = (level: NotificationItem["level"]) => {
    switch (level) {
      case "success":
        return CheckCircle2
      case "warning":
        return AlertTriangle
      case "error":
        return XCircle
      default:
        return Info
    }
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon" className="relative">
          <Bell className="h-5 w-5" />
          {unreadCount > 0 && (
            <Badge className="absolute -right-1 -top-1 h-5 min-w-5 rounded-full p-0 px-1 flex items-center justify-center">
              {unreadCount}
            </Badge>
          )}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-80">
        <div className="flex items-center justify-between p-2">
          <div>
            <h3 className="font-medium">Notifications</h3>
            <p className="text-xs text-muted-foreground">
              {connected ? "Realtime connected" : "Realtime disconnected"}
            </p>
          </div>
          {unreadCount > 0 && (
            <Button variant="ghost" size="sm" onClick={markAllAsRead}>
              Mark all as read
            </Button>
          )}
        </div>
        <div className="max-h-96 overflow-y-auto">
          {notifications.length > 0 ? (
            notifications.map((notification) => (
              <DropdownMenuItem
                key={notification.id}
                className={`flex items-start gap-3 p-3 ${!notification.read ? "bg-muted/50" : ""}`}
              >
                {(() => {
                  const Icon = getLevelIcon(notification.level)

                  return (
                    <>
                      <Icon className={`mt-0.5 h-4 w-4 shrink-0 ${getLevelClassName(notification.level)}`} />
                      <div className="min-w-0 space-y-1">
                        <div className={`text-xs font-semibold uppercase ${getLevelClassName(notification.level)}`}>
                          {notification.level}
                        </div>
                        <div className="font-medium leading-snug">{cleanMessage(notification.message)}</div>
                        <div className="text-xs text-muted-foreground">{notification.timestamp}</div>
                      </div>
                    </>
                  )
                })()}
              </DropdownMenuItem>
            ))
          ) : (
            <div className="p-4 text-center text-sm text-muted-foreground">
              No realtime notifications yet
            </div>
          )}
        </div>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

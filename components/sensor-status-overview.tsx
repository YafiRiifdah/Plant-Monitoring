"use client"

import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { LucideIcon } from "lucide-react"
import { cn } from "@/lib/utils"

interface SensorStatusProps {
  name: string
  mode: "auto" | "manual"
  isActive: boolean
  currentValue: number
  unit: string
  icon: LucideIcon
  iconBgColor: string
  iconColor: string
  status: "normal" | "warning" | "critical"
}

export default function SensorStatusOverview({
  name,
  mode,
  isActive,
  currentValue,
  unit,
  icon: Icon,
  iconBgColor,
  iconColor,
  status,
}: SensorStatusProps) {
  const getStatusColor = () => {
    switch (status) {
      case "normal":
        return "bg-green-500 text-white hover:bg-green-600"
      case "warning":
        return "bg-amber-500 text-white hover:bg-amber-600"
      case "critical":
        return "bg-red-500 text-white hover:bg-red-600"
      default:
        return ""
    }
  }

  return (
    <Card className="w-full">
      <CardContent className="p-4">
        <div className="space-y-3">
          <div className="flex items-start justify-between gap-3">
            <div className="flex min-w-0 flex-1 items-center gap-3">
              <div className={`shrink-0 rounded-full p-2 ${iconBgColor}`}>
                <Icon className={`h-5 w-5 ${iconColor}`} />
              </div>

              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium">{name}</p>
                <p className="text-xs text-muted-foreground">
                  {mode === "auto" ? "Auto Mode" : "Manual Mode"}
                </p>
              </div>
            </div>

            <Badge
              variant={isActive ? "default" : "secondary"}
              className={cn("shrink-0", isActive && getStatusColor())}
            >
              {isActive ? status.toUpperCase() : "OFF"}
            </Badge>
          </div>

          <div className="flex items-center justify-between border-t pt-2">
            <span className="text-xs text-muted-foreground">Current Value</span>
            <span className="text-sm font-semibold">
              {currentValue} {unit}
            </span>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
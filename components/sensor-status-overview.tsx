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
        return "bg-green-500 hover:bg-green-600"
      case "warning":
        return "bg-amber-500 hover:bg-amber-600"
      case "critical":
        return "bg-red-500 hover:bg-red-600"
      default:
        return ""
    }
  }

  return (
    <Card>
      <CardContent className="p-4">
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className={`rounded-full p-2 ${iconBgColor}`}>
                <Icon className={`h-5 w-5 ${iconColor}`} />
              </div>
              <div>
                <p className="text-sm font-medium">{name}</p>
                <p className="text-xs text-muted-foreground">
                  {mode === "auto" ? "Auto Mode" : "Manual Mode"}
                </p>
              </div>
            </div>
            <Badge
              variant={isActive ? "default" : "secondary"}
              className={cn(isActive && getStatusColor())}
            >
              {isActive ? status.toUpperCase() : "OFF"}
            </Badge>
          </div>
          <div className="flex items-center justify-between pt-2 border-t">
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
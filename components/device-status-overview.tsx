"use client"

import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { LucideIcon } from "lucide-react"
import { cn } from "@/lib/utils"

interface DeviceStatusProps {
  name: string
  mode: "auto" | "manual"
  isOn: boolean
  icon: LucideIcon
  iconBgColor: string
  iconColor: string
}

export default function DeviceStatusOverview({
  name,
  mode,
  isOn,
  icon: Icon,
  iconBgColor,
  iconColor,
}: DeviceStatusProps) {
  return (
    <Card>
      <CardContent className="p-4">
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
            variant={isOn ? "default" : "secondary"}
            className={cn(isOn && "bg-green-500 hover:bg-green-600")}
          >
            {isOn ? "ON" : "OFF"}
          </Badge>
        </div>
      </CardContent>
    </Card>
  )
}
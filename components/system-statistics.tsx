"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Clock, Droplets, Zap, TrendingUp, Settings } from "lucide-react"

interface StatItem {
  icon: React.ElementType
  label: string
  value: string
  iconColor: string
}

const stats: StatItem[] = [
  {
    icon: Clock,
    label: "Uptime",
    value: "23h 45m",
    iconColor: "text-muted-foreground",
  },
  {
    icon: Droplets,
    label: "Water Used",
    value: "12.5 L",
    iconColor: "text-blue-500",
  },
  {
    icon: Zap,
    label: "Power Usage",
    value: "2.8 kWh",
    iconColor: "text-yellow-500",
  },
  {
    icon: TrendingUp,
    label: "Efficiency",
    value: "94%",
    iconColor: "text-green-500",
  },
]

export default function SystemStatistics() {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg">System Statistics</CardTitle>
        <CardDescription>Today's automation performance</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-3">
          {stats.map((stat, index) => (
            <div key={index} className="flex items-center justify-between p-3 rounded-lg bg-muted/50">
              <div className="flex items-center gap-2">
                <stat.icon className={`h-4 w-4 ${stat.iconColor}`} />
                <span className="text-sm font-medium">{stat.label}</span>
              </div>
              <span className="text-sm font-semibold">{stat.value}</span>
            </div>
          ))}
        </div>

        <div className="pt-4 border-t">
          <Button className="w-full" variant="outline">
            <Settings className="mr-2 h-4 w-4" />
            Advanced Settings
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}
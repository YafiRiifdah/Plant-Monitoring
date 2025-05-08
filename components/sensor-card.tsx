import type { LucideIcon } from "lucide-react"
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { cn } from "@/lib/utils"

interface SensorCardProps {
  title: string
  value: string
  change: string
  status: "normal" | "warning" | "critical"
  icon: LucideIcon
  color: string
}

export default function SensorCard({ title, value, change, status, icon: Icon, color }: SensorCardProps) {
  return (
    <Card className="overflow-hidden">
      <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
        <CardTitle className="text-sm font-medium">{title}</CardTitle>
        <Icon className={cn("h-4 w-4", color)} />
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-bold">{value}</div>
        <div className="flex items-center mt-1">
          <span
            className={cn(
              "text-xs",
              status === "normal" ? "text-green-500" : status === "warning" ? "text-amber-500" : "text-red-500",
            )}
          >
            {status === "normal" ? "✓ Normal" : change}
          </span>
          {status !== "normal" && <span className="text-xs text-muted-foreground ml-1">from optimal range</span>}
        </div>
      </CardContent>
      <CardFooter className="p-0">
        {status !== "normal" && (
          <div className={cn("w-full h-1", status === "warning" ? "bg-amber-500" : "bg-red-500")} />
        )}
      </CardFooter>
    </Card>
  )
}

"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Switch } from "@/components/ui/switch"
import { Slider } from "@/components/ui/slider"
import { LucideIcon } from "lucide-react"

interface ControlState {
  isOn: boolean
  mode: "auto" | "manual"
  value?: number
}

interface DeviceControlCardProps {
  title: string
  description: string
  icon: LucideIcon
  iconColor: string
  state: ControlState
  onToggle: () => void
  onModeChange: () => void
  onValueChange: (value: number[]) => void
  statusInfo: {
    currentStatus: string
    additionalInfo: { label: string; value: string }
  }
  valueLabel?: string
}

export default function DeviceControlCard({
  title,
  description,
  icon: Icon,
  iconColor,
  state,
  onToggle,
  onModeChange,
  onValueChange,
  statusInfo,
  valueLabel = "Value",
}: DeviceControlCardProps) {
  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Icon className={`h-5 w-5 ${iconColor}`} />
            <CardTitle className="text-lg">{title}</CardTitle>
          </div>
          <Switch checked={state.isOn} onCheckedChange={onToggle} />
        </div>
        <CardDescription>{description}</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex items-center justify-between">
          <span className="text-sm font-medium">Mode</span>
          <Button
            variant={state.mode === "auto" ? "default" : "outline"}
            size="sm"
            onClick={onModeChange}
          >
            {state.mode === "auto" ? "Automatic" : "Manual"}
          </Button>
        </div>

        {state.mode === "manual" && (
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium">{valueLabel}</span>
              <span className="text-sm text-muted-foreground">{state.value}%</span>
            </div>
            <Slider
              value={[state.value || 0]}
              onValueChange={onValueChange}
              max={100}
              step={10}
              disabled={!state.isOn}
            />
          </div>
        )}

        <div className="pt-2 border-t space-y-2">
          <div className="flex items-center justify-between text-xs">
            <span className="text-muted-foreground">Current Status</span>
            <span className="font-medium">{statusInfo.currentStatus}</span>
          </div>
          <div className="flex items-center justify-between text-xs">
            <span className="text-muted-foreground">{statusInfo.additionalInfo.label}</span>
            <span className="font-medium">{statusInfo.additionalInfo.value}</span>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
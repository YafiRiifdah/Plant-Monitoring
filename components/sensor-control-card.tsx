"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Switch } from "@/components/ui/switch"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { LucideIcon } from "lucide-react"

interface SensorState {
  isActive: boolean
  mode: "auto" | "manual"
  currentValue: number
  minThreshold?: number
  maxThreshold?: number
  samplingRate?: number
}

interface SensorControlCardProps {
  title: string
  description: string
  icon: LucideIcon
  iconColor: string
  unit: string
  state: SensorState
  onToggle: () => void
  onModeChange: () => void
  onThresholdChange: (type: "min" | "max", value: number) => void
  onSamplingRateChange: (value: number) => void
  onCalibrate: () => void
}

export default function SensorControlCard({
  title,
  description,
  icon: Icon,
  iconColor,
  unit,
  state,
  onToggle,
  onModeChange,
  onThresholdChange,
  onSamplingRateChange,
  onCalibrate,
}: SensorControlCardProps) {
  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Icon className={`h-5 w-5 ${iconColor}`} />
            <CardTitle className="text-lg">{title}</CardTitle>
          </div>
          <Switch checked={state.isActive} onCheckedChange={onToggle} />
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

        {/* Current Reading */}
        <div className="p-3 rounded-lg bg-muted/50">
          <div className="flex items-center justify-between">
            <span className="text-sm text-muted-foreground">Current Reading</span>
            <span className="text-lg font-semibold">
              {state.currentValue} {unit}
            </span>
          </div>
        </div>

        {/* Threshold Settings */}
        {state.mode === "auto" && (
          <div className="space-y-3">
            <div className="space-y-2">
              <Label htmlFor={`${title}-min`} className="text-sm">
                Min Threshold ({unit})
              </Label>
              <Input
                id={`${title}-min`}
                type="number"
                value={state.minThreshold}
                onChange={(e) => onThresholdChange("min", Number(e.target.value))}
                disabled={!state.isActive}
                className="h-9"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor={`${title}-max`} className="text-sm">
                Max Threshold ({unit})
              </Label>
              <Input
                id={`${title}-max`}
                type="number"
                value={state.maxThreshold}
                onChange={(e) => onThresholdChange("max", Number(e.target.value))}
                disabled={!state.isActive}
                className="h-9"
              />
            </div>
          </div>
        )}

        {/* Sampling Rate */}
        <div className="space-y-2">
          <Label htmlFor={`${title}-sampling`} className="text-sm">
            Sampling Rate (seconds)
          </Label>
          <Input
            id={`${title}-sampling`}
            type="number"
            value={state.samplingRate}
            onChange={(e) => onSamplingRateChange(Number(e.target.value))}
            disabled={!state.isActive}
            className="h-9"
            min={1}
          />
        </div>

        {/* Calibrate Button */}
        <div className="pt-2 border-t">
          <Button
            variant="outline"
            className="w-full"
            onClick={onCalibrate}
            disabled={!state.isActive}
          >
            Calibrate Sensor
          </Button>
        </div>

        {/* Status Info */}
        <div className="pt-2 border-t space-y-2">
          <div className="flex items-center justify-between text-xs">
            <span className="text-muted-foreground">Status</span>
            <span className="font-medium">
              {state.isActive ? "Active" : "Inactive"}
            </span>
          </div>
          <div className="flex items-center justify-between text-xs">
            <span className="text-muted-foreground">Last Updated</span>
            <span className="font-medium">Just now</span>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
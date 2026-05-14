"use client"

import { useEffect, useMemo, useState } from "react"
import { Droplets, Leaf, Sun, Thermometer } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { getSensorLogs, type SensorLog, type SensorType } from "@/lib/backend"
import { useRealtimeSensors } from "@/hooks/use-realtime-sensors"
import { getSensorAlertInfo, type SensorStatus } from "@/lib/sensor-alert"

interface SensorDetailCurrentCardProps {
  type: SensorType
  title: string
  description: string
  unit: string
  min: number
  max: number
  colorClassName: string
}

function formatNumber(value: number) {
  return Number(value.toFixed(1))
}

function formatValue(value: number, unit: string) {
  const rounded = formatNumber(value)
  return unit === "lux" ? `${rounded}` : `${rounded}${unit}`
}

function getStatusBadgeClass(status: SensorStatus) {
  switch (status) {
    case "normal":
      return "border-green-500 text-green-500"
    case "warning":
      return "border-amber-500 text-amber-500"
    case "critical":
      return "border-red-500 text-red-500"
  }
}

function getProgress(value: number, min: number, max: number) {
  const range = Math.max(max - min, 1)
  const paddedMin = min - range * 0.5
  const paddedMax = max + range * 0.5
  const progress = ((value - paddedMin) / (paddedMax - paddedMin)) * 100

  return Math.min(Math.max(progress, 0), 100)
}

function getStats(logs: SensorLog[], currentValue: number | null) {
  const values = logs.map((log) => log.value)
  const statsValues = values.length > 0 ? values : currentValue !== null ? [currentValue] : []

  if (statsValues.length === 0) {
    return {
      min: 0,
      average: 0,
      max: 0,
    }
  }

  return {
    min: Math.min(...statsValues),
    average: statsValues.reduce((sum, value) => sum + value, 0) / statsValues.length,
    max: Math.max(...statsValues),
  }
}

export default function SensorDetailCurrentCard({
  type,
  title,
  description,
  unit,
  min,
  max,
  colorClassName,
}: SensorDetailCurrentCardProps) {
  const { sensors } = useRealtimeSensors()
  const [logs, setLogs] = useState<SensorLog[]>([])
  const [currentValue, setCurrentValue] = useState<number | null>(null)

  useEffect(() => {
    let ignore = false

    const loadInitialValue = async () => {
      try {
        const data = await getSensorLogs(type)
        if (ignore) return

        setLogs(data)
        const latest = data.at(-1)
        if (latest) setCurrentValue(latest.value)
      } catch (error) {
        console.warn(`Unable to load ${type} current card data:`, error)
      }
    }

    loadInitialValue()

    return () => {
      ignore = true
    }
  }, [type])

  useEffect(() => {
    const sensor = sensors[type]
    if (sensor) setCurrentValue(sensor.value)
  }, [sensors, type])

  const value = currentValue ?? 0
  const stats = useMemo(() => getStats(logs, currentValue), [logs, currentValue])
  const alertInfo = getSensorAlertInfo(value, min, max)
  const progress = getProgress(value, min, max)
  const circumference = 251.2
  const strokeDashoffset = circumference - (progress / 100) * circumference
  const Icon = {
    temperature: Thermometer,
    humidity: Droplets,
    soil: Leaf,
    light: Sun,
  }[type]

  return (
    <Card className="md:col-span-2">
      <CardHeader>
        <CardTitle>{title}</CardTitle>
        <CardDescription>{description}</CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col items-center justify-center py-6">
        <div className="relative flex h-52 w-52 items-center justify-center">
          <svg className="h-full w-full" viewBox="0 0 100 100">
            <circle
              className="text-muted-foreground/20"
              cx="50"
              cy="50"
              r="40"
              fill="none"
              stroke="currentColor"
              strokeWidth="8"
            />
            <circle
              className={colorClassName}
              cx="50"
              cy="50"
              r="40"
              fill="none"
              stroke="currentColor"
              strokeWidth="8"
              strokeDasharray={circumference}
              strokeDashoffset={strokeDashoffset}
              transform="rotate(-90 50 50)"
            />
          </svg>
          <div className="absolute flex flex-col items-center justify-center">
            <Icon className={`h-8 w-8 ${colorClassName}`} />
            <span className="text-4xl font-bold">{formatValue(value, unit)}</span>
            {unit === "lux" && <span className="text-sm text-muted-foreground">lux</span>}
            <Badge variant="outline" className={`mt-2 ${getStatusBadgeClass(alertInfo.status)}`}>
              {alertInfo.label}
            </Badge>
          </div>
        </div>
        <div className="mt-6 grid w-full max-w-sm grid-cols-3 gap-2 text-center">
          <div className="rounded-lg bg-muted p-2">
            <p className="text-xs font-medium">Min Recent</p>
            <p className="text-lg font-bold">{formatValue(stats.min, unit)}{unit === "lux" ? " lux" : ""}</p>
          </div>
          <div className="rounded-lg bg-muted p-2">
            <p className="text-xs font-medium">Average</p>
            <p className="text-lg font-bold">{formatValue(stats.average, unit)}{unit === "lux" ? " lux" : ""}</p>
          </div>
          <div className="rounded-lg bg-muted p-2">
            <p className="text-xs font-medium">Max Recent</p>
            <p className="text-lg font-bold">{formatValue(stats.max, unit)}{unit === "lux" ? " lux" : ""}</p>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

"use client"

import { useEffect, useState } from "react"
import { Droplets, Gauge, Sun, Thermometer } from "lucide-react"
import SensorCard from "@/components/sensor-card"
import { getSensorLogs, type SensorType } from "@/lib/backend"
import { useRealtimeSensors } from "@/hooks/use-realtime-sensors"

type SensorStatus = "normal" | "warning" | "critical"

const sensorMeta: Record<
  SensorType,
  {
    title: string
    unit: string
    min: number
    max: number
    icon: typeof Thermometer
    color: string
  }
> = {
  temperature: {
    title: "Temperature",
    unit: "°C",
    min: 20,
    max: 35,
    icon: Thermometer,
    color: "text-red-500",
  },
  humidity: {
    title: "Humidity",
    unit: "%",
    min: 40,
    max: 70,
    icon: Droplets,
    color: "text-blue-500",
  },
  soil: {
    title: "Soil Moisture",
    unit: "%",
    min: 30,
    max: 60,
    icon: Gauge,
    color: "text-amber-500",
  },
  light: {
    title: "Light Intensity",
    unit: "lux",
    min: 400,
    max: 1000,
    icon: Sun,
    color: "text-yellow-500",
  },
}

function getStatus(value: number, min: number, max: number): SensorStatus {
  if (value < min) return "critical"
  if (value > max) return "warning"
  return "normal"
}

function getChangeText(value: number, min: number, max: number, unit: string) {
  if (value < min) return `${Number((value - min).toFixed(1))}${unit}`
  if (value > max) return `+${Number((value - max).toFixed(1))}${unit}`
  return "0"
}

function formatValue(value: number, unit: string) {
  const rounded = Number(value.toFixed(1))
  return `${rounded}${unit === "lux" ? " lux" : unit}`
}

export default function DashboardSensorCards() {
  const { sensors: realtimeSensors } = useRealtimeSensors()
  const [values, setValues] = useState<Partial<Record<SensorType, number>>>({})

  useEffect(() => {
    const loadInitialValues = async () => {
      const sensorTypes: SensorType[] = ["temperature", "humidity", "soil", "light"]
      const logs = await Promise.all(sensorTypes.map((type) => getSensorLogs(type)))

      setValues(
        sensorTypes.reduce<Partial<Record<SensorType, number>>>((acc, type, index) => {
          const latest = logs[index].at(-1)
          if (latest) acc[type] = latest.value
          return acc
        }, {}),
      )
    }

    loadInitialValues().catch((error) => {
      console.warn("Unable to load dashboard sensor values:", error)
    })
  }, [])

  useEffect(() => {
    setValues((current) => {
      const next = { ...current }

      for (const [type, sensor] of Object.entries(realtimeSensors) as [SensorType, typeof realtimeSensors[SensorType]][]) {
        if (sensor) next[type] = sensor.value
      }

      return next
    })
  }, [realtimeSensors])

  return (
    <div className="grid gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-4">
      {(Object.keys(sensorMeta) as SensorType[]).map((type) => {
        const meta = sensorMeta[type]
        const value = values[type] ?? 0
        const status = getStatus(value, meta.min, meta.max)

        return (
          <SensorCard
            key={type}
            title={meta.title}
            value={formatValue(value, meta.unit)}
            change={getChangeText(value, meta.min, meta.max, meta.unit)}
            status={status}
            icon={meta.icon}
            color={meta.color}
          />
        )
      })}
    </div>
  )
}

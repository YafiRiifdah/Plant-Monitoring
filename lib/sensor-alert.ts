import type { SensorType } from "@/lib/backend"

export type SensorStatus = "normal" | "warning" | "critical"
export type SensorDirection = "below" | "above" | "within"

export interface SensorAlertInfo {
  status: SensorStatus
  direction: SensorDirection
  label: string
}

const criticalRatio = 0.2

export const defaultSensorThresholds: Record<SensorType, { min: number; max: number; unit: string }> = {
  temperature: { min: 20, max: 35, unit: "°C" },
  humidity: { min: 40, max: 70, unit: "%" },
  soil: { min: 30, max: 60, unit: "%" },
  light: { min: 400, max: 1000, unit: "lux" },
}

export function getSensorAlertInfo(value: number, min: number, max: number): SensorAlertInfo {
  const range = Math.max(max - min, 1)
  const criticalOffset = range * criticalRatio

  if (value < min) {
    const status = min - value >= criticalOffset ? "critical" : "warning"

    return {
      status,
      direction: "below",
      label: status === "critical" ? "Critical low" : "Low warning",
    }
  }

  if (value > max) {
    const status = value - max >= criticalOffset ? "critical" : "warning"

    return {
      status,
      direction: "above",
      label: status === "critical" ? "Critical high" : "High warning",
    }
  }

  return {
    status: "normal",
    direction: "within",
    label: "Normal",
  }
}

export function getSensorStatus(value: number, min: number, max: number) {
  return getSensorAlertInfo(value, min, max).status
}

export function getSensorStatusColor(status: SensorStatus) {
  switch (status) {
    case "normal":
      return "text-green-500"
    case "warning":
      return "text-amber-500"
    case "critical":
      return "text-red-500"
  }
}

export function getSensorStatusLabel(status: SensorStatus) {
  return status.charAt(0).toUpperCase() + status.slice(1)
}

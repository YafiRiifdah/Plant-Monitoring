const DEFAULT_BACKEND_URL = "https://plant-monitoring-be-lgyvr.ondigitalocean.app"

export const BACKEND_URL =
  process.env.NEXT_PUBLIC_BACKEND_URL?.replace(/\/$/, "") || DEFAULT_BACKEND_URL

export type SensorType = "temperature" | "humidity" | "soil" | "light"
export type ControlMode = "auto" | "manual"

export interface BackendHealth {
  status: string
  mqtt: "CONNECTED" | "DISCONNECTED" | string
  uptime: string
  last_seen: string
}

export interface DeviceControl {
  id: string
  is_on: boolean
  mode: ControlMode
  [key: string]: unknown
}

export interface SensorConfig {
  id: SensorType | string
  min_threshold: number
  max_threshold: number
  is_active: boolean
  mode?: ControlMode
  [key: string]: unknown
}

export interface InitialState {
  devices: DeviceControl[]
  configs: SensorConfig[]
}

export interface SensorLog {
  id?: string | number
  type: SensorType
  value: number
  unit: string
  created_at: string
}

export interface ActivityLog {
  id?: string | number
  title: string
  description: string
  type: string
  icon_type?: string
  created_at: string
}

export type CalendarEventType = "watering" | "fertilizing" | "maintenance" | "harvest" | "alert" | "other"

export interface CalendarEvent {
  id: string | number
  title: string
  type: CalendarEventType
  description?: string | null
  scheduled_at: string
  created_at: string
  updated_at: string
}

export interface CalendarEventInput {
  title: string
  type: CalendarEventType
  description?: string
  scheduled_at: string
}

async function apiFetch<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${BACKEND_URL}/api${path}`, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...init?.headers,
    },
    cache: init?.cache ?? "no-store",
  })

  if (!res.ok) {
    let message = `Backend request failed: ${res.status}`

    try {
      const data = await res.json()
      message = data?.message || data?.error || message
    } catch {
      // Keep the status-based message when the backend returns non-JSON.
    }

    throw new Error(message)
  }

  return res.json()
}

export function getBackendHealth() {
  return apiFetch<BackendHealth>("/health")
}

export function getInitialState() {
  return apiFetch<InitialState>("/initial-state")
}

export function getSensorLogs(type: SensorType) {
  return apiFetch<SensorLog[]>(`/sensor-logs/${type}`)
}

export function getActivityLogs(limit = 20) {
  return apiFetch<ActivityLog[]>(`/activity-logs?limit=${limit}`)
}

export function getCalendarEvents() {
  return apiFetch<CalendarEvent[]>("/calendar-events")
}

export function createCalendarEvent(data: CalendarEventInput) {
  return apiFetch<CalendarEvent>("/calendar-events", {
    method: "POST",
    body: JSON.stringify(data),
  })
}

export function updateCalendarEvent(id: string | number, data: Partial<CalendarEventInput>) {
  return apiFetch<CalendarEvent>(`/calendar-events/${id}`, {
    method: "PATCH",
    body: JSON.stringify(data),
  })
}

export function deleteCalendarEvent(id: string | number) {
  return apiFetch<{ success: boolean }>(`/calendar-events/${id}`, {
    method: "DELETE",
  })
}

export function updateDeviceControl(
  id: string,
  data: { is_on?: boolean; mode?: ControlMode },
) {
  return apiFetch<{ success: boolean; message: string }>(`/controls/${id}`, {
    method: "PATCH",
    body: JSON.stringify(data),
  })
}

export function updateSensorThreshold(
  id: SensorType,
  data: { min_threshold: number; max_threshold: number; is_active: boolean; mode?: ControlMode },
) {
  return apiFetch<{ success: boolean; message: string }>(`/sensors/${id}/threshold`, {
    method: "PATCH",
    body: JSON.stringify(data),
  })
}

import { NextResponse } from "next/server"
import { BACKEND_URL } from "@/lib/backend"

async function fetchJson(path: string) {
  const startedAt = Date.now()
  const res = await fetch(`${BACKEND_URL}/api${path}`, { cache: "no-store" })
  const elapsedMs = Date.now() - startedAt

  let data: unknown = null
  try {
    data = await res.json()
  } catch {
    data = null
  }

  return {
    ok: res.ok,
    status: res.status,
    elapsedMs,
    data,
  }
}

export async function GET() {
  const checkedAt = new Date().toISOString()

  try {
    const [health, initialState, temperatureLogs, humidityLogs, soilLogs, lightLogs] = await Promise.all([
      fetchJson("/health"),
      fetchJson("/initial-state"),
      fetchJson("/sensor-logs/temperature"),
      fetchJson("/sensor-logs/humidity"),
      fetchJson("/sensor-logs/soil"),
      fetchJson("/sensor-logs/light"),
    ])

    const initialData = initialState.data as
      | { devices?: unknown[]; configs?: unknown[]; error?: string }
      | null

    const sensorLogCounts = {
      temperature: Array.isArray(temperatureLogs.data) ? temperatureLogs.data.length : 0,
      humidity: Array.isArray(humidityLogs.data) ? humidityLogs.data.length : 0,
      soil: Array.isArray(soilLogs.data) ? soilLogs.data.length : 0,
      light: Array.isArray(lightLogs.data) ? lightLogs.data.length : 0,
    }

    return NextResponse.json({
      ok:
        health.ok &&
        initialState.ok &&
        temperatureLogs.ok &&
        humidityLogs.ok &&
        soilLogs.ok &&
        lightLogs.ok,
      checkedAt,
      backendUrl: BACKEND_URL,
      backend: {
        health,
      },
      supabaseData: {
        initialState: {
          ok: initialState.ok,
          status: initialState.status,
          elapsedMs: initialState.elapsedMs,
          deviceCount: Array.isArray(initialData?.devices) ? initialData.devices.length : 0,
          sensorConfigCount: Array.isArray(initialData?.configs) ? initialData.configs.length : 0,
          error: initialData?.error,
        },
        sensorLogCounts,
      },
    })
  } catch (error) {
    return NextResponse.json(
      {
        ok: false,
        checkedAt,
        backendUrl: BACKEND_URL,
        error: error instanceof Error ? error.message : "Unknown backend check error",
      },
      { status: 500 },
    )
  }
}

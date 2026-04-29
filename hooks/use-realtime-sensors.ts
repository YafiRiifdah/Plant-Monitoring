"use client"

import { useEffect, useState } from "react"
import { io } from "socket.io-client"
import { BACKEND_URL, type SensorType } from "@/lib/backend"

export interface RealtimeSensorValue {
  type: SensorType
  value: number
  unit: string
}

export function useRealtimeSensors() {
  const [connected, setConnected] = useState(false)
  const [sensors, setSensors] = useState<Partial<Record<SensorType, RealtimeSensorValue>>>({})

  useEffect(() => {
    const socket = io(BACKEND_URL, {
      transports: ["websocket", "polling"],
    })

    socket.on("connect", () => setConnected(true))
    socket.on("disconnect", () => setConnected(false))
    socket.on("sensor_update", (payload: RealtimeSensorValue) => {
      setSensors((current) => ({
        ...current,
        [payload.type]: payload,
      }))
    })

    return () => {
      socket.disconnect()
    }
  }, [])

  return { connected, sensors }
}

"use client"

import { useEffect, useState } from "react"
import { type SensorType } from "@/lib/backend"
import { getRealtimeSocket } from "@/lib/realtime-socket"

export interface RealtimeSensorValue {
  type: SensorType
  value: number
  unit: string
}

export function useRealtimeSensors() {
  const [connected, setConnected] = useState(false)
  const [sensors, setSensors] = useState<Partial<Record<SensorType, RealtimeSensorValue>>>({})

  useEffect(() => {
    const socket = getRealtimeSocket()

    const handleConnect = () => setConnected(true)
    const handleDisconnect = () => setConnected(false)
    const handleSensorUpdate = (payload: RealtimeSensorValue) => {
      setSensors((current) => ({
        ...current,
        [payload.type]: payload,
      }))
    }

    setConnected(socket.connected)
    socket.on("connect", handleConnect)
    socket.on("disconnect", handleDisconnect)
    socket.on("sensor_update", handleSensorUpdate)
    socket.connect()

    return () => {
      socket.off("connect", handleConnect)
      socket.off("disconnect", handleDisconnect)
      socket.off("sensor_update", handleSensorUpdate)
    }
  }, [])

  return { connected, sensors }
}

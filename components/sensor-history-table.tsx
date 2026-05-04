"use client"

import { useEffect, useState } from "react"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { getSensorLogs, type SensorLog, type SensorType } from "@/lib/backend"

type SensorStatus = "normal" | "warning" | "critical"

const sensorMeta: Record<
  SensorType,
  {
    label: string
    unit: string
    min: number
    max: number
  }
> = {
  temperature: { label: "Temperature", unit: "°C", min: 20, max: 35 },
  humidity: { label: "Humidity", unit: "%", min: 40, max: 70 },
  soil: { label: "Soil Moisture", unit: "%", min: 30, max: 60 },
  light: { label: "Light Intensity", unit: "lux", min: 400, max: 1000 },
}

interface SensorHistoryTableProps {
  type: SensorType
}

function getStatus(type: SensorType, value: number): SensorStatus {
  const meta = sensorMeta[type]

  if (value < meta.min) return "critical"
  if (value > meta.max) return "warning"
  return "normal"
}

function getStatusColor(status: SensorStatus) {
  switch (status) {
    case "normal":
      return "text-green-500"
    case "warning":
      return "text-amber-500"
    case "critical":
      return "text-red-500"
  }
}

function formatTime(date: string) {
  return new Date(date).toLocaleString("id-ID", {
    day: "2-digit",
    month: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  })
}

function formatValue(value: number, unit: string) {
  return `${Number(value.toFixed(1))}${unit === "lux" ? " lux" : unit}`
}

export default function SensorHistoryTable({ type }: SensorHistoryTableProps) {
  const [data, setData] = useState<SensorLog[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let ignore = false

    const fetchData = async () => {
      try {
        setLoading(true)
        const logs = await getSensorLogs(type)
        if (!ignore) setData(logs)
      } catch (error) {
        console.warn(`Unable to fetch ${type} history:`, error)
        if (!ignore) setData([])
      } finally {
        if (!ignore) setLoading(false)
      }
    }

    fetchData()

    return () => {
      ignore = true
    }
  }, [type])

  const meta = sensorMeta[type]

  return (
    <div>
      {loading ? (
        <div className="flex h-64 items-center justify-center">
          <div className="animate-pulse flex space-x-2">
            <div className="h-2 w-2 bg-muted-foreground rounded-full"></div>
            <div className="h-2 w-2 bg-muted-foreground rounded-full"></div>
            <div className="h-2 w-2 bg-muted-foreground rounded-full"></div>
          </div>
        </div>
      ) : (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Time</TableHead>
              <TableHead>
                {meta.label} ({meta.unit})
              </TableHead>
              <TableHead>Status</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {data.length > 0 ? (
              data.map((row, index) => {
                const status = getStatus(type, row.value)

                return (
                  <TableRow key={row.id ?? `${row.created_at}-${index}`}>
                    <TableCell>{formatTime(row.created_at)}</TableCell>
                    <TableCell>{formatValue(row.value, meta.unit)}</TableCell>
                    <TableCell className={getStatusColor(status)}>
                      {status.charAt(0).toUpperCase() + status.slice(1)}
                    </TableCell>
                  </TableRow>
                )
              })
            ) : (
              <TableRow>
                <TableCell colSpan={3} className="text-center text-muted-foreground">
                  No data available
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      )}
    </div>
  )
}

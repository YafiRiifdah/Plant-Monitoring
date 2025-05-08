"use client"

import { useEffect, useState } from "react"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"

interface DataPoint {
  time: string
  value: number
  status: "normal" | "warning" | "critical"
}

export default function TemperatureHistoryTable() {
  const [data, setData] = useState<DataPoint[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    // This would be replaced with actual API calls to MainFlux
    const fetchHistoricalData = async () => {
      setLoading(true)

      // Simulate API call
      await new Promise((resolve) => setTimeout(resolve, 800))

      // Generate 12 hours of data
      const newData: DataPoint[] = [
        { time: "07:00", value: 22, status: "normal" },
        { time: "08:00", value: 23, status: "normal" },
        { time: "09:00", value: 25, status: "normal" },
        { time: "10:00", value: 27, status: "normal" },
        { time: "11:00", value: 29, status: "normal" },
        { time: "12:00", value: 31, status: "warning" },
        { time: "13:00", value: 32, status: "warning" },
        { time: "14:00", value: 33, status: "critical" },
        { time: "15:00", value: 32, status: "warning" },
        { time: "16:00", value: 31, status: "warning" },
        { time: "17:00", value: 29, status: "normal" },
        { time: "18:00", value: 27, status: "normal" },
      ]

      setData(newData)
      setLoading(false)
    }

    fetchHistoricalData()
  }, [])

  const getStatusColor = (status: string) => {
    switch (status) {
      case "normal":
        return "text-green-500"
      case "warning":
        return "text-amber-500"
      case "critical":
        return "text-red-500"
      default:
        return ""
    }
  }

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
              <TableHead>Temperature (°C)</TableHead>
              <TableHead>Status</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {data.map((row, index) => (
              <TableRow key={index}>
                <TableCell>{row.time}</TableCell>
                <TableCell>{row.value}°C</TableCell>
                <TableCell className={getStatusColor(row.status)}>
                  {row.status.charAt(0).toUpperCase() + row.status.slice(1)}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}
    </div>
  )
}

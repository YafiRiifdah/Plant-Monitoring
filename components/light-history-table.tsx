"use client"

import { useEffect, useState } from "react"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"

interface DataPoint {
  time: string
  value: number
  status: "normal" | "warning" | "critical"
}

export default function LightHistoryTable() {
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
        { time: "07:00", value: 300, status: "warning" },
        { time: "08:00", value: 450, status: "warning" },
        { time: "09:00", value: 600, status: "normal" },
        { time: "10:00", value: 750, status: "normal" },
        { time: "11:00", value: 850, status: "normal" },
        { time: "12:00", value: 950, status: "normal" },
        { time: "13:00", value: 900, status: "normal" },
        { time: "14:00", value: 850, status: "normal" },
        { time: "15:00", value: 800, status: "normal" },
        { time: "16:00", value: 700, status: "normal" },
        { time: "17:00", value: 550, status: "normal" },
        { time: "18:00", value: 350, status: "warning" },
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
              <TableHead>Light Intensity (lux)</TableHead>
              <TableHead>Status</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {data.map((row, index) => (
              <TableRow key={index}>
                <TableCell>{row.time}</TableCell>
                <TableCell>{row.value} lux</TableCell>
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

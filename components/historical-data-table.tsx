"use client"

import { useEffect, useState } from "react"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Button } from "@/components/ui/button"
import { Download } from "lucide-react"

interface HistoricalDataTableProps {
  type: "temperature" | "humidity" | "soil" | "light"
}

interface DataPoint {
  time: string
  value: number
  status: "normal" | "warning" | "critical"
}

export default function HistoricalDataTable({ type }: HistoricalDataTableProps) {
  const [data, setData] = useState<DataPoint[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    // This would be replaced with actual API calls to MainFlux
    const fetchHistoricalData = async () => {
      setLoading(true)

      // Simulate API call
      await new Promise((resolve) => setTimeout(resolve, 800))

      // Generate 24 hours of data
      const newData: DataPoint[] = []

      for (let i = 0; i < 24; i++) {
        let value: number
        let status: "normal" | "warning" | "critical"

        switch (type) {
          case "temperature":
            value = Math.floor(Math.random() * 15) + 20 // 20-35°C
            status = value > 32 ? "critical" : value > 28 ? "warning" : "normal"
            break
          case "humidity":
            value = Math.floor(Math.random() * 40) + 30 // 30-70%
            status = value < 40 || value > 65 ? "warning" : "normal"
            break
          case "soil":
            value = Math.floor(Math.random() * 40) + 20 // 20-60%
            status = value < 30 ? "critical" : value < 40 ? "warning" : "normal"
            break
          case "light":
            value = Math.floor(Math.random() * 800) + 200 // 200-1000 lux
            status = value < 400 ? "warning" : "normal"
            break
        }

        newData.push({
          time: `${i.toString().padStart(2, "0")}:00`,
          value,
          status,
        })
      }

      setData(newData)
      setLoading(false)
    }

    fetchHistoricalData()
  }, [type])

  const getUnit = () => {
    switch (type) {
      case "temperature":
        return "°C"
      case "humidity":
        return "%"
      case "soil":
        return "%"
      case "light":
        return "lux"
    }
  }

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

  const exportData = () => {
    const unit = getUnit()
    const csvContent =
      `Time,${type.charAt(0).toUpperCase() + type.slice(1)} (${unit}),Status\n` +
      data.map((row) => `${row.time},${row.value},${row.status}`).join("\n")

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" })
    const url = URL.createObjectURL(blob)
    const link = document.createElement("a")
    link.setAttribute("href", url)
    link.setAttribute("download", `${type}_data.csv`)
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  }

  return (
    <div>
      <div className="flex justify-end mb-4">
        <Button variant="outline" size="sm" onClick={exportData}>
          <Download className="mr-2 h-4 w-4" />
          Export CSV
        </Button>
      </div>

      {loading ? (
        <div className="flex h-64 items-center justify-center">
          <div className="animate-pulse flex space-x-2">
            <div className="h-2 w-2 bg-muted-foreground rounded-full"></div>
            <div className="h-2 w-2 bg-muted-foreground rounded-full"></div>
            <div className="h-2 w-2 bg-muted-foreground rounded-full"></div>
          </div>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Time</TableHead>
                <TableHead>Value ({getUnit()})</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {data.map((row, index) => (
                <TableRow key={index}>
                  <TableCell>{row.time}</TableCell>
                  <TableCell>{row.value}</TableCell>
                  <TableCell className={getStatusColor(row.status)}>
                    {row.status.charAt(0).toUpperCase() + row.status.slice(1)}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}
    </div>
  )
}

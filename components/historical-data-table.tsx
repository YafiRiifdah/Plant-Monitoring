"use client"

import { useEffect, useState } from "react"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Button } from "@/components/ui/button"
import { Download, ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight } from "lucide-react"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { getSensorLogs, type SensorLog, type SensorType } from "@/lib/backend"

interface HistoricalDataTableProps {
  type: SensorType
}

const sensorMeta: Record<
  SensorType,
  {
    unit: string
    min: number
    max: number
  }
> = {
  temperature: { unit: "°C", min: 20, max: 35 },
  humidity: { unit: "%", min: 40, max: 70 },
  soil: { unit: "%", min: 30, max: 60 },
  light: { unit: "lux", min: 400, max: 1000 },
}

function getStatus(type: SensorType, value: number): "normal" | "warning" | "critical" {
  const meta = sensorMeta[type]

  if (value < meta.min) return "critical"
  if (value > meta.max) return "warning"
  return "normal"
}

function getStatusColor(status: string) {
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

function formatDateTime(date: string) {
  return new Date(date).toLocaleString("id-ID", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  })
}

export default function HistoricalDataTable({ type }: HistoricalDataTableProps) {
  const [data, setData] = useState<SensorLog[]>([])
  const [loading, setLoading] = useState(true)
  const [currentPage, setCurrentPage] = useState(1)
  const [rowsPerPage, setRowsPerPage] = useState(10)

  useEffect(() => {
    let ignore = false

    const fetchHistoricalData = async () => {
      try {
        setLoading(true)
        const logs = await getSensorLogs(type)
        if (!ignore) setData(logs)
      } catch (error) {
        console.warn(`Unable to fetch ${type} historical data:`, error)
        if (!ignore) setData([])
      } finally {
        if (!ignore) setLoading(false)
      }
    }

    fetchHistoricalData()
    setCurrentPage(1)

    return () => {
      ignore = true
    }
  }, [type])

  const getUnit = () => sensorMeta[type].unit

  const exportData = () => {
    const unit = getUnit()
    const csvContent =
      `Time,${type.charAt(0).toUpperCase() + type.slice(1)} (${unit}),Status\n` +
      data
        .map((row) => {
          const status = getStatus(type, row.value)
          return `${formatDateTime(row.created_at)},${row.value},${status}`
        })
        .join("\n")

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" })
    const url = URL.createObjectURL(blob)
    const link = document.createElement("a")
    link.setAttribute("href", url)
    link.setAttribute("download", `${type}_data.csv`)
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    URL.revokeObjectURL(url)
  }

  const totalPages = Math.max(1, Math.ceil(data.length / rowsPerPage))
  const startIndex = (currentPage - 1) * rowsPerPage
  const endIndex = startIndex + rowsPerPage
  const currentData = data.slice(startIndex, endIndex)

  const goToFirstPage = () => setCurrentPage(1)
  const goToLastPage = () => setCurrentPage(totalPages)
  const goToPreviousPage = () => setCurrentPage((prev) => Math.max(prev - 1, 1))
  const goToNextPage = () => setCurrentPage((prev) => Math.min(prev + 1, totalPages))

  const handleRowsPerPageChange = (value: string) => {
    setRowsPerPage(Number(value))
    setCurrentPage(1)
  }

  return (
    <div>
      <div className="flex justify-end mb-4">
        <Button variant="outline" size="sm" onClick={exportData} disabled={data.length === 0}>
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
        <>
          <div className="overflow-x-auto rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Time</TableHead>
                  <TableHead>Value ({getUnit()})</TableHead>
                  <TableHead>Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {currentData.length > 0 ? (
                  currentData.map((row, index) => {
                    const status = getStatus(type, row.value)

                    return (
                      <TableRow key={row.id ?? `${row.created_at}-${index}`}>
                        <TableCell>{formatDateTime(row.created_at)}</TableCell>
                        <TableCell>{Number(row.value.toFixed(1))}</TableCell>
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
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 mt-4">
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <span>Rows per page:</span>
              <Select value={String(rowsPerPage)} onValueChange={handleRowsPerPageChange}>
                <SelectTrigger className="w-[70px] h-8">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="5">5</SelectItem>
                  <SelectItem value="10">10</SelectItem>
                  <SelectItem value="20">20</SelectItem>
                  <SelectItem value="50">50</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="flex items-center gap-2">
              <div className="text-sm text-muted-foreground">
                Page {currentPage} of {totalPages} ({data.length} total)
              </div>
            </div>

            <div className="flex items-center gap-1">
              <Button
                variant="outline"
                size="icon"
                className="h-8 w-8"
                onClick={goToFirstPage}
                disabled={currentPage === 1}
              >
                <ChevronsLeft className="h-4 w-4" />
              </Button>
              <Button
                variant="outline"
                size="icon"
                className="h-8 w-8"
                onClick={goToPreviousPage}
                disabled={currentPage === 1}
              >
                <ChevronLeft className="h-4 w-4" />
              </Button>
              <Button
                variant="outline"
                size="icon"
                className="h-8 w-8"
                onClick={goToNextPage}
                disabled={currentPage === totalPages}
              >
                <ChevronRight className="h-4 w-4" />
              </Button>
              <Button
                variant="outline"
                size="icon"
                className="h-8 w-8"
                onClick={goToLastPage}
                disabled={currentPage === totalPages}
              >
                <ChevronsRight className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </>
      )}
    </div>
  )
}

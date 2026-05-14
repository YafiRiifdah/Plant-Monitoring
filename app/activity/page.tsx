"use client"

import { useEffect, useMemo, useState } from "react"
import { Activity, AlertCircle, Bell, CheckCircle2, Download, RefreshCw, Search, Settings, Zap } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { getActivityLogs, type ActivityLog } from "@/lib/backend"
import { cn } from "@/lib/utils"

type ActivityFilter = "all" | "automated" | "manual" | "error"

const rowsPerPage = 10

function getLogIcon(log: ActivityLog) {
  if (log.type === "error") return AlertCircle
  if (log.type === "manual") return Settings
  if (log.type === "automated") return Zap
  if (log.icon_type === "wifi") return CheckCircle2
  return Bell
}

function getLogStyle(type: string) {
  switch (type) {
    case "error":
      return {
        badge: "border-red-500 text-red-500",
        icon: "text-red-500",
      }
    case "manual":
      return {
        badge: "border-blue-500 text-blue-500",
        icon: "text-blue-500",
      }
    case "automated":
      return {
        badge: "border-emerald-500 text-emerald-500",
        icon: "text-emerald-500",
      }
    default:
      return {
        badge: "border-slate-500 text-slate-500",
        icon: "text-slate-500",
      }
  }
}

function formatDateTime(date: string) {
  return new Date(date).toLocaleString("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  })
}

function normalizeType(type: string) {
  return type.charAt(0).toUpperCase() + type.slice(1)
}

export default function ActivityLogsPage() {
  const [logs, setLogs] = useState<ActivityLog[]>([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState<ActivityFilter>("all")
  const [search, setSearch] = useState("")
  const [currentPage, setCurrentPage] = useState(1)

  const loadLogs = async () => {
    try {
      setLoading(true)
      const data = await getActivityLogs(100)
      setLogs(data)
    } catch (error) {
      console.warn("Unable to load activity logs:", error)
      setLogs([])
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadLogs()
  }, [])

  const filteredLogs = useMemo(() => {
    const query = search.trim().toLowerCase()

    return logs.filter((log) => {
      const matchesFilter = filter === "all" || log.type === filter
      const matchesSearch =
        query.length === 0 ||
        log.title.toLowerCase().includes(query) ||
        log.description.toLowerCase().includes(query) ||
        log.type.toLowerCase().includes(query)

      return matchesFilter && matchesSearch
    })
  }, [filter, logs, search])

  const totalPages = Math.max(1, Math.ceil(filteredLogs.length / rowsPerPage))
  const currentRows = filteredLogs.slice((currentPage - 1) * rowsPerPage, currentPage * rowsPerPage)

  useEffect(() => {
    setCurrentPage(1)
  }, [filter, search])

  useEffect(() => {
    setCurrentPage((page) => Math.min(page, totalPages))
  }, [totalPages])

  const exportCsv = () => {
    const csv =
      "Time,Type,Title,Description\n" +
      filteredLogs
        .map((log) =>
          [
            formatDateTime(log.created_at),
            log.type,
            `"${log.title.replaceAll('"', '""')}"`,
            `"${log.description.replaceAll('"', '""')}"`,
          ].join(","),
        )
        .join("\n")

    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" })
    const url = URL.createObjectURL(blob)
    const link = document.createElement("a")
    link.href = url
    link.download = "activity_logs.csv"
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    URL.revokeObjectURL(url)
  }

  return (
    <div className="flex w-full flex-col">
      <div className="flex flex-col gap-4 p-4 md:p-6">
        <div className="flex flex-col gap-2">
          <h1 className="text-2xl font-bold tracking-tight md:text-3xl">Activity Logs</h1>
          <p className="text-sm text-muted-foreground md:text-base">
            Review manual actions, automated responses, alerts, and system events.
          </p>
        </div>

        <Card>
          <CardHeader className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
            <div className="space-y-1">
              <CardTitle className="text-lg md:text-xl">System Activity</CardTitle>
              <CardDescription className="text-xs md:text-sm">
                Showing the latest activity logs stored in Supabase.
              </CardDescription>
            </div>
            <div className="flex flex-col gap-2 sm:flex-row">
              <Button variant="outline" size="sm" onClick={loadLogs} disabled={loading}>
                <RefreshCw className={cn("mr-2 h-4 w-4", loading && "animate-spin")} />
                Refresh
              </Button>
              <Button variant="outline" size="sm" onClick={exportCsv} disabled={filteredLogs.length === 0}>
                <Download className="mr-2 h-4 w-4" />
                Export CSV
              </Button>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-3 md:grid-cols-[1fr_220px]">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Search activity..."
                  className="pl-9"
                />
              </div>
              <Select value={filter} onValueChange={(value) => setFilter(value as ActivityFilter)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Activity</SelectItem>
                  <SelectItem value="automated">Automated</SelectItem>
                  <SelectItem value="manual">Manual</SelectItem>
                  <SelectItem value="error">Error</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="overflow-hidden rounded-md border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-[180px]">Time</TableHead>
                    <TableHead className="w-[140px]">Type</TableHead>
                    <TableHead>Activity</TableHead>
                    <TableHead>Description</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {loading ? (
                    <TableRow>
                      <TableCell colSpan={4} className="h-32 text-center text-muted-foreground">
                        Loading activity logs...
                      </TableCell>
                    </TableRow>
                  ) : currentRows.length > 0 ? (
                    currentRows.map((log) => {
                      const Icon = getLogIcon(log)
                      const style = getLogStyle(log.type)

                      return (
                        <TableRow key={log.id ?? `${log.created_at}-${log.title}`}>
                          <TableCell className="text-sm text-muted-foreground">
                            {formatDateTime(log.created_at)}
                          </TableCell>
                          <TableCell>
                            <Badge variant="outline" className={style.badge}>
                              {normalizeType(log.type)}
                            </Badge>
                          </TableCell>
                          <TableCell>
                            <div className="flex items-center gap-2 font-medium">
                              <Icon className={cn("h-4 w-4 shrink-0", style.icon)} />
                              {log.title}
                            </div>
                          </TableCell>
                          <TableCell className="max-w-[420px] text-sm text-muted-foreground">
                            {log.description}
                          </TableCell>
                        </TableRow>
                      )
                    })
                  ) : (
                    <TableRow>
                      <TableCell colSpan={4} className="h-32 text-center text-muted-foreground">
                        No activity logs found
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-xs text-muted-foreground">
                Showing {filteredLogs.length === 0 ? 0 : (currentPage - 1) * rowsPerPage + 1}
                {" - "}
                {Math.min(currentPage * rowsPerPage, filteredLogs.length)} of {filteredLogs.length} logs
              </p>
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  disabled={currentPage <= 1}
                  onClick={() => setCurrentPage((page) => Math.max(1, page - 1))}
                >
                  Previous
                </Button>
                <span className="min-w-16 text-center text-xs text-muted-foreground">
                  {currentPage} / {totalPages}
                </span>
                <Button
                  variant="outline"
                  size="sm"
                  disabled={currentPage >= totalPages}
                  onClick={() => setCurrentPage((page) => Math.min(totalPages, page + 1))}
                >
                  Next
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

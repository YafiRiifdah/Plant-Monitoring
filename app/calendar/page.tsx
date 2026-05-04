"use client"

import { type FormEvent, useEffect, useMemo, useState } from "react"
import { CalendarDays, Droplets, Leaf, Plus, Settings, Siren, Sprout, Trash2 } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { CalendarEvents } from "@/components/ui/calendar-events"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  createCalendarEvent,
  deleteCalendarEvent,
  getCalendarEvents,
  type CalendarEvent,
  type CalendarEventInput,
  type CalendarEventType,
} from "@/lib/backend"
import { cn } from "@/lib/utils"

const eventTypes: { value: CalendarEventType; label: string }[] = [
  { value: "watering", label: "Watering" },
  { value: "fertilizing", label: "Fertilizing" },
  { value: "maintenance", label: "Maintenance" },
  { value: "harvest", label: "Harvest" },
  { value: "alert", label: "Alert" },
  { value: "other", label: "Other" },
]

const typeStyles: Record<CalendarEventType, { badge: string; bg: string; icon: typeof Droplets }> = {
  watering: { badge: "border-blue-500 text-blue-500", bg: "bg-blue-100 dark:bg-blue-900", icon: Droplets },
  fertilizing: { badge: "border-green-500 text-green-500", bg: "bg-green-100 dark:bg-green-900", icon: Leaf },
  maintenance: { badge: "border-purple-500 text-purple-500", bg: "bg-purple-100 dark:bg-purple-900", icon: Settings },
  harvest: { badge: "border-amber-500 text-amber-500", bg: "bg-amber-100 dark:bg-amber-900", icon: Sprout },
  alert: { badge: "border-red-500 text-red-500", bg: "bg-red-100 dark:bg-red-900", icon: Siren },
  other: { badge: "border-slate-500 text-slate-500", bg: "bg-slate-100 dark:bg-slate-800", icon: CalendarDays },
}

const defaultForm = {
  title: "",
  type: "watering" as CalendarEventType,
  date: new Date().toISOString().slice(0, 10),
  time: "07:00",
  description: "",
}

const eventsPerPage = 5
type EventFilter = "all" | "watering" | "fertilizing" | "maintenance" | "alert"

function getEventDate(event: CalendarEvent) {
  return new Date(event.scheduled_at)
}

function formatDate(event: CalendarEvent) {
  return getEventDate(event).toLocaleDateString("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  })
}

function formatTime(event: CalendarEvent) {
  return getEventDate(event).toLocaleTimeString("id-ID", {
    hour: "2-digit",
    minute: "2-digit",
  })
}

function isSameDate(left: Date, right: Date) {
  return (
    left.getFullYear() === right.getFullYear() &&
    left.getMonth() === right.getMonth() &&
    left.getDate() === right.getDate()
  )
}

function EventItem({
  event,
  onDelete,
}: {
  event: CalendarEvent
  onDelete?: (id: string | number) => void
}) {
  const style = typeStyles[event.type] ?? typeStyles.other
  const Icon = style.icon

  return (
    <div className="flex flex-wrap items-start gap-3 rounded-lg border p-3">
      <div className={cn("shrink-0 rounded-full p-2", style.bg)}>
        <Icon className="h-4 w-4" />
      </div>
      <div className="grid min-w-[140px] flex-1 gap-1">
        <h3 className="text-sm font-medium">{event.title}</h3>
        {event.description && <p className="text-xs text-muted-foreground">{event.description}</p>}
        <p className="text-xs text-muted-foreground">
          {formatDate(event)} - {formatTime(event)}
        </p>
      </div>
      <Badge variant="outline" className={cn("ml-auto text-xs", style.badge)}>
        {eventTypes.find((type) => type.value === event.type)?.label ?? event.type}
      </Badge>
      {onDelete && (
        <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => onDelete(event.id)}>
          <Trash2 className="h-4 w-4" />
        </Button>
      )}
    </div>
  )
}

export default function CalendarPage() {
  const [date, setDate] = useState<Date | undefined>(new Date())
  const [events, setEvents] = useState<CalendarEvent[]>([])
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [activeFilter, setActiveFilter] = useState<EventFilter>("all")
  const [currentPage, setCurrentPage] = useState(1)
  const [showAddForm, setShowAddForm] = useState(false)
  const [focusedDate, setFocusedDate] = useState<Date | undefined>()
  const [form, setForm] = useState(defaultForm)

  useEffect(() => {
    const loadEvents = async () => {
      try {
        setLoading(true)
        const data = await getCalendarEvents()
        setEvents(data)
      } catch (error) {
        console.warn("Unable to load calendar events:", error)
      } finally {
        setLoading(false)
      }
    }

    loadEvents()
  }, [])

  const eventDates = useMemo(() => events.map((event) => getEventDate(event)), [events])

  const upcomingEvents = useMemo(() => {
    const now = new Date()
    const next30Days = new Date(now)
    next30Days.setDate(now.getDate() + 30)

    return events
      .filter((event) => {
        const eventDate = getEventDate(event)
        return eventDate >= now && eventDate <= next30Days
      })
      .sort((left, right) => getEventDate(left).getTime() - getEventDate(right).getTime())
  }, [events])

  const filteredEvents = useMemo(() => {
    const dateFilteredEvents = focusedDate
      ? events
          .filter((event) => isSameDate(getEventDate(event), focusedDate))
          .sort((left, right) => getEventDate(left).getTime() - getEventDate(right).getTime())
      : upcomingEvents

    if (activeFilter === "all") return dateFilteredEvents
    return dateFilteredEvents.filter((event) => event.type === activeFilter)
  }, [activeFilter, events, focusedDate, upcomingEvents])

  const totalPages = Math.max(1, Math.ceil(filteredEvents.length / eventsPerPage))
  const paginatedEvents = filteredEvents.slice(
    (currentPage - 1) * eventsPerPage,
    currentPage * eventsPerPage,
  )

  useEffect(() => {
    setCurrentPage(1)
  }, [activeFilter])

  useEffect(() => {
    setCurrentPage((page) => Math.min(page, totalPages))
  }, [totalPages])

  const handleDateSelect = (selectedDate: Date | undefined) => {
    setDate(selectedDate)
    setFocusedDate(selectedDate)
    if (!selectedDate) return

    setForm((current) => ({
      ...current,
      date: selectedDate.toISOString().slice(0, 10),
    }))
  }

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setSubmitting(true)

    try {
      const payload: CalendarEventInput = {
        title: form.title,
        type: form.type,
        description: form.description,
        scheduled_at: new Date(`${form.date}T${form.time}:00`).toISOString(),
      }
      const created = await createCalendarEvent(payload)
      setEvents((current) => [...current, created])
      setDate(getEventDate(created))
      setForm(defaultForm)
      setShowAddForm(false)
    } catch (error) {
      console.warn("Unable to create calendar event:", error)
    } finally {
      setSubmitting(false)
    }
  }

  const handleDelete = async (id: string | number) => {
    try {
      await deleteCalendarEvent(id)
      setEvents((current) => current.filter((event) => event.id !== id))
    } catch (error) {
      console.warn("Unable to delete calendar event:", error)
    }
  }

  const renderEventList = (list: CalendarEvent[]) => {
    if (loading) {
      return (
        <div className="rounded-lg border border-dashed p-6 text-center text-sm text-muted-foreground">
          Loading events...
        </div>
      )
    }

    if (list.length === 0) {
      return (
        <div className="rounded-lg border border-dashed p-6 text-center text-sm text-muted-foreground">
          No events scheduled
        </div>
      )
    }

    return (
      <div className="space-y-3">
        {list.map((event) => (
          <EventItem key={event.id} event={event} onDelete={handleDelete} />
        ))}
      </div>
    )
  }

  return (
    <div className="flex w-full flex-col">
      <div className="flex flex-col gap-4 p-4 md:p-6">
        <div className="flex flex-col gap-2">
          <h1 className="text-2xl font-bold tracking-tight md:text-3xl">Calendar</h1>
          <p className="text-sm text-muted-foreground md:text-base">
            Schedule and track important events for your greenhouse.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-6 xl:grid-cols-[420px_minmax(0,1fr)]">
          <div>
            <Card>
              <CardHeader className="space-y-1 pb-4">
                <CardTitle className="text-lg md:text-xl">Calendar</CardTitle>
                <CardDescription className="text-xs md:text-sm">Select a date for a schedule</CardDescription>
              </CardHeader>
              <CardContent className="px-4 pb-5">
                <div className="flex justify-center">
                  <CalendarEvents
                    selected={date}
                    onSelect={handleDateSelect}
                    eventDates={eventDates}
                    className="w-full min-w-[300px] max-w-[380px] rounded-md border shadow-sm dark:border-border dark:bg-card"
                  />
                </div>
              </CardContent>
            </Card>
          </div>

          <div>
            <Card className="h-full">
              <CardHeader className="space-y-1 pb-4">
                <div className="space-y-1">
                  <CardTitle className="text-lg md:text-xl">
                    {focusedDate ? "Events by Date" : "Upcoming Events"}
                  </CardTitle>
                  <CardDescription className="text-xs md:text-sm">
                    {focusedDate
                      ? focusedDate.toLocaleDateString("id-ID", { weekday: "long", day: "2-digit", month: "long", year: "numeric" })
                      : "View and create greenhouse schedules for the next 30 days"}
                  </CardDescription>
                </div>
              </CardHeader>
              <CardContent className="pt-0">
                {showAddForm && (
                  <form className="mb-4 grid gap-4 rounded-lg border p-4 md:grid-cols-2" onSubmit={handleSubmit}>
                    <div className="space-y-2">
                      <Label htmlFor="event-title">Title</Label>
                      <Input
                        id="event-title"
                        value={form.title}
                        onChange={(event) => setForm((current) => ({ ...current, title: event.target.value }))}
                        placeholder="Watering Schedule"
                        required
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Type</Label>
                      <Select
                        value={form.type}
                        onValueChange={(value) => setForm((current) => ({ ...current, type: value as CalendarEventType }))}
                      >
                        <SelectTrigger className="w-full">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {eventTypes.map((type) => (
                            <SelectItem key={type.value} value={type.value}>
                              {type.label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="event-date">Date</Label>
                      <Input
                        id="event-date"
                        type="date"
                        value={form.date}
                        onChange={(event) => setForm((current) => ({ ...current, date: event.target.value }))}
                        required
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="event-time">Time</Label>
                      <Input
                        id="event-time"
                        type="time"
                        value={form.time}
                        onChange={(event) => setForm((current) => ({ ...current, time: event.target.value }))}
                        required
                      />
                    </div>
                    <div className="space-y-2 md:col-span-2">
                      <Label htmlFor="event-description">Description</Label>
                      <Input
                        id="event-description"
                        value={form.description}
                        onChange={(event) => setForm((current) => ({ ...current, description: event.target.value }))}
                        placeholder="Optional note"
                      />
                    </div>
                    <div className="flex flex-col gap-2 md:col-span-2 sm:flex-row">
                      <Button type="submit" className="gap-2" disabled={submitting}>
                        <Plus className="h-4 w-4" />
                        {submitting ? "Saving..." : "Save Schedule"}
                      </Button>
                      <Button
                        type="button"
                        variant="outline"
                        onClick={() => {
                          setShowAddForm(false)
                          setForm(defaultForm)
                        }}
                      >
                        Cancel
                      </Button>
                    </div>
                  </form>
                )}

                <Tabs value={activeFilter} onValueChange={(value) => setActiveFilter(value as EventFilter)}>
                  <div className="mb-3 flex justify-end">
                    <Button
                      variant="outline"
                      size="sm"
                      className="gap-2"
                      onClick={() => setShowAddForm((current) => !current)}
                    >
                      <Plus className="h-4 w-4" />
                      Add Schedule
                    </Button>
                  </div>
                  {focusedDate && (
                    <div className="mb-3 flex flex-col gap-2 rounded-lg border bg-muted/30 px-3 py-2 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
                      <span>
                        Showing events for {focusedDate.toLocaleDateString("id-ID", { day: "2-digit", month: "long", year: "numeric" })}
                      </span>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="h-7 justify-start px-2 text-xs sm:justify-center"
                        onClick={() => {
                          setFocusedDate(undefined)
                          setCurrentPage(1)
                        }}
                      >
                        Show all upcoming
                      </Button>
                    </div>
                  )}
                  <div className="overflow-x-auto pb-3">
                    <TabsList className="inline-flex h-9 w-full min-w-max items-center justify-start rounded-lg bg-muted p-1 text-muted-foreground">
                      <TabsTrigger value="all" className="whitespace-nowrap">All Events</TabsTrigger>
                      <TabsTrigger value="watering" className="whitespace-nowrap">Watering</TabsTrigger>
                      <TabsTrigger value="fertilizing" className="whitespace-nowrap">Fertilizing</TabsTrigger>
                      <TabsTrigger value="maintenance" className="whitespace-nowrap">Maintenance</TabsTrigger>
                      <TabsTrigger value="alert" className="whitespace-nowrap">Alerts</TabsTrigger>
                    </TabsList>
                  </div>

                  <TabsContent value={activeFilter} className="mt-4">
                    <div className="max-h-[430px] overflow-y-auto pr-2">
                      {renderEventList(paginatedEvents)}
                    </div>
                    <div className="mt-4 flex flex-col gap-3 border-t pt-4 sm:flex-row sm:items-center sm:justify-between">
                      <p className="text-xs text-muted-foreground">
                        Showing {filteredEvents.length === 0 ? 0 : (currentPage - 1) * eventsPerPage + 1}
                        {" - "}
                        {Math.min(currentPage * eventsPerPage, filteredEvents.length)} of {filteredEvents.length} events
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
                  </TabsContent>
                </Tabs>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  )
}

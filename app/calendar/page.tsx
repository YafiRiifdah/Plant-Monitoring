"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { CalendarEvents } from "@/components/ui/calendar-events"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { cn } from "@/lib/utils"

// Mock data for calendar events
const events = [
  { date: new Date(2025, 0, 22), type: "watering", title: "Watering Schedule" },
  { date: new Date(2025, 0, 25), type: "fertilizing", title: "Fertilizing Schedule" },
  { date: new Date(2025, 0, 28), type: "alert", title: "High Temperature Alert" },
  { date: new Date(2025, 1, 2), type: "maintenance", title: "Greenhouse Maintenance" },
  { date: new Date(2025, 1, 5), type: "watering", title: "Watering Schedule" },
  { date: new Date(2025, 1, 8), type: "alert", title: "Low Soil Moisture Alert" },
  { date: new Date(2025, 1, 12), type: "fertilizing", title: "Fertilizing Schedule" },
  { date: new Date(2025, 1, 15), type: "harvest", title: "Estimated Harvest Date" },
  { date: new Date(2025, 1, 18), type: "watering", title: "Watering Schedule" },
]

export default function CalendarPage() {
  const [date, setDate] = useState<Date | undefined>(new Date())
  const [selectedEvents, setSelectedEvents] = useState<any[]>([])

  // Filter events for the selected date
  const handleDateSelect = (selectedDate: Date | undefined) => {
    setDate(selectedDate)
    if (selectedDate) {
      const filteredEvents = events.filter(
        (event) =>
          event.date.getDate() === selectedDate.getDate() &&
          event.date.getMonth() === selectedDate.getMonth() &&
          event.date.getFullYear() === selectedDate.getFullYear(),
      )
      setSelectedEvents(filteredEvents)
    } else {
      setSelectedEvents([])
    }
  }

  // Get all event dates for calendar markers
  const eventDates = events.map(event => event.date)

  return (
    <div className="flex flex-col w-full">
      <div className="flex flex-col gap-4 p-4 md:p-6">
        <div className="flex flex-col gap-2">
          <h1 className="text-2xl md:text-3xl font-bold tracking-tight">Calendar</h1>
          <p className="text-sm md:text-base text-muted-foreground">Schedule and track important events for your greenhouse.</p>
        </div>

        <div className="grid gap-4 grid-cols-1 lg:grid-cols-12">
          <div className="lg:col-span-5 xl:col-span-4">
            <Card>
              <CardHeader className="space-y-1 pb-4">
                <CardTitle className="text-lg md:text-xl">Calendar</CardTitle>
                <CardDescription className="text-xs md:text-sm">Select a date to view scheduled events</CardDescription>
              </CardHeader>
              <CardContent className="p-0 pb-4">
                <div className="flex justify-center">
                  <CalendarEvents
                    selected={date}
                    onSelect={handleDateSelect}
                    eventDates={eventDates}
                    className="w-full max-w-[340px] sm:max-w-[360px] rounded-md border shadow-sm dark:bg-card dark:border-border"
                  />
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="lg:col-span-7 xl:col-span-8">
            <Card className="h-full">
              <CardHeader className="space-y-1 pb-4">
                <CardTitle className="text-lg md:text-xl">
                  {date
                    ? date.toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" })
                    : "Events"}
                </CardTitle>
                <CardDescription className="text-xs md:text-sm">
                  {selectedEvents.length > 0
                    ? `${selectedEvents.length} event${selectedEvents.length > 1 ? "s" : ""} scheduled`
                    : "No events scheduled for this date"}
                </CardDescription>
              </CardHeader>
              <CardContent className="pt-0">
                {selectedEvents.length > 0 ? (
                  <div className="space-y-3">
                    {selectedEvents.map((event, index) => (
                      <div key={index} className="flex flex-wrap items-start gap-2 rounded-lg border p-3">
                        <div
                          className={cn(
                            "rounded-full p-2 shrink-0",
                            event.type === "watering" && "bg-blue-100 dark:bg-blue-900",
                            event.type === "fertilizing" && "bg-green-100 dark:bg-green-900",
                            event.type === "alert" && "bg-red-100 dark:bg-red-900",
                            event.type === "maintenance" && "bg-purple-100 dark:bg-purple-900",
                            event.type === "harvest" && "bg-amber-100 dark:bg-amber-900",
                          )}
                        >
                          <div
                            className={cn(
                              "h-4 w-4",
                              event.type === "watering" && "text-blue-500",
                              event.type === "fertilizing" && "text-green-500",
                              event.type === "alert" && "text-red-500",
                              event.type === "maintenance" && "text-purple-500",
                              event.type === "harvest" && "text-amber-500",
                            )}
                          />
                        </div>
                        <div className="grid gap-1 flex-1 min-w-[120px]">
                          <h3 className="font-medium text-sm">{event.title}</h3>
                          <p className="text-xs text-muted-foreground">
                            {event.date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                          </p>
                        </div>
                        <Badge
                          variant="outline"
                          className={cn(
                            "ml-auto text-xs",
                            event.type === "watering" && "border-blue-500 text-blue-500",
                            event.type === "fertilizing" && "border-green-500 text-green-500",
                            event.type === "alert" && "border-red-500 text-red-500",
                            event.type === "maintenance" && "border-purple-500 text-purple-500",
                            event.type === "harvest" && "border-amber-500 text-amber-500",
                          )}
                        >
                          {event.type.charAt(0).toUpperCase() + event.type.slice(1)}
                        </Badge>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="flex h-[150px] md:h-[200px] items-center justify-center rounded-lg border border-dashed">
                    <div className="text-center">
                      <p className="text-sm text-muted-foreground">No events for this date</p>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>

        <Card>
          <CardHeader className="space-y-1 pb-4">
            <CardTitle className="text-lg md:text-xl">Upcoming Events</CardTitle>
            <CardDescription className="text-xs md:text-sm">View all scheduled events for the next 30 days</CardDescription>
          </CardHeader>
          <CardContent className="pt-0">
            <Tabs defaultValue="all">
              <div className="overflow-x-auto pb-3">
                <TabsList className="inline-flex h-9 items-center justify-start rounded-lg bg-muted p-1 text-muted-foreground w-full min-w-max">
                  <TabsTrigger value="all" className="whitespace-nowrap">
                    All Events
                  </TabsTrigger>
                  <TabsTrigger value="watering" className="whitespace-nowrap">
                    Watering
                  </TabsTrigger>
                  <TabsTrigger value="fertilizing" className="whitespace-nowrap">
                    Fertilizing
                  </TabsTrigger>
                  <TabsTrigger value="alerts" className="whitespace-nowrap">
                    Alerts
                  </TabsTrigger>
                  <TabsTrigger value="maintenance" className="whitespace-nowrap">
                    Maintenance
                  </TabsTrigger>
                </TabsList>
              </div>
              <TabsContent value="all" className="mt-4">
                <div className="space-y-3">
                  {events.map((event, index) => (
                    <div key={index} className="flex flex-wrap items-start gap-2 rounded-lg border p-3">
                      <div
                        className={cn(
                          "rounded-full p-2 shrink-0",
                          event.type === "watering" && "bg-blue-100 dark:bg-blue-900",
                          event.type === "fertilizing" && "bg-green-100 dark:bg-green-900",
                          event.type === "alert" && "bg-red-100 dark:bg-red-900",
                          event.type === "maintenance" && "bg-purple-100 dark:bg-purple-900",
                          event.type === "harvest" && "bg-amber-100 dark:bg-amber-900",
                        )}
                      >
                        <div
                          className={cn(
                            "h-4 w-4",
                            event.type === "watering" && "text-blue-500",
                            event.type === "fertilizing" && "text-green-500",
                            event.type === "alert" && "text-red-500",
                            event.type === "maintenance" && "text-purple-500",
                            event.type === "harvest" && "text-amber-500",
                          )}
                        />
                      </div>
                      <div className="grid gap-1 flex-1 min-w-[120px]">
                        <h3 className="font-medium text-sm">{event.title}</h3>
                        <p className="text-xs text-muted-foreground">
                          {event.date.toLocaleDateString("en-US", { month: "short", day: "numeric" })}
                        </p>
                      </div>
                      <Badge
                        variant="outline"
                        className={cn(
                          "ml-auto text-xs",
                          event.type === "watering" && "border-blue-500 text-blue-500",
                          event.type === "fertilizing" && "border-green-500 text-green-500",
                          event.type === "alert" && "border-red-500 text-red-500",
                          event.type === "maintenance" && "border-purple-500 text-purple-500",
                          event.type === "harvest" && "border-amber-500 text-amber-500",
                        )}
                      >
                        {event.type.charAt(0).toUpperCase() + event.type.slice(1)}
                      </Badge>
                    </div>
                  ))}
                </div>
              </TabsContent>
              <TabsContent value="watering" className="mt-4">
                <div className="space-y-3">
                  {events
                    .filter((event) => event.type === "watering")
                    .map((event, index) => (
                      <div key={index} className="flex flex-wrap items-start gap-2 rounded-lg border p-3">
                        <div className="rounded-full p-2 bg-blue-100 dark:bg-blue-900 shrink-0">
                          <div className="h-4 w-4 text-blue-500" />
                        </div>
                        <div className="grid gap-1 flex-1 min-w-[120px]">
                          <h3 className="font-medium text-sm">{event.title}</h3>
                          <p className="text-xs text-muted-foreground">
                            {event.date.toLocaleDateString("en-US", { month: "short", day: "numeric" })}
                          </p>
                        </div>
                        <Badge variant="outline" className="ml-auto text-xs border-blue-500 text-blue-500">
                          Watering
                        </Badge>
                      </div>
                    ))}
                </div>
              </TabsContent>
              <TabsContent value="fertilizing" className="mt-4">
                <div className="space-y-3">
                  {events
                    .filter((event) => event.type === "fertilizing")
                    .map((event, index) => (
                      <div key={index} className="flex flex-wrap items-start gap-2 rounded-lg border p-3">
                        <div className="rounded-full p-2 bg-green-100 dark:bg-green-900 shrink-0">
                          <div className="h-4 w-4 text-green-500" />
                        </div>
                        <div className="grid gap-1 flex-1 min-w-[120px]">
                          <h3 className="font-medium text-sm">{event.title}</h3>
                          <p className="text-xs text-muted-foreground">
                            {event.date.toLocaleDateString("en-US", { month: "short", day: "numeric" })}
                          </p>
                        </div>
                        <Badge variant="outline" className="ml-auto text-xs border-green-500 text-green-500">
                          Fertilizing
                        </Badge>
                      </div>
                    ))}
                </div>
              </TabsContent>
              <TabsContent value="alerts" className="mt-4">
                <div className="space-y-3">
                  {events
                    .filter((event) => event.type === "alert")
                    .map((event, index) => (
                      <div key={index} className="flex flex-wrap items-start gap-2 rounded-lg border p-3">
                        <div className="rounded-full p-2 bg-red-100 dark:bg-red-900 shrink-0">
                          <div className="h-4 w-4 text-red-500" />
                        </div>
                        <div className="grid gap-1 flex-1 min-w-[120px]">
                          <h3 className="font-medium text-sm">{event.title}</h3>
                          <p className="text-xs text-muted-foreground">
                            {event.date.toLocaleDateString("en-US", { month: "short", day: "numeric" })}
                          </p>
                        </div>
                        <Badge variant="outline" className="ml-auto text-xs border-red-500 text-red-500">
                          Alert
                        </Badge>
                      </div>
                    ))}
                </div>
              </TabsContent>
              <TabsContent value="maintenance" className="mt-4">
                <div className="space-y-3">
                  {events
                    .filter((event) => event.type === "maintenance")
                    .map((event, index) => (
                      <div key={index} className="flex flex-wrap items-start gap-2 rounded-lg border p-3">
                        <div className="rounded-full p-2 bg-purple-100 dark:bg-purple-900 shrink-0">
                          <div className="h-4 w-4 text-purple-500" />
                        </div>
                        <div className="grid gap-1 flex-1 min-w-[120px]">
                          <h3 className="font-medium text-sm">{event.title}</h3>
                          <p className="text-xs text-muted-foreground">
                            {event.date.toLocaleDateString("en-US", { month: "short", day: "numeric" })}
                          </p>
                        </div>
                        <Badge variant="outline" className="ml-auto text-xs border-purple-500 text-purple-500">
                          Maintenance
                        </Badge>
                      </div>
                    ))}
                </div>
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
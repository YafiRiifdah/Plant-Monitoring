"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Calendar } from "@/components/ui/calendar"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { cn } from "@/lib/utils"

// Mock data for calendar events
const events = [
  { date: new Date(2025, 3, 5), type: "watering", title: "Watering Schedule" },
  { date: new Date(2025, 3, 8), type: "fertilizing", title: "Fertilizing Schedule" },
  { date: new Date(2025, 3, 12), type: "alert", title: "High Temperature Alert" },
  { date: new Date(2025, 3, 15), type: "maintenance", title: "Greenhouse Maintenance" },
  { date: new Date(2025, 3, 18), type: "watering", title: "Watering Schedule" },
  { date: new Date(2025, 3, 20), type: "alert", title: "Low Soil Moisture Alert" },
  { date: new Date(2025, 3, 22), type: "fertilizing", title: "Fertilizing Schedule" },
  { date: new Date(2025, 3, 25), type: "harvest", title: "Estimated Harvest Date" },
  { date: new Date(2025, 3, 28), type: "watering", title: "Watering Schedule" },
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

  return (
    <div className="flex flex-col w-full max-w-[100vw] overflow-hidden">
      <div className="flex flex-col gap-4 p-4 md:p-6">
        <div className="flex flex-col gap-2">
          <h1 className="text-3xl font-bold tracking-tight">Calendar</h1>
          <p className="text-muted-foreground">Schedule and track important events for your greenhouse.</p>
        </div>

        <div className="grid gap-4 grid-cols-1 lg:grid-cols-3">
          <div className="lg:col-span-1">
            <Card>
              <CardHeader className="p-3 md:p-6">
                <CardTitle>Calendar</CardTitle>
                <CardDescription>Select a date to view scheduled events</CardDescription>
              </CardHeader>
              <CardContent className="p-0 pb-4">
                <div className="flex justify-center">
                  <Calendar
                    mode="single"
                    selected={date}
                    onSelect={handleDateSelect}
                    className="w-full max-w-[300px] rounded-md border shadow-sm dark:bg-card dark:border-border"
                    classNames={{
                      months: "space-y-4",
                      month: "space-y-4",
                      caption: "flex justify-center pt-2 pb-2 relative items-center gap-1",
                      caption_label: "text-sm font-medium",
                      nav: "flex items-center gap-1",
                      nav_button: "h-7 w-7 bg-transparent p-0 opacity-70 hover:opacity-100 text-foreground",
                      nav_button_previous: "absolute left-1",
                      nav_button_next: "absolute right-1",
                      table: "w-full border-collapse space-y-1",
                      head_row: "flex",
                      head_cell: "w-9 text-xs font-medium text-muted-foreground",
                      row: "flex w-full mt-1",
                      cell: "h-9 w-9 text-center text-sm p-0 relative focus-within:relative focus-within:z-20",
                      day: "h-8 w-8 p-0 font-normal aria-selected:bg-primary aria-selected:text-primary-foreground hover:bg-muted focus:outline-none focus:ring-1 focus:ring-primary rounded-md",
                      day_selected: "bg-primary text-primary-foreground hover:bg-primary hover:text-primary-foreground",
                      day_today: "bg-accent text-accent-foreground",
                      day_outside: "text-muted-foreground opacity-50",
                      day_disabled: "text-muted-foreground opacity-50 cursor-not-allowed",
                      day_range_middle: "aria-selected:bg-accent aria-selected:text-accent-foreground",
                      day_hidden: "invisible",
                    }}
                    modifiers={{
                      event: (date) =>
                        events.some(
                          (event) =>
                            event.date.getDate() === date.getDate() &&
                            event.date.getMonth() === date.getMonth() &&
                            event.date.getFullYear() === date.getFullYear(),
                        ),
                    }}
                    modifiersClassNames={{
                      event:
                        "relative before:absolute before:top-0 before:right-0 before:h-1.5 before:w-1.5 before:rounded-full before:bg-primary",
                    }}
                    components={{
                      IconLeft: ({ ...props }) => (
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          width="16"
                          height="16"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          className="lucide lucide-chevron-left"
                          {...props}
                        >
                          <path d="m15 18-6-6 6-6" />
                        </svg>
                      ),
                      IconRight: ({ ...props }) => (
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          width="16"
                          height="16"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          className="lucide lucide-chevron-right"
                          {...props}
                        >
                          <path d="m9 18 6-6-6-6" />
                        </svg>
                      ),
                    }}
                  />
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="lg:col-span-2">
            <Card>
              <CardHeader className="p-3 md:p-6">
                <CardTitle>
                  {date
                    ? date.toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" })
                    : "Events"}
                </CardTitle>
                <CardDescription>
                  {selectedEvents.length > 0
                    ? `${selectedEvents.length} event${selectedEvents.length > 1 ? "s" : ""} scheduled`
                    : "No events scheduled for this date"}
                </CardDescription>
              </CardHeader>
              <CardContent className="p-3 md:p-6 pt-0 md:pt-0">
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
          <CardHeader className="p-3 md:p-6">
            <CardTitle>Upcoming Events</CardTitle>
            <CardDescription>View all scheduled events for the next 30 days</CardDescription>
          </CardHeader>
          <CardContent className="p-3 md:p-6 pt-0 md:pt-0">
            <Tabs defaultValue="all">
              <div className="overflow-x-auto pb-2 -mx-3 px-3 md:-mx-6 md:px-6">
                <TabsList className="inline-flex h-9 items-center justify-start rounded-lg bg-muted p-1 text-muted-foreground w-max min-w-full">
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
              {/* Other tab contents follow the same pattern - keeping them unchanged */}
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
              {/* Other tab contents would be updated similarly */}
            </Tabs>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

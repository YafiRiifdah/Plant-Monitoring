"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Calendar } from "@/components/ui/calendar"
import HistoricalDataTable from "@/components/historical-data-table"

export default function HistoryPage() {
  const [selectedDate, setSelectedDate] = useState<Date | undefined>(new Date())
  const [selectedType, setSelectedType] = useState<"temperature" | "humidity" | "soil" | "light">("temperature")

  return (
    <div className="flex flex-col w-full max-w-[100vw] overflow-hidden">
      <div className="flex flex-col gap-4 p-4 md:p-6">
        <div className="flex flex-col gap-2">
          <h1 className="text-3xl font-bold tracking-tight">Historical Data</h1>
          <p className="text-muted-foreground">View and analyze past measurements from your greenhouse.</p>
        </div>

        <div className="grid gap-4 grid-cols-1 lg:grid-cols-4">
          <div className="lg:col-span-1">
            <Card>
              <CardHeader>
                <CardTitle>Select Date</CardTitle>
                <CardDescription>Choose a date to view historical data</CardDescription>
              </CardHeader>
              <CardContent className="p-0 pb-4">
                <div className="flex justify-center">
                  <Calendar
                    mode="single"
                    selected={selectedDate}
                    onSelect={setSelectedDate}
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
                  />
                </div>
              </CardContent>
            </Card>
          </div>
          <div className="lg:col-span-3">
            <Card>
              <CardHeader>
                <CardTitle>Historical Data</CardTitle>
                <CardDescription>View past measurements for your greenhouse</CardDescription>
              </CardHeader>
              <CardContent>
                <Tabs
                  defaultValue="temperature"
                  value={selectedType}
                  onValueChange={(value) => setSelectedType(value as "temperature" | "humidity" | "soil" | "light")}
                >
                  <div className="overflow-x-auto pb-2 -mx-3 px-3 md:-mx-6 md:px-6">
                    <TabsList className="inline-flex h-9 items-center justify-start rounded-lg bg-muted p-1 text-muted-foreground w-max min-w-full">
                      <TabsTrigger value="temperature">Temperature</TabsTrigger>
                      <TabsTrigger value="humidity">Humidity</TabsTrigger>
                      <TabsTrigger value="soil">Soil Moisture</TabsTrigger>
                      <TabsTrigger value="light">Light</TabsTrigger>
                    </TabsList>
                  </div>
                  <TabsContent value="temperature">
                    <HistoricalDataTable type="temperature" />
                  </TabsContent>
                  <TabsContent value="humidity">
                    <HistoricalDataTable type="humidity" />
                  </TabsContent>
                  <TabsContent value="soil">
                    <HistoricalDataTable type="soil" />
                  </TabsContent>
                  <TabsContent value="light">
                    <HistoricalDataTable type="light" />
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

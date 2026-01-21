"use client"

import { useState, useMemo } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { CalendarHistory } from "@/components/ui/calendar-history"
import HistoricalDataTable from "@/components/historical-data-table"

export default function HistoryPage() {
  const [selectedDate, setSelectedDate] = useState<Date | undefined>(new Date())
  const [selectedType, setSelectedType] = useState<"temperature" | "humidity" | "soil" | "light">("temperature")

  return (
    <div className="flex flex-col w-full">
      <div className="flex flex-col gap-4 p-4 md:p-6">
        <div className="flex flex-col gap-2">
          <h1 className="text-2xl md:text-3xl font-bold tracking-tight">Historical Data</h1>
          <p className="text-sm md:text-base text-muted-foreground">View and analyze past measurements from your greenhouse.</p>
        </div>

        <div className="grid gap-4 grid-cols-1 lg:grid-cols-12">
          {/* Calendar Section */}
          <div className="lg:col-span-5 xl:col-span-4">
            <Card>
              <CardHeader className="space-y-1 pb-4">
                <CardTitle className="text-lg md:text-xl">Select Date</CardTitle>
                <CardDescription className="text-xs md:text-sm">Choose a date to view historical data</CardDescription>
              </CardHeader>
              <CardContent className="p-0 pb-4">
                <div className="flex justify-center">
                  <CalendarHistory
                    selected={selectedDate}
                    onSelect={setSelectedDate}
                    className="w-full max-w-[340px] sm:max-w-[360px] rounded-md border shadow-sm dark:bg-card dark:border-border"
                  />
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Data Table Section */}
          <div className="lg:col-span-7 xl:col-span-8">
            <Card className="h-full">
              <CardHeader className="space-y-1 pb-4">
                <CardTitle className="text-lg md:text-xl">Historical Data</CardTitle>
                <CardDescription className="text-xs md:text-sm">
                  View past measurements for your greenhouse
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Tabs
                  defaultValue="temperature"
                  value={selectedType}
                  onValueChange={(value) => setSelectedType(value as "temperature" | "humidity" | "soil" | "light")}
                  className="w-full"
                >
                  <div className="overflow-x-auto pb-3">
                    <TabsList className="inline-flex h-9 items-center justify-start rounded-lg bg-muted p-1 text-muted-foreground w-full min-w-max">
                      <TabsTrigger value="temperature" className="flex-1 min-w-[100px]">Temperature</TabsTrigger>
                      <TabsTrigger value="humidity" className="flex-1 min-w-[100px]">Humidity</TabsTrigger>
                      <TabsTrigger value="soil" className="flex-1 min-w-[100px]">Soil Moisture</TabsTrigger>
                      <TabsTrigger value="light" className="flex-1 min-w-[100px]">Light</TabsTrigger>
                    </TabsList>
                  </div>
                  <TabsContent value="temperature" className="mt-4">
                    <HistoricalDataTable type="temperature" />
                  </TabsContent>
                  <TabsContent value="humidity" className="mt-4">
                    <HistoricalDataTable type="humidity" />
                  </TabsContent>
                  <TabsContent value="soil" className="mt-4">
                    <HistoricalDataTable type="soil" />
                  </TabsContent>
                  <TabsContent value="light" className="mt-4">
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
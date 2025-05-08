import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { BarChart, LineChart } from "@/components/analytics-charts"

export default function AnalyticsPage() {
  return (
    <div className="flex flex-col w-full max-w-[100vw] overflow-hidden">
      <div className="flex flex-col gap-4 p-4 md:p-6 overflow-hidden">
        <div className="flex flex-col gap-2">
          <h1 className="text-3xl font-bold tracking-tight">Analytics</h1>
          <p className="text-muted-foreground">Analyze trends and patterns in your greenhouse monitoring data.</p>
        </div>

        <Tabs defaultValue="overview" className="w-full overflow-hidden">
          <div className="overflow-x-auto pb-2 -mx-4 px-4">
            <TabsList className="inline-flex h-9 items-center justify-start rounded-lg bg-muted p-1 text-muted-foreground w-max min-w-full">
              <TabsTrigger value="overview" className="whitespace-nowrap">
                Overview
              </TabsTrigger>
              <TabsTrigger value="temperature" className="whitespace-nowrap">
                Temperature
              </TabsTrigger>
              <TabsTrigger value="humidity" className="whitespace-nowrap">
                Humidity
              </TabsTrigger>
              <TabsTrigger value="soil" className="whitespace-nowrap">
                Soil Moisture
              </TabsTrigger>
              <TabsTrigger value="light" className="whitespace-nowrap">
                Light Intensity
              </TabsTrigger>
            </TabsList>
          </div>

          <TabsContent value="overview" className="mt-4 w-full overflow-hidden">
            <div className="grid gap-3 grid-cols-1 xs:grid-cols-2 lg:grid-cols-4 w-full">
              <Card className="overflow-hidden w-full">
                <CardHeader className="p-3 pb-1 md:pb-2 md:p-4">
                  <CardTitle className="text-sm font-medium">Average Temperature</CardTitle>
                </CardHeader>
                <CardContent className="p-3 pt-0 md:p-4 md:pt-0">
                  <div className="text-xl md:text-2xl font-bold">26.5°C</div>
                  <p className="text-xs text-muted-foreground">+2.1% from last week</p>
                </CardContent>
              </Card>
              <Card className="overflow-hidden w-full">
                <CardHeader className="p-3 pb-1 md:pb-2 md:p-4">
                  <CardTitle className="text-sm font-medium">Average Humidity</CardTitle>
                </CardHeader>
                <CardContent className="p-3 pt-0 md:p-4 md:pt-0">
                  <div className="text-xl md:text-2xl font-bold">48%</div>
                  <p className="text-xs text-muted-foreground">-0.5% from last week</p>
                </CardContent>
              </Card>
              <Card className="overflow-hidden w-full">
                <CardHeader className="p-3 pb-1 md:pb-2 md:p-4">
                  <CardTitle className="text-sm font-medium">Average Soil Moisture</CardTitle>
                </CardHeader>
                <CardContent className="p-3 pt-0 md:p-4 md:pt-0">
                  <div className="text-xl md:text-2xl font-bold">35%</div>
                  <p className="text-xs text-muted-foreground">-12.3% from last week</p>
                </CardContent>
              </Card>
              <Card className="overflow-hidden w-full">
                <CardHeader className="p-3 pb-1 md:pb-2 md:p-4">
                  <CardTitle className="text-sm font-medium">Average Light Intensity</CardTitle>
                </CardHeader>
                <CardContent className="p-3 pt-0 md:p-4 md:pt-0">
                  <div className="text-xl md:text-2xl font-bold">650 lux</div>
                  <p className="text-xs text-muted-foreground">+5.2% from last week</p>
                </CardContent>
              </Card>
            </div>

            <Card className="overflow-hidden w-full mt-4">
              <CardHeader className="p-3 md:p-6">
                <CardTitle>Weekly Overview</CardTitle>
                <CardDescription>Sensor data trends for the past 7 days</CardDescription>
              </CardHeader>
              <CardContent className="p-0 pb-3 md:p-6 overflow-hidden">
                <div className="h-[250px] md:h-[300px] w-full px-3 md:px-0 overflow-hidden">
                  <LineChart />
                </div>
              </CardContent>
            </Card>

            <div className="grid gap-4 grid-cols-1 md:grid-cols-2 w-full mt-4">
              <Card className="overflow-hidden w-full">
                <CardHeader className="p-3 md:p-6">
                  <CardTitle>Alert Distribution</CardTitle>
                  <CardDescription>Breakdown of alerts by type</CardDescription>
                </CardHeader>
                <CardContent className="p-0 pb-3 md:p-6 overflow-hidden">
                  <div className="h-[200px] md:h-[250px] w-full px-3 md:px-0 overflow-hidden">
                    <BarChart />
                  </div>
                </CardContent>
              </Card>
              <Card className="overflow-hidden w-full">
                <CardHeader className="p-3 md:p-6">
                  <CardTitle>Optimal Conditions</CardTitle>
                  <CardDescription>Time spent in optimal growing conditions</CardDescription>
                </CardHeader>
                <CardContent className="p-3 md:p-6 h-auto md:h-[250px] flex flex-col justify-center">
                  <div className="space-y-3 md:space-y-4 w-full">
                    <div className="space-y-1 md:space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-medium">Temperature</span>
                        <span className="text-sm text-muted-foreground">68%</span>
                      </div>
                      <div className="h-2 w-full rounded-full bg-muted">
                        <div className="h-full w-[68%] rounded-full bg-red-500"></div>
                      </div>
                    </div>
                    <div className="space-y-1 md:space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-medium">Humidity</span>
                        <span className="text-sm text-muted-foreground">92%</span>
                      </div>
                      <div className="h-2 w-full rounded-full bg-muted">
                        <div className="h-full w-[92%] rounded-full bg-blue-500"></div>
                      </div>
                    </div>
                    <div className="space-y-1 md:space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-medium">Soil Moisture</span>
                        <span className="text-sm text-muted-foreground">45%</span>
                      </div>
                      <div className="h-2 w-full rounded-full bg-muted">
                        <div className="h-full w-[45%] rounded-full bg-amber-500"></div>
                      </div>
                    </div>
                    <div className="space-y-1 md:space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-medium">Light Intensity</span>
                        <span className="text-sm text-muted-foreground">78%</span>
                      </div>
                      <div className="h-2 w-full rounded-full bg-muted">
                        <div className="h-full w-[78%] rounded-full bg-yellow-500"></div>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="temperature" className="mt-4 w-full overflow-hidden">
            <Card className="overflow-hidden w-full">
              <CardHeader className="p-3 md:p-6">
                <CardTitle>Temperature Analytics</CardTitle>
                <CardDescription>Detailed temperature analysis</CardDescription>
              </CardHeader>
              <CardContent className="p-0 pb-3 md:p-6 overflow-hidden">
                <div className="h-[250px] md:h-[350px] w-full px-3 md:px-0 overflow-hidden">
                  <LineChart parameter="temperature" />
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="humidity" className="mt-4 w-full overflow-hidden">
            <Card className="overflow-hidden w-full">
              <CardHeader className="p-3 md:p-6">
                <CardTitle>Humidity Analytics</CardTitle>
                <CardDescription>Detailed humidity analysis</CardDescription>
              </CardHeader>
              <CardContent className="p-0 pb-3 md:p-6 overflow-hidden">
                <div className="h-[250px] md:h-[350px] w-full px-3 md:px-0 overflow-hidden">
                  <LineChart parameter="humidity" />
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="soil" className="mt-4 w-full overflow-hidden">
            <Card className="overflow-hidden w-full">
              <CardHeader className="p-3 md:p-6">
                <CardTitle>Soil Moisture Analytics</CardTitle>
                <CardDescription>Detailed soil moisture analysis</CardDescription>
              </CardHeader>
              <CardContent className="p-0 pb-3 md:p-6 overflow-hidden">
                <div className="h-[250px] md:h-[350px] w-full px-3 md:px-0 overflow-hidden">
                  <LineChart parameter="soil" />
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="light" className="mt-4 w-full overflow-hidden">
            <Card className="overflow-hidden w-full">
              <CardHeader className="p-3 md:p-6">
                <CardTitle>Light Intensity Analytics</CardTitle>
                <CardDescription>Detailed light intensity analysis</CardDescription>
              </CardHeader>
              <CardContent className="p-0 pb-3 md:p-6 overflow-hidden">
                <div className="h-[250px] md:h-[350px] w-full px-3 md:px-0 overflow-hidden">
                  <LineChart parameter="light" />
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}

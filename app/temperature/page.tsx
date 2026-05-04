import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { ArrowUpRight } from "lucide-react"
import DashboardChart from "@/components/dashboard-chart"
import RecommendationAlert from "@/components/recommendation-alert"
import TemperatureHistoryTable from "@/components/temperature-history-table"
import SensorDetailCurrentCard from "@/components/sensor-detail-current-card"

export default function TemperaturePage() {
  return (
    <div className="flex flex-col w-full">
      <div className="flex flex-col gap-4 p-4 md:p-6">
        <div className="flex flex-col gap-2">
          <h1 className="text-3xl font-bold tracking-tight">Temperature Monitoring</h1>
          <p className="text-muted-foreground">Monitor and manage temperature levels for optimal chili plant growth.</p>
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          <SensorDetailCurrentCard
            type="temperature"
            title="Current Temperature"
            description="Real-time temperature monitoring"
            unit="°C"
            min={20}
            max={35}
            colorClassName="text-red-500"
          />

          <Card>
            <CardHeader>
              <CardTitle>Recommendations</CardTitle>
              <CardDescription>Actions needed for optimal temperature</CardDescription>
            </CardHeader>
            <CardContent>
              <RecommendationAlert
                type="temperature"
                value={32}
                message="Temperature is too high. Consider watering or providing shade."
                enhanced={true}
              />
              <div className="mt-4 space-y-4">
                <div className="rounded-lg border p-3">
                  <h3 className="font-medium">Optimal Temperature</h3>
                  <p className="text-sm text-muted-foreground">
                    Chili plants thrive in temperatures between 20-30°C.
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Temperature Trends</CardTitle>
            <CardDescription>24-hour temperature monitoring for your greenhouse</CardDescription>
          </CardHeader>
          <CardContent>
            <DashboardChart type="temperature" enhanced={true} />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Recent Temperature History</CardTitle>
            <CardDescription>Recent temperature readings from Supabase</CardDescription>
          </CardHeader>
          <CardContent>
            <TemperatureHistoryTable />
          </CardContent>
          <CardFooter>
            <Button variant="ghost" className="w-full gap-1">
              View Full History
              <ArrowUpRight className="h-4 w-4" />
            </Button>
          </CardFooter>
        </Card>
      </div>
    </div>
  )
}

import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { ArrowUpRight } from "lucide-react"
import DashboardChart from "@/components/dashboard-chart"
import LightHistoryTable from "@/components/light-history-table"
import SensorDetailCurrentCard from "@/components/sensor-detail-current-card"

export default function LightPage() {
  return (
    <div className="flex flex-col w-full">
      <div className="flex flex-col gap-4 p-4 md:p-6">
        <div className="flex flex-col gap-2">
          <h1 className="text-3xl font-bold tracking-tight">Light Intensity Monitoring</h1>
          <p className="text-muted-foreground">Monitor and manage light intensity for optimal chili plant growth.</p>
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          <SensorDetailCurrentCard
            type="light"
            title="Current Light Intensity"
            description="Real-time light intensity monitoring"
            unit="lux"
            min={400}
            max={1000}
            colorClassName="text-yellow-500"
          />

          <Card>
            <CardHeader>
              <CardTitle>Light Information</CardTitle>
              <CardDescription>Optimal conditions for chili plants</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="rounded-lg border p-3">
                <h3 className="font-medium">Optimal Light Intensity</h3>
                <p className="text-sm text-muted-foreground">
                  Chili plants prefer light intensity between 400-1000 lux.
                </p>
              </div>
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Light Intensity Trends</CardTitle>
            <CardDescription>24-hour light intensity monitoring for your greenhouse</CardDescription>
          </CardHeader>
          <CardContent>
            <DashboardChart type="light" enhanced={true} />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Recent Light Intensity History</CardTitle>
            <CardDescription>Recent light intensity readings from Supabase</CardDescription>
          </CardHeader>
          <CardContent>
            <LightHistoryTable />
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

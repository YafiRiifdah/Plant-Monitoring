import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { ArrowUpRight } from "lucide-react"
import DashboardChart from "@/components/dashboard-chart"
import HumidityHistoryTable from "@/components/humidity-history-table"
import SensorDetailCurrentCard from "@/components/sensor-detail-current-card"

export default function HumidityPage() {
  return (
    <div className="flex flex-col w-full">
      <div className="flex flex-col gap-4 p-4 md:p-6">
        <div className="flex flex-col gap-2">
          <h1 className="text-3xl font-bold tracking-tight">Humidity Monitoring</h1>
          <p className="text-muted-foreground">Monitor and manage humidity levels for optimal chili plant growth.</p>
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          <SensorDetailCurrentCard
            type="humidity"
            title="Current Humidity"
            description="Real-time humidity monitoring"
            unit="%"
            min={40}
            max={70}
            colorClassName="text-blue-500"
          />

          <Card>
            <CardHeader>
              <CardTitle>Humidity Information</CardTitle>
              <CardDescription>Optimal conditions for chili plants</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="rounded-lg border p-3">
                <h3 className="font-medium">Optimal Humidity</h3>
                <p className="text-sm text-muted-foreground">
                  Chili plants prefer humidity levels between 40-70%.
                </p>
              </div>
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Humidity Trends</CardTitle>
            <CardDescription>24-hour humidity monitoring for your greenhouse</CardDescription>
          </CardHeader>
          <CardContent>
            <DashboardChart type="humidity" enhanced={true} />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Recent Humidity History</CardTitle>
            <CardDescription>Recent humidity readings from Supabase</CardDescription>
          </CardHeader>
          <CardContent>
            <HumidityHistoryTable />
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

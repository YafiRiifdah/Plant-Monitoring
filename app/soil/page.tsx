import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { ArrowUpRight } from "lucide-react"
import DashboardChart from "@/components/dashboard-chart"
import RecommendationAlert from "@/components/recommendation-alert"
import SoilHistoryTable from "@/components/soil-history-table"
import SensorDetailCurrentCard from "@/components/sensor-detail-current-card"

export default function SoilPage() {
  return (
    <div className="flex flex-col w-full">
      <div className="flex flex-col gap-4 p-4 md:p-6">
        <div className="flex flex-col gap-2">
          <h1 className="text-3xl font-bold tracking-tight">Soil Moisture Monitoring</h1>
          <p className="text-muted-foreground">
            Monitor and manage soil moisture levels for optimal chili plant growth.
          </p>
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          <SensorDetailCurrentCard
            type="soil"
            title="Current Soil Moisture"
            description="Real-time soil moisture monitoring"
            unit="%"
            min={30}
            max={60}
            colorClassName="text-amber-500"
          />

          <Card>
            <CardHeader>
              <CardTitle>Recommendations</CardTitle>
              <CardDescription>Actions needed for optimal soil moisture</CardDescription>
            </CardHeader>
            <CardContent>
              <RecommendationAlert
                type="soil"
                value={28}
                message="Soil moisture is too low. Water your plants immediately."
                enhanced={true}
              />
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Soil Moisture Trends</CardTitle>
            <CardDescription>24-hour soil moisture monitoring for your greenhouse</CardDescription>
          </CardHeader>
          <CardContent>
            <DashboardChart type="soil" enhanced={true} />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Recent Soil Moisture History</CardTitle>
            <CardDescription>Recent soil moisture readings from Supabase</CardDescription>
          </CardHeader>
          <CardContent>
            <SoilHistoryTable />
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

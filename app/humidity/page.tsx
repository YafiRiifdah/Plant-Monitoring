import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { ArrowUpRight, Droplets } from "lucide-react"
import DashboardChart from "@/components/dashboard-chart"
import HumidityHistoryTable from "@/components/humidity-history-table"

export default function HumidityPage() {
  return (
    <div className="flex flex-col w-full">
      <div className="flex flex-col gap-4 p-4 md:p-6">
        <div className="flex flex-col gap-2">
          <h1 className="text-3xl font-bold tracking-tight">Humidity Monitoring</h1>
          <p className="text-muted-foreground">Monitor and manage humidity levels for optimal chili plant growth.</p>
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          <Card className="md:col-span-2">
            <CardHeader>
              <CardTitle>Current Humidity</CardTitle>
              <CardDescription>Real-time humidity monitoring</CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col items-center justify-center py-6">
              <div className="relative flex h-52 w-52 items-center justify-center">
                <svg className="h-full w-full" viewBox="0 0 100 100">
                  <circle
                    className="text-muted-foreground/20"
                    cx="50"
                    cy="50"
                    r="40"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="8"
                  />
                  <circle
                    className="text-blue-500"
                    cx="50"
                    cy="50"
                    r="40"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="8"
                    strokeDasharray="251.2"
                    strokeDashoffset="125.6"
                    transform="rotate(-90 50 50)"
                  />
                </svg>
                <div className="absolute flex flex-col items-center justify-center">
                  <Droplets className="h-8 w-8 text-blue-500" />
                  <span className="text-4xl font-bold">45%</span>
                  <span className="text-sm text-muted-foreground">Within optimal</span>
                </div>
              </div>
              <div className="mt-6 grid w-full max-w-sm grid-cols-3 gap-2 text-center">
                <div className="rounded-lg bg-muted p-2">
                  <p className="text-xs font-medium">Min Today</p>
                  <p className="text-lg font-bold">40%</p>
                </div>
                <div className="rounded-lg bg-muted p-2">
                  <p className="text-xs font-medium">Average</p>
                  <p className="text-lg font-bold">48%</p>
                </div>
                <div className="rounded-lg bg-muted p-2">
                  <p className="text-xs font-medium">Max Today</p>
                  <p className="text-lg font-bold">57%</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Humidity Information</CardTitle>
              <CardDescription>Optimal conditions for chili plants</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="rounded-lg border p-3">
                  <h3 className="font-medium">Optimal Humidity</h3>
                  <p className="text-sm text-muted-foreground">
                    Chili plants prefer humidity levels between 40-70%. Current humidity is within optimal range.
                  </p>
                </div>
                <div className="rounded-lg border p-3">
                  <h3 className="font-medium">Tips</h3>
                  <ul className="mt-2 space-y-2 text-sm text-muted-foreground">
                    <li>• Maintain good air circulation to prevent fungal diseases</li>
                    <li>• Mist plants during dry periods to increase humidity</li>
                    <li>• Use a humidity tray for localized humidity increase</li>
                    <li>• Avoid over-watering which can lead to root rot</li>
                  </ul>
                </div>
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
            <CardDescription>Last 12 hours of humidity readings</CardDescription>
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

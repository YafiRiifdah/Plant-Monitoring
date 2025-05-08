import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { ArrowUpRight, Thermometer } from "lucide-react"
import DashboardChart from "@/components/dashboard-chart"
import RecommendationAlert from "@/components/recommendation-alert"
import TemperatureHistoryTable from "@/components/temperature-history-table"

export default function TemperaturePage() {
  return (
    <div className="flex flex-col w-full">
      <div className="flex flex-col gap-4 p-4 md:p-6">
        <div className="flex flex-col gap-2">
          <h1 className="text-3xl font-bold tracking-tight">Temperature Monitoring</h1>
          <p className="text-muted-foreground">Monitor and manage temperature levels for optimal chili plant growth.</p>
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          <Card className="md:col-span-2">
            <CardHeader>
              <CardTitle>Current Temperature</CardTitle>
              <CardDescription>Real-time temperature monitoring</CardDescription>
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
                    className="text-red-500"
                    cx="50"
                    cy="50"
                    r="40"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="8"
                    strokeDasharray="251.2"
                    strokeDashoffset="50"
                    transform="rotate(-90 50 50)"
                  />
                </svg>
                <div className="absolute flex flex-col items-center justify-center">
                  <Thermometer className="h-8 w-8 text-red-500" />
                  <span className="text-4xl font-bold">32°C</span>
                  <span className="text-sm text-muted-foreground">Above optimal</span>
                </div>
              </div>
              <div className="mt-6 grid w-full max-w-sm grid-cols-3 gap-2 text-center">
                <div className="rounded-lg bg-muted p-2">
                  <p className="text-xs font-medium">Min Today</p>
                  <p className="text-lg font-bold">21°C</p>
                </div>
                <div className="rounded-lg bg-muted p-2">
                  <p className="text-xs font-medium">Average</p>
                  <p className="text-lg font-bold">26°C</p>
                </div>
                <div className="rounded-lg bg-muted p-2">
                  <p className="text-xs font-medium">Max Today</p>
                  <p className="text-lg font-bold">33°C</p>
                </div>
              </div>
            </CardContent>
          </Card>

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
                    Chili plants thrive in temperatures between 20-30°C. Current temperature is above optimal range.
                  </p>
                </div>
                <div className="rounded-lg border p-3">
                  <h3 className="font-medium">Tips</h3>
                  <ul className="mt-2 space-y-2 text-sm text-muted-foreground">
                    <li>• Increase ventilation in the greenhouse</li>
                    <li>• Deploy shade cloth to reduce direct sunlight</li>
                    <li>• Mist plants to increase cooling through evaporation</li>
                    <li>• Water plants in the early morning or evening</li>
                  </ul>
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
            <CardDescription>Last 12 hours of temperature readings</CardDescription>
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

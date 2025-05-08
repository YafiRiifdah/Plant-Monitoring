import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { ArrowUpRight, Leaf } from "lucide-react"
import DashboardChart from "@/components/dashboard-chart"
import RecommendationAlert from "@/components/recommendation-alert"
import SoilHistoryTable from "@/components/soil-history-table"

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
          <Card className="md:col-span-2">
            <CardHeader>
              <CardTitle>Current Soil Moisture</CardTitle>
              <CardDescription>Real-time soil moisture monitoring</CardDescription>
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
                    className="text-amber-500"
                    cx="50"
                    cy="50"
                    r="40"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="8"
                    strokeDasharray="251.2"
                    strokeDashoffset="180"
                    transform="rotate(-90 50 50)"
                  />
                </svg>
                <div className="absolute flex flex-col items-center justify-center">
                  <Leaf className="h-8 w-8 text-amber-500" />
                  <span className="text-4xl font-bold">28%</span>
                  <span className="text-sm text-muted-foreground">Below optimal</span>
                </div>
              </div>
              <div className="mt-6 grid w-full max-w-sm grid-cols-3 gap-2 text-center">
                <div className="rounded-lg bg-muted p-2">
                  <p className="text-xs font-medium">Min Today</p>
                  <p className="text-lg font-bold">25%</p>
                </div>
                <div className="rounded-lg bg-muted p-2">
                  <p className="text-xs font-medium">Average</p>
                  <p className="text-lg font-bold">32%</p>
                </div>
                <div className="rounded-lg bg-muted p-2">
                  <p className="text-xs font-medium">Max Today</p>
                  <p className="text-lg font-bold">45%</p>
                </div>
              </div>
            </CardContent>
          </Card>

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
              <div className="mt-4 space-y-4">
                <div className="rounded-lg border p-3">
                  <h3 className="font-medium">Optimal Soil Moisture</h3>
                  <p className="text-sm text-muted-foreground">
                    Chili plants prefer soil moisture levels between 40-70%. Current level is below optimal range.
                  </p>
                </div>
                <div className="rounded-lg border p-3">
                  <h3 className="font-medium">Tips</h3>
                  <ul className="mt-2 space-y-2 text-sm text-muted-foreground">
                    <li>• Water thoroughly until water drains from the bottom</li>
                    <li>• Add mulch to help retain soil moisture</li>
                    <li>• Water in the early morning to reduce evaporation</li>
                    <li>• Consider installing a drip irrigation system</li>
                  </ul>
                </div>
              </div>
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
            <CardDescription>Last 12 hours of soil moisture readings</CardDescription>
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

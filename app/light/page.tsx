import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { ArrowUpRight, Sun } from "lucide-react"
import DashboardChart from "@/components/dashboard-chart"
import LightHistoryTable from "@/components/light-history-table"

export default function LightPage() {
  return (
    <div className="flex flex-col w-full">
      <div className="flex flex-col gap-4 p-4 md:p-6">
        <div className="flex flex-col gap-2">
          <h1 className="text-3xl font-bold tracking-tight">Light Intensity Monitoring</h1>
          <p className="text-muted-foreground">Monitor and manage light intensity for optimal chili plant growth.</p>
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          <Card className="md:col-span-2">
            <CardHeader>
              <CardTitle>Current Light Intensity</CardTitle>
              <CardDescription>Real-time light intensity monitoring</CardDescription>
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
                    className="text-yellow-500"
                    cx="50"
                    cy="50"
                    r="40"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="8"
                    strokeDasharray="251.2"
                    strokeDashoffset="100"
                    transform="rotate(-90 50 50)"
                  />
                </svg>
                <div className="absolute flex flex-col items-center justify-center">
                  <Sun className="h-8 w-8 text-yellow-500" />
                  <span className="text-4xl font-bold">850</span>
                  <span className="text-sm text-muted-foreground">lux</span>
                </div>
              </div>
              <div className="mt-6 grid w-full max-w-sm grid-cols-3 gap-2 text-center">
                <div className="rounded-lg bg-muted p-2">
                  <p className="text-xs font-medium">Min Today</p>
                  <p className="text-lg font-bold">200 lux</p>
                </div>
                <div className="rounded-lg bg-muted p-2">
                  <p className="text-xs font-medium">Average</p>
                  <p className="text-lg font-bold">650 lux</p>
                </div>
                <div className="rounded-lg bg-muted p-2">
                  <p className="text-xs font-medium">Max Today</p>
                  <p className="text-lg font-bold">950 lux</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Light Information</CardTitle>
              <CardDescription>Optimal conditions for chili plants</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="rounded-lg border p-3">
                  <h3 className="font-medium">Optimal Light Intensity</h3>
                  <p className="text-sm text-muted-foreground">
                    Chili plants prefer light intensity between 500-1000 lux. Current level is within optimal range.
                  </p>
                </div>
                <div className="rounded-lg border p-3">
                  <h3 className="font-medium">Tips</h3>
                  <ul className="mt-2 space-y-2 text-sm text-muted-foreground">
                    <li>• Ensure plants receive 6-8 hours of direct sunlight daily</li>
                    <li>• Use shade cloth during peak summer to prevent leaf burn</li>
                    <li>• Consider supplemental lighting during cloudy days</li>
                    <li>• Rotate plants to ensure even light distribution</li>
                  </ul>
                </div>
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
            <CardDescription>Last 12 hours of light intensity readings</CardDescription>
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

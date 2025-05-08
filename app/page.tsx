import { ArrowUpRight, Droplets, Gauge, Sun, Thermometer } from "lucide-react"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import DashboardChart from "@/components/dashboard-chart"
import RecommendationAlert from "@/components/recommendation-alert"
import SensorCard from "@/components/sensor-card"
import PlantStatusCard from "@/components/plant-status-card"

export default function Home() {
  return (
    <div className="flex flex-col w-full">
      <div className="flex flex-col gap-4 p-4 md:p-6">
        <div className="flex flex-col gap-2">
          <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
          <p className="text-muted-foreground">
            Monitor and manage your greenhouse environment for optimal chili plant growth.
          </p>
        </div>

        <div className="grid gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-4">
          <SensorCard
            title="Temperature"
            value="32°C"
            change="+2°C"
            status="warning"
            icon={Thermometer}
            color="text-red-500"
          />
          <SensorCard title="Humidity" value="45%" change="0%" status="normal" icon={Droplets} color="text-blue-500" />
          <SensorCard
            title="Soil Moisture"
            value="28%"
            change="-12%"
            status="critical"
            icon={Gauge}
            color="text-amber-500"
          />
          <SensorCard
            title="Light Intensity"
            value="850 lux"
            change="+50 lux"
            status="normal"
            icon={Sun}
            color="text-yellow-500"
          />
        </div>

        <div className="grid gap-4 grid-cols-1 lg:grid-cols-7">
          <Card className="lg:col-span-5">
            <CardHeader className="flex flex-row items-center justify-between">
              <div className="grid gap-1">
                <CardTitle>Environmental Trends</CardTitle>
                <CardDescription>24-hour monitoring data for your greenhouse</CardDescription>
              </div>
              <div className="overflow-x-auto">
                <Tabs defaultValue="temperature">
                  <TabsList className="inline-flex h-9 items-center justify-center rounded-lg bg-muted p-1 text-muted-foreground">
                    <TabsTrigger value="temperature" className="whitespace-nowrap">
                      Temperature
                    </TabsTrigger>
                    <TabsTrigger value="humidity" className="whitespace-nowrap">
                      Humidity
                    </TabsTrigger>
                    <TabsTrigger value="soil" className="whitespace-nowrap">
                      Soil
                    </TabsTrigger>
                    <TabsTrigger value="light" className="whitespace-nowrap">
                      Light
                    </TabsTrigger>
                  </TabsList>
                </Tabs>
              </div>
            </CardHeader>
            <CardContent>
              <DashboardChart type="temperature" enhanced={true} />
            </CardContent>
          </Card>
          <Card className="lg:col-span-2">
            <CardHeader>
              <CardTitle>Recommendations</CardTitle>
              <CardDescription>Actions needed for optimal growth</CardDescription>
            </CardHeader>
            <CardContent className="grid gap-4">
              <RecommendationAlert
                type="temperature"
                value={32}
                message="Temperature is too high. Consider watering or providing shade."
                enhanced={true}
              />
              <RecommendationAlert
                type="soil"
                value={28}
                message="Soil moisture is too low. Water your plants immediately."
                enhanced={true}
              />
            </CardContent>
            <CardFooter>
              <Button variant="ghost" className="w-full gap-1">
                View All Recommendations
                <ArrowUpRight className="h-4 w-4" />
              </Button>
            </CardFooter>
          </Card>
        </div>

        <div className="grid gap-4 grid-cols-1 md:grid-cols-2 lg:grid-cols-3">
          <PlantStatusCard />

          <Card className="md:col-span-1 lg:col-span-2">
            <CardHeader>
              <CardTitle>Recent Activity</CardTitle>
              <CardDescription>Latest events from your greenhouse</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex items-start gap-4">
                  <div className="rounded-full p-2 bg-blue-100 dark:bg-blue-900">
                    <Droplets className="h-4 w-4 text-blue-500" />
                  </div>
                  <div className="grid gap-1">
                    <p className="text-sm font-medium">Automatic Watering Activated</p>
                    <p className="text-xs text-muted-foreground">Soil moisture reached critical level (25%)</p>
                    <p className="text-xs text-muted-foreground">10 minutes ago</p>
                  </div>
                  <Badge variant="outline" className="ml-auto">
                    Automated
                  </Badge>
                </div>

                <div className="flex items-start gap-4">
                  <div className="rounded-full p-2 bg-yellow-100 dark:bg-yellow-900">
                    <Sun className="h-4 w-4 text-yellow-500" />
                  </div>
                  <div className="grid gap-1">
                    <p className="text-sm font-medium">Shade Deployed</p>
                    <p className="text-xs text-muted-foreground">Light intensity exceeded 900 lux</p>
                    <p className="text-xs text-muted-foreground">1 hour ago</p>
                  </div>
                  <Badge variant="outline" className="ml-auto">
                    Automated
                  </Badge>
                </div>

                <div className="flex items-start gap-4">
                  <div className="rounded-full p-2 bg-red-100 dark:bg-red-900">
                    <Thermometer className="h-4 w-4 text-red-500" />
                  </div>
                  <div className="grid gap-1">
                    <p className="text-sm font-medium">High Temperature Alert</p>
                    <p className="text-xs text-muted-foreground">Temperature reached 33°C</p>
                    <p className="text-xs text-muted-foreground">2 hours ago</p>
                  </div>
                  <Badge variant="outline" className="ml-auto">
                    Alert
                  </Badge>
                </div>
              </div>
            </CardContent>
            <CardFooter>
              <Button variant="ghost" className="w-full gap-1">
                View All Activity
                <ArrowUpRight className="h-4 w-4" />
              </Button>
            </CardFooter>
          </Card>
        </div>
      </div>
    </div>
  )
}

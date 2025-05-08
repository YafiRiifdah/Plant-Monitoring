import Image from "next/image"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"

export default function PlantStatusCard() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Plant Status</CardTitle>
        <CardDescription>Current growth stage and health</CardDescription>
      </CardHeader>
      <CardContent className="grid gap-4">
        <div className="flex items-center gap-4">
          <div className="relative h-20 w-20 overflow-hidden rounded-lg border">
            <Image
              src="/placeholder.svg?height=80&width=80"
              width={80}
              height={80}
              alt="Chili plant"
              className="object-cover"
            />
          </div>
          <div className="grid gap-1">
            <h3 className="font-semibold">Chili Plant (Capsicum annuum)</h3>
            <p className="text-sm text-muted-foreground">Growth stage: Flowering</p>
            <p className="text-sm text-muted-foreground">Age: 45 days</p>
          </div>
        </div>

        <div className="grid gap-2">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium">Overall Health</span>
            <span className="text-sm text-muted-foreground">85%</span>
          </div>
          <Progress value={85} className="h-2" />
        </div>

        <div className="grid gap-2">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium">Growth Progress</span>
            <span className="text-sm text-muted-foreground">60%</span>
          </div>
          <Progress value={60} className="h-2" />
        </div>

        <div className="grid gap-2">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium">Estimated Harvest</span>
            <span className="text-sm text-muted-foreground">30 days</span>
          </div>
          <Progress value={40} className="h-2" />
        </div>
      </CardContent>
    </Card>
  )
}

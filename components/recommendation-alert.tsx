import { AlertCircle, Droplets, Leaf, Sun, Thermometer } from "lucide-react"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { cn } from "@/lib/utils"

interface RecommendationAlertProps {
  type: "temperature" | "humidity" | "soil" | "light"
  value: number
  message: string
  enhanced?: boolean
}

export default function RecommendationAlert({ type, value, message, enhanced = false }: RecommendationAlertProps) {
  // Define thresholds for each parameter
  const thresholds = {
    temperature: { min: 20, max: 30 },
    humidity: { min: 40, max: 70 },
    soil: { min: 40, max: 70 },
    light: { min: 500, max: 1000 },
  }

  // Check if value is outside the optimal range
  const isOutsideRange = value < thresholds[type].min || value > thresholds[type].max

  if (!isOutsideRange) {
    return null
  }

  const getIcon = () => {
    switch (type) {
      case "temperature":
        return <Thermometer className="h-4 w-4 text-red-500" />
      case "humidity":
        return <Droplets className="h-4 w-4 text-blue-500" />
      case "soil":
        return <Leaf className="h-4 w-4 text-amber-500" />
      case "light":
        return <Sun className="h-4 w-4 text-yellow-500" />
    }
  }

  const getColor = () => {
    switch (type) {
      case "temperature":
        return "border-red-200 bg-red-50 text-red-900 dark:border-red-800 dark:bg-red-950 dark:text-red-100"
      case "humidity":
        return "border-blue-200 bg-blue-50 text-blue-900 dark:border-blue-800 dark:bg-blue-950 dark:text-blue-100"
      case "soil":
        return "border-amber-200 bg-amber-50 text-amber-900 dark:border-amber-800 dark:bg-amber-950 dark:text-amber-100"
      case "light":
        return "border-yellow-200 bg-yellow-50 text-yellow-900 dark:border-yellow-800 dark:bg-yellow-950 dark:text-yellow-100"
    }
  }

  if (enhanced) {
    return (
      <div className={cn("rounded-lg border p-3", getColor())}>
        <div className="flex items-start gap-3">
          <div className="rounded-full p-1 bg-white dark:bg-black/20">{getIcon()}</div>
          <div>
            <h5 className="font-medium">
              {type === "temperature" && "Temperature Alert"}
              {type === "humidity" && "Humidity Alert"}
              {type === "soil" && "Soil Moisture Alert"}
              {type === "light" && "Light Intensity Alert"}
            </h5>
            <p className="text-sm">{message}</p>
          </div>
        </div>
      </div>
    )
  }

  return (
    <Alert variant="destructive" className="mt-2">
      <AlertCircle className="h-4 w-4" />
      <AlertTitle>Action Required</AlertTitle>
      <AlertDescription>{message}</AlertDescription>
    </Alert>
  )
}

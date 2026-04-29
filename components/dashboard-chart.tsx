"use client"

import { useEffect, useState } from "react"
import { Line } from "react-chartjs-2"
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler,
  type ChartData,
  type ChartOptions,
  type ChartDataset,
} from "chart.js"
import { getSensorLogs, type SensorType } from "@/lib/backend"

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend, Filler)

interface DashboardChartProps {
  type: SensorType
  enhanced?: boolean
}

const chartMeta: Record<
  SensorType,
  {
    label: string
    borderColor: string
    backgroundColor: string
    optimalMin: number
    optimalMax: number
  }
> = {
  temperature: {
    label: "Temperature (degC)",
    borderColor: "rgb(239, 68, 68)",
    backgroundColor: "rgba(239, 68, 68, 0.1)",
    optimalMin: 20,
    optimalMax: 30,
  },
  humidity: {
    label: "Humidity (%)",
    borderColor: "rgb(59, 130, 246)",
    backgroundColor: "rgba(59, 130, 246, 0.1)",
    optimalMin: 40,
    optimalMax: 70,
  },
  soil: {
    label: "Soil Moisture (%)",
    borderColor: "rgb(245, 158, 11)",
    backgroundColor: "rgba(245, 158, 11, 0.1)",
    optimalMin: 40,
    optimalMax: 70,
  },
  light: {
    label: "Light Intensity (lux)",
    borderColor: "rgb(234, 179, 8)",
    backgroundColor: "rgba(234, 179, 8, 0.1)",
    optimalMin: 500,
    optimalMax: 1000,
  },
}

export default function DashboardChart({ type, enhanced = false }: DashboardChartProps) {
  const [chartData, setChartData] = useState<ChartData<"line">>({
    datasets: [],
  })

  useEffect(() => {
    let ignore = false

    const fetchData = async () => {
      try {
        const logs = await getSensorLogs(type)
        if (ignore) return

        const meta = chartMeta[type]
        const labels = logs.map((log) =>
          new Date(log.created_at).toLocaleTimeString("id-ID", {
            hour: "2-digit",
            minute: "2-digit",
          }),
        )
        const data = logs.map((log) => log.value)

        const datasets: ChartDataset<"line">[] = [
          {
            label: meta.label,
            data,
            borderColor: meta.borderColor,
            backgroundColor: meta.backgroundColor,
            fill: true,
            tension: 0.4,
            borderWidth: 2,
            pointRadius: enhanced ? 3 : 1,
            pointHoverRadius: 5,
          },
        ]

        if (enhanced) {
          datasets.push(
            {
              label: "Optimal Min",
              data: Array(data.length).fill(meta.optimalMin),
              borderColor: "rgba(75, 192, 192, 0.5)",
              borderWidth: 1,
              borderDash: [5, 5],
              fill: false,
              pointRadius: 0,
              tension: 0,
            },
            {
              label: "Optimal Max",
              data: Array(data.length).fill(meta.optimalMax),
              borderColor: "rgba(75, 192, 192, 0.5)",
              borderWidth: 1,
              borderDash: [5, 5],
              fill: "-1",
              backgroundColor: "rgba(75, 192, 192, 0.1)",
              pointRadius: 0,
              tension: 0,
            },
          )
        }

        setChartData({ labels, datasets })
      } catch (error) {
        console.error("Error fetching chart data:", error)
        if (!ignore) setChartData({ datasets: [] })
      }
    }

    fetchData()

    const intervalId = setInterval(fetchData, 60000)

    return () => {
      ignore = true
      clearInterval(intervalId)
    }
  }, [type, enhanced])

  const options: ChartOptions<"line"> = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: enhanced,
        position: "top",
      },
      tooltip: {
        mode: "index",
        intersect: false,
        backgroundColor: "rgba(0, 0, 0, 0.7)",
        titleColor: "white",
        bodyColor: "white",
        borderColor: "rgba(255, 255, 255, 0.2)",
        borderWidth: 1,
      },
    },
    scales: {
      y: {
        beginAtZero: false,
        grid: {
          color: "rgba(0, 0, 0, 0.05)",
        },
      },
      x: {
        grid: {
          display: false,
        },
      },
    },
    interaction: {
      mode: "nearest",
      axis: "x",
      intersect: false,
    },
  }

  return (
    <div className={enhanced ? "h-[350px] w-full" : "h-[300px] w-full"}>
      {chartData.datasets.length > 0 ? (
        <Line options={options} data={chartData} />
      ) : (
        <div className="flex h-full items-center justify-center">
          <div className="animate-pulse flex space-x-2">
            <div className="h-2 w-2 bg-muted-foreground rounded-full"></div>
            <div className="h-2 w-2 bg-muted-foreground rounded-full"></div>
            <div className="h-2 w-2 bg-muted-foreground rounded-full"></div>
          </div>
        </div>
      )}
    </div>
  )
}

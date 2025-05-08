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
} from "chart.js"

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend, Filler)

interface DashboardChartProps {
  type: "temperature" | "humidity" | "soil" | "light"
  enhanced?: boolean
}

export default function DashboardChart({ type, enhanced = false }: DashboardChartProps) {
  const [chartData, setChartData] = useState<ChartData<"line">>({
    datasets: [],
  })

  useEffect(() => {
    // This would be replaced with actual API calls to MainFlux
    const fetchData = async () => {
      // Simulate API call
      await new Promise((resolve) => setTimeout(resolve, 500))

      const labels = Array.from({ length: 24 }, (_, i) => `${i}:00`)

      let data: number[] = []
      let borderColor = ""
      let backgroundColor = ""
      let label = ""
      let optimalMin: number[] = []
      let optimalMax: number[] = []

      switch (type) {
        case "temperature":
          // Simulate temperature data (20-35°C)
          data = [24, 23, 22, 21, 20, 21, 23, 25, 27, 29, 31, 32, 33, 32, 31, 30, 29, 28, 27, 26, 25, 24, 23, 22]
          borderColor = "rgb(239, 68, 68)"
          backgroundColor = "rgba(239, 68, 68, 0.1)"
          label = "Temperature (°C)"
          optimalMin = Array(24).fill(20)
          optimalMax = Array(24).fill(30)
          break
        case "humidity":
          // Simulate humidity data (30-70%)
          data = [45, 46, 48, 50, 52, 55, 57, 56, 54, 52, 50, 48, 46, 44, 42, 40, 42, 44, 46, 48, 50, 48, 46, 45]
          borderColor = "rgb(59, 130, 246)"
          backgroundColor = "rgba(59, 130, 246, 0.1)"
          label = "Humidity (%)"
          optimalMin = Array(24).fill(40)
          optimalMax = Array(24).fill(70)
          break
        case "soil":
          // Simulate soil moisture data (20-60%)
          data = [45, 44, 43, 42, 41, 40, 39, 38, 37, 36, 35, 34, 33, 32, 31, 30, 29, 28, 27, 26, 25, 24, 23, 22]
          borderColor = "rgb(245, 158, 11)"
          backgroundColor = "rgba(245, 158, 11, 0.1)"
          label = "Soil Moisture (%)"
          optimalMin = Array(24).fill(40)
          optimalMax = Array(24).fill(70)
          break
        case "light":
          // Simulate light intensity data (200-1000 lux)
          data = [
            200, 250, 300, 400, 500, 600, 700, 800, 900, 950, 1000, 950, 900, 850, 800, 750, 700, 650, 600, 500, 400,
            300, 250, 200,
          ]
          borderColor = "rgb(234, 179, 8)"
          backgroundColor = "rgba(234, 179, 8, 0.1)"
          label = "Light Intensity (lux)"
          optimalMin = Array(24).fill(500)
          optimalMax = Array(24).fill(1000)
          break
      }

      const datasets = [
        {
          label,
          data,
          borderColor,
          backgroundColor,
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
            data: optimalMin,
            borderColor: "rgba(75, 192, 192, 0.5)",
            borderWidth: 1,
            borderDash: [5, 5],
            fill: false,
            pointRadius: 0,
            tension: 0,
          },
          {
            label: "Optimal Max",
            data: optimalMax,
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

      setChartData({
        labels,
        datasets,
      })
    }

    fetchData()

    // Set up interval to refresh data every minute
    const intervalId = setInterval(() => {
      fetchData()
    }, 60000)

    return () => clearInterval(intervalId)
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

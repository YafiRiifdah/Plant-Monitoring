"use client"

import { useEffect, useState } from "react"
import { Bar, Line } from "react-chartjs-2"
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
  Filler,
} from "chart.js"

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, BarElement, Title, Tooltip, Legend, Filler)

interface LineChartProps {
  parameter?: "temperature" | "humidity" | "soil" | "light"
}

export function LineChart({ parameter }: LineChartProps) {
  const [chartData, setChartData] = useState<any>({
    datasets: [],
  })
  const [loading, setLoading] = useState(true)
  const [isDarkMode, setIsDarkMode] = useState(false)

  useEffect(() => {
    // Check if dark mode is active
    setIsDarkMode(document.documentElement.classList.contains("dark"))

    const darkModeObserver = new MutationObserver((mutations) => {
      mutations.forEach((mutation) => {
        if (mutation.attributeName === "class") {
          setIsDarkMode(document.documentElement.classList.contains("dark"))
        }
      })
    })

    darkModeObserver.observe(document.documentElement, { attributes: true })

    return () => darkModeObserver.disconnect()
  }, [])

  useEffect(() => {
    // This would be replaced with actual API calls
    const fetchData = async () => {
      setLoading(true)
      // Simulate API call
      await new Promise((resolve) => setTimeout(resolve, 500))

      const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]

      if (parameter) {
        // Single parameter chart
        let data: number[] = []
        let borderColor = ""
        let backgroundColor = ""
        let label = ""

        switch (parameter) {
          case "temperature":
            data = [24, 25, 27, 28, 32, 30, 26]
            borderColor = isDarkMode ? "rgb(0, 255, 200)" : "rgb(239, 68, 68)"
            backgroundColor = isDarkMode ? "rgba(0, 255, 200, 0.1)" : "rgba(239, 68, 68, 0.1)"
            label = "Temperature (°C)"
            break
          case "humidity":
            data = [45, 48, 50, 52, 48, 46, 45]
            borderColor = isDarkMode ? "rgb(0, 200, 255)" : "rgb(59, 130, 246)"
            backgroundColor = isDarkMode ? "rgba(0, 200, 255, 0.1)" : "rgba(59, 130, 246, 0.1)"
            label = "Humidity (%)"
            break
          case "soil":
            data = [45, 42, 38, 35, 32, 30, 28]
            borderColor = isDarkMode ? "rgb(255, 100, 255)" : "rgb(245, 158, 11)"
            backgroundColor = isDarkMode ? "rgba(255, 100, 255, 0.1)" : "rgba(245, 158, 11, 0.1)"
            label = "Soil Moisture (%)"
            break
          case "light":
            data = [600, 650, 700, 750, 800, 700, 650]
            borderColor = isDarkMode ? "rgb(255, 255, 0)" : "rgb(234, 179, 8)"
            backgroundColor = isDarkMode ? "rgba(255, 255, 0, 0.1)" : "rgba(234, 179, 8, 0.1)"
            label = "Light Intensity (lux)"
            break
        }

        setChartData({
          labels: days,
          datasets: [
            {
              label,
              data,
              borderColor,
              backgroundColor,
              fill: true,
              tension: 0.4,
              borderWidth: 2,
              pointRadius: 3,
              pointHoverRadius: 5,
            },
          ],
        })
      } else {
        // Overview chart with all parameters
        setChartData({
          labels: days,
          datasets: [
            {
              label: "Temperature (°C)",
              data: [24, 25, 27, 28, 32, 30, 26],
              borderColor: isDarkMode ? "rgb(0, 255, 200)" : "rgb(239, 68, 68)",
              backgroundColor: "rgba(0, 0, 0, 0)",
              borderWidth: 2,
              tension: 0.4,
              pointRadius: 3,
            },
            {
              label: "Humidity (%)",
              data: [45, 48, 50, 52, 48, 46, 45],
              borderColor: isDarkMode ? "rgb(0, 200, 255)" : "rgb(59, 130, 246)",
              backgroundColor: "rgba(0, 0, 0, 0)",
              borderWidth: 2,
              tension: 0.4,
              pointRadius: 3,
            },
            {
              label: "Soil Moisture (%)",
              data: [45, 42, 38, 35, 32, 30, 28],
              borderColor: isDarkMode ? "rgb(255, 100, 255)" : "rgb(245, 158, 11)",
              backgroundColor: "rgba(0, 0, 0, 0)",
              borderWidth: 2,
              tension: 0.4,
              pointRadius: 3,
            },
            {
              label: "Light (lux/10)",
              data: [60, 65, 70, 75, 80, 70, 65],
              borderColor: isDarkMode ? "rgb(255, 255, 0)" : "rgb(234, 179, 8)",
              backgroundColor: "rgba(0, 0, 0, 0)",
              borderWidth: 2,
              tension: 0.4,
              pointRadius: 3,
            },
          ],
        })
      }
      setLoading(false)
    }

    fetchData()
  }, [parameter, isDarkMode])

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: "top" as const,
        display: typeof window !== "undefined" ? window.innerWidth > 640 : true, // Only show legend on larger screens
        labels: {
          boxWidth: 10,
          padding: 10,
          font: {
            size: 11,
          },
          color: isDarkMode ? "rgba(255, 255, 255, 0.8)" : undefined,
        },
      },
      tooltip: {
        mode: "index" as const,
        intersect: false,
        titleFont: {
          size: 10,
        },
        bodyFont: {
          size: 10,
        },
        padding: 6,
        backgroundColor: isDarkMode ? "rgba(20, 25, 40, 0.9)" : undefined,
        borderColor: isDarkMode ? "rgba(0, 255, 200, 0.3)" : undefined,
        borderWidth: isDarkMode ? 1 : 0,
        boxShadow: isDarkMode ? "0 0 10px rgba(0, 255, 200, 0.2)" : undefined,
      },
    },
    scales: {
      y: {
        beginAtZero: false,
        ticks: {
          font: {
            size: 10,
          },
          color: isDarkMode ? "rgba(255, 255, 255, 0.6)" : undefined,
        },
        grid: {
          display: typeof window !== "undefined" ? window.innerWidth > 640 : true, // Only show grid on larger screens
          color: isDarkMode ? "rgba(255, 255, 255, 0.1)" : undefined,
        },
      },
      x: {
        ticks: {
          font: {
            size: 10,
          },
          maxRotation: 0,
          minRotation: 0,
          color: isDarkMode ? "rgba(255, 255, 255, 0.6)" : undefined,
        },
        grid: {
          display: false,
        },
      },
    },
    interaction: {
      mode: "nearest" as const,
      axis: "x" as const,
      intersect: false,
    },
  }

  return loading ? (
    <div className="flex h-full items-center justify-center">
      <div className="animate-pulse flex space-x-2">
        <div className="h-2 w-2 bg-muted-foreground rounded-full"></div>
        <div className="h-2 w-2 bg-muted-foreground rounded-full"></div>
        <div className="h-2 w-2 bg-muted-foreground rounded-full"></div>
      </div>
    </div>
  ) : (
    <Line options={options} data={chartData} />
  )
}

export function BarChart() {
  const [chartData, setChartData] = useState<any>({
    datasets: [],
  })
  const [loading, setLoading] = useState(true)
  const [isDarkMode, setIsDarkMode] = useState(false)

  useEffect(() => {
    // Check if dark mode is active
    setIsDarkMode(document.documentElement.classList.contains("dark"))

    const darkModeObserver = new MutationObserver((mutations) => {
      mutations.forEach((mutation) => {
        if (mutation.attributeName === "class") {
          setIsDarkMode(document.documentElement.classList.contains("dark"))
        }
      })
    })

    darkModeObserver.observe(document.documentElement, { attributes: true })

    return () => darkModeObserver.disconnect()
  }, [])

  useEffect(() => {
    // This would be replaced with actual API calls
    const fetchData = async () => {
      setLoading(true)
      // Simulate API call
      await new Promise((resolve) => setTimeout(resolve, 500))

      setChartData({
        labels: ["Temp", "Humidity", "Soil", "Light"],
        datasets: [
          {
            label: "Critical Alerts",
            data: [5, 1, 8, 2],
            backgroundColor: isDarkMode ? "rgba(255, 50, 100, 0.8)" : "rgba(239, 68, 68, 0.8)",
          },
          {
            label: "Warning Alerts",
            data: [12, 6, 15, 7],
            backgroundColor: isDarkMode ? "rgba(255, 200, 0, 0.8)" : "rgba(245, 158, 11, 0.8)",
          },
        ],
      })
      setLoading(false)
    }

    fetchData()
  }, [isDarkMode])

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: "top" as const,
        display: typeof window !== "undefined" ? window.innerWidth > 640 : true, // Only show legend on larger screens
        labels: {
          boxWidth: 10,
          padding: 10,
          font: {
            size: 11,
          },
          color: isDarkMode ? "rgba(255, 255, 255, 0.8)" : undefined,
        },
      },
      tooltip: {
        titleFont: {
          size: 10,
        },
        bodyFont: {
          size: 10,
        },
        padding: 6,
        backgroundColor: isDarkMode ? "rgba(20, 25, 40, 0.9)" : undefined,
        borderColor: isDarkMode ? "rgba(0, 255, 200, 0.3)" : undefined,
        borderWidth: isDarkMode ? 1 : 0,
      },
    },
    scales: {
      y: {
        beginAtZero: true,
        title: {
          display: typeof window !== "undefined" ? window.innerWidth > 640 : true, // Only show title on larger screens
          text: "Number of Alerts",
          font: {
            size: 10,
          },
          color: isDarkMode ? "rgba(255, 255, 255, 0.8)" : undefined,
        },
        ticks: {
          font: {
            size: 10,
          },
          color: isDarkMode ? "rgba(255, 255, 255, 0.6)" : undefined,
        },
        grid: {
          display: typeof window !== "undefined" ? window.innerWidth > 640 : true, // Only show grid on larger screens
          color: isDarkMode ? "rgba(255, 255, 255, 0.1)" : undefined,
        },
      },
      x: {
        title: {
          display: typeof window !== "undefined" ? window.innerWidth > 640 : true, // Only show title on larger screens
          text: "Sensor Type",
          font: {
            size: 10,
          },
          color: isDarkMode ? "rgba(255, 255, 255, 0.8)" : undefined,
        },
        ticks: {
          font: {
            size: 9,
          },
          color: isDarkMode ? "rgba(255, 255, 255, 0.6)" : undefined,
        },
        grid: {
          display: false,
        },
      },
    },
  }

  return loading ? (
    <div className="flex h-full items-center justify-center">
      <div className="animate-pulse flex space-x-2">
        <div className="h-2 w-2 bg-muted-foreground rounded-full"></div>
        <div className="h-2 w-2 bg-muted-foreground rounded-full"></div>
        <div className="h-2 w-2 bg-muted-foreground rounded-full"></div>
      </div>
    </div>
  ) : (
    <Bar options={options} data={chartData} />
  )
}

"use client"

import { type Dispatch, type SetStateAction, useEffect, useState } from "react"
import { Thermometer, Droplets, Gauge, Sun } from "lucide-react"
import SensorStatusOverview from "@/components/sensor-status-overview"
import SensorControlCard from "@/components/sensor-control-card"
import { toast } from "sonner"
import {
  getInitialState,
  getSensorLogs,
  updateSensorThreshold,
  type ControlMode,
  type SensorConfig,
  type SensorType,
} from "@/lib/backend"
import { useRealtimeSensors } from "@/hooks/use-realtime-sensors"
import { getSensorStatus } from "@/lib/sensor-alert"

interface SensorState {
  isActive: boolean
  mode: "auto" | "manual"
  currentValue: number
  minThreshold?: number
  maxThreshold?: number
  samplingRate?: number
}

export default function SensorControlPage() {
  const { sensors: realtimeSensors } = useRealtimeSensors()
  const [temperatureSensor, setTemperatureSensor] = useState<SensorState>({
    isActive: true,
    mode: "auto",
    currentValue: 32,
    minThreshold: 20,
    maxThreshold: 35,
    samplingRate: 30,
  })

  const [humiditySensor, setHumiditySensor] = useState<SensorState>({
    isActive: true,
    mode: "auto",
    currentValue: 45,
    minThreshold: 40,
    maxThreshold: 70,
    samplingRate: 30,
  })

  const [soilMoistureSensor, setSoilMoistureSensor] = useState<SensorState>({
    isActive: true,
    mode: "auto",
    currentValue: 28,
    minThreshold: 30,
    maxThreshold: 60,
    samplingRate: 60,
  })

  const [lightSensor, setLightSensor] = useState<SensorState>({
    isActive: true,
    mode: "auto",
    currentValue: 850,
    minThreshold: 400,
    maxThreshold: 1000,
    samplingRate: 30,
  })

  useEffect(() => {
    const loadSensorState = async () => {
      try {
        const [initialState, temperatureLogs, humidityLogs, soilLogs, lightLogs] = await Promise.all([
          getInitialState(),
          getSensorLogs("temperature"),
          getSensorLogs("humidity"),
          getSensorLogs("soil"),
          getSensorLogs("light"),
        ])

        const configs = new Map(initialState.configs.map((config) => [config.id, config]))

        applySensorConfig(configs.get("temperature"), setTemperatureSensor)
        applySensorConfig(configs.get("humidity"), setHumiditySensor)
        applySensorConfig(configs.get("soil"), setSoilMoistureSensor)
        applySensorConfig(configs.get("light"), setLightSensor)

        applyLatestValue(temperatureLogs, setTemperatureSensor)
        applyLatestValue(humidityLogs, setHumiditySensor)
        applyLatestValue(soilLogs, setSoilMoistureSensor)
        applyLatestValue(lightLogs, setLightSensor)
      } catch (error) {
        console.error("Error loading sensor state:", error)
        toast.error("Failed to load sensor state")
      }
    }

    loadSensorState()
  }, [])

  useEffect(() => {
    if (realtimeSensors.temperature) {
      applyRealtimeValue(realtimeSensors.temperature.value, setTemperatureSensor)
    }
    if (realtimeSensors.humidity) {
      applyRealtimeValue(realtimeSensors.humidity.value, setHumiditySensor)
    }
    if (realtimeSensors.soil) {
      applyRealtimeValue(realtimeSensors.soil.value, setSoilMoistureSensor)
    }
    if (realtimeSensors.light) {
      applyRealtimeValue(realtimeSensors.light.value, setLightSensor)
    }
  }, [realtimeSensors])

  const applySensorConfig = (
    config: SensorConfig | undefined,
    setState: Dispatch<SetStateAction<SensorState>>,
  ) => {
    if (!config) return

    setState((current) => ({
      ...current,
      isActive: config.is_active,
      mode: config.mode ?? current.mode,
      minThreshold: config.min_threshold,
      maxThreshold: config.max_threshold,
    }))
  }

  const applyLatestValue = (
    logs: { value: number }[],
    setState: Dispatch<SetStateAction<SensorState>>,
  ) => {
    const latest = logs.at(-1)
    if (!latest) return

    setState((current) => ({
      ...current,
      currentValue: latest.value,
    }))
  }

  const applyRealtimeValue = (
    value: number,
    setState: Dispatch<SetStateAction<SensorState>>,
  ) => {
    setState((current) => ({
      ...current,
      currentValue: value,
    }))
  }

  const saveSensorConfig = async (id: SensorType, state: SensorState) => {
    await updateSensorThreshold(id, {
      min_threshold: state.minThreshold ?? 0,
      max_threshold: state.maxThreshold ?? 0,
      is_active: state.isActive,
      mode: state.mode,
    })
  }

  const toggleSensor = async (
    id: SensorType,
    currentState: SensorState,
    setState: (state: SensorState) => void
  ) => {
    const nextState = { ...currentState, isActive: !currentState.isActive }
    setState(nextState)

    try {
      await saveSensorConfig(id, nextState)
    } catch (error) {
      console.error(`Error updating ${id} sensor:`, error)
      setState(currentState)
      toast.error(error instanceof Error ? error.message : `Failed to update ${id} sensor`)
    }
  }

  const toggleMode = async (
    id: SensorType,
    currentState: SensorState,
    setState: (state: SensorState) => void
  ) => {
    const nextState = {
      ...currentState,
      mode: (currentState.mode === "auto" ? "manual" : "auto") as ControlMode,
    }
    setState(nextState)

    try {
      await saveSensorConfig(id, nextState)
    } catch (error) {
      console.error(`Error updating ${id} mode:`, error)
      setState(currentState)
      toast.error(error instanceof Error ? error.message : `Failed to update ${id} mode`)
    }
  }

  const updateThreshold = async (
    id: SensorType,
    type: "min" | "max",
    value: number,
    currentState: SensorState,
    setState: (state: SensorState) => void
  ) => {
    const nextState = {
      ...currentState,
      [type === "min" ? "minThreshold" : "maxThreshold"]: value,
    }
    setState(nextState)

    try {
      await saveSensorConfig(id, nextState)
    } catch (error) {
      console.error(`Error updating ${id} threshold:`, error)
      setState(currentState)
      toast.error(error instanceof Error ? error.message : `Failed to update ${id} threshold`)
    }
  }

  const updateSamplingRate = (
    value: number,
    currentState: SensorState,
    setState: (state: SensorState) => void
  ) => {
    setState({ ...currentState, samplingRate: value })
  }

  const calibrateSensor = (sensorName: string) => {
    toast.success("Calibration Started", {
      description: `${sensorName} calibration in progress...`,
    })
    // Simulasi kalibrasi
    setTimeout(() => {
      toast.success("Calibration Complete", {
        description: `${sensorName} has been successfully calibrated.`,
      })
    }, 2000)
  }

  return (
    <div className="flex flex-col w-full">
      <div className="flex flex-col gap-4 p-4 md:p-6">
        <div className="flex flex-col gap-2">
          <h1 className="text-2xl md:text-3xl font-bold tracking-tight">
            Sensor Control
          </h1>
          <p className="text-sm md:text-base text-muted-foreground">
            Monitor and configure all greenhouse sensors and thresholds.
          </p>
        </div>

        {/* Sensor Overview */}
        <div className="grid gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-4">
          <SensorStatusOverview
            name="Temperature"
            mode={temperatureSensor.mode}
            isActive={temperatureSensor.isActive}
            currentValue={temperatureSensor.currentValue}
            unit="°C"
            icon={Thermometer}
            iconBgColor="bg-red-100 dark:bg-red-900"
            iconColor="text-red-500"
            status={getSensorStatus(
              temperatureSensor.currentValue,
              temperatureSensor.minThreshold ?? 0,
              temperatureSensor.maxThreshold ?? 0
            )}
          />
          <SensorStatusOverview
            name="Humidity"
            mode={humiditySensor.mode}
            isActive={humiditySensor.isActive}
            currentValue={humiditySensor.currentValue}
            unit="%"
            icon={Droplets}
            iconBgColor="bg-blue-100 dark:bg-blue-900"
            iconColor="text-blue-500"
            status={getSensorStatus(
              humiditySensor.currentValue,
              humiditySensor.minThreshold ?? 0,
              humiditySensor.maxThreshold ?? 0
            )}
          />
          <SensorStatusOverview
            name="Soil Moisture"
            mode={soilMoistureSensor.mode}
            isActive={soilMoistureSensor.isActive}
            currentValue={soilMoistureSensor.currentValue}
            unit="%"
            icon={Gauge}
            iconBgColor="bg-amber-100 dark:bg-amber-900"
            iconColor="text-amber-500"
            status={getSensorStatus(
              soilMoistureSensor.currentValue,
              soilMoistureSensor.minThreshold ?? 0,
              soilMoistureSensor.maxThreshold ?? 0
            )}
          />
          <SensorStatusOverview
            name="Light Intensity"
            mode={lightSensor.mode}
            isActive={lightSensor.isActive}
            currentValue={lightSensor.currentValue}
            unit="lux"
            icon={Sun}
            iconBgColor="bg-yellow-100 dark:bg-yellow-900"
            iconColor="text-yellow-500"
            status={getSensorStatus(
              lightSensor.currentValue,
              lightSensor.minThreshold ?? 0,
              lightSensor.maxThreshold ?? 0
            )}
          />
        </div>

        {/* Sensor Configuration */}
        <div className="grid gap-4 grid-cols-1 lg:grid-cols-2">
          <SensorControlCard
            title="Temperature Sensor"
            description="Configure temperature monitoring"
            icon={Thermometer}
            iconColor="text-red-500"
            unit="°C"
            state={temperatureSensor}
            onToggle={() => toggleSensor("temperature", temperatureSensor, setTemperatureSensor)}
            onModeChange={() => toggleMode("temperature", temperatureSensor, setTemperatureSensor)}
            onThresholdChange={(type, value) =>
              updateThreshold("temperature", type, value, temperatureSensor, setTemperatureSensor)
            }
            onSamplingRateChange={(value) =>
              updateSamplingRate(value, temperatureSensor, setTemperatureSensor)
            }
            onCalibrate={() => calibrateSensor("Temperature Sensor")}
          />

          <SensorControlCard
            title="Humidity Sensor"
            description="Configure humidity monitoring"
            icon={Droplets}
            iconColor="text-blue-500"
            unit="%"
            state={humiditySensor}
            onToggle={() => toggleSensor("humidity", humiditySensor, setHumiditySensor)}
            onModeChange={() => toggleMode("humidity", humiditySensor, setHumiditySensor)}
            onThresholdChange={(type, value) =>
              updateThreshold("humidity", type, value, humiditySensor, setHumiditySensor)
            }
            onSamplingRateChange={(value) =>
              updateSamplingRate(value, humiditySensor, setHumiditySensor)
            }
            onCalibrate={() => calibrateSensor("Humidity Sensor")}
          />

          <SensorControlCard
            title="Soil Moisture Sensor"
            description="Configure soil moisture monitoring"
            icon={Gauge}
            iconColor="text-amber-500"
            unit="%"
            state={soilMoistureSensor}
            onToggle={() => toggleSensor("soil", soilMoistureSensor, setSoilMoistureSensor)}
            onModeChange={() => toggleMode("soil", soilMoistureSensor, setSoilMoistureSensor)}
            onThresholdChange={(type, value) =>
              updateThreshold("soil", type, value, soilMoistureSensor, setSoilMoistureSensor)
            }
            onSamplingRateChange={(value) =>
              updateSamplingRate(value, soilMoistureSensor, setSoilMoistureSensor)
            }
            onCalibrate={() => calibrateSensor("Soil Moisture Sensor")}
          />

          <SensorControlCard
            title="Light Sensor"
            description="Configure light intensity monitoring"
            icon={Sun}
            iconColor="text-yellow-500"
            unit="lux"
            state={lightSensor}
            onToggle={() => toggleSensor("light", lightSensor, setLightSensor)}
            onModeChange={() => toggleMode("light", lightSensor, setLightSensor)}
            onThresholdChange={(type, value) =>
              updateThreshold("light", type, value, lightSensor, setLightSensor)
            }
            onSamplingRateChange={(value) =>
              updateSamplingRate(value, lightSensor, setLightSensor)
            }
            onCalibrate={() => calibrateSensor("Light Sensor")}
          />
        </div>
      </div>
    </div>
  )
}

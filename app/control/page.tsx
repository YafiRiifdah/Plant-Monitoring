"use client"

import { useState } from "react"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Droplets, Fan, Sun, Zap } from "lucide-react"
import DeviceStatusOverview from "@/components/device-status-overview"
import DeviceControlCard from "@/components/device-control-card"
import AutomationRules from "@/components/automation-rules"
import SystemStatistics from "@/components/system-statistics"

interface ControlState {
  isOn: boolean
  mode: "auto" | "manual"
  value?: number
}

interface AutomationRule {
  id: string
  title: string
  description: string
  enabled: boolean
}

export default function ControlPage() {
  const [waterPump, setWaterPump] = useState<ControlState>({
    isOn: false,
    mode: "auto",
    value: 30,
  })

  const [coolingFan, setCoolingFan] = useState<ControlState>({
    isOn: true,
    mode: "auto",
    value: 60,
  })

  const [shadingSystem, setShadingSystem] = useState<ControlState>({
    isOn: false,
    mode: "auto",
    value: 80,
  })

  const [lightingSystem, setLightingSystem] = useState<ControlState>({
    isOn: true,
    mode: "manual",
    value: 100,
  })

  const [automationRules, setAutomationRules] = useState<AutomationRule[]>([
    {
      id: "irrigation",
      title: "Auto Irrigation",
      description: "Activate water pump when soil moisture drops below 30%",
      enabled: true,
    },
    {
      id: "temperature",
      title: "Temperature Control",
      description: "Start cooling fan when temperature exceeds 30°C",
      enabled: true,
    },
    {
      id: "light",
      title: "Light Management",
      description: "Deploy shade when light intensity exceeds 900 lux",
      enabled: false,
    },
    {
      id: "night",
      title: "Night Lighting",
      description: "Turn on lights from 6 PM to 10 PM daily",
      enabled: true,
    },
  ])

  const toggleDevice = (
    currentState: ControlState,
    setState: (state: ControlState) => void
  ) => {
    setState({ ...currentState, isOn: !currentState.isOn })
  }

  const toggleMode = (
    currentState: ControlState,
    setState: (state: ControlState) => void
  ) => {
    setState({
      ...currentState,
      mode: currentState.mode === "auto" ? "manual" : "auto",
    })
  }

  const updateValue = (
    value: number[],
    currentState: ControlState,
    setState: (state: ControlState) => void
  ) => {
    setState({ ...currentState, value: value[0] })
  }

  const toggleAutomationRule = (id: string) => {
    setAutomationRules((rules) =>
      rules.map((rule) =>
        rule.id === id ? { ...rule, enabled: !rule.enabled } : rule
      )
    )
  }

  return (
    <div className="flex flex-col w-full">
      <div className="flex flex-col gap-4 p-4 md:p-6">
        <div className="flex flex-col gap-2">
          <h1 className="text-2xl md:text-3xl font-bold tracking-tight">Control Center</h1>
          <p className="text-sm md:text-base text-muted-foreground">
            Manage and control all greenhouse systems and automation.
          </p>
        </div>

        {/* System Overview */}
        <div className="grid gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-4">
          <DeviceStatusOverview
            name="Water Pump"
            mode={waterPump.mode}
            isOn={waterPump.isOn}
            icon={Droplets}
            iconBgColor="bg-blue-100 dark:bg-blue-900"
            iconColor="text-blue-500"
          />
          <DeviceStatusOverview
            name="Cooling Fan"
            mode={coolingFan.mode}
            isOn={coolingFan.isOn}
            icon={Fan}
            iconBgColor="bg-purple-100 dark:bg-purple-900"
            iconColor="text-purple-500"
          />
          <DeviceStatusOverview
            name="Shading"
            mode={shadingSystem.mode}
            isOn={shadingSystem.isOn}
            icon={Sun}
            iconBgColor="bg-amber-100 dark:bg-amber-900"
            iconColor="text-amber-500"
          />
          <DeviceStatusOverview
            name="Lighting"
            mode={lightingSystem.mode}
            isOn={lightingSystem.isOn}
            icon={Zap}
            iconBgColor="bg-yellow-100 dark:bg-yellow-900"
            iconColor="text-yellow-500"
          />
        </div>

        {/* Control Panels */}
        <Tabs defaultValue="devices" className="w-full">
          <div className="flex justify-center mb-4">
            <TabsList className="grid w-full max-w-md grid-cols-2">
              <TabsTrigger value="devices">Device Control</TabsTrigger>
              <TabsTrigger value="automation">Automation</TabsTrigger>
            </TabsList>
          </div>

          <TabsContent value="devices" className="mt-4">
            <div className="grid gap-4 grid-cols-1 lg:grid-cols-2">
              <DeviceControlCard
                title="Water Pump"
                description="Control irrigation system"
                icon={Droplets}
                iconColor="text-blue-500"
                state={waterPump}
                onToggle={() => toggleDevice(waterPump, setWaterPump)}
                onModeChange={() => toggleMode(waterPump, setWaterPump)}
                onValueChange={(value) => updateValue(value, waterPump, setWaterPump)}
                valueLabel="Flow Rate"
                statusInfo={{
                  currentStatus: waterPump.isOn ? "Active" : "Standby",
                  additionalInfo: { label: "Soil Moisture", value: "28%" },
                }}
              />

              <DeviceControlCard
                title="Cooling Fan"
                description="Control ventilation system"
                icon={Fan}
                iconColor="text-purple-500"
                state={coolingFan}
                onToggle={() => toggleDevice(coolingFan, setCoolingFan)}
                onModeChange={() => toggleMode(coolingFan, setCoolingFan)}
                onValueChange={(value) => updateValue(value, coolingFan, setCoolingFan)}
                valueLabel="Fan Speed"
                statusInfo={{
                  currentStatus: coolingFan.isOn ? "Running" : "Stopped",
                  additionalInfo: { label: "Temperature", value: "32°C" },
                }}
              />

              <DeviceControlCard
                title="Shading System"
                description="Control shade deployment"
                icon={Sun}
                iconColor="text-amber-500"
                state={shadingSystem}
                onToggle={() => toggleDevice(shadingSystem, setShadingSystem)}
                onModeChange={() => toggleMode(shadingSystem, setShadingSystem)}
                onValueChange={(value) => updateValue(value, shadingSystem, setShadingSystem)}
                valueLabel="Shade Coverage"
                statusInfo={{
                  currentStatus: shadingSystem.isOn ? "Deployed" : "Retracted",
                  additionalInfo: { label: "Light Intensity", value: "850 lux" },
                }}
              />

              <DeviceControlCard
                title="Lighting System"
                description="Control supplemental lighting"
                icon={Zap}
                iconColor="text-yellow-500"
                state={lightingSystem}
                onToggle={() => toggleDevice(lightingSystem, setLightingSystem)}
                onModeChange={() => toggleMode(lightingSystem, setLightingSystem)}
                onValueChange={(value) => updateValue(value, lightingSystem, setLightingSystem)}
                valueLabel="Brightness"
                statusInfo={{
                  currentStatus: lightingSystem.isOn ? "On" : "Off",
                  additionalInfo: {
                    label: "Power Usage",
                    value: lightingSystem.isOn ? "45W" : "0W",
                  },
                }}
              />
            </div>
          </TabsContent>

          <TabsContent value="automation" className="mt-4">
            <div className="grid gap-4 grid-cols-1 lg:grid-cols-2">
              <AutomationRules rules={automationRules} onToggle={toggleAutomationRule} />
              <SystemStatistics />
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}
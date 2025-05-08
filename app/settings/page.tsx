"use client"

import type React from "react"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Button } from "@/components/ui/button"
import { Switch } from "@/components/ui/switch"
import { Slider } from "@/components/ui/slider"

export default function SettingsPage() {
  const [mainfluxSettings, setMainfluxSettings] = useState({
    url: "http://mainflux.example.com",
    username: "admin",
    password: "••••••••",
    deviceId: "greenhouse-001",
  })

  const [thresholds, setThresholds] = useState({
    temperature: { min: 20, max: 30 },
    humidity: { min: 40, max: 70 },
    soil: { min: 40, max: 70 },
    light: { min: 500, max: 1000 },
  })

  const [notifications, setNotifications] = useState({
    email: true,
    push: true,
    sms: false,
    emailAddress: "user@example.com",
    phoneNumber: "+1234567890",
  })

  const handleMainfluxChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setMainfluxSettings({
      ...mainfluxSettings,
      [e.target.name]: e.target.value,
    })
  }

  const handleThresholdChange = (type: string, minmax: string, value: number[]) => {
    setThresholds({
      ...thresholds,
      [type]: {
        ...thresholds[type as keyof typeof thresholds],
        [minmax]: value[0],
      },
    })
  }

  const handleNotificationChange = (key: string, value: any) => {
    setNotifications({
      ...notifications,
      [key]: value,
    })
  }

  return (
    <div className="flex flex-col w-full">
      <div className="flex flex-col gap-4 p-4 md:p-6">
        <div className="flex flex-col gap-2">
          <h1 className="text-3xl font-bold tracking-tight">Settings</h1>
          <p className="text-muted-foreground">Configure your greenhouse monitoring system.</p>
        </div>

        <div className="mx-auto max-w-4xl w-full">
          <Tabs defaultValue="connection">
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="connection">MainFlux Connection</TabsTrigger>
              <TabsTrigger value="thresholds">Thresholds</TabsTrigger>
              <TabsTrigger value="notifications">Notifications</TabsTrigger>
            </TabsList>

            <TabsContent value="connection">
              <Card>
                <CardHeader>
                  <CardTitle>MainFlux Connection Settings</CardTitle>
                  <CardDescription>Configure your connection to the MainFlux IoT platform</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="url">MainFlux URL</Label>
                    <Input id="url" name="url" value={mainfluxSettings.url} onChange={handleMainfluxChange} />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="username">Username</Label>
                    <Input
                      id="username"
                      name="username"
                      value={mainfluxSettings.username}
                      onChange={handleMainfluxChange}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="password">Password</Label>
                    <Input
                      id="password"
                      name="password"
                      type="password"
                      value={mainfluxSettings.password}
                      onChange={handleMainfluxChange}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="deviceId">Device ID</Label>
                    <Input
                      id="deviceId"
                      name="deviceId"
                      value={mainfluxSettings.deviceId}
                      onChange={handleMainfluxChange}
                    />
                  </div>
                </CardContent>
                <CardFooter>
                  <Button>Save Connection Settings</Button>
                </CardFooter>
              </Card>
            </TabsContent>

            <TabsContent value="thresholds">
              <Card>
                <CardHeader>
                  <CardTitle>Threshold Settings</CardTitle>
                  <CardDescription>Set the optimal ranges for your chili plants</CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="space-y-4">
                    <div>
                      <Label>Temperature (°C)</Label>
                      <div className="flex items-center justify-between mt-2">
                        <span>Min: {thresholds.temperature.min}°C</span>
                        <span>Max: {thresholds.temperature.max}°C</span>
                      </div>
                    </div>
                    <div className="space-y-4">
                      <div>
                        <Label>Minimum Temperature</Label>
                        <Slider
                          defaultValue={[thresholds.temperature.min]}
                          max={40}
                          min={10}
                          step={1}
                          onValueChange={(value) => handleThresholdChange("temperature", "min", value)}
                        />
                      </div>
                      <div>
                        <Label>Maximum Temperature</Label>
                        <Slider
                          defaultValue={[thresholds.temperature.max]}
                          max={40}
                          min={10}
                          step={1}
                          onValueChange={(value) => handleThresholdChange("temperature", "max", value)}
                        />
                      </div>
                    </div>
                  </div>

                  <div className="space-y-4">
                    <div>
                      <Label>Humidity (%)</Label>
                      <div className="flex items-center justify-between mt-2">
                        <span>Min: {thresholds.humidity.min}%</span>
                        <span>Max: {thresholds.humidity.max}%</span>
                      </div>
                    </div>
                    <div className="space-y-4">
                      <div>
                        <Label>Minimum Humidity</Label>
                        <Slider
                          defaultValue={[thresholds.humidity.min]}
                          max={100}
                          min={0}
                          step={5}
                          onValueChange={(value) => handleThresholdChange("humidity", "min", value)}
                        />
                      </div>
                      <div>
                        <Label>Maximum Humidity</Label>
                        <Slider
                          defaultValue={[thresholds.humidity.max]}
                          max={100}
                          min={0}
                          step={5}
                          onValueChange={(value) => handleThresholdChange("humidity", "max", value)}
                        />
                      </div>
                    </div>
                  </div>

                  <div className="space-y-4">
                    <div>
                      <Label>Soil Moisture (%)</Label>
                      <div className="flex items-center justify-between mt-2">
                        <span>Min: {thresholds.soil.min}%</span>
                        <span>Max: {thresholds.soil.max}%</span>
                      </div>
                    </div>
                    <div className="space-y-4">
                      <div>
                        <Label>Minimum Soil Moisture</Label>
                        <Slider
                          defaultValue={[thresholds.soil.min]}
                          max={100}
                          min={0}
                          step={5}
                          onValueChange={(value) => handleThresholdChange("soil", "min", value)}
                        />
                      </div>
                      <div>
                        <Label>Maximum Soil Moisture</Label>
                        <Slider
                          defaultValue={[thresholds.soil.max]}
                          max={100}
                          min={0}
                          step={5}
                          onValueChange={(value) => handleThresholdChange("soil", "max", value)}
                        />
                      </div>
                    </div>
                  </div>

                  <div className="space-y-4">
                    <div>
                      <Label>Light Intensity (lux)</Label>
                      <div className="flex items-center justify-between mt-2">
                        <span>Min: {thresholds.light.min} lux</span>
                        <span>Max: {thresholds.light.max} lux</span>
                      </div>
                    </div>
                    <div className="space-y-4">
                      <div>
                        <Label>Minimum Light Intensity</Label>
                        <Slider
                          defaultValue={[thresholds.light.min]}
                          max={2000}
                          min={0}
                          step={100}
                          onValueChange={(value) => handleThresholdChange("light", "min", value)}
                        />
                      </div>
                      <div>
                        <Label>Maximum Light Intensity</Label>
                        <Slider
                          defaultValue={[thresholds.light.max]}
                          max={2000}
                          min={0}
                          step={100}
                          onValueChange={(value) => handleThresholdChange("light", "max", value)}
                        />
                      </div>
                    </div>
                  </div>
                </CardContent>
                <CardFooter>
                  <Button>Save Threshold Settings</Button>
                </CardFooter>
              </Card>
            </TabsContent>

            <TabsContent value="notifications">
              <Card>
                <CardHeader>
                  <CardTitle>Notification Settings</CardTitle>
                  <CardDescription>Configure how you want to receive alerts and notifications</CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="flex items-center justify-between">
                    <div className="space-y-0.5">
                      <Label htmlFor="email-notifications">Email Notifications</Label>
                      <p className="text-sm text-muted-foreground">Receive alerts via email</p>
                    </div>
                    <Switch
                      id="email-notifications"
                      checked={notifications.email}
                      onCheckedChange={(checked) => handleNotificationChange("email", checked)}
                    />
                  </div>

                  {notifications.email && (
                    <div className="space-y-2">
                      <Label htmlFor="email-address">Email Address</Label>
                      <Input
                        id="email-address"
                        value={notifications.emailAddress}
                        onChange={(e) => handleNotificationChange("emailAddress", e.target.value)}
                      />
                    </div>
                  )}

                  <div className="flex items-center justify-between">
                    <div className="space-y-0.5">
                      <Label htmlFor="push-notifications">Push Notifications</Label>
                      <p className="text-sm text-muted-foreground">Receive alerts on this device</p>
                    </div>
                    <Switch
                      id="push-notifications"
                      checked={notifications.push}
                      onCheckedChange={(checked) => handleNotificationChange("push", checked)}
                    />
                  </div>

                  <div className="flex items-center justify-between">
                    <div className="space-y-0.5">
                      <Label htmlFor="sms-notifications">SMS Notifications</Label>
                      <p className="text-sm text-muted-foreground">Receive alerts via SMS</p>
                    </div>
                    <Switch
                      id="sms-notifications"
                      checked={notifications.sms}
                      onCheckedChange={(checked) => handleNotificationChange("sms", checked)}
                    />
                  </div>

                  {notifications.sms && (
                    <div className="space-y-2">
                      <Label htmlFor="phone-number">Phone Number</Label>
                      <Input
                        id="phone-number"
                        value={notifications.phoneNumber}
                        onChange={(e) => handleNotificationChange("phoneNumber", e.target.value)}
                      />
                    </div>
                  )}
                </CardContent>
                <CardFooter>
                  <Button>Save Notification Settings</Button>
                </CardFooter>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </div>
  )
}

"use client"

import { useState } from "react"
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Button } from "@/components/ui/button"
import { Switch } from "@/components/ui/switch"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"

export default function SettingsPage() {
  const [preferences, setPreferences] = useState({
    refreshInterval: 30,
    timezone: "Asia/Jakarta",
    dateFormat: "DD/MM/YYYY",
  })

  const [notifications, setNotifications] = useState({
    enableAlerts: true,
    offlineAlerts: true,
    automationAlerts: true,
    warningAlerts: true,
  })

  const [account, setAccount] = useState({
    profile: "User Name",
    email: "user@example.com",
    password: "",
  })

  const [systemInfo] = useState({
    backendStatus: "Online",
    mqttStatus: "Connected",
    appVersion: "1.0.0",
    lastSync: "2026-04-22 10:00",
  })

  const handlePrefChange = (key: string, value: string | number) => {
    setPreferences((prev) => ({ ...prev, [key]: value }))
  }

  const handleNotifChange = (key: string, value: boolean) => {
    setNotifications((prev) => ({ ...prev, [key]: value }))
  }

  const handleAccountChange = (key: string, value: string) => {
    setAccount((prev) => ({ ...prev, [key]: value }))
  }

  const handleSavePreferences = () => {
    console.log("Preferences saved:", preferences)
  }

  const handleSaveNotifications = () => {
    console.log("Notifications saved:", notifications)
  }

  const handleUpdateProfile = () => {
    console.log("Profile updated:", account)
  }

  const handleLogout = () => {
    console.log("User logout")
  }

  const renderStatusBadge = (value: string) => {
    const normalized = value.toLowerCase()

    if (normalized === "online" || normalized === "connected") {
      return <Badge className="bg-green-600 hover:bg-green-700">{value}</Badge>
    }

    if (normalized === "offline" || normalized === "disconnected") {
      return <Badge variant="destructive">{value}</Badge>
    }

    return <Badge variant="secondary">{value}</Badge>
  }

  return (
    <div className="w-full">
      <div className="space-y-6">
        <div className="space-y-1">
          <h1 className="text-3xl font-bold tracking-tight">Settings</h1>
          <p className="text-muted-foreground">
            Pengaturan aplikasi, notifikasi, akun, dan informasi sistem.
          </p>
        </div>

        <Tabs defaultValue="preferences" className="w-full">
          <TabsList className="grid w-full grid-cols-2 gap-2 md:grid-cols-4">
            <TabsTrigger value="preferences">Preferences</TabsTrigger>
            <TabsTrigger value="notifications">Notifications</TabsTrigger>
            <TabsTrigger value="account">Account</TabsTrigger>
            <TabsTrigger value="system">System Info</TabsTrigger>
          </TabsList>

          <TabsContent value="preferences" className="w-full">
            <Card className="w-full">
              <CardHeader>
                <CardTitle>Preferences</CardTitle>
                <CardDescription>
                  Atur preferensi tampilan dan format data pada dashboard.
                </CardDescription>
              </CardHeader>

              <CardContent className="space-y-6">
                <div className="grid gap-6 md:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="refresh-interval">Refresh Interval (detik)</Label>
                    <Input
                      id="refresh-interval"
                      type="number"
                      min={5}
                      max={3600}
                      value={preferences.refreshInterval}
                      onChange={(e) =>
                        handlePrefChange("refreshInterval", Number(e.target.value))
                      }
                    />
                    <p className="text-sm text-muted-foreground">
                      Menentukan seberapa sering data dashboard diperbarui.
                    </p>
                  </div>

                  <div className="space-y-2">
                    <Label>Timezone</Label>
                    <Select
                      value={preferences.timezone}
                      onValueChange={(value) => handlePrefChange("timezone", value)}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Pilih timezone" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Asia/Jakarta">Asia/Jakarta</SelectItem>
                        <SelectItem value="Asia/Makassar">Asia/Makassar</SelectItem>
                        <SelectItem value="Asia/Jayapura">Asia/Jayapura</SelectItem>
                        <SelectItem value="UTC">UTC</SelectItem>
                      </SelectContent>
                    </Select>
                    <p className="text-sm text-muted-foreground">
                      Digunakan untuk tampilan waktu pada histori dan sinkronisasi data.
                    </p>
                  </div>

                  <div className="space-y-2 md:col-span-2">
                    <Label>Date Format</Label>
                    <Select
                      value={preferences.dateFormat}
                      onValueChange={(value) => handlePrefChange("dateFormat", value)}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Pilih format tanggal" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="DD/MM/YYYY">DD/MM/YYYY</SelectItem>
                        <SelectItem value="MM/DD/YYYY">MM/DD/YYYY</SelectItem>
                        <SelectItem value="YYYY-MM-DD">YYYY-MM-DD</SelectItem>
                      </SelectContent>
                    </Select>
                    <p className="text-sm text-muted-foreground">
                      Menentukan format tanggal yang ditampilkan pada aplikasi.
                    </p>
                  </div>
                </div>
              </CardContent>

              <CardFooter>
                <Button onClick={handleSavePreferences}>Simpan Preferences</Button>
              </CardFooter>
            </Card>
          </TabsContent>

          <TabsContent value="notifications" className="w-full">
            <Card className="w-full">
              <CardHeader>
                <CardTitle>Notifications</CardTitle>
                <CardDescription>
                  Atur jenis notifikasi yang ingin ditampilkan pada dashboard.
                </CardDescription>
              </CardHeader>

              <CardContent className="space-y-6">
                <div className="rounded-lg border p-4">
                  <div className="flex items-start justify-between gap-4">
                    <div className="space-y-1">
                      <Label htmlFor="enable-alerts">Enable Alerts</Label>
                      <p className="text-sm text-muted-foreground">
                        Aktifkan atau nonaktifkan seluruh notifikasi sistem.
                      </p>
                    </div>
                    <Switch
                      id="enable-alerts"
                      checked={notifications.enableAlerts}
                      onCheckedChange={(checked) =>
                        handleNotifChange("enableAlerts", checked)
                      }
                    />
                  </div>
                </div>

                <div className="rounded-lg border p-4">
                  <div className="flex items-start justify-between gap-4">
                    <div className="space-y-1">
                      <Label htmlFor="offline-alerts">Offline Alerts</Label>
                      <p className="text-sm text-muted-foreground">
                        Tampilkan peringatan saat perangkat tidak mengirim data atau koneksi terputus.
                      </p>
                    </div>
                    <Switch
                      id="offline-alerts"
                      checked={notifications.offlineAlerts}
                      onCheckedChange={(checked) =>
                        handleNotifChange("offlineAlerts", checked)
                      }
                    />
                  </div>
                </div>

                <div className="rounded-lg border p-4">
                  <div className="flex items-start justify-between gap-4">
                    <div className="space-y-1">
                      <Label htmlFor="automation-alerts">Automation Alerts</Label>
                      <p className="text-sm text-muted-foreground">
                        Tampilkan notifikasi saat sistem otomatis menyalakan atau mematikan aktuator.
                      </p>
                    </div>
                    <Switch
                      id="automation-alerts"
                      checked={notifications.automationAlerts}
                      onCheckedChange={(checked) =>
                        handleNotifChange("automationAlerts", checked)
                      }
                    />
                  </div>
                </div>

                <div className="rounded-lg border p-4">
                  <div className="flex items-start justify-between gap-4">
                    <div className="space-y-1">
                      <Label htmlFor="warning-alerts">Warning Alerts</Label>
                      <p className="text-sm text-muted-foreground">
                        Tampilkan peringatan jika nilai sensor melewati batas normal.
                      </p>
                    </div>
                    <Switch
                      id="warning-alerts"
                      checked={notifications.warningAlerts}
                      onCheckedChange={(checked) =>
                        handleNotifChange("warningAlerts", checked)
                      }
                    />
                  </div>
                </div>
              </CardContent>

              <CardFooter>
                <Button onClick={handleSaveNotifications}>Simpan Notifikasi</Button>
              </CardFooter>
            </Card>
          </TabsContent>

          <TabsContent value="account" className="w-full">
            <Card className="w-full">
              <CardHeader>
                <CardTitle>Account</CardTitle>
                <CardDescription>
                  Kelola informasi akun yang digunakan untuk mengakses dashboard.
                </CardDescription>
              </CardHeader>

              <CardContent className="space-y-6">
                <div className="grid gap-6 md:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="profile">Profile</Label>
                    <Input
                      id="profile"
                      value={account.profile}
                      onChange={(e) => handleAccountChange("profile", e.target.value)}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="email">Email</Label>
                    <Input
                      id="email"
                      type="email"
                      value={account.email}
                      onChange={(e) => handleAccountChange("email", e.target.value)}
                    />
                  </div>

                  <div className="space-y-2 md:col-span-2">
                    <Label htmlFor="password">Password</Label>
                    <Input
                      id="password"
                      type="password"
                      placeholder="Masukkan password baru"
                      value={account.password}
                      onChange={(e) => handleAccountChange("password", e.target.value)}
                    />
                    <p className="text-sm text-muted-foreground">
                      Isi password baru jika ingin melakukan perubahan kredensial.
                    </p>
                  </div>
                </div>
              </CardContent>

              <CardFooter className="flex flex-col gap-3 sm:flex-row">
                <Button onClick={handleUpdateProfile}>Update Profile</Button>
                <Button variant="destructive" onClick={handleLogout}>
                  Logout
                </Button>
              </CardFooter>
            </Card>
          </TabsContent>

          <TabsContent value="system" className="w-full">
            <Card className="w-full">
              <CardHeader>
                <CardTitle>System Info</CardTitle>
                <CardDescription>
                  Informasi status aplikasi dan koneksi sistem greenhouse.
                </CardDescription>
              </CardHeader>

              <CardContent className="grid gap-4 md:grid-cols-2">
                <div className="rounded-lg border p-4 space-y-2">
                  <p className="text-sm text-muted-foreground">Backend Status</p>
                  <div className="flex items-center justify-between gap-4">
                    <span className="font-medium">API Server</span>
                    {renderStatusBadge(systemInfo.backendStatus)}
                  </div>
                </div>

                <div className="rounded-lg border p-4 space-y-2">
                  <p className="text-sm text-muted-foreground">MQTT Status</p>
                  <div className="flex items-center justify-between gap-4">
                    <span className="font-medium">Broker Connection</span>
                    {renderStatusBadge(systemInfo.mqttStatus)}
                  </div>
                </div>

                <div className="rounded-lg border p-4 space-y-2">
                  <p className="text-sm text-muted-foreground">Application Version</p>
                  <div className="flex items-center justify-between gap-4">
                    <span className="font-medium">Current Version</span>
                    <Badge variant="secondary">{systemInfo.appVersion}</Badge>
                  </div>
                </div>

                <div className="rounded-lg border p-4 space-y-2">
                  <p className="text-sm text-muted-foreground">Last Synchronization</p>
                  <div className="flex items-center justify-between gap-4">
                    <span className="font-medium">Last Sync</span>
                    <span className="text-sm font-semibold">{systemInfo.lastSync}</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}
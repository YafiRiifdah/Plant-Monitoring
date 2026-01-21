"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Switch } from "@/components/ui/switch"
import { CheckCircle2, AlertCircle } from "lucide-react"

interface AutomationRule {
  id: string
  title: string
  description: string
  enabled: boolean
}

interface AutomationRulesProps {
  rules: AutomationRule[]
  onToggle: (id: string) => void
}

export default function AutomationRules({ rules, onToggle }: AutomationRulesProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg">Automation Rules</CardTitle>
        <CardDescription>Configure automatic control parameters</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-3">
          {rules.map((rule) => (
            <div key={rule.id} className="flex items-start gap-3 p-3 rounded-lg border">
              {rule.enabled ? (
                <CheckCircle2 className="h-5 w-5 text-green-500 mt-0.5" />
              ) : (
                <AlertCircle className="h-5 w-5 text-muted-foreground mt-0.5" />
              )}
              <div className="flex-1 space-y-1">
                <p className="text-sm font-medium">{rule.title}</p>
                <p className="text-xs text-muted-foreground">{rule.description}</p>
              </div>
              <Switch checked={rule.enabled} onCheckedChange={() => onToggle(rule.id)} />
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  )
}
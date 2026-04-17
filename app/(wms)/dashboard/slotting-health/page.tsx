"use client"

import { useMemo, useState } from "react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Info, Sparkles, Target, TrendingDown, TrendingUp, Zap } from "lucide-react"

const siteMetrics = {
  overallScore: 82,
  hotZoneScore: 86,
  misplaceAccuracy: 91.7,
  pathEfficiency: 78,
  replenishEfficiency: 88,
  monthlySavings: 2300,
}

const zoneHealth = [
  { zone: "Each Pick A", score: 92, note: "Golden lanes mostly aligned" },
  { zone: "Forward Pick B", score: 81, note: "Some medium-velocity drift" },
  { zone: "Reserve C", score: 69, note: "Relocation candidates pending" },
]

const drivers = [
  { label: "Hot zone fit", weight: 30, value: siteMetrics.hotZoneScore },
  { label: "1 - Misplace rate", weight: 30, value: siteMetrics.misplaceAccuracy },
  { label: "Path efficiency", weight: 20, value: siteMetrics.pathEfficiency },
  { label: "Replenishment efficiency", weight: 20, value: siteMetrics.replenishEfficiency },
]

export default function SlottingHealthPage() {
  const [warehouse, setWarehouse] = useState("Joliet")
  const [timeRange, setTimeRange] = useState("30d")
  const [statusMessage, setStatusMessage] = useState("Health page explains the KPI model and the kinds of operational questions engineers should support.")

  const warehouseLabel = useMemo(() => `${warehouse} · ${timeRange}`, [timeRange, warehouse])

  return (
    <div className="flex h-full flex-col gap-4">
      <div className="flex items-center justify-between rounded-xl border border-border bg-card p-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-semibold text-foreground">Slotting Health</h1>
            <Badge className="bg-primary/10 text-primary">Monitoring mock</Badge>
          </div>
          <p className="mt-1 text-sm text-muted-foreground">Warehouse-wide scorecard designed to help developers understand how Phase 3 should read to operators and supervisors.</p>
        </div>
        <div className="flex items-center gap-2">
          <Select value={warehouse} onValueChange={setWarehouse}>
            <SelectTrigger className="w-40"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="Joliet">Joliet</SelectItem>
              <SelectItem value="Reno">Reno</SelectItem>
              <SelectItem value="Dallas">Dallas</SelectItem>
            </SelectContent>
          </Select>
          <Select value={timeRange} onValueChange={setTimeRange}>
            <SelectTrigger className="w-32"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="7d">7 days</SelectItem>
              <SelectItem value="30d">30 days</SelectItem>
              <SelectItem value="90d">90 days</SelectItem>
            </SelectContent>
          </Select>
          <Button size="sm" className="bg-primary text-primary-foreground" onClick={() => setStatusMessage(`Optimization preview refreshed for ${warehouseLabel}.`) }>
            <Zap className="mr-2 size-4" />
            Optimize now
          </Button>
        </div>
      </div>

      <div className="grid gap-4 xl:grid-cols-[1.15fr_0.85fr]">
        <div className="space-y-4">
          <div className="grid gap-4 md:grid-cols-4">
            <Card className="md:col-span-2">
              <CardContent className="flex items-center gap-6 py-6">
                <div className="relative flex size-32 items-center justify-center">
                  <svg className="size-full -rotate-90" viewBox="0 0 100 100">
                    <circle cx="50" cy="50" r="45" fill="none" stroke="currentColor" strokeWidth="10" className="text-muted" />
                    <circle cx="50" cy="50" r="45" fill="none" stroke="currentColor" strokeWidth="10" strokeDasharray={`${siteMetrics.overallScore * 2.83} 283`} className="text-primary" />
                  </svg>
                  <div className="absolute text-center">
                    <p className="text-3xl font-semibold text-foreground">{siteMetrics.overallScore}</p>
                    <p className="text-xs text-muted-foreground">Health score</p>
                  </div>
                </div>
                <div>
                  <p className="text-lg font-semibold text-foreground">{warehouseLabel}</p>
                  <p className="mt-1 text-sm text-muted-foreground">Strong score, but path efficiency still trails top-performing North America facilities.</p>
                  <div className="mt-3 flex items-center gap-2 text-green-600"><TrendingUp className="size-4" /> +2 points vs prior period</div>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="py-4">
                <p className="text-sm text-muted-foreground">Misplace rate</p>
                <p className="mt-2 text-2xl font-semibold text-foreground">8.3%</p>
                <div className="mt-2 flex items-center gap-1 text-sm text-green-600"><TrendingDown className="size-4" /> Improving</div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="py-4">
                <p className="text-sm text-muted-foreground">Monthly savings</p>
                <p className="mt-2 text-2xl font-semibold text-foreground">${siteMetrics.monthlySavings}k</p>
                <p className="mt-2 text-sm text-muted-foreground">Mock estimate based on reduced travel time</p>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base">What drives the score</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {drivers.map((driver) => (
                <div key={driver.label} className="space-y-2">
                  <div className="flex items-center justify-between text-sm">
                    <div className="flex items-center gap-2 text-foreground">
                      <Target className="size-4 text-primary" />
                      <span>{driver.label}</span>
                    </div>
                    <span className="font-medium text-primary">{driver.value}% · {driver.weight}% weight</span>
                  </div>
                  <Progress value={driver.value} className="h-2" />
                </div>
              ))}
            </CardContent>
          </Card>
        </div>

        <div className="space-y-4">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base">Zone health</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {zoneHealth.map((zone) => (
                <div key={zone.zone} className="rounded-lg border border-border bg-muted/30 p-3">
                  <div className="flex items-center justify-between gap-3">
                    <span className="font-medium text-foreground">{zone.zone}</span>
                    <Badge variant={zone.score >= 85 ? "default" : "outline"}>{zone.score}</Badge>
                  </div>
                  <p className="mt-1 text-sm text-muted-foreground">{zone.note}</p>
                </div>
              ))}
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base">Developer note</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-sm text-muted-foreground">
              <div className="rounded-lg border border-dashed border-border p-3">A good Phase 3 page should explain KPI components, not just present numbers.</div>
              <div className="rounded-lg border border-dashed border-border p-3">{statusMessage}</div>
              <div className="flex items-center gap-2 text-primary"><Info className="size-4" /> This page is intentionally transparent about scoring logic so the future implementation stays explainable.</div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}

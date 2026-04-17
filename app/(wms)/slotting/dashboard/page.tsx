"use client"

import { useMemo, useState } from "react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Checkbox } from "@/components/ui/checkbox"
import { Progress } from "@/components/ui/progress"
import {
  ArrowRight,
  Pause,
  Play,
  RefreshCw,
  Sparkles,
  Target,
  Trash2,
  TrendingDown,
  TrendingUp,
  User,
} from "lucide-react"

const siteMetrics = {
  overallScore: 82,
  hotZoneScore: 86,
  misplaceAccuracy: 91.7,
  pathEfficiency: 78,
  replenishEfficiency: 88,
  monthlySavings: 2300,
}

const heatMapCells = Array.from({ length: 8 }).flatMap((_, row) =>
  Array.from({ length: 12 }).map((__, col) => {
    const zone = col < 4 ? "A" : col < 8 ? "B" : "C"
    const heat = Math.max(15, 100 - row * 6 - col * 4 + (zone === "A" ? 12 : zone === "B" ? 0 : -6))
    return {
      row,
      col,
      zone,
      location: `${zone}-${String(row + 1).padStart(2, "0")}-${String((col % 4) + 1).padStart(2, "0")}`,
      heat,
      customer: row % 3 === 0 ? "Hydra Retail" : row % 3 === 1 ? "NorthPeak Tools" : "Public",
      vlg: row % 3 === 2 ? "PUBLIC-BULK-01" : row % 3 === 0 ? "HYDRA-PICK-A" : "NORTHPEAK-RESERVE",
    }
  })
)

const recommendations = [
  { id: "RSL-001", customer: "Hydra Retail", sku: "SKU-2381", current: "PUBLIC-BULK-01 / C-01-02-1", target: "HYDRA-PICK-A / A-01-06-2", priority: "high", benefit: "45 ft/day saved", moveReason: "Customer item too far from preferred pick VLG", status: "pending", monthlySavings: 1250 },
  { id: "RSL-002", customer: "NorthPeak Tools", sku: "SKU-012", current: "PUBLIC-BULK-01 / B-02-03-1", target: "NORTHPEAK-RESERVE / A-01-02-2", priority: "high", benefit: "32 ft/day saved", moveReason: "Customer-assigned reserve VLG underused", status: "approved", monthlySavings: 980 },
  { id: "RSL-003", customer: "MedSupply Direct", sku: "SKU-9991", current: "MEDSUPPLY-SECURE / D-07-01-3", target: "MEDSUPPLY-FAST / A-01-01-2", priority: "medium", benefit: "Safety travel improved", moveReason: "Dedicated fast VLG available for secure medical item", status: "pending", monthlySavings: 520 },
]

const initialColumns = {
  pending: [
    { id: "RLT-002", customer: "NorthPeak Tools", sku: "SKU-012", source: "PUBLIC-BULK-01 / B-02-03-1", target: "NORTHPEAK-RESERVE / A-01-02-2", assignee: "Unassigned", priority: "high" },
    { id: "RLT-003", customer: "Hydra Retail", sku: "SKU-045", source: "PUBLIC-BULK-01 / B-03-02-1", target: "HYDRA-PICK-A / A-01-03-2", assignee: "Op-04", priority: "medium" },
  ],
  progress: [
    { id: "RLT-001", customer: "Hydra Retail", sku: "SKU-2381", source: "PUBLIC-BULK-01 / C-01-02-1", target: "HYDRA-PICK-A / A-01-06-2", assignee: "Op-03", priority: "high" },
  ],
  completed: [
    { id: "RLT-004", customer: "NorthPeak Tools", sku: "SKU-033", source: "PUBLIC-BULK-01 / C-02-01-1", target: "NORTHPEAK-RESERVE / B-01-01-1", assignee: "Op-02", priority: "low" },
  ],
  exception: [
    { id: "RLT-005", customer: "MedSupply Direct", sku: "SKU-9991", source: "MEDSUPPLY-SECURE / Secure Cage 02", target: "MEDSUPPLY-FAST / A-01-01-2", assignee: "Supervisor", priority: "exception" },
  ],
}

function getHeatClass(value: number) {
  if (value >= 80) return "bg-rose-500"
  if (value >= 65) return "bg-orange-500"
  if (value >= 45) return "bg-amber-400"
  if (value >= 25) return "bg-lime-400"
  return "bg-sky-400"
}

export default function SlottingDashboardPage() {
  const [timeRange, setTimeRange] = useState("30d")
  const [selectedCell, setSelectedCell] = useState(heatMapCells[0])
  const [selectedRecommendations, setSelectedRecommendations] = useState<string[]>([])
  const [columns, setColumns] = useState(initialColumns)
  const [statusMessage, setStatusMessage] = useState("Dashboard now reflects customer-owned items, customer-assigned VLG pressure, and public VLG fallback usage within one facility context.")

  const totalSavings = recommendations.reduce((sum, row) => sum + row.monthlySavings, 0)
  const siteLabel = useMemo(() => `Joliet FC · ${timeRange}`, [timeRange])

  const moveTask = (from: keyof typeof columns, to: keyof typeof columns, id: string) => {
    const task = columns[from].find((item) => item.id === id)
    if (!task) return

    setColumns((current) => ({
      ...current,
      [from]: current[from].filter((item) => item.id !== id),
      [to]: [...current[to], task],
    }))
    setStatusMessage(`${id} moved from ${from} to ${to} on the dashboard board.`)
  }

  return (
    <div className="flex h-full flex-col gap-4">
      <div className="flex items-center justify-between rounded-xl border border-border bg-card p-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-semibold text-foreground">Slotting Dashboard</h1>
            <Badge className="bg-primary/10 text-primary">Combined Phase 3 mock</Badge>
          </div>
          <p className="mt-1 text-sm text-muted-foreground">Single-facility dashboard for customer heat pressure, public VLG congestion, and relocation task execution.</p>
        </div>
        <div className="flex items-center gap-2">
          <Badge variant="outline">Current site · Joliet FC</Badge>
          <Button size="sm" className="bg-primary text-primary-foreground" onClick={() => setStatusMessage(`Dashboard refresh mocked for ${siteLabel}.`) }>
            <RefreshCw className="mr-2 size-4" />
            Refresh dashboard
          </Button>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-4">
        <Card className="md:col-span-2">
          <CardContent className="flex items-center gap-6 py-6">
            <div className="relative flex size-28 items-center justify-center">
              <svg className="size-full -rotate-90" viewBox="0 0 100 100">
                <circle cx="50" cy="50" r="45" fill="none" stroke="currentColor" strokeWidth="10" className="text-muted" />
                <circle cx="50" cy="50" r="45" fill="none" stroke="currentColor" strokeWidth="10" strokeDasharray={`${siteMetrics.overallScore * 2.83} 283`} className="text-primary" />
              </svg>
              <div className="absolute text-center">
                <p className="text-3xl font-semibold text-foreground">{siteMetrics.overallScore}</p>
                <p className="text-xs text-muted-foreground">Health</p>
              </div>
            </div>
            <div>
              <p className="text-lg font-semibold text-foreground">{siteLabel}</p>
              <p className="mt-1 text-sm text-muted-foreground">Facility scorecard with customer/VLG-aware operational summaries.</p>
              <div className="mt-3 flex items-center gap-2 text-green-600"><TrendingUp className="size-4" /> +2 points vs prior period</div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="py-4">
            <p className="text-sm text-muted-foreground">Customer misplace rate</p>
            <p className="mt-2 text-2xl font-semibold text-foreground">8.3%</p>
            <div className="mt-2 flex items-center gap-1 text-sm text-green-600"><TrendingDown className="size-4" /> Improving</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="py-4">
            <p className="text-sm text-muted-foreground">Monthly savings</p>
            <p className="mt-2 text-2xl font-semibold text-foreground">${siteMetrics.monthlySavings}k</p>
            <p className="mt-2 text-sm text-muted-foreground">Mock estimate</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 xl:grid-cols-[1.05fr_0.95fr]">
        <div className="space-y-4">
          <Card>
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between gap-3">
                <CardTitle className="text-base">Health drivers</CardTitle>
                <Badge variant="outline">Customer + VLG aware</Badge>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              {[
                { label: "Customer hot zone fit", weight: 30, value: siteMetrics.hotZoneScore },
                { label: "1 - Misplace rate", weight: 30, value: siteMetrics.misplaceAccuracy },
                { label: "Path efficiency", weight: 20, value: siteMetrics.pathEfficiency },
                { label: "Replenishment efficiency", weight: 20, value: siteMetrics.replenishEfficiency },
              ].map((driver) => (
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

          <Card>
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between gap-3">
                <CardTitle className="text-base">Heat map</CardTitle>
                <Button variant="outline" size="sm" onClick={() => setStatusMessage(`Suggest clear-out highlighted around ${selectedCell.location}.`) }>
                  <Trash2 className="mr-2 size-4" />
                  Suggest clear-out
                </Button>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-4 lg:grid-cols-[1fr_240px]">
                <div className="overflow-auto rounded-xl border border-border bg-slate-50 p-4">
                  <div className="grid gap-1">
                    {Array.from({ length: 8 }).map((_, row) => (
                      <div key={row} className="flex gap-1">
                        {Array.from({ length: 12 }).map((__, col) => {
                          const cell = heatMapCells.find((candidate) => candidate.row === row && candidate.col === col)!
                          return (
                            <button
                              key={cell.location}
                              type="button"
                              onClick={() => setSelectedCell(cell)}
                              className={`flex size-10 items-center justify-center rounded text-[10px] font-medium text-white shadow-sm transition hover:scale-105 ${getHeatClass(cell.heat)}`}
                              title={`${cell.location} · ${cell.customer} · ${cell.vlg}`}
                            >
                              {Math.round(cell.heat)}
                            </button>
                          )
                        })}
                      </div>
                    ))}
                  </div>
                </div>
                <div className="space-y-3 text-sm">
                  <div className="rounded-lg bg-muted/50 p-3">
                    <p className="text-muted-foreground">Selected location</p>
                    <p className="text-lg font-semibold text-foreground">{selectedCell.location}</p>
                    <p className="text-sm text-muted-foreground">{selectedCell.customer} · {selectedCell.vlg}</p>
                  </div>
                  <div className="rounded-lg bg-muted/50 p-3">
                    <p className="text-muted-foreground">Heat index</p>
                    <p className="text-2xl font-semibold text-foreground">{selectedCell.heat}</p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between gap-3">
                <CardTitle className="text-base">Reslotting workbench</CardTitle>
                <Button size="sm" className="bg-primary text-primary-foreground" disabled={selectedRecommendations.length === 0} onClick={() => setStatusMessage(`Approved ${selectedRecommendations.length} recommendations from dashboard mock.`) }>
                  Approve selected ({selectedRecommendations.length})
                </Button>
              </div>
            </CardHeader>
            <CardContent className="space-y-3">
              {recommendations.map((row) => (
                <div key={row.id} className="rounded-xl border border-border bg-muted/30 p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-start gap-3">
                      <Checkbox
                        checked={selectedRecommendations.includes(row.id)}
                        disabled={row.status !== "pending"}
                        onCheckedChange={(checked) => {
                          setSelectedRecommendations((current) =>
                            checked ? [...current, row.id] : current.filter((item) => item !== row.id)
                          )
                        }}
                      />
                      <div>
                        <p className="font-medium text-primary">{row.id} · {row.customer} · {row.sku}</p>
                        <p className="text-sm text-muted-foreground">{row.moveReason}</p>
                        <div className="mt-2 flex items-center gap-2 text-sm text-muted-foreground">
                          <span>{row.current}</span>
                          <ArrowRight className="size-4" />
                          <span>{row.target}</span>
                        </div>
                      </div>
                    </div>
                    <div className="text-right">
                      <Badge variant={row.priority === "high" ? "default" : "outline"}>{row.priority}</Badge>
                      <p className="mt-2 text-sm font-medium text-foreground">{row.benefit}</p>
                    </div>
                  </div>
                </div>
              ))}
              <div className="rounded-lg bg-muted/50 p-3 text-sm">
                <p className="text-muted-foreground">Visible savings</p>
                <p className="text-2xl font-semibold text-foreground">${totalSavings}</p>
              </div>
            </CardContent>
          </Card>
        </div>

        <Card className="min-h-0">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between gap-3">
              <CardTitle className="text-base">Relocation task board</CardTitle>
              <Badge variant="outline">Customer / Public VLG movement</Badge>
            </div>
          </CardHeader>
          <CardContent className="grid min-h-0 gap-4 xl:grid-cols-2">
            {[
              { key: "pending", title: "Pending" },
              { key: "progress", title: "In Progress" },
              { key: "completed", title: "Completed" },
              { key: "exception", title: "Exception" },
            ].map((column) => (
              <div key={column.key} className="rounded-xl border border-border bg-muted/20 p-3">
                <div className="mb-3 flex items-center justify-between gap-2">
                  <h3 className="font-medium text-foreground">{column.title}</h3>
                  <Badge variant="outline">{columns[column.key as keyof typeof columns].length}</Badge>
                </div>
                <div className="space-y-3">
                  {columns[column.key as keyof typeof columns].map((task) => (
                    <div key={task.id} className="rounded-lg border border-border bg-background p-3">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-medium text-primary">{task.id}</span>
                        <Badge variant={task.priority === "high" ? "default" : task.priority === "exception" ? "destructive" : "outline"}>{task.priority}</Badge>
                      </div>
                      <p className="mt-2 text-sm font-medium text-foreground">{task.customer} · {task.sku}</p>
                      <div className="mt-2 flex items-center gap-2 text-xs text-muted-foreground">
                        <span>{task.source}</span>
                        <ArrowRight className="size-3" />
                        <span>{task.target}</span>
                      </div>
                      <div className="mt-2 flex items-center gap-2 text-xs text-muted-foreground">
                        <User className="size-3" />
                        {task.assignee}
                      </div>
                      <div className="mt-3 flex flex-wrap gap-2">
                        {column.key === "pending" && <Button size="sm" variant="outline" onClick={() => moveTask("pending", "progress", task.id)}><Play className="mr-2 size-4" />Start</Button>}
                        {column.key === "progress" && <Button size="sm" variant="outline" onClick={() => moveTask("progress", "completed", task.id)}>Complete</Button>}
                        {column.key === "progress" && <Button size="sm" variant="outline" onClick={() => moveTask("progress", "exception", task.id)}><Pause className="mr-2 size-4" />Exception</Button>}
                        {column.key === "exception" && <Button size="sm" variant="outline" onClick={() => moveTask("exception", "pending", task.id)}>Re-queue</Button>}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>

      <div className="rounded-lg border border-dashed border-border bg-muted/30 px-4 py-3 text-sm text-muted-foreground">
        <div className="flex items-center gap-2 text-primary"><Sparkles className="size-4" /> {statusMessage}</div>
      </div>
    </div>
  )
}

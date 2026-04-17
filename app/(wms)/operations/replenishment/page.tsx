"use client"

import { useMemo, useState } from "react"
import {
  RefreshCw,
  Route,
  ShieldAlert,
  Sparkles,
  TrendingDown,
} from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Slider } from "@/components/ui/slider"
import { Switch } from "@/components/ui/switch"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"

const replenishmentTasks = [
  {
    id: "RPL-001",
    customer: "Hydra Retail",
    sku: "SKU-2381",
    description: "Insulated Sports Bottle 500ml",
    pickFace: "HYDRA-PICK-A / PF-A-01",
    source: "PUBLIC-BULK-01 / A-Reserve-04",
    currentQty: 18,
    safetyStock: 24,
    reorderPoint: 30,
    predictedDemand: 42,
    status: "in_progress",
    operator: "Wave 1 / Op-03",
  },
  {
    id: "RPL-002",
    customer: "MedSupply Direct",
    sku: "SKU-9991",
    description: "Emergency First Aid Kit",
    pickFace: "MEDSUPPLY-FAST / PF-A-02",
    source: "MEDSUPPLY-SECURE / Secure Cage 02",
    currentQty: 6,
    safetyStock: 10,
    reorderPoint: 12,
    predictedDemand: 8,
    status: "pending_review",
    operator: "Supervisor hold",
  },
  {
    id: "RPL-003",
    customer: "NorthPeak Tools",
    sku: "SKU-4502",
    description: "A5 Hard Cover Notebook",
    pickFace: "NORTHPEAK-PICK / PF-B-03",
    source: "PUBLIC-BULK-01 / B-Reserve-11",
    currentQty: 26,
    safetyStock: 20,
    reorderPoint: 25,
    predictedDemand: 28,
    status: "queued",
    operator: "Wave 2",
  },
]

export default function ReplenishmentPage() {
  const [threshold, setThreshold] = useState([30])
  const [autoMode, setAutoMode] = useState(true)
  const [search, setSearch] = useState("")
  const [statusMessage, setStatusMessage] = useState("Replenishment trigger mockup now includes customer ownership and customer/public VLG movement logic.")

  const visibleTasks = useMemo(
    () => replenishmentTasks.filter((task) => task.sku.toLowerCase().includes(search.toLowerCase()) || task.id.toLowerCase().includes(search.toLowerCase()) || task.customer.toLowerCase().includes(search.toLowerCase())),
    [search]
  )

  return (
    <div className="flex h-full flex-col gap-4">
      <div className="flex items-center justify-between rounded-xl border border-border bg-card p-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-semibold text-foreground">Replenishment Trigger</h1>
            <Badge className="bg-primary/10 text-primary">Execution mock</Badge>
          </div>
          <p className="mt-1 text-sm text-muted-foreground">Explains customer-owned pick faces, customer/public VLG sources, and exception handling for replenishment logic.</p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={() => setStatusMessage("Exception banner refreshed: one customer-secure item still requires supervisor release.")}>View exceptions</Button>
          <Button size="sm" className="bg-primary text-primary-foreground" onClick={() => setStatusMessage("Mock scan completed. Task queue reviewed against customer pick-face thresholds.") }>
            <RefreshCw className="mr-2 size-4" />
            Scan triggers
          </Button>
        </div>
      </div>

      <div className="grid gap-4 xl:grid-cols-[320px_minmax(0,1fr)]">
        <div className="space-y-4">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base">Trigger controls</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between rounded-lg bg-muted/50 p-3">
                <div>
                  <p className="font-medium text-foreground">Auto-create tasks</p>
                  <p className="text-sm text-muted-foreground">When unchecked, create review-only alerts.</p>
                </div>
                <Switch checked={autoMode} onCheckedChange={setAutoMode} />
              </div>
              <div>
                <div className="mb-2 flex items-center justify-between text-sm">
                  <span>Pick-face threshold</span>
                  <span className="font-medium text-primary">{threshold[0]}%</span>
                </div>
                <Slider value={threshold} onValueChange={setThreshold} max={60} min={10} step={5} />
              </div>
              <div className="rounded-lg border border-dashed border-border p-3 text-sm text-muted-foreground">
                Trigger condition shown in the mockup: current qty &lt; max(safety stock, reorder point), with customer/VLG ownership retained in the task context.
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base">Operational cues</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-sm text-muted-foreground">
              <div className="flex items-center gap-2 rounded-lg bg-muted/50 p-3"><TrendingDown className="size-4 text-amber-600" /> 3 customer pick faces below target</div>
              <div className="flex items-center gap-2 rounded-lg bg-muted/50 p-3"><Route className="size-4 text-primary" /> Public VLG fallback required for Hydra wave grouping</div>
              <div className="flex items-center gap-2 rounded-lg bg-muted/50 p-3"><ShieldAlert className="size-4 text-rose-600" /> 1 customer-secure reserve release pending</div>
            </CardContent>
          </Card>
        </div>

        <div className="space-y-4">
          <Card>
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between gap-4">
                <CardTitle className="text-base">Triggered replenishment work</CardTitle>
                <div className="w-72">
                  <Input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search customer, task, or SKU" />
                </div>
              </div>
            </CardHeader>
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow className="bg-muted/40">
                    <TableHead>Customer / Task</TableHead>
                    <TableHead>Pick face</TableHead>
                    <TableHead>Source</TableHead>
                    <TableHead>Current qty</TableHead>
                    <TableHead>Trigger logic</TableHead>
                    <TableHead>Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {visibleTasks.map((task) => (
                    <TableRow key={task.id}>
                      <TableCell>
                        <div>
                          <p className="font-medium text-primary">{task.id}</p>
                          <p className="text-xs text-muted-foreground">{task.customer} · {task.sku} · {task.description}</p>
                        </div>
                      </TableCell>
                      <TableCell>{task.pickFace}</TableCell>
                      <TableCell>{task.source}</TableCell>
                      <TableCell>{task.currentQty}</TableCell>
                      <TableCell>
                        <div className="text-sm">
                          <p>max({task.safetyStock}, {task.reorderPoint})</p>
                          <p className="text-xs text-muted-foreground">predicted demand {task.predictedDemand}</p>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge variant={task.status === "in_progress" ? "default" : task.status === "pending_review" ? "destructive" : "outline"}>
                          {task.status === "pending_review" ? "review" : task.status.replace("_", " ")}
                        </Badge>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>

          <div className="grid gap-4 lg:grid-cols-[1fr_320px]">
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-base">Suggested source-to-target logic</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3 text-sm text-muted-foreground">
                <div className="flex items-center justify-between rounded-lg bg-muted/50 p-3">
                  <span>1. Evaluate customer pick-face risk</span>
                  <span className="font-medium text-foreground">Current qty vs trigger threshold</span>
                </div>
                <div className="flex items-center justify-between rounded-lg bg-muted/50 p-3">
                  <span>2. Suggest VLG-compatible source</span>
                  <span className="font-medium text-foreground">Customer-assigned first, public fallback second</span>
                </div>
                <div className="flex items-center justify-between rounded-lg bg-muted/50 p-3">
                  <span>3. Group by wave / aisle</span>
                  <span className="font-medium text-foreground">Operator-friendly batching</span>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-base">Developer note</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3 text-sm text-muted-foreground">
                <div className="rounded-lg border border-dashed border-border p-3">This page is intentionally local-state only. Developers should later back it with real customer-owned inventory and VLG visibility rules.</div>
                <div className="rounded-lg border border-dashed border-border p-3">{statusMessage}</div>
                <div className="flex items-center gap-2 text-primary"><Sparkles className="size-4" /> Good WMS mockups expose customer restrictions and public fallback behavior, not just happy-path tasks.</div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  )
}

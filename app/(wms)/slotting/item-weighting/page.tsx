"use client"

import { useMemo, useState } from "react"
import {
  Clock3,
  Eye,
  Filter,
  Play,
  Save,
  Search,
  Sparkles,
  TrendingUp,
} from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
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

const initialItems = [
  {
    customer: "Hydra Retail",
    sku: "SKU-2381",
    description: "Insulated Sports Bottle 500ml",
    category: "Hydration",
    zone: "Each Pick",
    velocity: 92,
    ven: "Vital",
    forecast: 1240,
    wItem: 88.4,
    trend: [74, 81, 83, 88, 91, 92],
    override: null as null | { score: number; reason: string; owner: string },
  },
  {
    customer: "Hydra Retail",
    sku: "SKU-4502",
    description: "A5 Hard Cover Notebook",
    category: "Stationery",
    zone: "Forward Pick",
    velocity: 45,
    ven: "Essential",
    forecast: 320,
    wItem: 52.1,
    trend: [56, 55, 53, 49, 47, 45],
    override: null,
  },
  {
    customer: "MedSupply Direct",
    sku: "SKU-9991",
    description: "Emergency First Aid Kit",
    category: "Safety",
    zone: "Fast Access",
    velocity: 30,
    ven: "Vital",
    forecast: 50,
    wItem: 41.5,
    trend: [29, 29, 30, 30, 30, 30],
    override: { score: 75, reason: "Safety compliance near outbound staging", owner: "Ops Supervisor" },
  },
  {
    customer: "NorthPeak Tools",
    sku: "SKU-7810",
    description: "Seasonal Promo Display Stand",
    category: "Display",
    zone: "Reserve",
    velocity: 64,
    ven: "Essential",
    forecast: 510,
    wItem: 63.4,
    trend: [40, 48, 56, 60, 63, 64],
    override: null,
  },
  {
    customer: "NorthPeak Tools",
    sku: "SKU-6024",
    description: "Torque Wrench 3/8 in",
    category: "Industrial Tools",
    zone: "Case Pick",
    velocity: 71,
    ven: "Essential",
    forecast: 675,
    wItem: 70.8,
    trend: [65, 66, 68, 69, 70, 71],
    override: null,
  },
]

const filters = {
  customers: ["All Customers", "Hydra Retail", "NorthPeak Tools", "MedSupply Direct"],
  zones: ["All Zones", "Each Pick", "Forward Pick", "Fast Access", "Case Pick", "Reserve"],
  categories: ["All Categories", "Hydration", "Stationery", "Safety", "Industrial Tools", "Display"],
}

function TrendBars({ trend }: { trend: number[] }) {
  return (
    <div className="flex h-10 items-end gap-1">
      {trend.map((value, index) => (
        <div
          key={`${value}-${index}`}
          className="w-2 rounded-sm bg-primary/70"
          style={{ height: `${Math.max(20, value)}%` }}
        />
      ))}
    </div>
  )
}

export default function ItemWeightingPage() {
  const [items, setItems] = useState(initialItems)
  const [selectedSku, setSelectedSku] = useState(initialItems[0].sku)
  const [customerFilter, setCustomerFilter] = useState("All Customers")
  const [zoneFilter, setZoneFilter] = useState("All Zones")
  const [categoryFilter, setCategoryFilter] = useState("All Categories")
  const [search, setSearch] = useState("")
  const [alphaWeight, setAlphaWeight] = useState([60])
  const [betaWeight, setBetaWeight] = useState([30])
  const [gammaWeight, setGammaWeight] = useState([10])
  const [overrideScore, setOverrideScore] = useState("")
  const [overrideReason, setOverrideReason] = useState("")
  const [reviewMode, setReviewMode] = useState("impact")
  const [scheduleOpen, setScheduleOpen] = useState(false)
  const [cadence, setCadence] = useState("daily")
  const [customerScope, setCustomerScope] = useState("All customers in site")
  const [owner, setOwner] = useState("Slotting Planner")
  const [customCron, setCustomCron] = useState("0 2 * * *")
  const [notifyOnCompletion, setNotifyOnCompletion] = useState(true)
  const [nextRun, setNextRun] = useState("2026-04-16 02:00 CST")
  const [statusMessage, setStatusMessage] = useState("Last run completed at 02:00 CST with 342 impacted SKUs across 3 customers. Next scheduled run is 2026-04-16 02:00 CST.")

  const filteredItems = useMemo(() => {
    return items.filter((item) => {
      const matchesCustomer = customerFilter === "All Customers" || item.customer === customerFilter
      const matchesZone = zoneFilter === "All Zones" || item.zone === zoneFilter
      const matchesCategory = categoryFilter === "All Categories" || item.category === categoryFilter
      const matchesSearch =
        search.length === 0 ||
        item.sku.toLowerCase().includes(search.toLowerCase()) ||
        item.description.toLowerCase().includes(search.toLowerCase()) ||
        item.customer.toLowerCase().includes(search.toLowerCase())

      return matchesCustomer && matchesZone && matchesCategory && matchesSearch
    })
  }, [categoryFilter, customerFilter, items, search, zoneFilter])

  const selectedItem = filteredItems.find((item) => item.sku === selectedSku) ?? filteredItems[0] ?? items[0]
  const totalWeight = alphaWeight[0] + betaWeight[0] + gammaWeight[0]
  const activeWItem = selectedItem.override?.score ?? selectedItem.wItem

  const saveOverride = () => {
    if (!selectedItem || !overrideScore || !overrideReason) return

    setItems((current) =>
      current.map((item) =>
        item.sku === selectedItem.sku
          ? {
              ...item,
              override: {
                score: Number(overrideScore),
                reason: overrideReason,
                owner: "Ops Supervisor",
              },
            }
          : item
      )
    )
    setStatusMessage(`Manual override saved for ${selectedItem.customer} / ${selectedItem.sku}. Audit trail tagged for supervisor review.`)
    setOverrideScore("")
    setOverrideReason("")
  }

  const restoreAuto = () => {
    setItems((current) =>
      current.map((item) =>
        item.sku === selectedItem.sku
          ? {
              ...item,
              override: null,
            }
          : item
      )
    )
    setStatusMessage(`Returned ${selectedItem.customer} / ${selectedItem.sku} to calculated W_item scoring.`)
  }

  const saveSchedule = () => {
    const computedNextRun = cadence === "weekdays" ? "2026-04-16 01:30 CST" : cadence === "custom" ? "Custom cron preview: 2026-04-16 02:00 CST" : "2026-04-16 02:00 CST"
    setNextRun(computedNextRun)
    setScheduleOpen(false)
    setStatusMessage(`Item heat schedule saved for ${customerScope}. Next run: ${computedNextRun}. Owner: ${owner}.`)
  }

  return (
    <div className="flex h-full flex-col gap-4">
      <div className="flex items-center justify-between rounded-xl border border-border bg-card p-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-semibold text-foreground">Item Heat Configuration</h1>
            <Badge className="bg-primary/10 text-primary">Scoring configuration</Badge>
          </div>
          <p className="mt-1 text-sm text-muted-foreground">Tune the customer-scoped item heat model for the current facility, then review impacts in History & Impact.</p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={() => setStatusMessage("Impact review lives in Computation History & Impact. Keep this page focused on configuration and launch actions.") }>
            <Eye className="mr-2 size-4" />
            Review impact
          </Button>
          <Button variant="outline" size="sm" onClick={() => setScheduleOpen((current) => !current)}>
            <Clock3 className="mr-2 size-4" />
            Schedule
          </Button>
          <Button size="sm" className="bg-primary text-primary-foreground" onClick={() => setStatusMessage("Item heat run queued for current site context. Review customer impacts in Computation History & Impact.") }>
            <Play className="mr-2 size-4" />
            Run now
          </Button>
        </div>
      </div>

      <div className="grid gap-4 xl:grid-cols-[1.25fr_0.75fr]">
        <Card>
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between gap-4">
              <CardTitle className="text-base">Weight controls</CardTitle>
              <div className="flex items-center gap-2">
                <Badge variant={totalWeight === 100 ? "default" : "destructive"}>Total {totalWeight}%</Badge>
                <Badge variant="outline">Next run {nextRun}</Badge>
              </div>
            </div>
          </CardHeader>
          <CardContent className="grid gap-4 lg:grid-cols-[1fr_1fr_1fr_220px]">
            <div>
              <div className="mb-2 flex items-center justify-between text-sm">
                <span>Velocity α</span>
                <span className="font-medium text-primary">{alphaWeight[0]}%</span>
              </div>
              <Slider value={alphaWeight} onValueChange={setAlphaWeight} max={100} step={5} />
            </div>
            <div>
              <div className="mb-2 flex items-center justify-between text-sm">
                <span>Forecast β</span>
                <span className="font-medium text-primary">{betaWeight[0]}%</span>
              </div>
              <Slider value={betaWeight} onValueChange={setBetaWeight} max={100} step={5} />
            </div>
            <div>
              <div className="mb-2 flex items-center justify-between text-sm">
                <span>VEN γ</span>
                <span className="font-medium text-primary">{gammaWeight[0]}%</span>
              </div>
              <Slider value={gammaWeight} onValueChange={setGammaWeight} max={100} step={5} />
            </div>
            <div className="rounded-xl bg-muted/50 p-4 text-sm">
              <p className="text-muted-foreground">Model summary</p>
              <p className="mt-2 text-lg font-semibold text-foreground">Customer-owned item heat</p>
              <p className="mt-1 text-muted-foreground">Current site: Joliet FC</p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="grid gap-4 py-4 md:grid-cols-3 xl:grid-cols-3">
            <div>
              <p className="text-sm text-muted-foreground">Active version</p>
              <div className="mt-1 flex items-center gap-2">
                <Badge className="bg-primary/10 text-primary">v2026.04.15-02</Badge>
              </div>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Last run</p>
              <div className="mt-1 flex items-center gap-2 text-sm font-medium text-foreground">
                <Clock3 className="size-4 text-muted-foreground" />
                2026-04-15 02:00 CST
              </div>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Customer scope</p>
              <div className="mt-1 text-sm font-medium text-foreground">{customerScope}</div>
            </div>
          </CardContent>
        </Card>
      </div>

      {scheduleOpen && (
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base">Item heat schedule</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-4 lg:grid-cols-3">
            <div>
              <Label className="text-sm text-muted-foreground">Cadence</Label>
              <Select value={cadence} onValueChange={setCadence}>
                <SelectTrigger className="mt-1"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="daily">Daily 02:00 CST</SelectItem>
                  <SelectItem value="weekdays">Weekdays 01:30 CST</SelectItem>
                  <SelectItem value="custom">Custom cron mock</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label className="text-sm text-muted-foreground">Customer scope</Label>
              <Select value={customerScope} onValueChange={setCustomerScope}>
                <SelectTrigger className="mt-1"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="All customers in site">All customers in site</SelectItem>
                  <SelectItem value="Hydra Retail">Hydra Retail</SelectItem>
                  <SelectItem value="NorthPeak Tools">NorthPeak Tools</SelectItem>
                  <SelectItem value="MedSupply Direct">MedSupply Direct</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label className="text-sm text-muted-foreground">Owner</Label>
              <Input value={owner} onChange={(event) => setOwner(event.target.value)} className="mt-1" />
            </div>
            <div>
              <Label className="text-sm text-muted-foreground">Facility scope</Label>
              <div className="mt-1 rounded-lg bg-muted/50 p-3 text-sm text-muted-foreground">Current site only · Joliet FC</div>
            </div>
            <div>
              <Label className="text-sm text-muted-foreground">Custom cron</Label>
              <Input value={customCron} onChange={(event) => setCustomCron(event.target.value)} className="mt-1" disabled={cadence !== "custom"} />
            </div>
            <div className="rounded-lg bg-muted/50 p-3 text-sm">
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">Notify on completion</span>
                <Switch checked={notifyOnCompletion} onCheckedChange={setNotifyOnCompletion} />
              </div>
              <p className="mt-2 text-muted-foreground">Next run preview updates when saved.</p>
            </div>
            <div className="lg:col-span-3 flex gap-2">
              <Button className="bg-primary text-primary-foreground" onClick={saveSchedule}>Save schedule</Button>
              <Button variant="outline" onClick={() => setScheduleOpen(false)}>Cancel</Button>
            </div>
          </CardContent>
        </Card>
      )}

      <div className="grid min-h-0 flex-1 gap-4 xl:grid-cols-[320px_minmax(0,1fr)_360px]">
        <div className="space-y-4">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base">Filter Scope</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label className="text-sm text-muted-foreground">Customer</Label>
                <Select value={customerFilter} onValueChange={setCustomerFilter}>
                  <SelectTrigger className="mt-1"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {filters.customers.map((customer) => (
                      <SelectItem key={customer} value={customer}>{customer}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label className="text-sm text-muted-foreground">Zone Type</Label>
                <Select value={zoneFilter} onValueChange={setZoneFilter}>
                  <SelectTrigger className="mt-1"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {filters.zones.map((zone) => (
                      <SelectItem key={zone} value={zone}>{zone}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label className="text-sm text-muted-foreground">Category</Label>
                <Select value={categoryFilter} onValueChange={setCategoryFilter}>
                  <SelectTrigger className="mt-1"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {filters.categories.map((category) => (
                      <SelectItem key={category} value={category}>{category}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label className="text-sm text-muted-foreground">Customer / SKU search</Label>
                <div className="relative mt-1">
                  <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                  <Input value={search} onChange={(event) => setSearch(event.target.value)} className="pl-10" placeholder="Hydra, SKU-2381, med..." />
                </div>
              </div>
              <Button variant="outline" className="w-full justify-start">
                <Filter className="mr-2 size-4" />
                Save review filter set
              </Button>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base">Requirement Notes</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-sm text-muted-foreground">
              <p>Facility is fixed by entry point. Customer is the real in-app business context for item heat review.</p>
              <p>Each SKU is shown as customer-owned so developers can see the intended tenancy model.</p>
            </CardContent>
          </Card>
        </div>

        <Card className="min-h-0">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between gap-4">
              <div>
                <CardTitle className="text-base">Customer item heat review</CardTitle>
                <p className="text-sm text-muted-foreground">Velocity, demand forecast, and VEN criticality blended into a customer-scoped heat model.</p>
              </div>
              <Badge variant="outline">{filteredItems.length} customer items in view</Badge>
            </div>
          </CardHeader>
          <CardContent className="min-h-0 p-0">
            <Table>
              <TableHeader>
                <TableRow className="bg-muted/40">
                  <TableHead>Customer / SKU</TableHead>
                  <TableHead>Description</TableHead>
                  <TableHead>Velocity</TableHead>
                  <TableHead>VEN</TableHead>
                  <TableHead>Forecast</TableHead>
                  <TableHead>W_item</TableHead>
                  <TableHead>Trend</TableHead>
                  <TableHead>Override</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredItems.map((item) => {
                  const score = item.override?.score ?? item.wItem
                  return (
                    <TableRow
                      key={`${item.customer}-${item.sku}`}
                      className={selectedItem.sku === item.sku ? "bg-primary/5" : "cursor-pointer"}
                      onClick={() => setSelectedSku(item.sku)}
                    >
                      <TableCell>
                        <div>
                          <p className="font-medium text-primary">{item.sku}</p>
                          <p className="text-xs text-muted-foreground">{item.customer}</p>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div>
                          <p className="font-medium text-foreground">{item.description}</p>
                          <p className="text-xs text-muted-foreground">{item.zone} · {item.category}</p>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="font-medium">{item.velocity}</div>
                        <p className="text-xs text-muted-foreground">90-day normalized</p>
                      </TableCell>
                      <TableCell>
                        <Badge variant={item.ven === "Vital" ? "default" : "secondary"}>{item.ven}</Badge>
                      </TableCell>
                      <TableCell>{item.forecast.toLocaleString()}</TableCell>
                      <TableCell>
                        <div className="font-semibold text-foreground">{score.toFixed(1)}</div>
                        {item.override && <p className="text-xs text-amber-600">manual priority</p>}
                      </TableCell>
                      <TableCell><TrendBars trend={item.trend} /></TableCell>
                      <TableCell>
                        {item.override ? (
                          <Badge className="bg-amber-100 text-amber-700">Override</Badge>
                        ) : (
                          <Badge variant="outline">Auto</Badge>
                        )}
                      </TableCell>
                    </TableRow>
                  )
                })}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        <div className="space-y-4">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base">Selected customer item</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <p className="text-lg font-semibold text-foreground">{selectedItem.description}</p>
                <p className="text-sm text-primary">{selectedItem.customer} · {selectedItem.sku}</p>
              </div>
              <div className="grid grid-cols-2 gap-3 text-sm">
                <div className="rounded-lg bg-muted/50 p-3">
                  <p className="text-muted-foreground">Current W_item</p>
                  <p className="text-xl font-semibold text-foreground">{activeWItem.toFixed(1)}</p>
                </div>
                <div className="rounded-lg bg-muted/50 p-3">
                  <p className="text-muted-foreground">Forecast</p>
                  <p className="text-xl font-semibold text-foreground">{selectedItem.forecast}</p>
                </div>
              </div>
              <div className="rounded-lg border border-dashed border-border p-3 text-sm text-muted-foreground">
                {selectedItem.override
                  ? `${selectedItem.override.owner}: ${selectedItem.override.reason}`
                  : "No manual override. This customer-owned SKU follows the weighted scoring model only."}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base">Manual override</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div>
                <Label className="text-sm text-muted-foreground">Fixed W_item</Label>
                <Input value={overrideScore} onChange={(event) => setOverrideScore(event.target.value)} placeholder="0 - 100" className="mt-1" />
              </div>
              <div>
                <Label className="text-sm text-muted-foreground">Reason code / note</Label>
                <Input value={overrideReason} onChange={(event) => setOverrideReason(event.target.value)} placeholder="Customer SLA, launch promo, safety stock..." className="mt-1" />
              </div>
              <div className="flex gap-2">
                <Button className="flex-1 bg-primary text-primary-foreground" onClick={saveOverride}>Save override</Button>
                <Button variant="outline" className="flex-1" onClick={restoreAuto}>Restore auto</Button>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-base">Impact preview</CardTitle>
                <Button variant="ghost" size="sm" onClick={() => setReviewMode(reviewMode === "impact" ? "audit" : "impact")}>{reviewMode === "impact" ? "Show audit" : "Show impact"}</Button>
              </div>
            </CardHeader>
            <CardContent>
              {reviewMode === "impact" ? (
                <div className="space-y-3 text-sm">
                  <div className="rounded-lg bg-muted/50 p-3">
                    <div className="flex items-center justify-between">
                      <span className="text-muted-foreground">Customer tier movement</span>
                      <span className="font-semibold text-foreground">Hydra +12 / NorthPeak +5</span>
                    </div>
                  </div>
                  <div className="rounded-lg bg-muted/50 p-3">
                    <div className="flex items-center justify-between">
                      <span className="text-muted-foreground">Putaway impact</span>
                      <span className="font-semibold text-foreground">126 receipts across 3 customers</span>
                    </div>
                  </div>
                  <div className="rounded-lg bg-muted/50 p-3">
                    <div className="flex items-center justify-between">
                      <span className="text-muted-foreground">Replenishment sensitivity</span>
                      <span className="font-semibold text-foreground">+3 customer pick faces</span>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="space-y-3 text-sm text-muted-foreground">
                  <p>Audit stub for developers:</p>
                  <div className="rounded-lg border border-dashed border-border p-3">Changed by Ops Supervisor · Manual override requires comment and visible owner.</div>
                  <div className="rounded-lg border border-dashed border-border p-3">Customer ownership preserved in the audit trail.</div>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>

      <div className="flex items-center justify-between rounded-lg border border-dashed border-border bg-muted/30 px-4 py-3 text-sm">
        <div className="flex items-center gap-2 text-muted-foreground">
          <Sparkles className="size-4 text-primary" />
          <span>{statusMessage}</span>
        </div>
        <div className="flex items-center gap-2 text-muted-foreground">
          <TrendingUp className="size-4" />
          <span>Mockup intent: explain customer-scoped scoring behavior before backend implementation.</span>
        </div>
      </div>
    </div>
  )
}

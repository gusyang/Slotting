"use client"

import { useMemo, useState } from "react"
import {
  Clock3,
  Crosshair,
  Eye,
  Filter,
  Layers3,
  MapPinned,
  Play,
  Search,
  Sparkles,
  Upload,
  ZoomIn,
  ZoomOut,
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

type LocationRecord = {
  id: string
  aisle: string
  travel: number
  level: number
  access: number
  cube: number
  score: number
  suitability: string
  customer: string | null
  vlg: string
  vlgType: "Customer-assigned" | "Public"
  override?: { score: number; reason: string }
}

const initialLocations: LocationRecord[] = [
  { id: "A-01-01-2", aisle: "A", travel: 96, level: 100, access: 95, cube: 82, score: 94.6, suitability: "Golden", customer: "Hydra Retail", vlg: "HYDRA-PICK-A", vlgType: "Customer-assigned" },
  { id: "A-03-02-2", aisle: "A", travel: 92, level: 100, access: 88, cube: 76, score: 90.4, suitability: "Golden", customer: null, vlg: "PUBLIC-PICK-A", vlgType: "Public" },
  { id: "B-03-04-1", aisle: "B", travel: 64, level: 72, access: 70, cube: 88, score: 71.5, suitability: "Silver", customer: "NorthPeak Tools", vlg: "NORTHPEAK-RESERVE", vlgType: "Customer-assigned" },
  { id: "C-05-02-1", aisle: "C", travel: 48, level: 58, access: 65, cube: 92, score: 58.9, suitability: "Bronze", customer: null, vlg: "PUBLIC-BULK-01", vlgType: "Public" },
  { id: "D-07-01-3", aisle: "D", travel: 30, level: 54, access: 52, cube: 75, score: 46.2, suitability: "Bronze", customer: "MedSupply Direct", vlg: "MEDSUPPLY-SECURE", vlgType: "Customer-assigned", override: { score: 30, reason: "Reserve blocked for customer-specific hazmat overflow" } },
  { id: "B-02-01-2", aisle: "B", travel: 74, level: 84, access: 78, cube: 68, score: 79.1, suitability: "Silver", customer: "Hydra Retail", vlg: "HYDRA-CASE-B", vlgType: "Customer-assigned" },
  { id: "C-04-03-2", aisle: "C", travel: 52, level: 66, access: 72, cube: 86, score: 64.8, suitability: "Silver", customer: null, vlg: "PUBLIC-RESERVE-C", vlgType: "Public" },
  { id: "D-06-04-1", aisle: "D", travel: 38, level: 62, access: 58, cube: 81, score: 55.4, suitability: "Bronze", customer: "NorthPeak Tools", vlg: "NORTHPEAK-TOOLS-D", vlgType: "Customer-assigned" },
]

const filterOptions = {
  customers: ["All Customers", "Hydra Retail", "NorthPeak Tools", "MedSupply Direct"],
  suitability: ["All Suitability", "Golden", "Silver", "Bronze"],
  vlgType: ["All VLG types", "Customer-assigned", "Public"],
}

const customerColors: Record<string, string> = {
  "Hydra Retail": "#0ea5e9",
  "NorthPeak Tools": "#8b5cf6",
  "MedSupply Direct": "#ef4444",
}

const aisles = ["A", "B", "C", "D"]
const bayCount = 7
const slotColumns = [1, 2, 3, 4]

function parseLocationId(id: string) {
  const [aisle, bay, slot, level] = id.split("-")
  return {
    aisle,
    bay: Number(bay),
    slot: Number(slot),
    level: Number(level),
  }
}

function getScoreColor(score: number) {
  if (score >= 85) return "#16a34a"
  if (score >= 65) return "#f59e0b"
  return "#ef4444"
}

export default function LocationModelingPage() {
  const [locations, setLocations] = useState(initialLocations)
  const [selectedLocationId, setSelectedLocationId] = useState(initialLocations[0].id)
  const [zoom, setZoom] = useState(1)
  const [distanceWeight, setDistanceWeight] = useState([50])
  const [levelWeight, setLevelWeight] = useState([20])
  const [accessWeight, setAccessWeight] = useState([20])
  const [cubeWeight, setCubeWeight] = useState([10])
  const [customerFilter, setCustomerFilter] = useState("All Customers")
  const [suitabilityFilter, setSuitabilityFilter] = useState("All Suitability")
  const [vlgTypeFilter, setVlgTypeFilter] = useState("All VLG types")
  const [search, setSearch] = useState("")
  const [goldenLevel, setGoldenLevel] = useState("Level 2")
  const [exitX, setExitX] = useState("14")
  const [exitY, setExitY] = useState("38")
  const [overrideScore, setOverrideScore] = useState("")
  const [overrideReason, setOverrideReason] = useState("")
  const [scheduleOpen, setScheduleOpen] = useState(false)
  const [cadence, setCadence] = useState("daily")
  const [customerScope, setCustomerScope] = useState("All customers in site")
  const [owner, setOwner] = useState("Slotting Planner")
  const [customCron, setCustomCron] = useState("0 3 * * *")
  const [notifyOnCompletion, setNotifyOnCompletion] = useState(true)
  const [nextRun, setNextRun] = useState("2026-04-16 03:00 CST")
  const [mapLayer, setMapLayer] = useState<"score" | "vlg" | "customer">("score")
  const [statusMessage, setStatusMessage] = useState("Location value now distinguishes customer-assigned VLGs from public VLGs within a professional warehouse GIS-style map view.")

  const visibleLocations = useMemo(() => {
    return locations.filter((location) => {
      const matchesCustomer = customerFilter === "All Customers" || location.customer === customerFilter
      const matchesSuitability = suitabilityFilter === "All Suitability" || location.suitability === suitabilityFilter
      const matchesVlgType = vlgTypeFilter === "All VLG types" || location.vlgType === vlgTypeFilter
      const matchesSearch =
        search.length === 0 ||
        location.id.toLowerCase().includes(search.toLowerCase()) ||
        location.aisle.toLowerCase().includes(search.toLowerCase()) ||
        location.vlg.toLowerCase().includes(search.toLowerCase()) ||
        (location.customer ?? "public").toLowerCase().includes(search.toLowerCase())

      return matchesCustomer && matchesSuitability && matchesVlgType && matchesSearch
    })
  }, [customerFilter, locations, search, suitabilityFilter, vlgTypeFilter])

  const selectedLocation = useMemo(
    () => visibleLocations.find((location) => location.id === selectedLocationId) ?? visibleLocations[0] ?? locations[0],
    [locations, selectedLocationId, visibleLocations]
  )

  const totalWeight = distanceWeight[0] + levelWeight[0] + accessWeight[0] + cubeWeight[0]

  const saveOverride = () => {
    if (!overrideScore || !overrideReason) return

    setLocations((current) =>
      current.map((location) =>
        location.id === selectedLocation.id
          ? {
              ...location,
              override: {
                score: Number(overrideScore),
                reason: overrideReason,
              },
            }
          : location
      )
    )
    setOverrideScore("")
    setOverrideReason("")
    setStatusMessage(`Manual W_loc override saved for ${selectedLocation.id} / ${selectedLocation.vlg}.`)
  }

  const restoreAuto = () => {
    setLocations((current) =>
      current.map((location) =>
        location.id === selectedLocation.id
          ? {
              ...location,
              override: undefined,
            }
          : location
      )
    )
    setStatusMessage(`Returned ${selectedLocation.id} to calculated location value.`)
  }

  const saveSchedule = () => {
    const computedNextRun = cadence === "weekdays" ? "2026-04-16 02:30 CST" : cadence === "custom" ? "Custom cron preview: 2026-04-16 03:00 CST" : "2026-04-16 03:00 CST"
    setNextRun(computedNextRun)
    setScheduleOpen(false)
    setStatusMessage(`Location value schedule saved for ${customerScope}. Next run: ${computedNextRun}. Owner: ${owner}.`)
  }

  const getTileStyle = (location: LocationRecord) => {
    const effectiveScore = location.override?.score ?? location.score
    const borderColor =
      mapLayer === "score"
        ? getScoreColor(effectiveScore)
        : mapLayer === "vlg"
          ? location.vlgType === "Customer-assigned"
            ? "#8b5cf6"
            : "#2563eb"
          : customerColors[location.customer ?? ""] ?? "#2563eb"

    const backgroundColor =
      mapLayer === "score"
        ? `${getScoreColor(effectiveScore)}22`
        : mapLayer === "vlg"
          ? location.vlgType === "Customer-assigned"
            ? "#8b5cf622"
            : "#2563eb22"
          : `${customerColors[location.customer ?? ""] ?? "#64748b"}22`

    return { borderColor, backgroundColor }
  }

  return (
    <div className="flex min-h-full flex-col gap-4">
      <div className="flex items-center justify-between rounded-xl border border-border bg-card p-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-semibold text-foreground">Location Value Configuration</h1>
            <Badge className="bg-primary/10 text-primary">Scoring configuration</Badge>
          </div>
          <p className="mt-1 text-sm text-muted-foreground">Tune the location model with customer-assigned and public VLG context for the current facility.</p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={() => setStatusMessage("Review output in Computation History & Impact after running the location model.") }>
            <Eye className="mr-2 size-4" />
            Review impact
          </Button>
          <Button variant="outline" size="sm" onClick={() => setScheduleOpen((current) => !current)}>
            <Clock3 className="mr-2 size-4" />
            Schedule
          </Button>
          <Button size="sm" className="bg-primary text-primary-foreground" onClick={() => setStatusMessage("Location value run queued for current site context. Review VLG impacts in Computation History & Impact.") }>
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
          <CardContent className="grid gap-4 lg:grid-cols-[1fr_1fr_1fr_1fr_220px]">
            <div>
              <div className="mb-2 flex items-center justify-between text-sm">
                <span>Distance</span>
                <span className="font-medium text-primary">{distanceWeight[0]}%</span>
              </div>
              <Slider value={distanceWeight} onValueChange={setDistanceWeight} max={100} step={5} />
            </div>
            <div>
              <div className="mb-2 flex items-center justify-between text-sm">
                <span>Level</span>
                <span className="font-medium text-primary">{levelWeight[0]}%</span>
              </div>
              <Slider value={levelWeight} onValueChange={setLevelWeight} max={100} step={5} />
            </div>
            <div>
              <div className="mb-2 flex items-center justify-between text-sm">
                <span>Accessibility</span>
                <span className="font-medium text-primary">{accessWeight[0]}%</span>
              </div>
              <Slider value={accessWeight} onValueChange={setAccessWeight} max={100} step={5} />
            </div>
            <div>
              <div className="mb-2 flex items-center justify-between text-sm">
                <span>Available cube</span>
                <span className="font-medium text-primary">{cubeWeight[0]}%</span>
              </div>
              <Slider value={cubeWeight} onValueChange={setCubeWeight} max={100} step={5} />
            </div>
            <div className="rounded-xl bg-muted/50 p-4 text-sm">
              <p className="text-muted-foreground">Model summary</p>
              <p className="mt-2 text-lg font-semibold text-foreground">Customer + Public VLG mix</p>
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
                2026-04-15 03:00 CST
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
            <CardTitle className="text-base">Location value schedule</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-4 lg:grid-cols-3">
            <div>
              <Label className="text-sm text-muted-foreground">Cadence</Label>
              <Select value={cadence} onValueChange={setCadence}>
                <SelectTrigger className="mt-1"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="daily">Daily 03:00 CST</SelectItem>
                  <SelectItem value="weekdays">Weekdays 02:30 CST</SelectItem>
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

      <div className="grid items-start gap-4 xl:grid-cols-[320px_minmax(0,1fr)_360px]">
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
                    {filterOptions.customers.map((option) => (
                      <SelectItem key={option} value={option}>{option}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label className="text-sm text-muted-foreground">VLG type</Label>
                <Select value={vlgTypeFilter} onValueChange={setVlgTypeFilter}>
                  <SelectTrigger className="mt-1"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {filterOptions.vlgType.map((option) => (
                      <SelectItem key={option} value={option}>{option}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label className="text-sm text-muted-foreground">Suitability</Label>
                <Select value={suitabilityFilter} onValueChange={setSuitabilityFilter}>
                  <SelectTrigger className="mt-1"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {filterOptions.suitability.map((option) => (
                      <SelectItem key={option} value={option}>{option}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label className="text-sm text-muted-foreground">Location / VLG search</Label>
                <div className="relative mt-1">
                  <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                  <Input value={search} onChange={(event) => setSearch(event.target.value)} className="pl-10" placeholder="A-01, HYDRA-PICK-A, public..." />
                </div>
              </div>
              <div>
                <Label className="text-sm text-muted-foreground">Golden level</Label>
                <Select value={goldenLevel} onValueChange={setGoldenLevel}>
                  <SelectTrigger className="mt-1"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Level 1">Level 1</SelectItem>
                    <SelectItem value="Level 2">Level 2</SelectItem>
                    <SelectItem value="Level 3">Level 3</SelectItem>
                  </SelectContent>
                </Select>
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
              <p>Facility is fixed by entry point. The meaningful in-app context is customer ownership and VLG type.</p>
              <p>Locations can be customer-assigned or public; that relationship should remain visible across the product.</p>
            </CardContent>
          </Card>
        </div>

        <div className="flex min-w-0 flex-col gap-4">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base">GIS layout controls</CardTitle>
            </CardHeader>
            <CardContent className="grid gap-4 md:grid-cols-6">
              <div className="md:col-span-2 rounded-lg bg-muted/50 p-3 text-sm text-muted-foreground">
                <p className="text-muted-foreground">Facility context</p>
                <p className="font-semibold text-foreground">Current site · Joliet FC</p>
              </div>
              <div>
                <Label className="text-sm text-muted-foreground">Exit X</Label>
                <Input value={exitX} onChange={(event) => setExitX(event.target.value)} className="mt-1" />
              </div>
              <div>
                <Label className="text-sm text-muted-foreground">Exit Y</Label>
                <Input value={exitY} onChange={(event) => setExitY(event.target.value)} className="mt-1" />
              </div>
              <div className="flex items-end gap-2">
                <Button variant="outline" className="w-full" onClick={() => setStatusMessage(`Exit point anchored at (${exitX}, ${exitY}) for current site context.`) }>
                  <Crosshair className="mr-2 size-4" />
                  Set on map
                </Button>
              </div>
              <div className="flex items-end gap-2">
                <Button variant="outline" className="w-full" onClick={() => setStatusMessage("Blueprint upload is mocked for UI walkthrough only.") }>
                  <Upload className="mr-2 size-4" />
                  Upload blueprint
                </Button>
              </div>
            </CardContent>
          </Card>

          <Card className="min-h-0">
            <CardHeader className="pb-3">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <CardTitle className="text-base">Current facility layout</CardTitle>
                  <p className="text-sm text-muted-foreground">Professional warehouse GIS-style slot map with aisle racks, dock lanes, and customer/public VLG overlays.</p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <Button variant={mapLayer === "score" ? "default" : "outline"} size="sm" onClick={() => setMapLayer("score")}>Score</Button>
                  <Button variant={mapLayer === "vlg" ? "default" : "outline"} size="sm" onClick={() => setMapLayer("vlg")}>VLG</Button>
                  <Button variant={mapLayer === "customer" ? "default" : "outline"} size="sm" onClick={() => setMapLayer("customer")}>Customer</Button>
                  <Button variant="outline" size="sm" onClick={() => setStatusMessage("Batch select mode highlighted VLG groups by aisle.") }>
                    <Layers3 className="mr-2 size-4" />
                    Batch edit
                  </Button>
                  <Button variant="outline" size="icon" className="size-8" onClick={() => setZoom((current) => Math.max(0.7, current - 0.1))}>
                    <ZoomOut className="size-4" />
                  </Button>
                  <span className="w-12 text-center text-sm">{Math.round(zoom * 100)}%</span>
                  <Button variant="outline" size="icon" className="size-8" onClick={() => setZoom((current) => Math.min(1.5, current + 0.1))}>
                    <ZoomIn className="size-4" />
                  </Button>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto rounded-xl border border-border bg-slate-100 p-4">
                <div
                  className="relative h-[620px] min-w-[920px] overflow-hidden rounded-xl border border-slate-300 bg-slate-50"
                  style={{
                    transform: `scale(${zoom})`,
                    transformOrigin: "top left",
                    backgroundImage:
                      "linear-gradient(to right, rgba(148,163,184,0.12) 1px, transparent 1px), linear-gradient(to bottom, rgba(148,163,184,0.12) 1px, transparent 1px)",
                    backgroundSize: "24px 24px",
                  }}
                >
                  <div className="absolute inset-y-0 left-0 w-24 bg-slate-900/90 text-white">
                    <div className="border-b border-white/10 px-4 py-4 text-sm font-semibold">Outbound</div>
                    <div className="px-4 py-3 text-xs text-slate-300">Dock line</div>
                    <div className="mt-8 px-4 text-[11px] text-slate-300">Priority lanes pull from here first.</div>
                    <div className="absolute bottom-6 left-4 flex items-center gap-2 rounded-lg bg-emerald-500/15 px-3 py-2 text-xs text-emerald-200">
                      <MapPinned className="size-4" />
                      Door 02
                    </div>
                  </div>

                  <div className="absolute left-24 right-0 top-0 h-16 border-b border-slate-300 bg-white/80 px-6 py-3 backdrop-blur">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm font-semibold text-slate-900">Joliet FC · Slot Map Layer</p>
                        <p className="text-xs text-slate-500">Layer: {mapLayer === "score" ? "score heat" : mapLayer === "vlg" ? "VLG ownership" : "customer overlay"}</p>
                      </div>
                      <div className="flex items-center gap-2 text-xs text-slate-600">
                        <span className="rounded-full bg-slate-200 px-2 py-1">Cross-aisle path</span>
                        <span className="rounded-full bg-slate-200 px-2 py-1">Pick module</span>
                        <span className="rounded-full bg-slate-200 px-2 py-1">Reserve module</span>
                      </div>
                    </div>
                  </div>

                  <div className="absolute left-24 right-0 top-16 h-10 border-b border-dashed border-slate-300 bg-slate-200/70 px-6 py-2 text-xs font-medium text-slate-600">
                    Main travel spine · forklifts and replenishment movement
                  </div>

                  <div className="absolute left-24 right-0 top-28 bottom-0 px-10 py-8">
                    <div className="grid h-full grid-cols-4 gap-8">
                      {aisles.map((aisle, aisleIndex) => (
                        <div key={aisle} className="relative rounded-xl border border-slate-300 bg-white/80 shadow-sm">
                          <div className="border-b border-slate-200 px-4 py-3">
                            <div className="flex items-center justify-between">
                              <p className="text-sm font-semibold text-slate-900">Aisle {aisle}</p>
                              <Badge variant="outline">Module {aisleIndex + 1}</Badge>
                            </div>
                          </div>
                          <div className="grid grid-cols-[40px_repeat(4,minmax(0,1fr))] gap-x-2 gap-y-3 px-3 py-4">
                            {Array.from({ length: bayCount }).map((_, bayIndex) => (
                              <>
                                <div key={`${aisle}-bay-${bayIndex}-label`} className="flex items-center justify-center text-[11px] font-medium text-slate-500">
                                  {String(bayIndex + 1).padStart(2, "0")}
                                </div>
                                {slotColumns.map((slot) => {
                                  const liveLocation = visibleLocations.find((location) => {
                                    const parsed = parseLocationId(location.id)
                                    return parsed.aisle === aisle && parsed.bay === bayIndex + 1 && parsed.slot === slot
                                  })

                                  if (!liveLocation) {
                                    return (
                                      <div
                                        key={`${aisle}-${bayIndex + 1}-${slot}`}
                                        className="h-11 rounded-md border border-dashed border-slate-300 bg-slate-100/70"
                                      />
                                    )
                                  }

                                  const parsed = parseLocationId(liveLocation.id)
                                  const tileStyle = getTileStyle(liveLocation)
                                  const effectiveScore = liveLocation.override?.score ?? liveLocation.score

                                  return (
                                    <button
                                      key={liveLocation.id}
                                      type="button"
                                      onClick={() => setSelectedLocationId(liveLocation.id)}
                                      className={`relative h-11 rounded-md border text-left transition hover:scale-[1.02] ${selectedLocation.id === liveLocation.id ? "ring-2 ring-primary ring-offset-2" : ""}`}
                                      style={{
                                        borderColor: tileStyle.borderColor,
                                        backgroundColor: tileStyle.backgroundColor,
                                      }}
                                      title={`${liveLocation.id} · ${liveLocation.vlg}`}
                                    >
                                      <div className="px-2 py-1.5">
                                        <p className="truncate text-[11px] font-semibold text-slate-900">{liveLocation.id}</p>
                                        <p className="truncate text-[10px] text-slate-600">{mapLayer === "score" ? `S ${effectiveScore.toFixed(0)}` : mapLayer === "vlg" ? liveLocation.vlgType : liveLocation.customer ?? "Public"}</p>
                                      </div>
                                      {liveLocation.override && <div className="absolute right-1 top-1 size-2 rounded-full bg-rose-500" />}
                                      {parsed.level === 2 && <div className="absolute bottom-1 right-1 text-[9px] text-slate-500">L2</div>}
                                      {parsed.level === 3 && <div className="absolute bottom-1 right-1 text-[9px] text-slate-500">L3</div>}
                                    </button>
                                  )
                                })}
                              </>
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="absolute bottom-4 left-32 rounded-xl border border-slate-300 bg-white/90 p-4 text-xs shadow-sm backdrop-blur">
                    <p className="mb-2 font-semibold text-slate-900">Legend</p>
                    <div className="space-y-2 text-slate-600">
                      <div className="flex items-center gap-2"><span className="size-3 rounded-sm border" style={{ borderColor: "#8b5cf6", backgroundColor: "#8b5cf622" }} /> Customer-assigned VLG</div>
                      <div className="flex items-center gap-2"><span className="size-3 rounded-sm border" style={{ borderColor: "#2563eb", backgroundColor: "#2563eb22" }} /> Public VLG</div>
                      <div className="flex items-center gap-2"><span className="size-3 rounded-full bg-rose-500" /> Override present</div>
                      <div className="flex items-center gap-2"><span className="size-3 rounded-sm bg-emerald-500" /> High score slot</div>
                    </div>
                  </div>

                  <div className="absolute bottom-4 right-4 w-72 rounded-xl border border-slate-300 bg-white/90 p-4 text-xs shadow-sm backdrop-blur">
                    <p className="text-sm font-semibold text-slate-900">Map inspector</p>
                    <div className="mt-3 space-y-2 text-slate-600">
                      <div className="flex items-center justify-between"><span>Selected</span><span className="font-medium text-slate-900">{selectedLocation.id}</span></div>
                      <div className="flex items-center justify-between"><span>VLG</span><span className="font-medium text-slate-900">{selectedLocation.vlg}</span></div>
                      <div className="flex items-center justify-between"><span>Owner</span><span className="font-medium text-slate-900">{selectedLocation.customer ?? "Public shared"}</span></div>
                      <div className="flex items-center justify-between"><span>Travel / cube</span><span className="font-medium text-slate-900">{selectedLocation.travel} / {selectedLocation.cube}%</span></div>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base">Location score table</CardTitle>
            </CardHeader>
            <CardContent className="overflow-x-auto p-0">
              <Table className="min-w-[760px]">
                <TableHeader>
                  <TableRow className="bg-muted/40">
                    <TableHead>Location / VLG</TableHead>
                    <TableHead>Travel</TableHead>
                    <TableHead>Level</TableHead>
                    <TableHead>Access</TableHead>
                    <TableHead>Avail. cube</TableHead>
                    <TableHead>W_loc</TableHead>
                    <TableHead>Mode</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {visibleLocations.map((location) => {
                    const score = location.override?.score ?? location.score
                    return (
                      <TableRow
                        key={location.id}
                        className={selectedLocation.id === location.id ? "bg-primary/5" : "cursor-pointer"}
                        onClick={() => setSelectedLocationId(location.id)}
                      >
                        <TableCell>
                          <div>
                            <p className="font-medium text-primary">{location.id}</p>
                            <p className="text-xs text-muted-foreground">{location.vlg} · {location.customer ?? "Public shared"}</p>
                          </div>
                        </TableCell>
                        <TableCell>{location.travel}</TableCell>
                        <TableCell>{location.level}</TableCell>
                        <TableCell>{location.access}</TableCell>
                        <TableCell>{location.cube}%</TableCell>
                        <TableCell className="font-semibold">{score.toFixed(1)}</TableCell>
                        <TableCell>
                          <Badge variant={location.vlgType === "Customer-assigned" ? "default" : "outline"}>{location.vlgType}</Badge>
                        </TableCell>
                      </TableRow>
                    )
                  })}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </div>

        <div className="space-y-4">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base">Selected location</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 text-sm">
              <div>
                <p className="text-lg font-semibold text-foreground">{selectedLocation.id}</p>
                <p className="text-muted-foreground">{selectedLocation.vlg} · {selectedLocation.vlgType}</p>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-lg bg-muted/50 p-3">
                  <p className="text-muted-foreground">Travel score</p>
                  <p className="text-xl font-semibold">{selectedLocation.travel}</p>
                </div>
                <div className="rounded-lg bg-muted/50 p-3">
                  <p className="text-muted-foreground">Effective W_loc</p>
                  <p className="text-xl font-semibold">{(selectedLocation.override?.score ?? selectedLocation.score).toFixed(1)}</p>
                </div>
              </div>
              <div className="rounded-lg border border-dashed border-border p-3 text-muted-foreground">
                {selectedLocation.customer
                  ? `Customer owner: ${selectedLocation.customer}. This VLG is reserved for customer-specific storage logic.`
                  : "Public VLG. This slot can be used as a shared fallback when customer-assigned VLG rules allow it."}
              </div>
              <div className="rounded-lg border border-dashed border-border p-3 text-muted-foreground">
                {selectedLocation.override?.reason ?? "No override in place. Floor value follows automated calculation."}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base">Manual override</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div>
                <Label className="text-sm text-muted-foreground">Fixed W_loc</Label>
                <Input value={overrideScore} onChange={(event) => setOverrideScore(event.target.value)} className="mt-1" placeholder="0 - 100" />
              </div>
              <div>
                <Label className="text-sm text-muted-foreground">Reason</Label>
                <Input value={overrideReason} onChange={(event) => setOverrideReason(event.target.value)} className="mt-1" placeholder="Customer reserve, public overflow, hazmat hold..." />
              </div>
              <div className="flex gap-2">
                <Button className="flex-1 bg-primary text-primary-foreground" onClick={saveOverride}>Apply override</Button>
                <Button variant="outline" className="flex-1" onClick={restoreAuto}>Restore auto</Button>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base">Mockup guidance</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-sm text-muted-foreground">
              <p>Customer-assigned and public VLG context should stay visible anywhere a location is scored or recommended.</p>
              <p>{statusMessage}</p>
            </CardContent>
          </Card>
        </div>
      </div>

      <div className="rounded-lg border border-dashed border-border bg-muted/30 px-4 py-3 text-sm text-muted-foreground">
        <div className="flex items-center gap-2 text-primary"><Sparkles className="size-4" /> {statusMessage}</div>
      </div>
    </div>
  )
}

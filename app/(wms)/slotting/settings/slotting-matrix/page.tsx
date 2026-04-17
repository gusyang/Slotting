"use client"

import { useMemo, useState } from "react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Slider } from "@/components/ui/slider"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Eye, Search, ShieldCheck, Sparkles } from "lucide-react"

const cycleState = {
  preferred: "allowed",
  allowed: "blocked",
  blocked: "preferred",
} as const

const matrixText = {
  preferred: { label: "Preferred", classes: "bg-emerald-100 text-emerald-800 border-emerald-200" },
  allowed: { label: "Allowed", classes: "bg-amber-100 text-amber-800 border-amber-200" },
  blocked: { label: "Blocked", classes: "bg-rose-100 text-rose-800 border-rose-200" },
} as const

const sampleAssignments = [
  { customer: "MedSupply Direct", sku: "SKU-9991", vlg: "MEDSUPPLY-FAST", location: "A-01-01-2", reason: "Emergency item must stay within customer-assigned fast-access VLG" },
  { customer: "NorthPeak Tools", sku: "SKU-6024", vlg: "NORTHPEAK-RESERVE", location: "B-03-04-1", reason: "Customer packaging spec requires tool cage adjacency" },
]

const testScenarios = {
  "MedSupply Direct / SKU-9991": [
    { location: "A-01-01-2", vlg: "MEDSUPPLY-FAST", reason: "Customer-assigned VLG overrides public options for safety handling" },
  ],
  "Hydra Retail / SKU-2381": [
    { location: "A-01-06-2", vlg: "PUBLIC-PICK-A", reason: "Preferred public VLG because no dedicated Hydra lane is blocked" },
    { location: "B-03-04-1", vlg: "NORTHPEAK-RESERVE", reason: "Blocked because another customer VLG is reserved" },
  ],
  "NorthPeak Tools / SKU-4502": [
    { location: "B-03-04-1", vlg: "NORTHPEAK-RESERVE", reason: "Preferred because customer-assigned reserve VLG matches item owner" },
    { location: "C-05-02-1", vlg: "PUBLIC-BULK-01", reason: "Allowed public fallback when assigned VLG fills up" },
  ],
}

const summaryRows = [
  { label: "Customer-scoped assignments", value: "2 active pinned pairs" },
  { label: "Public fallback routes", value: "4 available policy paths" },
  { label: "Blocked cross-customer routes", value: "2 critical combinations" },
]

export default function SlottingMatrixPage() {
  const [itemHigh, setItemHigh] = useState([80])
  const [itemMedium, setItemMedium] = useState([50])
  const [locationHigh, setLocationHigh] = useState([80])
  const [locationMedium, setLocationMedium] = useState([50])
  const [matrix, setMatrix] = useState([
    ["preferred", "allowed", "blocked"],
    ["allowed", "preferred", "allowed"],
    ["blocked", "allowed", "preferred"],
  ] as (keyof typeof cycleState | "preferred")[][])
  const [assignments, setAssignments] = useState(sampleAssignments)
  const [newCustomer, setNewCustomer] = useState("")
  const [newSku, setNewSku] = useState("")
  const [newVlg, setNewVlg] = useState("")
  const [newLocation, setNewLocation] = useState("")
  const [newReason, setNewReason] = useState("")
  const [testScenario, setTestScenario] = useState("Hydra Retail / SKU-2381")
  const [search, setSearch] = useState("")
  const [statusMessage, setStatusMessage] = useState("Matching Policy now makes customer ownership and customer/public VLG relationships explicit.")

  const matrixRows = [
    `High value ≥ ${itemHigh[0]}`,
    `Medium value ${itemMedium[0]} - ${itemHigh[0] - 1}`,
    `Low value < ${itemMedium[0]}`,
  ]

  const matrixCols = [
    `Golden ≥ ${locationHigh[0]}`,
    `Silver ${locationMedium[0]} - ${locationHigh[0] - 1}`,
    `Bronze < ${locationMedium[0]}`,
  ]

  const testerResults = useMemo(() => testScenarios[testScenario as keyof typeof testScenarios] ?? [], [testScenario])
  const filteredAssignments = useMemo(
    () => assignments.filter((assignment) => assignment.customer.toLowerCase().includes(search.toLowerCase()) || assignment.sku.toLowerCase().includes(search.toLowerCase()) || assignment.vlg.toLowerCase().includes(search.toLowerCase())),
    [assignments, search]
  )

  const updateMatrixCell = (rowIndex: number, colIndex: number) => {
    setMatrix((current) =>
      current.map((row, rowPosition) =>
        row.map((cell, colPosition) =>
          rowPosition === rowIndex && colPosition === colIndex
            ? cycleState[cell as keyof typeof cycleState]
            : cell
        )
      )
    )
    setStatusMessage(`Updated rule for ${matrixRows[rowIndex]} × ${matrixCols[colIndex]}.`)
  }

  const addAssignment = () => {
    if (!newCustomer || !newSku || !newVlg || !newLocation || !newReason) return

    setAssignments((current) => [...current, { customer: newCustomer, sku: newSku, vlg: newVlg, location: newLocation, reason: newReason }])
    setNewCustomer("")
    setNewSku("")
    setNewVlg("")
    setNewLocation("")
    setNewReason("")
    setStatusMessage("Customer-specific fixed assignment added to the policy table.")
  }

  return (
    <div className="flex h-full flex-col gap-4">
      <div className="flex items-center justify-between rounded-xl border border-border bg-card p-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-semibold text-foreground">Matching Policy</h1>
            <Badge className="bg-primary/10 text-primary">Policy configuration</Badge>
          </div>
          <p className="mt-1 text-sm text-muted-foreground">Tune rules for customer-owned items and customer-assigned versus public VLG locations within the current facility.</p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={() => setStatusMessage("Impact review lives in Computation History & Impact after policy changes are applied.") }>
            <Eye className="mr-2 size-4" />
            Review impact
          </Button>
          <Button variant="outline" size="sm" onClick={() => setStatusMessage("Default matching matrix restored in the mockup.") }>
            Restore defaults
          </Button>
          <Button size="sm" className="bg-primary text-primary-foreground" onClick={() => setStatusMessage("Matching policy saved and applied in the mock flow.") }>
            <ShieldCheck className="mr-2 size-4" />
            Save & apply
          </Button>
        </div>
      </div>

      <div className="grid gap-4 xl:grid-cols-[1.25fr_0.75fr]">
        <Card>
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between gap-4">
              <CardTitle className="text-base">Threshold controls</CardTitle>
              <div className="flex items-center gap-2">
                <Badge variant="outline">3 × 3 policy matrix</Badge>
                <Badge variant="outline">Customer + VLG aware</Badge>
              </div>
            </div>
          </CardHeader>
          <CardContent className="grid gap-4 lg:grid-cols-[1fr_1fr_220px]">
            <div className="space-y-4">
              <div>
                <div className="mb-2 flex items-center justify-between text-sm">
                  <span>Item high threshold</span>
                  <span className="font-medium text-primary">≥ {itemHigh[0]}</span>
                </div>
                <Slider value={itemHigh} onValueChange={setItemHigh} max={95} min={60} step={5} />
              </div>
              <div>
                <div className="mb-2 flex items-center justify-between text-sm">
                  <span>Item medium floor</span>
                  <span className="font-medium text-primary">{itemMedium[0]}</span>
                </div>
                <Slider value={itemMedium} onValueChange={setItemMedium} max={70} min={30} step={5} />
              </div>
            </div>
            <div className="space-y-4">
              <div>
                <div className="mb-2 flex items-center justify-between text-sm">
                  <span>Location golden threshold</span>
                  <span className="font-medium text-primary">≥ {locationHigh[0]}</span>
                </div>
                <Slider value={locationHigh} onValueChange={setLocationHigh} max={95} min={60} step={5} />
              </div>
              <div>
                <div className="mb-2 flex items-center justify-between text-sm">
                  <span>Location silver floor</span>
                  <span className="font-medium text-primary">{locationMedium[0]}</span>
                </div>
                <Slider value={locationMedium} onValueChange={setLocationMedium} max={70} min={30} step={5} />
              </div>
            </div>
            <div className="rounded-xl bg-muted/50 p-4 text-sm">
              <p className="text-muted-foreground">Policy summary</p>
              {summaryRows.map((row) => (
                <div key={row.label} className="mt-3">
                  <p className="text-muted-foreground">{row.label}</p>
                  <p className="font-semibold text-foreground">{row.value}</p>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="grid gap-4 py-4 md:grid-cols-3 xl:grid-cols-3">
            <div>
              <p className="text-sm text-muted-foreground">Policy version</p>
              <div className="mt-1 flex items-center gap-2">
                <Badge className="bg-primary/10 text-primary">v2026.04.15-02</Badge>
              </div>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Current site</p>
              <p className="mt-1 text-sm font-medium text-foreground">Joliet FC</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Pinned customer SKUs</p>
              <p className="mt-1 text-sm font-medium text-foreground">{assignments.length}</p>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid min-h-0 flex-1 gap-4 xl:grid-cols-[320px_minmax(0,1fr)_360px]">
        <div className="space-y-4">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base">Filter Scope</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label className="text-sm text-muted-foreground">Search customer assignments</Label>
                <div className="relative mt-1">
                  <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                  <Input value={search} onChange={(event) => setSearch(event.target.value)} className="pl-10" placeholder="Customer, SKU, VLG" />
                </div>
              </div>
              <div className="rounded-lg border border-dashed border-border bg-muted/40 p-3 text-sm text-muted-foreground">
                Facility is fixed by entry point. Policy filtering is about customer ownership and VLG visibility, not facility switching.
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base">Requirement Notes</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-sm text-muted-foreground">
              <p>Matching Policy is still a configuration page, but it now makes customer-specific assignment and public VLG fallback explicit.</p>
              <p>Threshold controls remain global to the current facility context.</p>
            </CardContent>
          </Card>
        </div>

        <div className="space-y-4">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base">Item-to-location policy matrix</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="overflow-auto rounded-xl border border-border">
                <table className="w-full border-collapse text-sm">
                  <thead>
                    <tr className="bg-muted/40">
                      <th className="border-b border-r border-border px-4 py-3 text-left font-medium text-foreground">Item grade \ Location grade</th>
                      {matrixCols.map((column) => (
                        <th key={column} className="border-b border-border px-4 py-3 text-center font-medium text-foreground">{column}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {matrixRows.map((rowLabel, rowIndex) => (
                      <tr key={rowLabel}>
                        <td className="border-r border-border bg-muted/30 px-4 py-3 font-medium text-foreground">{rowLabel}</td>
                        {matrix[rowIndex].map((state, colIndex) => (
                          <td key={`${rowLabel}-${matrixCols[colIndex]}`} className="border-t border-border px-3 py-3 text-center">
                            <button
                              type="button"
                              onClick={() => updateMatrixCell(rowIndex, colIndex)}
                              className={`w-full rounded-lg border px-3 py-4 font-medium transition hover:opacity-90 ${matrixText[state as keyof typeof matrixText].classes}`}
                            >
                              {matrixText[state as keyof typeof matrixText].label}
                            </button>
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <p className="mt-3 text-sm text-muted-foreground">Click a cell to cycle between Preferred, Allowed, and Blocked. Use fixed assignments to bind customer-owned SKUs to customer-assigned VLGs when needed.</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base">Rule test tool</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div>
                <Label className="text-sm text-muted-foreground">Customer / SKU scenario</Label>
                <Select value={testScenario} onValueChange={setTestScenario}>
                  <SelectTrigger className="mt-1"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {Object.keys(testScenarios).map((scenario) => (
                      <SelectItem key={scenario} value={scenario}>{scenario}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                {testerResults.map((result) => (
                  <div key={`${result.location}-${result.vlg}`} className="rounded-lg border border-border bg-muted/30 p-3">
                    <div className="flex items-center justify-between gap-3">
                      <span className="font-medium text-foreground">{result.location}</span>
                      <Badge variant="outline">{result.vlg}</Badge>
                    </div>
                    <p className="mt-1 text-sm text-muted-foreground">{result.reason}</p>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="space-y-4">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base">Fixed assignments</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <Table>
                <TableHeader>
                  <TableRow className="bg-muted/40">
                    <TableHead>Customer / SKU</TableHead>
                    <TableHead>VLG / Location</TableHead>
                    <TableHead className="w-16">Action</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredAssignments.map((assignment) => (
                    <TableRow key={`${assignment.customer}-${assignment.sku}-${assignment.location}`}>
                      <TableCell>
                        <div>
                          <p className="font-medium text-primary">{assignment.customer}</p>
                          <p className="text-xs text-muted-foreground">{assignment.sku} · {assignment.reason}</p>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div>
                          <p className="font-medium text-foreground">{assignment.vlg}</p>
                          <p className="text-xs text-muted-foreground">{assignment.location}</p>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Button variant="ghost" size="sm" onClick={() => setAssignments((current) => current.filter((item) => item !== assignment))}>
                          Remove
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>

              <div className="grid gap-3 rounded-xl border border-dashed border-border p-3">
                <div>
                  <Label className="text-sm text-muted-foreground">Customer</Label>
                  <Input value={newCustomer} onChange={(event) => setNewCustomer(event.target.value)} className="mt-1" placeholder="Hydra Retail" />
                </div>
                <div>
                  <Label className="text-sm text-muted-foreground">SKU</Label>
                  <Input value={newSku} onChange={(event) => setNewSku(event.target.value)} className="mt-1" placeholder="SKU-1001" />
                </div>
                <div>
                  <Label className="text-sm text-muted-foreground">Assigned VLG</Label>
                  <Input value={newVlg} onChange={(event) => setNewVlg(event.target.value)} className="mt-1" placeholder="HYDRA-PICK-A" />
                </div>
                <div>
                  <Label className="text-sm text-muted-foreground">Pinned location</Label>
                  <Input value={newLocation} onChange={(event) => setNewLocation(event.target.value)} className="mt-1" placeholder="A-02-03-2" />
                </div>
                <div>
                  <Label className="text-sm text-muted-foreground">Reason</Label>
                  <Input value={newReason} onChange={(event) => setNewReason(event.target.value)} className="mt-1" placeholder="Customer SLA, hazmat, ergonomic hold..." />
                </div>
                <Button className="bg-primary text-primary-foreground" onClick={addAssignment}>Add fixed assignment</Button>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base">Mockup guidance</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-sm text-muted-foreground">
              <p>Same layout family as the other configuration pages, but customer/VLG relationships are the core concept instead of scheduling.</p>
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

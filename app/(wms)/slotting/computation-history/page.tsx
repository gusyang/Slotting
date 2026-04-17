"use client"

import { useMemo, useState } from "react"
import {
  ArrowRight,
  Download,
  RefreshCw,
  RotateCcw,
  ShieldCheck,
} from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"

const versionHistory = [
  {
    version: "v2026.04.15-02",
    status: "active",
    scope: "Full",
    time: "04/15 02:00",
    changedItems: 342,
    changedLocations: 1203,
    impactedCustomers: 3,
    publicVlgChanges: 6,
    moveDrafts: 18,
  },
  {
    version: "v2026.04.14-01",
    status: "review",
    scope: "Item",
    time: "04/14 13:00",
    changedItems: 128,
    changedLocations: 0,
    impactedCustomers: 2,
    publicVlgChanges: 0,
    moveDrafts: 9,
  },
  {
    version: "v2026.04.13-03",
    status: "archived",
    scope: "Location",
    time: "04/13 11:30",
    changedItems: 0,
    changedLocations: 587,
    impactedCustomers: 3,
    publicVlgChanges: 12,
    moveDrafts: 24,
  },
]

const deltaRows = {
  "v2026.04.15-02": [
    { subject: "Hydra Retail / SKU-2381", type: "W_item", from: "81.3", to: "88.4", note: "Forecast trend increased customer heat tier" },
    { subject: "PUBLIC-BULK-01 / A-01-12", type: "W_loc", from: "85.0", to: "92.5", note: "Public fallback lane reweighted after dock path update" },
    { subject: "MedSupply Direct / MEDSUPPLY-FAST", type: "VLG override", from: "41.5", to: "75.0", note: "Supervisor safety override retained for customer lane" },
  ],
  "v2026.04.14-01": [
    { subject: "Hydra Retail / SKU-2381", type: "W_item", from: "81.3", to: "88.4", note: "Demand trend increased customer priority" },
    { subject: "NorthPeak Tools / SKU-4502", type: "W_item", from: "57.2", to: "52.1", note: "Velocity cooled after promotion ended" },
  ],
  "v2026.04.13-03": [
    { subject: "PUBLIC-BULK-01 / B-03-04-1", type: "W_loc", from: "65.0", to: "71.5", note: "Public fallback lane improved after aisle cleanup" },
    { subject: "MedSupply Direct / MEDSUPPLY-SECURE", type: "VLG override", from: "46.2", to: "30.0", note: "Customer hazmat reserve protection added" },
  ],
}

export default function ComputationHistoryPage() {
  const [selectedVersion, setSelectedVersion] = useState("v2026.04.15-02")
  const [compareVersion, setCompareVersion] = useState("v2026.04.14-01")
  const [statusMessage, setStatusMessage] = useState("History & Impact is the single review page for customer-scoped score changes and VLG-aware location changes.")

  const activeVersion = useMemo(
    () => versionHistory.find((version) => version.version === selectedVersion) ?? versionHistory[0],
    [selectedVersion]
  )

  const deltas = deltaRows[selectedVersion as keyof typeof deltaRows] ?? []

  return (
    <div className="flex h-full flex-col gap-4">
      <div className="flex items-center justify-between rounded-xl border border-border bg-card p-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-semibold text-foreground">Computation History & Impact</h1>
            <Badge className="bg-primary/10 text-primary">Canonical review page</Badge>
          </div>
          <p className="mt-1 text-sm text-muted-foreground">Configuration pages own scheduling and runs. This page owns customer-scoped review, compare, and apply for the current facility.</p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={() => setStatusMessage(`Mock compare loaded for ${selectedVersion} vs ${compareVersion}.`) }>
            <RefreshCw className="mr-2 size-4" />
            Compare selected
          </Button>
          <Button variant="outline" size="sm" onClick={() => setStatusMessage("Export report triggered in the mockup. Later replace with downloadable review package.") }>
            <Download className="mr-2 size-4" />
            Export report
          </Button>
          <Button size="sm" className="bg-primary text-primary-foreground" onClick={() => setStatusMessage(`${selectedVersion} marked as promoted in the mock flow.`) }>
            <ShieldCheck className="mr-2 size-4" />
            Apply to production
          </Button>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardContent className="py-4">
            <p className="text-sm text-muted-foreground">Item heat schedule</p>
            <p className="mt-2 text-base font-semibold text-foreground">Daily · 02:00 CST · Current site</p>
            <p className="mt-1 text-sm text-muted-foreground">Customer scope: all customers in Joliet FC</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="py-4">
            <p className="text-sm text-muted-foreground">Location value schedule</p>
            <p className="mt-2 text-base font-semibold text-foreground">Daily · 03:00 CST · Current site</p>
            <p className="mt-1 text-sm text-muted-foreground">Reviews customer-assigned vs public VLG changes</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardContent className="py-4">
            <p className="text-sm text-muted-foreground">Changed items</p>
            <p className="mt-2 text-2xl font-semibold text-foreground">{activeVersion.changedItems}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="py-4">
            <p className="text-sm text-muted-foreground">Changed locations</p>
            <p className="mt-2 text-2xl font-semibold text-foreground">{activeVersion.changedLocations}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="py-4">
            <p className="text-sm text-muted-foreground">Impacted customers</p>
            <p className="mt-2 text-2xl font-semibold text-foreground">{activeVersion.impactedCustomers}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="py-4">
            <p className="text-sm text-muted-foreground">Public VLG changes</p>
            <p className="mt-2 text-2xl font-semibold text-foreground">{activeVersion.publicVlgChanges}</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid min-h-0 flex-1 gap-4 xl:grid-cols-[320px_minmax(0,1fr)]">
        <Card className="min-h-0">
          <CardHeader className="pb-3">
            <CardTitle className="text-base">Version list</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {versionHistory.map((version) => (
              <button
                key={version.version}
                type="button"
                onClick={() => setSelectedVersion(version.version)}
                className={`w-full rounded-xl border p-4 text-left transition ${selectedVersion === version.version ? "border-primary bg-primary/5" : "border-border hover:bg-muted/40"}`}
              >
                <div className="flex items-center justify-between gap-3">
                  <span className="font-medium text-primary">{version.version}</span>
                  <Badge variant={version.status === "active" ? "default" : "outline"}>{version.status}</Badge>
                </div>
                <p className="mt-2 text-sm text-muted-foreground">{version.scope} · {version.time}</p>
                <p className="mt-1 text-xs text-muted-foreground">{version.changedItems} item deltas · {version.impactedCustomers} customers</p>
              </button>
            ))}
          </CardContent>
        </Card>

        <div className="flex min-h-0 flex-col gap-4">
          <div className="grid gap-4 xl:grid-cols-[1.1fr_0.9fr]">
            <Card className="min-h-0">
              <CardHeader className="pb-3">
                <CardTitle className="text-base">Top deltas</CardTitle>
              </CardHeader>
              <CardContent className="p-0">
                <Table>
                  <TableHeader>
                    <TableRow className="bg-muted/40">
                      <TableHead>Subject</TableHead>
                      <TableHead>Type</TableHead>
                      <TableHead>From</TableHead>
                      <TableHead>To</TableHead>
                      <TableHead>Notes</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {deltas.map((delta) => (
                      <TableRow key={`${delta.subject}-${delta.type}`}>
                        <TableCell className="font-medium text-primary">{delta.subject}</TableCell>
                        <TableCell>{delta.type}</TableCell>
                        <TableCell>{delta.from}</TableCell>
                        <TableCell className="font-semibold text-foreground">{delta.to}</TableCell>
                        <TableCell className="text-muted-foreground">{delta.note}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>

            <div className="space-y-4">
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-base">Compare versions</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3 text-sm text-muted-foreground">
                  <div className="rounded-lg bg-muted/50 p-3">
                    <div className="flex items-center justify-between gap-3">
                      <span>Primary version</span>
                      <span className="font-medium text-foreground">{selectedVersion}</span>
                    </div>
                  </div>
                  <div className="rounded-lg bg-muted/50 p-3">
                    <div className="flex items-center justify-between gap-3">
                      <span>Comparison version</span>
                      <button className="font-medium text-primary" onClick={() => setCompareVersion(compareVersion === "v2026.04.14-01" ? "v2026.04.13-03" : "v2026.04.14-01")}>{compareVersion}</button>
                    </div>
                  </div>
                  <div className="rounded-lg border border-dashed border-border p-3">Developers should keep the compare flow readable: what changed for which customer, and how public VLG behavior shifted.</div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-base">Promotion controls</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3 text-sm">
                  <Button variant="outline" className="w-full justify-between" onClick={() => setStatusMessage(`Relocation draft generated for ${selectedVersion}.`) }>
                    Generate relocation draft
                    <ArrowRight className="size-4" />
                  </Button>
                  <Button variant="outline" className="w-full justify-between" onClick={() => setStatusMessage(`Rollback preview opened for ${selectedVersion}.`) }>
                    <span className="flex items-center gap-2"><RotateCcw className="size-4" /> Roll back to version</span>
                    <ArrowRight className="size-4" />
                  </Button>
                  <div className="rounded-lg border border-dashed border-border p-3 text-muted-foreground">{statusMessage}</div>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

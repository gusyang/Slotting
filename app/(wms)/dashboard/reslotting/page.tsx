"use client"

import { useMemo, useState } from "react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Checkbox } from "@/components/ui/checkbox"
import { Input } from "@/components/ui/input"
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
import { ArrowRight, CheckCircle2, Clock3, Download, Lightbulb, Sparkles, XCircle } from "lucide-react"

const recommendations = [
  { id: "RSL-001", sku: "SKU-2381", current: "C-01-02-1", target: "A-01-01-2", priority: "high", benefit: "45 ft/day saved", moveReason: "High-frequency item too far from dock", status: "pending", monthlySavings: 1250 },
  { id: "RSL-002", sku: "SKU-012", current: "B-02-03-1", target: "A-01-02-2", priority: "high", benefit: "32 ft/day saved", moveReason: "A-tier SKU not in golden lane", status: "approved", monthlySavings: 980 },
  { id: "RSL-003", sku: "SKU-045", current: "B-03-02-1", target: "A-01-03-2", priority: "medium", benefit: "25 ft/day saved", moveReason: "Affinity opportunity with sibling SKUs", status: "pending", monthlySavings: 520 },
  { id: "RSL-004", sku: "SKU-9991", current: "A-01-01-2", target: "A-01-01-2", priority: "exception", benefit: "Pinned", moveReason: "Fixed assignment should not move", status: "rejected", monthlySavings: 0 },
]

export default function ReslottingPage() {
  const [selected, setSelected] = useState<string[]>([])
  const [statusFilter, setStatusFilter] = useState("all")
  const [search, setSearch] = useState("")
  const [statusMessage, setStatusMessage] = useState("Workbench mockup is meant to explain approval behavior, not run a real optimization engine.")

  const visibleRows = useMemo(
    () => recommendations.filter((row) => (statusFilter === "all" || row.status === statusFilter) && (row.sku.toLowerCase().includes(search.toLowerCase()) || row.id.toLowerCase().includes(search.toLowerCase()))),
    [search, statusFilter]
  )

  const pendingRows = visibleRows.filter((row) => row.status === "pending")
  const totalSavings = visibleRows.reduce((sum, row) => sum + row.monthlySavings, 0)

  const toggleSelected = (id: string, checked: boolean) => {
    setSelected((current) => (checked ? [...current, id] : current.filter((item) => item !== id)))
  }

  return (
    <div className="flex h-full flex-col gap-4">
      <div className="flex items-center justify-between rounded-xl border border-border bg-card p-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-semibold text-foreground">Reslotting Workbench</h1>
            <Badge className="bg-primary/10 text-primary">Monitoring mock</Badge>
          </div>
          <p className="mt-1 text-sm text-muted-foreground">Supervisor-facing review table for move recommendations, benefits, and approvals.</p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={() => setStatusMessage("Recommendation export triggered in the mockup.") }>
            <Download className="mr-2 size-4" />
            Export
          </Button>
          <Button size="sm" className="bg-primary text-primary-foreground" disabled={selected.length === 0} onClick={() => setStatusMessage(`Approved ${selected.length} mock recommendations. Developers should later create relocation tasks from this action.`) }>
            Approve selected ({selected.length})
          </Button>
        </div>
      </div>

      <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_320px]">
        <div className="space-y-4">
          <div className="flex items-center gap-4">
            <Input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search recommendation or SKU" className="max-w-sm" />
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-44"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All statuses</SelectItem>
                <SelectItem value="pending">Pending</SelectItem>
                <SelectItem value="approved">Approved</SelectItem>
                <SelectItem value="rejected">Rejected</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <Card>
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow className="bg-muted/40">
                    <TableHead className="w-12"><Checkbox checked={pendingRows.length > 0 && selected.length === pendingRows.length} onCheckedChange={(checked) => setSelected(checked ? pendingRows.map((row) => row.id) : [])} /></TableHead>
                    <TableHead>Recommendation</TableHead>
                    <TableHead>Current</TableHead>
                    <TableHead>Target</TableHead>
                    <TableHead>Priority</TableHead>
                    <TableHead>Benefit</TableHead>
                    <TableHead>Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {visibleRows.map((row) => (
                    <TableRow key={row.id}>
                      <TableCell>
                        {row.status === "pending" ? <Checkbox checked={selected.includes(row.id)} onCheckedChange={(checked) => toggleSelected(row.id, Boolean(checked))} /> : null}
                      </TableCell>
                      <TableCell>
                        <div>
                          <p className="font-medium text-primary">{row.id}</p>
                          <p className="text-xs text-muted-foreground">{row.sku} · {row.moveReason}</p>
                        </div>
                      </TableCell>
                      <TableCell>{row.current}</TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <ArrowRight className="size-4 text-muted-foreground" />
                          <span>{row.target}</span>
                        </div>
                      </TableCell>
                      <TableCell><Badge variant={row.priority === "high" ? "default" : row.priority === "exception" ? "destructive" : "outline"}>{row.priority}</Badge></TableCell>
                      <TableCell className="font-medium text-foreground">{row.benefit}</TableCell>
                      <TableCell>
                        {row.status === "pending" ? <Badge variant="outline">Pending</Badge> : row.status === "approved" ? <Badge className="bg-emerald-100 text-emerald-700">Approved</Badge> : <Badge className="bg-rose-100 text-rose-700">Rejected</Badge>}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </div>

        <div className="space-y-4">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base">Selection summary</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-sm">
              <div className="rounded-lg bg-muted/50 p-3">
                <p className="text-muted-foreground">Selected moves</p>
                <p className="text-2xl font-semibold text-foreground">{selected.length}</p>
              </div>
              <div className="rounded-lg bg-muted/50 p-3">
                <p className="text-muted-foreground">Visible monthly savings</p>
                <p className="text-2xl font-semibold text-foreground">${totalSavings}</p>
              </div>
              <div className="rounded-lg border border-dashed border-border p-3 text-muted-foreground">Bulk approval should later create relocation tasks and preserve the chosen rationale.</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base">Developer note</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-sm text-muted-foreground">
              <div className="rounded-lg border border-dashed border-border p-3">{statusMessage}</div>
              <div className="flex items-center gap-2 text-primary"><Sparkles className="size-4" /> Approval UI should make the move reason and expected benefit obvious at a glance.</div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}

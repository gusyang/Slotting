"use client"

import { useMemo, useState } from "react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Flame, MapPinned, Sparkles, Trash2, ZoomIn, ZoomOut } from "lucide-react"

const heatMapCells = Array.from({ length: 10 }).flatMap((_, row) =>
  Array.from({ length: 15 }).map((__, col) => {
    const zone = col < 5 ? "A" : col < 10 ? "B" : "C"
    const heat = Math.max(15, 100 - row * 5 - col * 3 + (zone === "A" ? 10 : zone === "B" ? 0 : -8))
    return {
      row,
      col,
      zone,
      location: `${zone}-${String(row + 1).padStart(2, "0")}-${String((col % 5) + 1).padStart(2, "0")}`,
      heat,
      frequency: Math.round(heat * 2.2),
      congestion: Math.max(10, Math.round(heat * 0.8)),
      wItemSignal: Math.min(99, Math.round(heat * 0.95)),
    }
  })
)

function getHeatClass(value: number) {
  if (value >= 80) return "bg-rose-500"
  if (value >= 65) return "bg-orange-500"
  if (value >= 45) return "bg-amber-400"
  if (value >= 25) return "bg-lime-400"
  return "bg-sky-400"
}

export default function HeatMapPage() {
  const [metric, setMetric] = useState("heat")
  const [zoom, setZoom] = useState(1)
  const [selectedCell, setSelectedCell] = useState(heatMapCells[0])
  const [statusMessage, setStatusMessage] = useState("Heat map is deterministic so developers can inspect metric toggles and detail panels without random behavior.")

  const metricLabel = useMemo(() => {
    if (metric === "wItem") return "W_item signal"
    if (metric === "congestion") return "Congestion"
    return "Pick frequency"
  }, [metric])

  const metricValue = (cell: (typeof heatMapCells)[number]) => {
    if (metric === "wItem") return cell.wItemSignal
    if (metric === "congestion") return cell.congestion
    return cell.heat
  }

  return (
    <div className="flex h-full flex-col gap-4">
      <div className="flex items-center justify-between rounded-xl border border-border bg-card p-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-semibold text-foreground">Heat Map</h1>
            <Badge className="bg-primary/10 text-primary">Monitoring mock</Badge>
          </div>
          <p className="mt-1 text-sm text-muted-foreground">Visual mock for warehouse heat, congestion, and item-signal overlays with operator quick actions.</p>
        </div>
        <div className="flex items-center gap-2">
          <Select value={metric} onValueChange={setMetric}>
            <SelectTrigger className="w-44"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="heat">Pick frequency</SelectItem>
              <SelectItem value="wItem">W_item signal</SelectItem>
              <SelectItem value="congestion">Congestion</SelectItem>
            </SelectContent>
          </Select>
          <Button variant="outline" size="sm" onClick={() => setStatusMessage(`Suggest clear-out highlighted around ${selectedCell.location}.`) }>
            <Trash2 className="mr-2 size-4" />
            Suggest clear-out
          </Button>
        </div>
      </div>

      <div className="grid min-h-0 flex-1 gap-4 xl:grid-cols-[280px_minmax(0,1fr)]">
        <div className="space-y-4">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base">Selected location</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-sm">
              <div>
                <p className="text-lg font-semibold text-foreground">{selectedCell.location}</p>
                <p className="text-muted-foreground">Zone {selectedCell.zone}</p>
              </div>
              <div className="rounded-lg bg-muted/50 p-3">
                <p className="text-muted-foreground">{metricLabel}</p>
                <p className="text-2xl font-semibold text-foreground">{metricValue(selectedCell)}</p>
              </div>
              <div className="rounded-lg bg-muted/50 p-3">
                <p className="text-muted-foreground">Weekly frequency</p>
                <p className="text-xl font-semibold text-foreground">{selectedCell.frequency}</p>
              </div>
              <div className="rounded-lg border border-dashed border-border p-3 text-muted-foreground">{statusMessage}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base">Legend</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 text-sm text-muted-foreground">
              {["80+", "65-79", "45-64", "25-44", "0-24"].map((range, index) => (
                <div key={range} className="flex items-center gap-2">
                  <span className={`size-4 rounded ${["bg-rose-500", "bg-orange-500", "bg-amber-400", "bg-lime-400", "bg-sky-400"][index]}`} />
                  <span>{range}</span>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>

        <Card className="min-h-0">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between gap-3">
              <CardTitle className="text-base">Warehouse overlay · Joliet</CardTitle>
              <div className="flex items-center gap-2">
                <Button variant="outline" size="icon" className="size-8" onClick={() => setZoom((current) => Math.max(0.8, current - 0.1))}><ZoomOut className="size-4" /></Button>
                <span className="w-12 text-center text-sm">{Math.round(zoom * 100)}%</span>
                <Button variant="outline" size="icon" className="size-8" onClick={() => setZoom((current) => Math.min(1.6, current + 0.1))}><ZoomIn className="size-4" /></Button>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="overflow-auto rounded-xl border border-border bg-slate-50 p-4">
              <div style={{ transform: `scale(${zoom})`, transformOrigin: "top left" }} className="inline-block">
                <div className="mb-3 flex items-center gap-4 text-xs text-muted-foreground">
                  <span className="font-medium text-foreground">Zones</span>
                  <span className="rounded-full bg-emerald-100 px-2 py-1 text-emerald-700">A · hot zone</span>
                  <span className="rounded-full bg-blue-100 px-2 py-1 text-blue-700">B · balanced</span>
                  <span className="rounded-full bg-amber-100 px-2 py-1 text-amber-700">C · reserve pressure</span>
                </div>
                <div className="grid gap-1">
                  {Array.from({ length: 10 }).map((_, row) => (
                    <div key={row} className="flex gap-1">
                      {Array.from({ length: 15 }).map((__, col) => {
                        const cell = heatMapCells.find((candidate) => candidate.row === row && candidate.col === col)!
                        return (
                          <button
                            key={cell.location}
                            type="button"
                            onClick={() => setSelectedCell(cell)}
                            className={`flex size-10 items-center justify-center rounded text-[10px] font-medium text-white shadow-sm transition hover:scale-105 ${getHeatClass(metricValue(cell))}`}
                            title={`${cell.location} · ${metricLabel} ${metricValue(cell)}`}
                          >
                            {Math.round(metricValue(cell))}
                          </button>
                        )
                      })}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

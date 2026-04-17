"use client"

import { useState } from "react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { ArrowRight, Pause, Play, RefreshCw, Sparkles, User } from "lucide-react"

const initialColumns = {
  pending: [
    { id: "RLT-002", sku: "SKU-012", source: "B-02-03-1", target: "A-01-02-2", assignee: "Unassigned", priority: "high" },
    { id: "RLT-003", sku: "SKU-045", source: "B-03-02-1", target: "A-01-03-2", assignee: "Op-04", priority: "medium" },
  ],
  progress: [
    { id: "RLT-001", sku: "SKU-2381", source: "C-01-02-1", target: "A-01-01-2", assignee: "Op-03", priority: "high" },
  ],
  completed: [
    { id: "RLT-004", sku: "SKU-033", source: "C-02-01-1", target: "B-01-01-1", assignee: "Op-02", priority: "low" },
  ],
  exception: [
    { id: "RLT-005", sku: "SKU-9991", source: "Secure Cage 02", target: "A-01-01-2", assignee: "Supervisor", priority: "exception" },
  ],
}

export default function RelocationTasksPage() {
  const [columns, setColumns] = useState(initialColumns)
  const [statusMessage, setStatusMessage] = useState("Board-first mockup mirrors the requirement better than a pure table because it exposes task state flow clearly.")

  const moveTask = (from: keyof typeof columns, to: keyof typeof columns, id: string) => {
    const task = columns[from].find((item) => item.id === id)
    if (!task) return

    setColumns((current) => ({
      ...current,
      [from]: current[from].filter((item) => item.id !== id),
      [to]: [...current[to], task],
    }))
    setStatusMessage(`${id} moved from ${from} to ${to} in the mock board.`)
  }

  const columnOrder: { key: keyof typeof columns; title: string }[] = [
    { key: "pending", title: "Pending" },
    { key: "progress", title: "In Progress" },
    { key: "completed", title: "Completed" },
    { key: "exception", title: "Exception" },
  ]

  return (
    <div className="flex h-full flex-col gap-4">
      <div className="flex items-center justify-between rounded-xl border border-border bg-card p-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-semibold text-foreground">Relocation Task Board</h1>
            <Badge className="bg-primary/10 text-primary">Monitoring mock</Badge>
          </div>
          <p className="mt-1 text-sm text-muted-foreground">Kanban-style mockup for relocation execution, reassignment, and exception handling.</p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={() => setStatusMessage("Board refreshed with local-state task positions.") }>
            <RefreshCw className="mr-2 size-4" />
            Refresh board
          </Button>
        </div>
      </div>

      <div className="grid min-h-0 flex-1 gap-4 xl:grid-cols-4">
        {columnOrder.map((column) => (
          <Card key={column.key} className="min-h-0">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between gap-3">
                <CardTitle className="text-base">{column.title}</CardTitle>
                <Badge variant="outline">{columns[column.key].length}</Badge>
              </div>
            </CardHeader>
            <CardContent className="space-y-3">
              {columns[column.key].map((task) => (
                <div key={task.id} className="rounded-xl border border-border bg-muted/30 p-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-medium text-primary">{task.id}</span>
                    <Badge variant={task.priority === "high" ? "default" : task.priority === "exception" ? "destructive" : "outline"}>{task.priority}</Badge>
                  </div>
                  <p className="mt-2 text-sm font-medium text-foreground">{task.sku}</p>
                  <div className="mt-2 flex items-center gap-2 text-sm text-muted-foreground">
                    <span>{task.source}</span>
                    <ArrowRight className="size-4" />
                    <span>{task.target}</span>
                  </div>
                  <div className="mt-3 flex items-center gap-2 text-xs text-muted-foreground">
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
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="rounded-lg border border-dashed border-border bg-muted/30 px-4 py-3 text-sm text-muted-foreground">
        <div className="flex items-center gap-2 text-primary"><Sparkles className="size-4" /> {statusMessage}</div>
      </div>
    </div>
  )
}

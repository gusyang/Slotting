"use client"

import {
  RefreshCw,
  TrendingUp,
  TrendingDown,
  Clock,
  CheckCircle,
  AlertTriangle,
  Package,
  Users,
  Activity,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { Badge } from "@/components/ui/badge"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"

// Mock dashboard data
const kpiData = {
  totalTasks: 156,
  completedToday: 42,
  inProgress: 8,
  pending: 12,
  avgCompletionTime: "18 min",
  efficiency: 94,
}

const zonePerformance = [
  { zone: "Zone A", tasks: 45, completed: 38, efficiency: 95 },
  { zone: "Zone B", tasks: 32, completed: 28, efficiency: 88 },
  { zone: "Zone C", tasks: 28, completed: 22, efficiency: 79 },
  { zone: "Zone D", tasks: 18, completed: 16, efficiency: 89 },
]

const operatorStats = [
  { name: "Operator 1", tasks: 12, completed: 10, avgTime: "15 min" },
  { name: "Operator 2", tasks: 10, completed: 8, avgTime: "18 min" },
  { name: "Operator 3", tasks: 8, completed: 7, avgTime: "20 min" },
  { name: "Operator 4", tasks: 6, completed: 6, avgTime: "16 min" },
]

const recentTasks = [
  { id: "RPL-001", sku: "SKU-001", status: "completed", time: "2 min ago" },
  { id: "RPL-002", sku: "SKU-005", status: "in_progress", time: "5 min ago" },
  { id: "RPL-003", sku: "SKU-002", status: "pending", time: "8 min ago" },
  { id: "RPL-004", sku: "SKU-007", status: "completed", time: "12 min ago" },
  { id: "RPL-005", sku: "SKU-003", status: "completed", time: "15 min ago" },
]

const hourlyTrend = [
  { hour: "08:00", tasks: 8 },
  { hour: "09:00", tasks: 12 },
  { hour: "10:00", tasks: 15 },
  { hour: "11:00", tasks: 10 },
  { hour: "12:00", tasks: 6 },
  { hour: "13:00", tasks: 8 },
  { hour: "14:00", tasks: 14 },
]

export default function ReplenishmentDashboardPage() {
  const maxTasks = Math.max(...hourlyTrend.map((h) => h.tasks))

  return (
    <div className="flex h-full flex-col gap-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-foreground">Replenishment Dashboard</h1>
          <p className="text-sm text-muted-foreground">
            Real-time monitoring of replenishment operations
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Select defaultValue="today">
            <SelectTrigger className="w-40">
              <SelectValue placeholder="Time Range" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="today">Today</SelectItem>
              <SelectItem value="week">This Week</SelectItem>
              <SelectItem value="month">This Month</SelectItem>
            </SelectContent>
          </Select>
          <Button variant="outline" size="sm">
            <RefreshCw className="mr-2 size-4" />
            Refresh
          </Button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-5 gap-4">
        <Card>
          <CardContent className="py-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Total Tasks</p>
                <p className="text-2xl font-semibold text-foreground">{kpiData.totalTasks}</p>
              </div>
              <div className="flex size-10 items-center justify-center rounded-full bg-primary/10">
                <Package className="size-5 text-primary" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="py-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Completed Today</p>
                <p className="text-2xl font-semibold text-green-600">{kpiData.completedToday}</p>
              </div>
              <div className="flex size-10 items-center justify-center rounded-full bg-green-100">
                <CheckCircle className="size-5 text-green-600" />
              </div>
            </div>
            <div className="mt-2 flex items-center gap-1 text-xs text-green-600">
              <TrendingUp className="size-3" />
              <span>+12% vs yesterday</span>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="py-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">In Progress</p>
                <p className="text-2xl font-semibold text-blue-600">{kpiData.inProgress}</p>
              </div>
              <div className="flex size-10 items-center justify-center rounded-full bg-blue-100">
                <Activity className="size-5 text-blue-600" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="py-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Pending</p>
                <p className="text-2xl font-semibold text-amber-600">{kpiData.pending}</p>
              </div>
              <div className="flex size-10 items-center justify-center rounded-full bg-amber-100">
                <Clock className="size-5 text-amber-600" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="py-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Efficiency</p>
                <p className="text-2xl font-semibold text-foreground">{kpiData.efficiency}%</p>
              </div>
              <div className="flex size-10 items-center justify-center rounded-full bg-muted">
                <TrendingUp className="size-5 text-muted-foreground" />
              </div>
            </div>
            <Progress value={kpiData.efficiency} className="mt-2 h-1.5" />
          </CardContent>
        </Card>
      </div>

      <div className="grid flex-1 grid-cols-3 gap-4">
        {/* Hourly Trend */}
        <Card className="col-span-2">
          <CardHeader className="pb-3">
            <CardTitle className="text-base">Hourly Task Completion</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex h-48 items-end gap-4">
              {hourlyTrend.map((item) => (
                <div key={item.hour} className="flex flex-1 flex-col items-center gap-2">
                  <div
                    className="w-full rounded-t bg-primary transition-all hover:bg-primary/80"
                    style={{ height: `${(item.tasks / maxTasks) * 100}%` }}
                  />
                  <span className="text-xs text-muted-foreground">{item.hour}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Recent Tasks */}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base">Recent Tasks</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {recentTasks.map((task) => (
                <div key={task.id} className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div
                      className={`size-2 rounded-full ${
                        task.status === "completed"
                          ? "bg-green-500"
                          : task.status === "in_progress"
                            ? "bg-blue-500"
                            : "bg-amber-500"
                      }`}
                    />
                    <div>
                      <p className="text-sm font-medium">{task.id}</p>
                      <p className="text-xs text-muted-foreground">{task.sku}</p>
                    </div>
                  </div>
                  <span className="text-xs text-muted-foreground">{task.time}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-2 gap-4">
        {/* Zone Performance */}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base">Zone Performance</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {zonePerformance.map((zone) => (
                <div key={zone.zone}>
                  <div className="mb-1 flex items-center justify-between text-sm">
                    <span className="font-medium">{zone.zone}</span>
                    <span className="text-muted-foreground">
                      {zone.completed}/{zone.tasks} tasks
                    </span>
                  </div>
                  <div className="flex items-center gap-3">
                    <Progress value={zone.efficiency} className="h-2 flex-1" />
                    <span
                      className={`text-sm font-medium ${
                        zone.efficiency >= 90
                          ? "text-green-600"
                          : zone.efficiency >= 80
                            ? "text-amber-600"
                            : "text-red-600"
                      }`}
                    >
                      {zone.efficiency}%
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Operator Performance */}
        <Card>
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="text-base">Operator Performance</CardTitle>
              <Users className="size-4 text-muted-foreground" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {operatorStats.map((op, index) => (
                <div
                  key={op.name}
                  className="flex items-center justify-between rounded-lg border border-border p-3"
                >
                  <div className="flex items-center gap-3">
                    <div className="flex size-8 items-center justify-center rounded-full bg-primary/10 text-sm font-medium text-primary">
                      {index + 1}
                    </div>
                    <div>
                      <p className="text-sm font-medium">{op.name}</p>
                      <p className="text-xs text-muted-foreground">
                        {op.completed}/{op.tasks} tasks
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <Badge variant="secondary" className="bg-muted">
                      Avg: {op.avgTime}
                    </Badge>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

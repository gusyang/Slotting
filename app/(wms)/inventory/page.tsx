"use client"

import { useState } from "react"
import {
  Plus,
  Download,
  Search,
  Filter,
  ChevronDown,
  MoreHorizontal,
  Eye,
  Star,
} from "lucide-react"
import { Button } from "@/components/ui/button"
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
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"

// Mock inventory data
const inventoryData = [
  {
    item: "SKU-001",
    description: "Electronic Component A",
    status: "Available",
    itemStatus: "Active",
    type: "Standard",
    totalQty: 5000,
    totalQty2: 250,
    lp: "LP-2026-001",
    originalLp: "LP-2026-001",
    location: "A-01-01-2",
    lotNo: "LOT-2026-04-001",
  },
  {
    item: "SKU-002",
    description: "Mechanical Part B",
    status: "Available",
    itemStatus: "Active",
    type: "Standard",
    totalQty: 3200,
    totalQty2: 160,
    lp: "LP-2026-002",
    originalLp: "LP-2026-002",
    location: "A-01-02-2",
    lotNo: "LOT-2026-04-002",
  },
  {
    item: "SKU-003",
    description: "Packaging Material C",
    status: "Locked",
    itemStatus: "Active",
    type: "Bulk",
    totalQty: 10000,
    totalQty2: 100,
    lp: "LP-2026-003",
    originalLp: "LP-2026-003",
    location: "B-01-01-1",
    lotNo: "LOT-2026-04-003",
  },
  {
    item: "SKU-004",
    description: "Raw Material D",
    status: "Available",
    itemStatus: "Active",
    type: "Standard",
    totalQty: 800,
    totalQty2: 40,
    lp: "LP-2026-004",
    originalLp: "LP-2026-004",
    location: "C-01-01-1",
    lotNo: "LOT-2026-04-004",
  },
  {
    item: "SKU-005",
    description: "Finished Product E",
    status: "Available",
    itemStatus: "Active",
    type: "Standard",
    totalQty: 2400,
    totalQty2: 120,
    lp: "LP-2026-005",
    originalLp: "LP-2026-005",
    location: "A-02-01-2",
    lotNo: "LOT-2026-04-005",
  },
]

export default function InventoryPage() {
  const [selectedTab, setSelectedTab] = useState("summary")

  return (
    <div className="flex h-full flex-col gap-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold text-foreground">Inventory List</h1>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm">
            <Plus className="mr-2 size-4" />
            Import Inventory
          </Button>
          <Button variant="outline" size="sm">
            <Download className="mr-2 size-4" />
            Export
          </Button>
        </div>
      </div>

      {/* Filters */}
      <div className="grid grid-cols-4 gap-4 rounded-lg border border-border bg-card p-4">
        <div>
          <label className="mb-1 block text-sm text-muted-foreground">Customer</label>
          <Select>
            <SelectTrigger>
              <SelectValue placeholder="Select" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="customer1">Customer 1</SelectItem>
              <SelectItem value="customer2">Customer 2</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div>
          <label className="mb-1 block text-sm text-muted-foreground">Title</label>
          <Select>
            <SelectTrigger>
              <SelectValue placeholder="Select" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="title1">Title 1</SelectItem>
              <SelectItem value="title2">Title 2</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div>
          <label className="mb-1 block text-sm text-muted-foreground">Item</label>
          <Select>
            <SelectTrigger>
              <SelectValue placeholder="Select" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="item1">Item 1</SelectItem>
              <SelectItem value="item2">Item 2</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div>
          <label className="mb-1 block text-sm text-muted-foreground">Inventory Status</label>
          <Select defaultValue="available">
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="available">AVAILABLE</SelectItem>
              <SelectItem value="locked">LOCKED</SelectItem>
              <SelectItem value="hold">HOLD</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div>
          <label className="mb-1 block text-sm text-muted-foreground">LP</label>
          <Input placeholder="Enter LP" />
        </div>
        <div>
          <label className="mb-1 block text-sm text-muted-foreground">Original LP</label>
          <Input placeholder="Enter Original LP" />
        </div>
        <div>
          <label className="mb-1 block text-sm text-muted-foreground">Location</label>
          <Select>
            <SelectTrigger>
              <SelectValue placeholder="Select" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="zone-a">Zone A</SelectItem>
              <SelectItem value="zone-b">Zone B</SelectItem>
              <SelectItem value="zone-c">Zone C</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div>
          <label className="mb-1 block text-sm text-muted-foreground">Lot No</label>
          <Input placeholder="Enter Lot No" />
        </div>
        <div>
          <label className="mb-1 block text-sm text-muted-foreground">SN</label>
          <Input placeholder="Enter SN" />
        </div>
        <div>
          <label className="mb-1 block text-sm text-muted-foreground">Goods Type</label>
          <Select>
            <SelectTrigger>
              <SelectValue placeholder="Select" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="standard">Standard</SelectItem>
              <SelectItem value="bulk">Bulk</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div>
          <label className="mb-1 block text-sm text-muted-foreground">Inventory Channel</label>
          <Select>
            <SelectTrigger>
              <SelectValue placeholder="Select" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="channel1">Channel 1</SelectItem>
              <SelectItem value="channel2">Channel 2</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div>
          <label className="mb-1 block text-sm text-muted-foreground">Order #</label>
          <Input placeholder="Enter Order ID" />
        </div>
        <div>
          <label className="mb-1 block text-sm text-muted-foreground">Receipt</label>
          <Input placeholder="Enter Receipt ID" />
        </div>
        <div>
          <label className="mb-1 block text-sm text-muted-foreground">Receipt Task</label>
          <Input placeholder="Enter Receipt Task ID" />
        </div>
        <div>
          <label className="mb-1 block text-sm text-muted-foreground">Putaway Task</label>
          <Input placeholder="Enter Putaway Task ID" />
        </div>
        <div>
          <label className="mb-1 block text-sm text-muted-foreground">Trailer Nos</label>
          <Input placeholder="Enter Trailer No" />
        </div>
        <div>
          <label className="mb-1 block text-sm text-muted-foreground">Container Nos</label>
          <Input placeholder="Enter Container No" />
        </div>
      </div>

      {/* Actions Row */}
      <div className="flex items-center justify-end gap-2">
        <Button variant="outline" size="sm">
          <ChevronDown className="mr-2 size-4" />
          Customize Table
        </Button>
        <Button size="sm" className="bg-primary text-primary-foreground">
          <Search className="mr-2 size-4" />
          Search
        </Button>
      </div>

      {/* Tabs and Table */}
      <Tabs value={selectedTab} onValueChange={setSelectedTab} className="flex-1">
        <TabsList>
          <TabsTrigger value="summary">Summary</TabsTrigger>
          <TabsTrigger value="detail">Inventory Detail</TabsTrigger>
        </TabsList>

        <TabsContent value="summary" className="mt-4">
          <div className="rounded-lg border border-border bg-card">
            <Table>
              <TableHeader>
                <TableRow className="bg-muted/50">
                  <TableHead className="w-12">
                    <input type="checkbox" className="size-4 rounded border-border" />
                  </TableHead>
                  <TableHead>Item</TableHead>
                  <TableHead>Description</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Item Status</TableHead>
                  <TableHead>Type</TableHead>
                  <TableHead>Total Qty</TableHead>
                  <TableHead>Total Qty2</TableHead>
                  <TableHead className="w-16">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {inventoryData.map((item) => (
                  <TableRow key={item.item}>
                    <TableCell>
                      <input type="checkbox" className="size-4 rounded border-border" />
                    </TableCell>
                    <TableCell className="font-medium text-primary">{item.item}</TableCell>
                    <TableCell>{item.description}</TableCell>
                    <TableCell>
                      <Badge
                        variant="secondary"
                        className={
                          item.status === "Available"
                            ? "bg-green-100 text-green-700"
                            : "bg-amber-100 text-amber-700"
                        }
                      >
                        {item.status}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline">{item.itemStatus}</Badge>
                    </TableCell>
                    <TableCell>{item.type}</TableCell>
                    <TableCell>{item.totalQty.toLocaleString()}</TableCell>
                    <TableCell>{item.totalQty2.toLocaleString()}</TableCell>
                    <TableCell>
                      <div className="flex items-center gap-1">
                        <Button variant="ghost" size="icon" className="size-8">
                          <Eye className="size-4" />
                        </Button>
                        <Button variant="ghost" size="icon" className="size-8">
                          <MoreHorizontal className="size-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </TabsContent>

        <TabsContent value="detail" className="mt-4">
          <div className="rounded-lg border border-border bg-card">
            <Table>
              <TableHeader>
                <TableRow className="bg-muted/50">
                  <TableHead className="w-12">
                    <input type="checkbox" className="size-4 rounded border-border" />
                  </TableHead>
                  <TableHead>Item</TableHead>
                  <TableHead>LP</TableHead>
                  <TableHead>Original LP</TableHead>
                  <TableHead>Location</TableHead>
                  <TableHead>Lot No</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Qty</TableHead>
                  <TableHead className="w-16">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {inventoryData.map((item) => (
                  <TableRow key={item.item}>
                    <TableCell>
                      <input type="checkbox" className="size-4 rounded border-border" />
                    </TableCell>
                    <TableCell className="font-medium text-primary">{item.item}</TableCell>
                    <TableCell>{item.lp}</TableCell>
                    <TableCell>{item.originalLp}</TableCell>
                    <TableCell>
                      <Badge variant="outline">{item.location}</Badge>
                    </TableCell>
                    <TableCell>{item.lotNo}</TableCell>
                    <TableCell>
                      <Badge
                        variant="secondary"
                        className={
                          item.status === "Available"
                            ? "bg-green-100 text-green-700"
                            : "bg-amber-100 text-amber-700"
                        }
                      >
                        {item.status}
                      </Badge>
                    </TableCell>
                    <TableCell>{item.totalQty.toLocaleString()}</TableCell>
                    <TableCell>
                      <div className="flex items-center gap-1">
                        <Button variant="ghost" size="icon" className="size-8">
                          <Eye className="size-4" />
                        </Button>
                        <Button variant="ghost" size="icon" className="size-8">
                          <MoreHorizontal className="size-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  )
}

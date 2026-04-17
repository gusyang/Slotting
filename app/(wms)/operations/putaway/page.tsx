"use client"

import { useMemo, useState } from "react"
import {
  ArrowRight,
  BadgeCheck,
  Play,
  Search,
  ShieldCheck,
  Sparkles,
} from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Label } from "@/components/ui/label"

const inboundReceipts = [
  {
    id: "ASN-24015",
    customer: "Hydra Retail",
    sku: "SKU-2381",
    description: "Insulated Sports Bottle 500ml",
    quantity: 480,
    inboundDock: "D02",
    vlgRequest: "PUBLIC-PICK-A",
    policy: "Preferred public VLG match",
    topN: [
      {
        location: "A-01-06-2",
        vlg: "PUBLIC-PICK-A",
        vlgType: "Public",
        score: 98,
        policyState: "Preferred",
        why: ["No customer-specific VLG required", "Public VLG available", "High W_item alignment", "Same aisle family"],
      },
      {
        location: "C-05-02-1",
        vlg: "PUBLIC-BULK-01",
        vlgType: "Public",
        score: 81,
        policyState: "Allowed",
        why: ["Public overflow fallback", "Distance acceptable", "Enough reserve cube"],
      },
    ],
  },
  {
    id: "ASN-24016",
    customer: "MedSupply Direct",
    sku: "SKU-9991",
    description: "Emergency First Aid Kit",
    quantity: 120,
    inboundDock: "D01",
    vlgRequest: "MEDSUPPLY-FAST",
    policy: "Customer-assigned VLG",
    topN: [
      {
        location: "A-01-01-2",
        vlg: "MEDSUPPLY-FAST",
        vlgType: "Customer-assigned",
        score: 100,
        policyState: "Pinned",
        why: ["Customer-assigned VLG", "Fixed assignment", "Near outbound inspection"],
      },
    ],
  },
  {
    id: "ASN-24017",
    customer: "NorthPeak Tools",
    sku: "SKU-4502",
    description: "A5 Hard Cover Notebook",
    quantity: 760,
    inboundDock: "D04",
    vlgRequest: "NORTHPEAK-RESERVE",
    policy: "Customer VLG with public fallback",
    topN: [
      {
        location: "B-03-04-1",
        vlg: "NORTHPEAK-RESERVE",
        vlgType: "Customer-assigned",
        score: 87,
        policyState: "Preferred",
        why: ["Customer-assigned reserve VLG", "Balanced travel distance", "Enough reserve cube"],
      },
      {
        location: "C-05-02-1",
        vlg: "PUBLIC-BULK-01",
        vlgType: "Public",
        score: 74,
        policyState: "Allowed",
        why: ["Public VLG fallback", "Allowed when customer lane fills", "Overflow buffer"],
      },
    ],
  },
]

export default function PutawayPage() {
  const [selectedReceiptId, setSelectedReceiptId] = useState(inboundReceipts[0].id)
  const [selectedLocation, setSelectedLocation] = useState(inboundReceipts[0].topN[0].location)
  const [search, setSearch] = useState("")
  const [statusMessage, setStatusMessage] = useState("Putaway recommendation mockup now explains customer ownership and customer-assigned vs public VLG decisions.")

  const visibleReceipts = useMemo(
    () => inboundReceipts.filter((receipt) => receipt.id.toLowerCase().includes(search.toLowerCase()) || receipt.sku.toLowerCase().includes(search.toLowerCase()) || receipt.customer.toLowerCase().includes(search.toLowerCase())),
    [search]
  )

  const selectedReceipt = visibleReceipts.find((receipt) => receipt.id === selectedReceiptId) ?? visibleReceipts[0] ?? inboundReceipts[0]

  return (
    <div className="flex h-full flex-col gap-4">
      <div className="flex items-center justify-between rounded-xl border border-border bg-card p-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-semibold text-foreground">Putaway Recommendation</h1>
            <Badge className="bg-primary/10 text-primary">Execution mock</Badge>
          </div>
          <p className="mt-1 text-sm text-muted-foreground">Shows how the future API should explain customer ownership, customer-assigned VLGs, and public fallback candidates.</p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={() => setStatusMessage("Recommendation reason chips refreshed for customer/VLG review.")}>Refresh reasons</Button>
          <Button size="sm" className="bg-primary text-primary-foreground" onClick={() => setStatusMessage(`Mock confirm complete for ${selectedReceipt.customer} / ${selectedReceipt.id}.`) }>
            <BadgeCheck className="mr-2 size-4" />
            Confirm putaway
          </Button>
        </div>
      </div>

      <div className="grid min-h-0 flex-1 gap-4 xl:grid-cols-[360px_minmax(0,1fr)]">
        <Card className="min-h-0">
          <CardHeader className="pb-3">
            <CardTitle className="text-base">Inbound receipts</CardTitle>
            <div className="relative mt-2">
              <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input value={search} onChange={(event) => setSearch(event.target.value)} className="pl-10" placeholder="Search customer, ASN, or SKU" />
            </div>
          </CardHeader>
          <CardContent className="space-y-3">
            {visibleReceipts.map((receipt) => (
              <button
                key={receipt.id}
                type="button"
                onClick={() => {
                  setSelectedReceiptId(receipt.id)
                  setSelectedLocation(receipt.topN[0].location)
                }}
                className={`w-full rounded-xl border p-4 text-left transition ${selectedReceipt.id === receipt.id ? "border-primary bg-primary/5" : "border-border hover:bg-muted/40"}`}
              >
                <div className="flex items-center justify-between gap-3">
                  <span className="font-medium text-primary">{receipt.id}</span>
                  <Badge variant="outline">{receipt.policy}</Badge>
                </div>
                <p className="mt-2 text-sm font-medium text-foreground">{receipt.customer} · {receipt.sku}</p>
                <p className="text-sm text-muted-foreground">{receipt.description}</p>
                <div className="mt-3 flex items-center justify-between text-xs text-muted-foreground">
                  <span>{receipt.quantity} units</span>
                  <span>{receipt.vlgRequest}</span>
                </div>
              </button>
            ))}
          </CardContent>
        </Card>

        <div className="flex min-h-0 flex-col gap-4">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base">Receipt detail</CardTitle>
            </CardHeader>
            <CardContent className="grid gap-4 md:grid-cols-5">
              <div>
                <p className="text-sm text-muted-foreground">Customer</p>
                <p className="font-semibold text-foreground">{selectedReceipt.customer}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">SKU</p>
                <p className="font-semibold text-foreground">{selectedReceipt.sku}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Inbound quantity</p>
                <p className="font-semibold text-foreground">{selectedReceipt.quantity}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Requested VLG</p>
                <p className="font-semibold text-foreground">{selectedReceipt.vlgRequest}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Policy outcome</p>
                <p className="font-semibold text-foreground">{selectedReceipt.policy}</p>
              </div>
            </CardContent>
          </Card>

          <Card className="flex-1">
            <CardHeader className="pb-3">
              <CardTitle className="text-base">Ranked location candidates</CardTitle>
            </CardHeader>
            <CardContent>
              <RadioGroup value={selectedLocation} onValueChange={setSelectedLocation} className="space-y-3">
                {selectedReceipt.topN.map((candidate, index) => (
                  <div key={`${candidate.location}-${candidate.vlg}`} className={`rounded-xl border p-4 ${selectedLocation === candidate.location ? "border-primary bg-primary/5" : "border-border"}`}>
                    <div className="flex items-start gap-3">
                      <RadioGroupItem value={candidate.location} id={candidate.location} className="mt-1" />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2">
                          <Label htmlFor={candidate.location} className="cursor-pointer text-base font-semibold text-foreground">{candidate.location}</Label>
                          {index === 0 && <Badge className="bg-primary/10 text-primary">Top recommendation</Badge>}
                          <Badge variant={candidate.vlgType === "Customer-assigned" ? "default" : "outline"}>{candidate.vlgType}</Badge>
                        </div>
                        <p className="mt-1 text-sm text-muted-foreground">{candidate.vlg}</p>
                        <div className="mt-3 grid gap-3 md:grid-cols-[110px_1fr]">
                          <div className="rounded-lg bg-muted/50 p-3 text-center">
                            <p className="text-xs text-muted-foreground">Score</p>
                            <p className="text-2xl font-semibold text-foreground">{candidate.score}</p>
                          </div>
                          <div className="flex flex-wrap gap-2">
                            {candidate.why.map((reason) => (
                              <Badge key={reason} variant="secondary" className="bg-muted text-foreground">{reason}</Badge>
                            ))}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </RadioGroup>
            </CardContent>
          </Card>

          <div className="grid gap-4 lg:grid-cols-[1fr_320px]">
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-base">Score explanation</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3 text-sm text-muted-foreground">
                <div className="flex items-center justify-between rounded-lg bg-muted/50 p-3">
                  <span>1. Customer assignment check</span>
                  <span className="font-medium text-foreground">Customer VLG first</span>
                </div>
                <div className="flex items-center justify-between rounded-lg bg-muted/50 p-3">
                  <span>2. Matrix filtering</span>
                  <span className="font-medium text-foreground">Blocked cross-customer lanes hidden</span>
                </div>
                <div className="flex items-center justify-between rounded-lg bg-muted/50 p-3">
                  <span>3. Public fallback</span>
                  <span className="font-medium text-foreground">Allowed only when policy permits</span>
                </div>
                <div className="flex items-center justify-between rounded-lg bg-muted/50 p-3">
                  <span>4. Explainability payload</span>
                  <span className="font-medium text-foreground">Reason chips shown</span>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-base">Developer note</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3 text-sm text-muted-foreground">
                <div className="rounded-lg border border-dashed border-border p-3">The real implementation should expose customer and VLG ownership in the same ranked recommendation payload.</div>
                <div className="rounded-lg border border-dashed border-border p-3">{statusMessage}</div>
                <div className="flex items-center gap-2 text-primary"><Sparkles className="size-4" /> Inspect this page to understand desired customer-scoped putaway behavior before backend work starts.</div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  )
}

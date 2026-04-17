"use client"

import { ReactNode, useEffect, useState } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import {
  ChevronDown,
  ChevronRight,
  Home,
  Package,
  Star,
  Globe,
  HelpCircle,
  Search,
  LayoutGrid,
  Settings,
  Boxes,
  Lock,
  FileText,
  Activity,
  AlertTriangle,
  Map,
  Barcode,
  Printer,
  SlidersHorizontal,
  MapPin,
  History,
  ClipboardList,
  RefreshCw,
  Gauge,
} from "lucide-react"
import { cn } from "@/lib/utils"
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible"
import { Input } from "@/components/ui/input"

interface SidebarItem {
  label: string
  href?: string
  icon?: ReactNode
  children?: SidebarItem[]
}

function matchesPath(href: string | undefined, pathname: string) {
  return Boolean(href && (pathname === href || pathname.startsWith(href + "/")))
}

function hasActiveDescendant(item: SidebarItem, pathname: string): boolean {
  if (matchesPath(item.href, pathname)) {
    return true
  }

  return item.children?.some((child) => hasActiveDescendant(child, pathname)) ?? false
}

function findActiveTrail(items: SidebarItem[], pathname: string): SidebarItem[] {
  for (const item of items) {
    if (matchesPath(item.href, pathname)) {
      return [item]
    }

    if (item.children) {
      const childTrail = findActiveTrail(item.children, pathname)
      if (childTrail.length > 0) {
        return [item, ...childTrail]
      }
    }
  }

  return []
}

const sidebarConfig: SidebarItem[] = [
  {
    label: "Inventory",
    icon: <Package className="size-4" />,
    children: [
      { label: "Inventory", href: "/inventory", icon: <Boxes className="size-4" /> },
      { label: "Inventory Lock", href: "/inventory/lock", icon: <Lock className="size-4" /> },
      { label: "Inventory Status Report", href: "/inventory/status-report", icon: <FileText className="size-4" /> },
      { label: "Inventory Activity Log", href: "/inventory/activity-log", icon: <Activity className="size-4" /> },
      { label: "Inventory Issue", href: "/inventory/issue", icon: <AlertTriangle className="size-4" /> },
      { label: "Dynamic Property Mapping", href: "/inventory/property-mapping", icon: <Map className="size-4" /> },
      { label: "License Plate", href: "/inventory/license-plate", icon: <Barcode className="size-4" /> },
      { label: "Batch Reprint LP", href: "/inventory/batch-reprint", icon: <Printer className="size-4" /> },
    ],
  },
  {
    label: "Slotting",
    icon: <SlidersHorizontal className="size-4" />,
    children: [
      {
        label: "Configuration",
        icon: <Settings className="size-4" />,
        children: [
          { label: "Item Heat", href: "/slotting/settings/item", icon: <LayoutGrid className="size-4" /> },
          { label: "Location Value", href: "/slotting/settings/location", icon: <MapPin className="size-4" /> },
          { label: "Matching Policy", href: "/slotting/settings/slotting-matrix", icon: <SlidersHorizontal className="size-4" /> },
        ],
      },
      {
        label: "Computation",
        icon: <History className="size-4" />,
        children: [
          { label: "History & Impact", href: "/slotting/computation-history", icon: <History className="size-4" /> },
        ],
      },
      {
        label: "Execution",
        icon: <ClipboardList className="size-4" />,
        children: [
          { label: "Putaway Recommendation", href: "/slotting/execution/putaway", icon: <Package className="size-4" /> },
          { label: "Replenishment Trigger", href: "/slotting/execution/replenishment", icon: <RefreshCw className="size-4" /> },
        ],
      },
      {
        label: "Dashboard",
        icon: <Gauge className="size-4" />,
        children: [
          { label: "Slotting Dashboard", href: "/slotting/dashboard", icon: <Gauge className="size-4" /> },
        ],
      },
    ],
  },
]

function SidebarMenuItem({ item, level = 0 }: { item: SidebarItem; level?: number }) {
  const pathname = usePathname()
  const isCurrentBranch = hasActiveDescendant(item, pathname)
  const [isOpen, setIsOpen] = useState(isCurrentBranch)

  useEffect(() => {
    if (isCurrentBranch) {
      setIsOpen(true)
    }
  }, [isCurrentBranch])

  const isActive = matchesPath(item.href, pathname)
  const paddingStyle = level > 0 ? { paddingLeft: `${12 + level * 16}px` } : undefined

  if (item.children) {
    return (
      <Collapsible open={isOpen} onOpenChange={setIsOpen}>
        <CollapsibleTrigger
          className={cn(
            "flex w-full items-center justify-between rounded-md px-3 py-2 text-sm font-medium transition-colors",
            "text-sidebar-foreground hover:bg-sidebar-accent",
            isCurrentBranch && "bg-sidebar-accent/60"
          )}
          style={paddingStyle}
        >
          <span className="flex items-center gap-3">
            {item.icon}
            {item.label}
          </span>
          {isOpen ? <ChevronDown className="size-4" /> : <ChevronRight className="size-4" />}
        </CollapsibleTrigger>
        <CollapsibleContent>
          <div className="mt-1 flex flex-col gap-1">
            {item.children.map((child) => (
              <SidebarMenuItem key={child.label} item={child} level={level + 1} />
            ))}
          </div>
        </CollapsibleContent>
      </Collapsible>
    )
  }

  return (
    <Link
      href={item.href || "#"}
      className={cn(
        "flex items-center justify-between rounded-md px-3 py-2 text-sm transition-colors",
        "text-sidebar-foreground hover:bg-sidebar-accent",
        isActive && "bg-sidebar-accent"
      )}
      style={paddingStyle}
    >
      <span className="flex items-center gap-3">
        {item.icon}
        {item.label}
      </span>
      <Star className="size-4 opacity-50" />
    </Link>
  )
}

export default function WMSLayout({ children }: { children: ReactNode }) {
  const pathname = usePathname()
  const activeTrail = findActiveTrail(sidebarConfig, pathname)
  const currentSection = activeTrail[0]?.label ?? "Inventory"
  const currentPage =
    activeTrail.length > 1 ? activeTrail[activeTrail.length - 1]?.label : currentSection

  return (
    <div className="flex h-screen overflow-hidden bg-background">
      <aside className="flex h-full w-64 flex-col bg-sidebar text-sidebar-foreground">
        <div className="flex h-14 items-center gap-2 border-b border-sidebar-border px-4">
          <div className="flex size-8 items-center justify-center rounded-full bg-sidebar-primary text-sidebar-primary-foreground">
            <Package className="size-4" />
          </div>
          <div>
            <span className="block font-semibold text-sidebar-foreground">WMS</span>
            <span className="text-xs text-sidebar-foreground/70">Slotting Mockup v1</span>
          </div>
        </div>

        <nav className="flex-1 overflow-y-auto p-2">
          <div className="flex flex-col gap-1">
            {sidebarConfig.map((item) => (
              <SidebarMenuItem key={item.label} item={item} />
            ))}
          </div>
        </nav>
      </aside>

      <div className="flex flex-1 flex-col overflow-hidden">
        <header className="flex h-14 items-center justify-between border-b border-border bg-card px-4">
          <div className="flex items-center gap-4">
            <button className="text-muted-foreground hover:text-foreground">
              <Home className="size-5" />
            </button>
            <div className="flex items-center gap-2 text-sm">
              <span className="font-medium">{currentSection}</span>
              <ChevronDown className="size-4" />
            </div>
            {currentPage !== currentSection && (
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <span>{currentPage}</span>
                <ChevronDown className="size-4" />
              </div>
            )}
            <div className="flex items-center gap-2 text-sm">
              <span>Current site: Joliet FC</span>
              <ChevronDown className="size-4" />
            </div>
            <div className="flex items-center gap-1 text-amber-500">
              <Star className="size-4 fill-amber-500" />
              <span className="text-sm">Developer review</span>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2 text-muted-foreground">
              <Globe className="size-4" />
              <span className="text-sm">English</span>
              <ChevronDown className="size-4" />
            </div>
            <div className="flex items-center gap-2 text-primary">
              <HelpCircle className="size-4" />
              <span className="text-sm font-medium">Requirement Walkthrough</span>
            </div>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input placeholder="Search screens, mock data..." className="h-9 w-72 bg-background pl-10" />
            </div>
            <div className="flex size-8 items-center justify-center rounded-full bg-primary text-primary-foreground">
              <span className="text-sm font-medium">G</span>
            </div>
          </div>
        </header>

        <main className="flex-1 overflow-auto p-6">{children}</main>
      </div>
    </div>
  )
}

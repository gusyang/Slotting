# Slotting Prototype

A WMS slotting front-end prototype built with Next.js 16, React 19, and TypeScript.

The current implementation focuses on customer-scoped item heat, VLG-aware location scoring, matching policy configuration, unified computation review, execution explainability, and dashboard-based monitoring.

## Current information architecture

```text
Inventory
└─ Inventory

Slotting
├─ Configuration
│  ├─ Item Heat              (/slotting/settings/item)
│  ├─ Location Value         (/slotting/settings/location)
│  └─ Matching Policy        (/slotting/settings/slotting-matrix)
├─ Computation
│  └─ History & Impact       (/slotting/computation-history)
├─ Execution
│  ├─ Putaway Recommendation (/slotting/execution/putaway)
│  └─ Replenishment Trigger  (/slotting/execution/replenishment)
└─ Dashboard
   └─ Slotting Dashboard     (/slotting/dashboard)
```

## What is implemented

### 1. Configuration

#### Item Heat
- Customer-scoped item heat configuration
- Weight controls for velocity, forecast, and VEN
- Inline schedule panel with Run now and Schedule actions
- Customer / zone / category filters
- Manual override workflow with selected item detail
- Impact preview panel for downstream putaway and replenishment effects

#### Location Value
- Location value configuration for the current site
- Weight controls for distance, level, accessibility, and available cube
- Inline schedule panel with Run now and Schedule actions
- GIS-style warehouse layout with score / VLG / customer layers
- Customer-assigned vs public VLG visibility
- Manual override workflow with selected location detail
- Score table below the map with linked selection behavior

#### Matching Policy
- 3 × 3 item-to-location policy matrix
- Threshold controls for item grade and location grade
- Preferred / Allowed / Blocked rule cycling
- Fixed customer assignment management
- Scenario-based rule test tool
- Policy summary focused on customer ownership and VLG relationships

### 2. Computation

#### History & Impact
- Canonical review page for slotting outputs
- Version list with active / review / archived states
- Schedule summary for item heat and location value
- Top deltas table for W_item / W_loc / VLG changes
- Compare selected, export report, and apply to production actions
- Relocation draft and rollback preview entry points

### 3. Execution

#### Putaway Recommendation
- Inbound receipt selector with search
- Ranked location candidates with score and reason chips
- Customer ownership, customer-assigned VLG, and public fallback explanations
- Receipt detail + score explanation + developer note panels

#### Replenishment Trigger
- Trigger controls with threshold slider and auto-create toggle
- Triggered replenishment work table
- Source-to-target logic explanation
- Operational cues for exceptions and fallback behavior

### 4. Dashboard

#### Slotting Dashboard
- Overall health score and KPI summary
- Health driver breakdown
- Heat map with selected location detail
- Reslotting workbench with approve-selected flow
- Relocation task board with Pending / In Progress / Completed / Exception columns

### 5. Supporting routes

Additional standalone mock pages also exist under:
- `/slotting/dashboard/slotting-health`
- `/slotting/dashboard/heat-map`
- `/slotting/dashboard/reslotting`
- `/slotting/dashboard/relocation-tasks`

Some menu routes are aliases over shared implementations:
- `/slotting/settings/item` re-exports `/slotting/item-weighting`
- `/slotting/settings/location` re-exports `/slotting/location-modeling`
- `/slotting/execution/putaway` re-exports `/operations/putaway`
- `/slotting/execution/replenishment` re-exports `/operations/replenishment`
- `/slotting/computation-center` and `/slotting/settings/task-schedule` re-export `/slotting/computation-history`

## Current prototype characteristics

- Mock data + local React state only
- No backend API integration yet
- No persistence layer yet
- No authentication / authorization yet
- Schedule, Run now, Apply to production, export, rollback, and task actions are UI mock flows
- Facility context is currently modeled around Joliet FC
- Customer ownership and customer/public VLG behavior are intentionally explicit across the prototype

## Tech stack

- Next.js 16.2.3
- React 19
- TypeScript 5.7
- Tailwind CSS 4
- Radix UI primitives + custom UI components
- Lucide React icons

## Local development

Install dependencies and start the dev server:

```bash
npm install
npm run dev
```

Open the prototype at:

```text
http://localhost:3000/slotting/settings/item
```

Other useful commands:

```bash
npm run build
npm start
```

## Notes

This repository is currently best suited for:
- product walkthroughs
- IA validation
- interaction reviews
- requirement alignment before backend implementation

It is not yet a production-ready slotting system.

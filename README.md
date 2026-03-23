# Project Tracker UI

Production-ready frontend for a multi-view project tracker built for a performance-first technical assessment.

## Live Demo

- Add deployed URL here before submission: `<your-vercel-or-netlify-url>`

## Tech Stack

- React 18 + TypeScript
- Zustand for global state
- Tailwind CSS (custom UI only, no component library)
- Vite
- Vitest + Testing Library

## Setup

```bash
npm install
npm run dev
```

Quality checks:

```bash
npm run test
npm run build
```

## Core Implementation Summary

### 1) Shared Data Across Three Views

- Kanban view (`To Do`, `In Progress`, `In Review`, `Done`)
- List view (single-column sort toggle + inline status update)
- Timeline/Gantt view (current month axis + task bars)
- View switches are instant and use one shared in-memory dataset.

### 2) State Architecture (Why Zustand)

Zustand was selected for low-overhead subscriptions and selector-driven updates at 500+ task scale. Tasks are normalized (`byId`, `allIds`) so status edits and drag-drop updates modify single entities without rebuilding large arrays. Filters, sort state, and simulated collaboration presence are kept in one store for deterministic, cross-view consistency. URL hydration and popstate listeners restore filter state on back/forward navigation.

### 3) Custom Drag-and-Drop (No Library)

- Implemented using native Pointer Events only.
- `useDraggable` handles pointer capture, drag preview, placeholder sizing, and invalid-drop snap-back.
- `useDroppable` handles registration, hover highlighting, and typed drop payload processing.
- Touch and mouse are both supported.

### 4) Custom Virtual Scrolling (No Library)

`VirtualList` uses fixed row height + spacer strategy:

- derives `startIndex`/`endIndex` from `scrollTop`
- renders visible rows + 5-row buffer above/below
- preserves scrollbar height with top/bottom spacers
- batches updates via `requestAnimationFrame` to avoid flicker/gaps.

### 5) Timeline Mapping

- deterministic date-to-pixel conversion for current month
- missing `startDate` shown as single-day marker at `dueDate`
- overdue highlighting for non-done tasks
- vertical today indicator line.

### 6) Seed Data

- 600 generated tasks (configurable)
- randomized status, priority, assignees, due/start dates
- includes overdue items and missing start dates.

### 7) Filters + URL Sync

- multi-select status / priority / assignee
- due date range (`from` / `to`)
- instant apply
- query-param sync for shareable URLs
- back/forward restores exact filter state.

## Constraint Compliance

- No drag-and-drop library
- No virtualization library
- No UI component library
- TypeScript-only implementation

## Lighthouse (Desktop)

Run:

```bash
npm run build
npm run preview -- --host 127.0.0.1 --port 4173
npx lighthouse "http://127.0.0.1:4173" --only-categories=performance --preset=desktop --output=json --output=html --output-path="docs/lighthouse/performance"
```

Artifacts:

- `docs/lighthouse/performance.report.json` (performance score: 1.0 = 100/100)
- `docs/lighthouse/performance.report.html`
- `docs/lighthouse/desktop-performance.png`

## Assessment Explanation (150-250 words)

The hardest UI problem was implementing drag-and-drop that feels natural on both mouse and touch while keeping Kanban layout stable. The critical issue was avoiding layout shift during drag. I solved this by decoupling visuals from layout ownership: the original card keeps a placeholder with equal dimensions, while a fixed-position drag preview follows the pointer. This keeps column geometry stable and prevents jumpy sibling reflow.

Drop validity is resolved through explicit droppable zone registration and pointer hit-testing in a shared manager, not through implicit DOM reorder behavior. When a card is released outside a valid target, the preview snaps back smoothly to the source position, giving immediate feedback with deterministic behavior.

For large lists, I treated rendering as a budgeted problem. The virtual list mounts only visible rows with a small overscan and uses spacer offsets to preserve total scroll height. Combined with normalized Zustand entities and selector-scoped reads, this keeps updates local and avoids broad rerenders even with 500+ tasks.

With more time, I would refactor presence simulation into a deterministic event stream layer so movement playback and collaboration timing can be tested with reproducible traces.

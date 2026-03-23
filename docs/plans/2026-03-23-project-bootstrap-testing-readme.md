# Project Bootstrap, Testing, and README Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Bootstrap a runnable Vite + React + TypeScript + Tailwind app, add a production-safe unit test setup, and provide assessment-ready README documentation.

**Architecture:** Keep runtime code in `src/` and test-only concerns in `src/test/` and `src/**/*.test.ts(x)`. Validate deterministic logic (timeline mapping, virtualization range, selectors) with focused unit tests to protect performance-sensitive behavior. Use Vitest + jsdom + Testing Library for lightweight and fast local verification.

**Tech Stack:** React 18, TypeScript, Vite, Tailwind CSS, Zustand, Vitest, Testing Library.

---

### Task 1: Project Runtime Tooling

**Files:**
- Create: `package.json`
- Create: `tsconfig.json`
- Create: `tsconfig.node.json`
- Create: `vite.config.ts`
- Create: `index.html`
- Create: `postcss.config.cjs`
- Create: `tailwind.config.cjs`

**Step 1:** Add scripts for `dev`, `build`, `preview`, `test`, and `test:watch`.
**Step 2:** Add dependencies required by existing source code.
**Step 3:** Configure Vite + TypeScript + Tailwind integration.
**Step 4:** Add `index.html` entry for `src/main.tsx`.
**Step 5:** Run install and validate `npm run build`.

### Task 2: Test Harness

**Files:**
- Create: `src/test/setup.ts`
- Modify: `vite.config.ts`

**Step 1:** Configure Vitest with `jsdom`, globals, and setup file.
**Step 2:** Add `@testing-library/jest-dom` matcher registration.
**Step 3:** Run `npm test` to validate harness boots.

### Task 3: Targeted Unit Tests

**Files:**
- Create: `src/utils/timeline.test.ts`
- Create: `src/components/shared/VirtualList.test.tsx`
- Create: `src/store/projectStore.test.ts`

**Step 1:** Add timeline tests for month range, single-day markers, and overdue detection.
**Step 2:** Add virtual list tests for rendered window bounds and spacer behavior.
**Step 3:** Add store tests for normalization, filtering/sorting selectors, and URL filter parse/hydrate behavior.
**Step 4:** Run tests and ensure all pass.

### Task 4: README Assessment Content

**Files:**
- Create: `README.md`

**Step 1:** Add setup and run instructions.
**Step 2:** Add state management decision rationale.
**Step 3:** Add drag-and-drop and virtual scrolling implementation notes.
**Step 4:** Add Lighthouse instructions and screenshot placeholder path.
**Step 5:** Add 150-250 word explanation section requested by assessment.

### Task 5: Final Verification

**Files:**
- Modify: as needed from previous tasks

**Step 1:** Run `npm run test`.
**Step 2:** Run `npm run build`.
**Step 3:** Fix any issues and rerun until green.

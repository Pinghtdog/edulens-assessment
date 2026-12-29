# EduLens — Adaptive Study Roadmap

An interactive single-page prototype built for the **EduLens Founding Internship Program — Frontend Engineer Intern** technical assessment.

It shows how a student's next 3 study steps can adapt cleanly when life gets in the way—keeping pinned priorities locked, swapping skipped tasks for backups, and explaining *why* every change happened in a side-by-side Before & After diff.

> **No backend, auth, database, or paid APIs.** All scenarios, keyword matching, and plan diffs run locally through a pure TypeScript engine (`src/utils/planEngine.ts`).

## Key Features

- **Student Profile & Weekly Hours Budget (`ProfileHeader.tsx`)** — Fictional 3rd-year CS student (**Maya Rivera**) with current skills, interests, career goal, preset hour buttons (`5h`, `10h`, `15h`), a `4–20 hrs/week` slider, and a live load meter. Adjusting the slider reveals an explicit **Adapt plan** button so dragging never scrambles the roadmap unexpectedly.
- **Next 3 Suggested Steps (`StepCard.tsx`)** — Shows estimated hours, category, difficulty, and status badges (`Kept`, `New`, `Replaced`, `Pinned`).
  - **Pin / Unpin** locks a step in place across every Life Update (and disables Skip until unpinned).
  - **Skip** swaps a step out for a fresh, non-duplicate backup matched to the student's current goal and weekly hours.
- **Life Update Trigger Box (`LifeUpdateBox.tsx`)** — Includes 3 one-click scenarios (*Got a part-time job*, *Switched goal to UI/UX Engineer*, *Finished React basics early*), a custom note input with local keyword + hour-regex parsing, inline empty-input validation, and a ~550ms loading skeleton.
- **Before & After Diff View (`PlanDiffView.tsx`)** — Slot-aligned side-by-side view on desktop and tabbed/stacked view (`Compare` / `Updated` / `Previous`) on mobile. Replaced cards are dimmed and struck through, new cards are highlighted with a 1-line reason explaining the shift, and **Reset** restores the starting state anytime.

## Run Locally

```bash
npm install
npm run dev
```

Build and run unit tests:

```bash
npm run test && npm run build
```

## Project Structure

```text
src/
├── types/roadmap.ts          # StudentProfile, PlanStep, LifeUpdateScenario, DiffEntry
├── data/mockData.ts          # Starting profile, 3 sample scenarios, 15 backup steps
├── utils/
│   ├── planEngine.ts         # Pure deterministic update & skip logic respecting pinned IDs
│   └── planEngine.test.ts    # Vitest unit tests for scenarios, pins, custom notes & skips
├── components/
│   ├── ProfileHeader.tsx     # Profile details, weekly hours slider, load meter
│   ├── LifeUpdateBox.tsx     # Sample scenarios, custom note input, validation
│   ├── PlanDiffView.tsx      # Side-by-side desktop / tabbed mobile Before & After diff
│   └── StepCard.tsx          # Reusable step card with Pin/Skip controls & status badges
└── App.tsx                   # State management, simulated loading state, layout shell
```

## Deployment

This project is ready for zero-config static deployment on **Vercel** or **Cloudflare Pages** (`npm run build` → `dist/`).

- Candidate: **Kelvin Pehrson P. Kierulf** (`kierulfkelvin@gmail.com`)
- Portfolio: https://kelvin-portfolio-kappa.vercel.app/

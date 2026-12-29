# AI Workflow Reflection

I built this EduLens prototype with AI assistance as a pairing partner, but I treated product decisions, UX boundaries, and edge-case correctness as my own job. Here is how I actually split the work, where I pushed back, and what I think would break first on a real backend.

## Why I used AI vs. what I decided myself

I leaned on AI to move fast on the repetitive scaffolding—setting up the Tailwind v4 config, drafting realistic mock course cards for Maya's backup catalog, and generating the first pass of unit test boilerplate and responsive layout classes.

I made the core product and architecture decisions myself:

- **Single source of truth in a pure engine:** I insisted on keeping all update, keyword-matching, and skip logic inside pure functions in `src/utils/planEngine.ts` with zero React imports. That made edge cases (duplicate IDs, pinned slots, exhausting the backup pool) easy to reason about and test in milliseconds.
- **Respecting user intent over "smart" automation:** When a student pins a step, that lock has to mean something. I decided pinned steps stay in their exact slot index across every update and that Skip should be disabled while a step is pinned rather than silently overriding the lock.
- **Slot-aligned Before & After diff:** A lot of AI-generated comparison UIs dump two unrelated lists next to each other. I wanted Slot 01 Before to sit directly across from Slot 01 After on desktop, with a directional arrow and a short 1-line reason right on the updated card—and a tabbed `Compare / Updated / Previous` switcher on mobile so users don't have to scroll forever or pan sideways.

## 3 real prompts I used during this build

1. **Engine & data shape:**
   > *"Design clean TypeScript interfaces (`StudentProfile`, `PlanStep`, `LifeUpdateScenario`, `DiffEntry`) and a pure `computePlanUpdate` function that never duplicates step IDs, keeps `pinnedIds` locked in their original slots, handles 3 sample scenarios, and parses custom free-text notes (including explicit hour counts like 'only 4 hrs') into sensible local shifts with a 1-line reason per slot."*
2. **Responsive diff layout:**
   > *"Build `PlanDiffView.tsx` using Tailwind so desktop shows a slot-aligned 2-column grid (`1fr 28px 1fr`) where Previous Plan cards are dimmed/struck through when replaced, and mobile collapses into a clean segmented tab control defaulting to a stacked slot-by-slot Compare view with no horizontal overflow."*
3. **Edge-case test coverage:**
   > *"Write focused Vitest unit tests covering all 3 scenarios, a single pinned step, all 3 steps pinned at once, custom hour parsing, unmatched free-text fallback, and repeated `skipPlanStep` calls to verify pool recycling never breaks or creates duplicate IDs."*

## One AI suggestion I disagreed with and rewrote

Early in the layout pass, the AI suggested two "helpful" conveniences:

1. **Auto-recomputing the roadmap live on every slider `onChange` event** as the user dragged the Weekly Study Hours slider.
2. **Letting the Skip button silently unpin a locked step** and replace it anyway when clicked.

I rejected both. Auto-rewriting the roadmap mid-drag causes cards to flicker and jump while someone is just exploring *"what if I drop from 10 to 6 hours?"*—and it blows away the previous diff snapshot before the user even intends to commit a change. I replaced it with a `draftWeeklyHours` state and an explicit **"Adapt plan to X hrs/wk"** button that triggers the same deliberate loading + diff flow as a Life Update.

Similarly, letting Skip silently break a Pin makes the Pin control feel untrustworthy. I disabled Skip while a step is pinned with a clear `"Unpin step to skip"` tooltip so the user is always in control of their locks.

## What would break or feel slow first at scale on a real EduLens backend

1. **LLM latency and jitter on every Life Update:** In this prototype the delay is a crisp, predictable 550ms. Calling a live LLM to replan a roadmap typically takes 2–8 seconds (and spikes during peak exam weeks), which makes a simple spinner feel broken unless updates stream or return structured diffs progressively.
2. **Non-deterministic plan thrashing & bad prerequisites:** Real LLM outputs can accidentally swap a step the student already finished, suggest a task that exceeds their stated hour budget, or propose an advanced step before its prerequisite—especially across repeated edits. Without deterministic guardrails and strict schema validation, trust erodes quickly.
3. **State conflicts across tabs/devices and API cost:** If a student pins a step on their phone and submits a Life Update on their laptop—or spam-clicks scenarios—you risk lost pins (last-write-wins races) and wasted token spend on stale in-flight requests.

## 3 practical next improvements

1. **Schema-validated hybrid replanning with optimistic cancellation:** Keep hard constraints (pinned IDs, no duplicates, hour-budget math, prerequisite checks) in deterministic code, let the LLM rank candidate steps + write the 1-line explanations behind a strict JSON schema, and cancel stale requests with `AbortController`.
2. **Persistent roadmap history with 1-click Undo:** Store each roadmap snapshot as an immutable version (localStorage first, Postgres later) with optimistic version checks so students can compare changes over time or undo a bad pivot immediately.
3. **Lightweight completion feedback loop:** Track which adapted steps students actually finish vs. immediately skip, and feed those signals back into the planner so EduLens learns what realistic "busy week" pacing looks like per student instead of guessing from hours alone.

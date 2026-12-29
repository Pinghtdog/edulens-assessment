import { useState } from 'react';
import {
  ArrowRight,
  ArrowDown,
  RotateCcw,
  Sparkles,
  Lock,
  CheckCircle2,
  GitCompareArrows,
} from 'lucide-react';
import type { DiffEntry, PlanStep } from '../types/roadmap';
import { StepCard } from './StepCard';

type MobileTab = 'compare' | 'updated' | 'previous';

interface PlanDiffViewProps {
  diffEntries: DiffEntry[];
  previousSteps: PlanStep[];
  currentSteps: PlanStep[];
  pinnedIds: string[];
  triggerLabel: string;
  summaryHeadline: string;
  profileChanges: string[];
  onTogglePin: (stepId: string) => void;
  onSkip: (stepId: string) => void;
  onReset: () => void;
}

export function PlanDiffView({
  diffEntries,
  previousSteps,
  currentSteps,
  pinnedIds,
  triggerLabel,
  summaryHeadline,
  profileChanges,
  onTogglePin,
  onSkip,
  onReset,
}: PlanDiffViewProps) {
  const [mobileTab, setMobileTab] = useState<MobileTab>('compare');
  const pinnedSet = new Set(pinnedIds);

  const newCount = diffEntries.filter((d) => d.status === 'New').length;
  const keptCount = diffEntries.filter((d) => d.status === 'Kept').length;
  const pinnedCount = diffEntries.filter((d) => pinnedSet.has(currentSteps[d.slotIndex]?.id ?? d.updatedStep.id)).length;

  return (
    <section
      aria-label="Before and after roadmap comparison"
      className="space-y-4"
    >
      {/* Diff Summary Bar */}
      <div className="rounded-2xl border border-indigo-200/80 bg-gradient-to-r from-indigo-50/80 via-white to-emerald-50/50 p-4 shadow-xs sm:p-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-indigo-600 px-2.5 py-0.5 text-[11px] font-semibold text-white">
                <GitCompareArrows className="h-3 w-3" />
                Before &amp; After
              </span>
              <span className="text-xs font-semibold text-slate-600">
                {triggerLabel}
              </span>
            </div>
            <p className="font-display text-sm font-bold text-slate-900 sm:text-base">
              {summaryHeadline}
            </p>
            <div className="flex flex-wrap items-center gap-2 pt-0.5">
              <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-800">
                <Sparkles className="h-3 w-3" />
                {newCount} New
              </span>
              <span className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-white px-2 py-0.5 text-[11px] font-semibold text-slate-700">
                <CheckCircle2 className="h-3 w-3 text-slate-500" />
                {keptCount} Kept
              </span>
              <span className="inline-flex items-center gap-1 rounded-full border border-amber-200 bg-amber-50 px-2 py-0.5 text-[11px] font-semibold text-amber-800">
                <Lock className="h-3 w-3" />
                {pinnedCount} Pinned
              </span>
              {profileChanges.map((change) => (
                <span
                  key={change}
                  className="rounded-full border border-indigo-200 bg-indigo-50 px-2 py-0.5 text-[11px] font-semibold text-indigo-700"
                >
                  {change}
                </span>
              ))}
            </div>
          </div>

          <button
            type="button"
            onClick={onReset}
            className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 shadow-xs transition hover:border-slate-300 hover:bg-slate-50 hover:text-slate-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset to Start
          </button>
        </div>
      </div>

      {/* Desktop Side-by-Side Slot-Aligned Comparison */}
      <div className="hidden space-y-3 lg:block">
        <div className="grid grid-cols-[1fr_28px_1fr] items-center gap-3 px-1">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Previous Plan
            </span>
            <span className="text-[11px] font-medium text-slate-400">
              Read-only snapshot
            </span>
          </div>
          <div />
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-indigo-700">
              Updated Plan
            </span>
            <span className="text-[11px] font-medium text-slate-500">
              Pin or skip live
            </span>
          </div>
        </div>

        {diffEntries.map((entry) => {
          const liveStep = currentSteps[entry.slotIndex] ?? entry.updatedStep;
          const isPinnedLive = pinnedSet.has(liveStep.id);
          const wasChanged = entry.previousStatus === 'Replaced';
          const wasSkippedAfterDiff = liveStep.id !== entry.updatedStep.id;
          const activeStatus = isPinnedLive
            ? 'Pinned'
            : wasSkippedAfterDiff
              ? 'New'
              : entry.status;
          const activeReason = wasSkippedAfterDiff
            ? `Swapped manually from “${entry.updatedStep.title}” via backup suggestions.`
            : entry.reason;

          return (
            <div
              key={`${entry.slotIndex}-${entry.previousStep.id}`}
              className="grid grid-cols-[1fr_28px_1fr] items-stretch gap-3"
            >
              <StepCard
                step={entry.previousStep}
                slotIndex={entry.slotIndex}
                status={entry.previousStatus}
                variant={wasChanged ? 'previous-replaced' : 'previous-kept'}
              />

              <div className="flex items-center justify-center">
                <span
                  aria-hidden="true"
                  className={`flex h-7 w-7 items-center justify-center rounded-full border ${
                    wasChanged || wasSkippedAfterDiff
                      ? 'border-emerald-200 bg-emerald-50 text-emerald-600'
                      : 'border-slate-200 bg-slate-100 text-slate-400'
                  }`}
                >
                  <ArrowRight className="h-3.5 w-3.5" />
                </span>
              </div>

              <StepCard
                step={liveStep}
                slotIndex={entry.slotIndex}
                status={activeStatus}
                variant="active"
                isPinned={isPinnedLive}
                reason={activeReason}
                onTogglePin={onTogglePin}
                onSkip={onSkip}
              />
            </div>
          );
        })}
      </div>

      {/* Mobile Tabbed / Stacked Comparison */}
      <div className="space-y-3 lg:hidden">
        <div
          role="tablist"
          aria-label="Mobile comparison view"
          className="grid grid-cols-3 gap-1 rounded-xl border border-slate-200 bg-slate-100 p-1"
        >
          {(
            [
              { id: 'compare', label: 'Compare' },
              { id: 'updated', label: 'Updated (3)' },
              { id: 'previous', label: 'Previous (3)' },
            ] as const
          ).map((tab) => {
            const active = mobileTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setMobileTab(tab.id)}
                className={`rounded-lg px-2 py-1.5 text-xs font-semibold transition ${
                  active
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {mobileTab === 'compare' && (
          <div className="space-y-4">
            {diffEntries.map((entry) => {
              const liveStep = currentSteps[entry.slotIndex] ?? entry.updatedStep;
              const isPinnedLive = pinnedSet.has(liveStep.id);
              const wasChanged = entry.previousStatus === 'Replaced';
              const wasSkippedAfterDiff = liveStep.id !== entry.updatedStep.id;
              const activeStatus = isPinnedLive
                ? 'Pinned'
                : wasSkippedAfterDiff
                  ? 'New'
                  : entry.status;
              const activeReason = wasSkippedAfterDiff
                ? `Swapped manually from “${entry.updatedStep.title}” via backup suggestions.`
                : entry.reason;

              return (
                <div
                  key={`mobile-${entry.slotIndex}-${entry.previousStep.id}`}
                  className="space-y-2 rounded-2xl border border-slate-200/80 bg-slate-100/60 p-3"
                >
                  <StepCard
                    step={entry.previousStep}
                    slotIndex={entry.slotIndex}
                    status={entry.previousStatus}
                    variant={wasChanged ? 'previous-replaced' : 'previous-kept'}
                    compact
                  />
                  <div className="flex justify-center">
                    <span
                      aria-hidden="true"
                      className={`inline-flex h-6 w-6 items-center justify-center rounded-full border ${
                        wasChanged || wasSkippedAfterDiff
                          ? 'border-emerald-200 bg-emerald-50 text-emerald-600'
                          : 'border-slate-200 bg-white text-slate-400'
                      }`}
                    >
                      <ArrowDown className="h-3.5 w-3.5" />
                    </span>
                  </div>
                  <StepCard
                    step={liveStep}
                    slotIndex={entry.slotIndex}
                    status={activeStatus}
                    variant="active"
                    isPinned={isPinnedLive}
                    reason={activeReason}
                    onTogglePin={onTogglePin}
                    onSkip={onSkip}
                  />
                </div>
              );
            })}
          </div>
        )}

        {mobileTab === 'updated' && (
          <div className="space-y-3">
            {diffEntries.map((entry) => {
              const liveStep = currentSteps[entry.slotIndex] ?? entry.updatedStep;
              const isPinnedLive = pinnedSet.has(liveStep.id);
              const wasSkippedAfterDiff = liveStep.id !== entry.updatedStep.id;
              const activeStatus = isPinnedLive
                ? 'Pinned'
                : wasSkippedAfterDiff
                  ? 'New'
                  : entry.status;
              const activeReason = wasSkippedAfterDiff
                ? `Swapped manually from “${entry.updatedStep.title}” via backup suggestions.`
                : entry.reason;

              return (
                <StepCard
                  key={`mobile-updated-${entry.slotIndex}-${liveStep.id}`}
                  step={liveStep}
                  slotIndex={entry.slotIndex}
                  status={activeStatus}
                  variant="active"
                  isPinned={isPinnedLive}
                  reason={activeReason}
                  onTogglePin={onTogglePin}
                  onSkip={onSkip}
                />
              );
            })}
          </div>
        )}

        {mobileTab === 'previous' && (
          <div className="space-y-3">
            {previousSteps.map((step, idx) => {
              const entry = diffEntries[idx];
              const status = entry?.previousStatus ?? 'Kept';
              return (
                <StepCard
                  key={`mobile-prev-${idx}-${step.id}`}
                  step={step}
                  slotIndex={idx}
                  status={status}
                  variant={status === 'Replaced' ? 'previous-replaced' : 'previous-kept'}
                />
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}

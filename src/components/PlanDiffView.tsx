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
  const pinnedCount = diffEntries.filter((d) =>
    pinnedSet.has(currentSteps[d.slotIndex]?.id ?? d.updatedStep.id),
  ).length;

  return (
    <section
      aria-label="Before and after roadmap comparison"
      className="space-y-4"
    >
      {/* Warm Highlighted Diff Summary Banner */}
      <div className="rounded-[22px] border-2 border-[#4F46E5] bg-[#EEF2FF] p-4 shadow-[0_3px_0_#C7D2FE] sm:p-5">
        <div className="flex flex-col gap-3.5 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#4F46E5] px-2.5 py-0.5 font-display text-[11px] font-extrabold text-white">
                <GitCompareArrows className="h-3 w-3" />
                Before &amp; After
              </span>
              <span className="text-xs font-bold text-[#57534E]">
                {triggerLabel}
              </span>
            </div>
            <p className="font-display text-base font-black text-[#1C1917] sm:text-lg">
              {summaryHeadline}
            </p>
            <div className="flex flex-wrap items-center gap-2 pt-0.5">
              <span className="inline-flex items-center gap-1 rounded-full border-[1.5px] border-[#86EFAC] bg-[#ECFDF5] px-2.5 py-0.5 font-display text-[11px] font-extrabold text-[#166534]">
                <Sparkles className="h-3 w-3" />
                {newCount} New
              </span>
              <span className="inline-flex items-center gap-1 rounded-full border-[1.5px] border-[#E8E2D9] bg-white px-2.5 py-0.5 font-display text-[11px] font-extrabold text-[#57534E]">
                <CheckCircle2 className="h-3 w-3 text-[#78716C]" />
                {keptCount} Kept
              </span>
              <span className="inline-flex items-center gap-1 rounded-full border-[1.5px] border-[#FCD34D] bg-[#FFFBEB] px-2.5 py-0.5 font-display text-[11px] font-extrabold text-[#92400E]">
                <Lock className="h-3 w-3" />
                {pinnedCount} Pinned
              </span>
              {profileChanges.map((change) => (
                <span
                  key={change}
                  className="rounded-full border-[1.5px] border-[#E8E2D9] bg-white px-2.5 py-0.5 font-display text-[11px] font-extrabold text-[#4F46E5]"
                >
                  {change}
                </span>
              ))}
            </div>
          </div>

          <button
            type="button"
            onClick={onReset}
            className="tactile-btn-secondary inline-flex shrink-0 items-center justify-center gap-1.5 rounded-xl px-4 py-2.5 font-display text-xs font-extrabold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4F46E5]"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset to Start
          </button>
        </div>
      </div>

      {/* Desktop Side-by-Side Slot-Aligned Comparison */}
      <div className="hidden space-y-3.5 lg:block">
        <div className="grid grid-cols-[1fr_36px_1fr] items-center gap-4 px-1">
          <div className="flex items-center justify-between">
            <span className="font-display text-xs font-extrabold uppercase tracking-wider text-[#78716C]">
              Previous Plan
            </span>
            <span className="text-[11px] font-medium text-[#78716C]">
              Read-only snapshot
            </span>
          </div>
          <div />
          <div className="flex items-center justify-between">
            <span className="font-display text-xs font-extrabold uppercase tracking-wider text-[#4F46E5]">
              Updated Plan (Live)
            </span>
            <span className="text-[11px] font-medium text-[#57534E]">
              Pin or skip anytime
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
              className="grid grid-cols-[1fr_36px_1fr] items-stretch gap-4"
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
                  className={`flex h-9 w-9 items-center justify-center rounded-full border-[1.5px] ${
                    wasChanged || wasSkippedAfterDiff
                      ? 'border-[#86EFAC] bg-[#ECFDF5] text-[#16A34A]'
                      : 'border-[#E8E2D9] bg-[#F3EFE8] text-[#78716C]'
                  }`}
                >
                  <ArrowRight className="h-4 w-4" />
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
      <div className="space-y-3.5 lg:hidden">
        <div
          role="tablist"
          aria-label="Mobile comparison view"
          className="grid grid-cols-3 gap-1 rounded-[14px] border-[1.5px] border-[#E8E2D9] bg-[#F3EFE8] p-1"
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
                className={`rounded-[10px] px-2 py-2 font-display text-xs font-extrabold transition ${
                  active
                    ? 'bg-white text-[#4F46E5] shadow-[0_2px_0_#E8E2D9]'
                    : 'text-[#57534E] hover:text-[#1C1917]'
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
                  className="space-y-2 rounded-[20px] border-[1.5px] border-[#E8E2D9] bg-white p-2.5 shadow-[0_2px_0_#E8E2D9]"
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
                      className={`inline-flex h-7 w-7 items-center justify-center rounded-full border-[1.5px] ${
                        wasChanged || wasSkippedAfterDiff
                          ? 'border-[#86EFAC] bg-[#ECFDF5] text-[#16A34A]'
                          : 'border-[#E8E2D9] bg-[#F3EFE8] text-[#78716C]'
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
          <div className="space-y-3.5">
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
          <div className="space-y-3.5">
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

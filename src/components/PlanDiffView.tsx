import { useState } from 'react';
import {
  ArrowRight,
  ArrowDown,
  RotateCcw,
  Sparkles,
  Lock,
  CheckCircle2,
  Clock,
} from 'lucide-react';
import type { DiffEntry, PlanStep } from '../types/roadmap';
import { sumStepHours } from '../utils/planEngine';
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
  viewMode: 'compare' | 'active';
  onViewModeChange: (mode: 'compare' | 'active') => void;
  onTogglePin: (stepId: string) => void;
  onSkip: (stepId: string) => void;
  onReset: () => void;
}

function WindowDots() {
  return (
    <span aria-hidden="true" className="flex shrink-0 items-center gap-1">
      <span className="h-2.5 w-2.5 bg-[#FAF8F1]" />
      <span className="h-2.5 w-2.5 border border-[#FAF8F1]/60" />
      <span className="h-2.5 w-2.5 border border-[#FAF8F1]/60" />
    </span>
  );
}

function TrackNode({
  slotIndex,
  isPinned,
  isChanged,
  isFirst,
  isLast,
}: {
  slotIndex: number;
  isPinned: boolean;
  isChanged: boolean;
  isFirst: boolean;
  isLast: boolean;
}) {
  return (
    <div className="relative flex h-full w-9 items-center justify-center self-stretch">
      {!isFirst && (
        <span
          aria-hidden="true"
          className="absolute bottom-1/2 left-1/2 top-0 w-[2px] -translate-x-1/2 bg-[#1A1A1A]"
        />
      )}
      {!isLast && (
        <span
          aria-hidden="true"
          className="absolute bottom-0 left-1/2 top-1/2 w-[2px] -translate-x-1/2 bg-[#1A1A1A]"
        />
      )}
      <span
        aria-hidden="true"
        className={`relative z-10 flex h-8 w-8 items-center justify-center rounded-[4px] border-2 border-[#1A1A1A] font-mono text-xs font-bold tabular-nums shadow-[2px_2px_0_#1A1A1A] ${
          isPinned
            ? 'bg-[#D98A2B] text-[#1A1A1A]'
            : isChanged
              ? 'bg-[#6BBF59] text-[#1A1A1A]'
              : 'bg-[#FAF8F1] text-[#1A1A1A]'
        }`}
      >
        {isPinned ? <Lock className="h-3.5 w-3.5" /> : `0${slotIndex + 1}`}
      </span>
    </div>
  );
}

export function PlanDiffView({
  diffEntries,
  previousSteps,
  currentSteps,
  pinnedIds,
  triggerLabel,
  summaryHeadline,
  profileChanges,
  viewMode,
  onViewModeChange,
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
  const previousTotalHours = sumStepHours(previousSteps);
  const currentTotalHours = sumStepHours(currentSteps);
  const hoursChanged = previousTotalHours !== currentTotalHours;

  return (
    <section
      aria-label="Before and after roadmap comparison"
      className="animate-diff-reveal space-y-5"
    >
      {/* Scramble Window Diff Summary Banner */}
      <div className="brutal-card overflow-hidden">
        <div className="flex items-center justify-between gap-2 border-b-2 border-[#1A1A1A] bg-[#1A1A1A] px-4 py-2 text-[#FAF8F1]">
          <span className="truncate font-mono text-[11px] font-bold uppercase tracking-wider">
            Plan Diff &middot; {triggerLabel}
          </span>
          <WindowDots />
        </div>

        <div className="bg-[#E6F3E1] p-4 sm:p-5">
          <div className="flex flex-col gap-3.5 xl:flex-row xl:items-center xl:justify-between">
            <div className="min-w-0 space-y-2.5">
              <p className="font-display text-base font-bold leading-snug text-[#1A1A1A] sm:text-lg">
                {summaryHeadline}
              </p>
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1 rounded-[4px] border-2 border-[#1A1A1A] bg-[#6BBF59] px-2 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider text-[#1A1A1A]">
                  <Sparkles className="h-3 w-3" />
                  {newCount} New
                </span>
                <span className="inline-flex items-center gap-1 rounded-[4px] border-2 border-[#1A1A1A] bg-[#FAF8F1] px-2 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider text-[#1A1A1A]">
                  <CheckCircle2 className="h-3 w-3" />
                  {keptCount} Kept
                </span>
                <span className="inline-flex items-center gap-1 rounded-[4px] border-2 border-[#1A1A1A] bg-[#FAECD6] px-2 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider text-[#1A1A1A]">
                  <Lock className="h-3 w-3" />
                  {pinnedCount} Pinned
                </span>
                {hoursChanged && (
                  <span className="inline-flex items-center gap-1 rounded-[4px] border-2 border-[#1A1A1A] bg-[#FAF8F1] px-2 py-0.5 font-mono text-[11px] font-bold tabular-nums text-[#1A1A1A]">
                    <Clock className="h-3 w-3" />
                    <span>{previousTotalHours}h</span>
                    <ArrowRight className="h-3 w-3" />
                    <span>{currentTotalHours}h</span>
                  </span>
                )}
                {profileChanges.map((change) => (
                  <span
                    key={change}
                    className="rounded-[4px] border-2 border-[#1A1A1A] bg-[#FAF8F1] px-2.5 py-0.5 font-mono text-[10px] font-bold leading-snug text-[#1A1A1A]"
                  >
                    {change}
                  </span>
                ))}
              </div>
            </div>

            <div className="flex shrink-0 flex-wrap items-center gap-2.5">
              <div
                role="group"
                aria-label="Roadmap display mode"
                className="hidden items-center gap-0.5 rounded-[6px] border-2 border-[#1A1A1A] bg-[#FAF8F1] p-0.5 shadow-[2px_2px_0_#1A1A1A] lg:inline-flex"
              >
                <button
                  type="button"
                  aria-pressed={viewMode === 'compare'}
                  onClick={() => onViewModeChange('compare')}
                  className={`rounded-[4px] px-3 py-1.5 font-mono text-[11px] font-bold uppercase tracking-wide transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1A1A1A] ${
                    viewMode === 'compare'
                      ? 'bg-[#1A1A1A] text-[#FAF8F1]'
                      : 'text-[#1A1A1A] hover:bg-[#ECE6D6]'
                  }`}
                >
                  Compare
                </button>
                <button
                  type="button"
                  aria-pressed={viewMode === 'active'}
                  onClick={() => onViewModeChange('active')}
                  className={`rounded-[4px] px-3 py-1.5 font-mono text-[11px] font-bold uppercase tracking-wide transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1A1A1A] ${
                    viewMode === 'active'
                      ? 'bg-[#1A1A1A] text-[#FAF8F1]'
                      : 'text-[#1A1A1A] hover:bg-[#ECE6D6]'
                  }`}
                >
                  Active
                </button>
              </div>

              <button
                type="button"
                onClick={onReset}
                className="brutal-btn-secondary inline-flex shrink-0 items-center justify-center gap-1.5 px-3.5 py-2 font-mono text-[11px] font-bold uppercase tracking-wide focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1A1A1A]"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Reset
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Desktop View: Connected Active Plan Track or Track-Anchored Side-by-Side Compare */}
      {viewMode === 'active' ? (
        <div className="hidden lg:block">
          {diffEntries.map((entry, idx) => {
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
            const isChanged = activeStatus === 'New';

            return (
              <div
                key={`active-track-${entry.slotIndex}-${liveStep.id}`}
                className="grid grid-cols-[36px_minmax(0,1fr)] gap-3.5"
              >
                <TrackNode
                  slotIndex={entry.slotIndex}
                  isPinned={isPinnedLive}
                  isChanged={isChanged}
                  isFirst={idx === 0}
                  isLast={idx === diffEntries.length - 1}
                />
                <div className={idx === diffEntries.length - 1 ? '' : 'pb-4'}>
                  <StepCard
                    step={liveStep}
                    slotIndex={entry.slotIndex}
                    status={activeStatus}
                    hideStepBadge
                    variant="active"
                    isPinned={isPinnedLive}
                    reason={activeReason}
                    onTogglePin={onTogglePin}
                    onSkip={onSkip}
                  />
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="hidden lg:block">
          <div className="mb-2.5 grid grid-cols-[36px_minmax(0,0.88fr)_34px_minmax(0,1.15fr)] items-center gap-3 px-0.5">
            <div />
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono text-[11px] font-bold uppercase tracking-wider text-[#45433C]">
                Previous plan
              </span>
              <span className="hidden font-mono text-[10px] font-medium text-[#5E5B52] xl:inline">
                Snapshot
              </span>
            </div>
            <div />
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono text-[11px] font-bold uppercase tracking-wider text-[#1A1A1A]">
                Updated plan
              </span>
              <span className="hidden font-mono text-[10px] font-medium text-[#45433C] xl:inline">
                Pin or skip anytime
              </span>
            </div>
          </div>

          {diffEntries.map((entry, idx) => {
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
            const rowChanged = wasChanged || wasSkippedAfterDiff;

            return (
              <div
                key={`${entry.slotIndex}-${entry.previousStep.id}`}
                className="grid grid-cols-[36px_minmax(0,0.88fr)_34px_minmax(0,1.15fr)] items-center gap-3"
              >
                <TrackNode
                  slotIndex={entry.slotIndex}
                  isPinned={isPinnedLive}
                  isChanged={rowChanged && !isPinnedLive}
                  isFirst={idx === 0}
                  isLast={idx === diffEntries.length - 1}
                />

                <div className={idx === diffEntries.length - 1 ? 'py-1' : 'py-2.5'}>
                  <StepCard
                    step={entry.previousStep}
                    slotIndex={entry.slotIndex}
                    status={entry.previousStatus}
                    hideStepBadge
                    compact
                    variant={wasChanged ? 'previous-replaced' : 'previous-kept'}
                  />
                </div>

                <div className="flex items-center justify-center">
                  <span
                    aria-hidden="true"
                    className={`flex h-8 w-8 items-center justify-center rounded-[4px] border-2 border-[#1A1A1A] shadow-[2px_2px_0_#1A1A1A] ${
                      isPinnedLive
                        ? 'bg-[#D98A2B] text-[#1A1A1A]'
                        : rowChanged
                          ? 'bg-[#6BBF59] text-[#1A1A1A]'
                          : 'bg-[#FAF8F1] text-[#1A1A1A]'
                    }`}
                  >
                    {isPinnedLive ? (
                      <Lock className="h-3.5 w-3.5" />
                    ) : (
                      <ArrowRight className="h-4 w-4" />
                    )}
                  </span>
                </div>

                <div className={idx === diffEntries.length - 1 ? 'py-1' : 'py-2.5'}>
                  <StepCard
                    step={liveStep}
                    slotIndex={entry.slotIndex}
                    status={activeStatus}
                    hideStepBadge
                    variant="active"
                    isPinned={isPinnedLive}
                    reason={activeReason}
                    onTogglePin={onTogglePin}
                    onSkip={onSkip}
                  />
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Mobile Tabbed / Stacked Comparison */}
      <div className="space-y-3.5 lg:hidden">
        <div
          role="tablist"
          aria-label="Mobile comparison view"
          className="grid grid-cols-3 gap-1 rounded-[6px] border-2 border-[#1A1A1A] bg-[#ECE6D6] p-1 shadow-[3px_3px_0_#1A1A1A]"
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
                id={`mobile-diff-tab-${tab.id}`}
                type="button"
                role="tab"
                aria-selected={active}
                aria-controls={`mobile-diff-panel-${tab.id}`}
                onClick={() => setMobileTab(tab.id)}
                className={`rounded-[4px] px-2 py-2 font-mono text-[11px] font-bold uppercase tracking-wide transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1A1A1A] ${
                  active
                    ? 'bg-[#1A1A1A] text-[#FAF8F1]'
                    : 'text-[#1A1A1A] hover:bg-[#FAF8F1]/60'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {mobileTab === 'compare' && (
          <div
            id="mobile-diff-panel-compare"
            role="tabpanel"
            aria-labelledby="mobile-diff-tab-compare"
            className="space-y-4"
          >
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
              const rowChanged = wasChanged || wasSkippedAfterDiff;

              return (
                <div
                  key={`mobile-${entry.slotIndex}-${entry.previousStep.id}`}
                  className="space-y-2.5 rounded-[6px] border-2 border-[#1A1A1A] bg-[#F0EBDD] p-2.5 shadow-[3px_3px_0_#1A1A1A]"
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
                      className={`inline-flex h-7 w-7 items-center justify-center rounded-[4px] border-2 border-[#1A1A1A] shadow-[2px_2px_0_#1A1A1A] ${
                        isPinnedLive
                          ? 'bg-[#D98A2B] text-[#1A1A1A]'
                          : rowChanged
                            ? 'bg-[#6BBF59] text-[#1A1A1A]'
                            : 'bg-[#FAF8F1] text-[#1A1A1A]'
                      }`}
                    >
                      {isPinnedLive ? (
                        <Lock className="h-3.5 w-3.5" />
                      ) : (
                        <ArrowDown className="h-3.5 w-3.5" />
                      )}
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
          <div
            id="mobile-diff-panel-updated"
            role="tabpanel"
            aria-labelledby="mobile-diff-tab-updated"
            className="space-y-3.5"
          >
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
          <div
            id="mobile-diff-panel-previous"
            role="tabpanel"
            aria-labelledby="mobile-diff-tab-previous"
            className="space-y-3.5"
          >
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

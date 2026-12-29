import { useEffect, useRef, useState } from 'react';
import {
  RotateCcw,
  Pin,
  CheckCircle2,
  X,
  Lock,
} from 'lucide-react';
import { INITIAL_PROFILE, INITIAL_STEPS } from './data/mockData';
import type {
  DiffEntry,
  PlanStep,
  ScenarioId,
  StudentProfile,
} from './types/roadmap';
import {
  computePlanUpdate,
  skipPlanStep,
  sumStepHours,
} from './utils/planEngine';
import { ProfileHeader } from './components/ProfileHeader';
import { LifeUpdateBox } from './components/LifeUpdateBox';
import { StepCard } from './components/StepCard';
import { PlanDiffView } from './components/PlanDiffView';

const SIMULATED_DELAY_MS = 550;

interface UpdateMeta {
  triggerLabel: string;
  summaryHeadline: string;
  profileChanges: string[];
  scenarioId?: ScenarioId;
}

function RoadmapSkeleton({ showDiffLayout }: { showDiffLayout: boolean }) {
  if (showDiffLayout) {
    return (
      <div
        role="status"
        aria-live="polite"
        aria-label="Adapting your roadmap"
        className="space-y-4"
      >
        <div className="brutal-card h-24 p-5">
          <div className="skeleton-shimmer h-4 w-36 rounded-[4px]" />
          <div className="skeleton-shimmer mt-3 h-5 w-3/4 rounded-[4px]" />
        </div>
        {[0, 1, 2].map((i) => (
          <div
            key={`skel-track-${i}`}
            className="grid grid-cols-[36px_minmax(0,1fr)] items-center gap-3.5"
          >
            <div className="flex justify-center">
              <div className="skeleton-shimmer h-8 w-8 rounded-[4px] border-2 border-[#1A1A1A]/30" />
            </div>
            <div className="brutal-card space-y-3 p-5">
              <div className="skeleton-shimmer h-4 w-24 rounded-[4px]" />
              <div className="skeleton-shimmer h-5 w-3/4 rounded-[4px]" />
              <div className="skeleton-shimmer h-4 w-full rounded-[4px]" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  return (
    <div
      role="status"
      aria-live="polite"
      aria-label="Adapting your roadmap"
      className="space-y-4"
    >
      {[0, 1, 2].map((i) => (
        <div
          key={`skel-${i}`}
          className="grid grid-cols-[36px_minmax(0,1fr)] items-center gap-3.5"
        >
          <div className="flex justify-center">
            <div className="skeleton-shimmer h-8 w-8 rounded-[4px] border-2 border-[#1A1A1A]/30" />
          </div>
          <div className="brutal-card space-y-3 p-5">
            <div className="flex items-center justify-between">
              <div className="skeleton-shimmer h-4 w-20 rounded-[4px]" />
              <div className="skeleton-shimmer h-4 w-12 rounded-[4px]" />
            </div>
            <div className="skeleton-shimmer h-5 w-4/5 rounded-[4px]" />
            <div className="skeleton-shimmer h-4 w-full rounded-[4px]" />
          </div>
        </div>
      ))}
    </div>
  );
}

export default function App() {
  const [profile, setProfile] = useState<StudentProfile>(INITIAL_PROFILE);
  const [draftWeeklyHours, setDraftWeeklyHours] = useState<number>(
    INITIAL_PROFILE.weeklyHours,
  );
  const [currentSteps, setCurrentSteps] = useState<PlanStep[]>(INITIAL_STEPS);
  const [previousSteps, setPreviousSteps] = useState<PlanStep[] | null>(null);
  const [diffEntries, setDiffEntries] = useState<DiffEntry[] | null>(null);
  const [pinnedIds, setPinnedIds] = useState<string[]>([]);
  const [skippedHistoryIds, setSkippedHistoryIds] = useState<string[]>([]);
  const [lastUpdateMeta, setLastUpdateMeta] = useState<UpdateMeta | null>(null);
  const [viewMode, setViewMode] = useState<'compare' | 'active'>('compare');
  const [isUpdating, setIsUpdating] = useState(false);
  const [skipNotice, setSkipNotice] = useState<string | null>(null);
  const [manuallySwappedIds, setManuallySwappedIds] = useState<string[]>([]);

  const timerRef = useRef<number | null>(null);
  const roadmapSectionRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (!diffEntries || !roadmapSectionRef.current) return;
    const rect = roadmapSectionRef.current.getBoundingClientRect();
    if (rect.top > window.innerHeight - 120) {
      const prefersReducedMotion =
        typeof window.matchMedia === 'function' &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      roadmapSectionRef.current.scrollIntoView({
        behavior: prefersReducedMotion ? 'auto' : 'smooth',
        block: 'start',
      });
    }
  }, [diffEntries]);

  const totalPlannedHours = sumStepHours(currentSteps);
  const isOverBudget = totalPlannedHours > draftWeeklyHours;
  const hasModifications =
    diffEntries !== null ||
    pinnedIds.length > 0 ||
    manuallySwappedIds.length > 0 ||
    draftWeeklyHours !== INITIAL_PROFILE.weeklyHours ||
    profile.weeklyHours !== INITIAL_PROFILE.weeklyHours ||
    profile.careerGoal !== INITIAL_PROFILE.careerGoal;

  const schedulePlanUpdate = (payload: {
    scenarioId?: ScenarioId;
    customNote?: string;
    targetWeeklyHours?: number;
  }) => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
    }

    setSkipNotice(null);
    setIsUpdating(true);

    const snapshotProfile = profile;
    const snapshotSteps = currentSteps;
    const snapshotPinned = pinnedIds;

    timerRef.current = window.setTimeout(() => {
      const result = computePlanUpdate({
        profile: snapshotProfile,
        currentSteps: snapshotSteps,
        pinnedIds: snapshotPinned,
        scenarioId: payload.scenarioId,
        customNote: payload.customNote,
        targetWeeklyHours: payload.targetWeeklyHours,
      });

      setPreviousSteps(snapshotSteps);
      setCurrentSteps(result.updatedSteps);
      setProfile(result.updatedProfile);
      setDraftWeeklyHours(result.updatedProfile.weeklyHours);
      setDiffEntries(result.diffEntries);
      setViewMode('compare');
      setManuallySwappedIds([]);
      setLastUpdateMeta({
        triggerLabel: result.triggerLabel,
        summaryHeadline: result.summaryHeadline,
        profileChanges: result.profileChanges,
        scenarioId: payload.scenarioId,
      });
      setIsUpdating(false);
      timerRef.current = null;
    }, SIMULATED_DELAY_MS);
  };

  const handleTogglePin = (stepId: string) => {
    setPinnedIds((prev) =>
      prev.includes(stepId) ? prev.filter((id) => id !== stepId) : [...prev, stepId],
    );
  };

  const handleSkipStep = (stepId: string) => {
    if (pinnedIds.includes(stepId)) return;

    const result = skipPlanStep(currentSteps, stepId, skippedHistoryIds, profile);
    if (!result) return;

    setCurrentSteps(result.updatedSteps);
    setSkippedHistoryIds(result.nextSkippedHistoryIds);
    setManuallySwappedIds((prev) =>
      prev.includes(result.replacementStep.id)
        ? prev
        : [...prev, result.replacementStep.id],
    );
    setSkipNotice(
      `Swapped “${result.replacedStep.title}” for “${result.replacementStep.title}” (${result.replacementStep.estimatedHours} hrs).`,
    );
  };

  const handleReset = () => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    setProfile(INITIAL_PROFILE);
    setDraftWeeklyHours(INITIAL_PROFILE.weeklyHours);
    setCurrentSteps(INITIAL_STEPS);
    setPreviousSteps(null);
    setDiffEntries(null);
    setPinnedIds([]);
    setSkippedHistoryIds([]);
    setLastUpdateMeta(null);
    setViewMode('compare');
    setManuallySwappedIds([]);
    setSkipNotice(null);
    setIsUpdating(false);
  };

  return (
    <div className="bg-paper-dots min-h-screen text-[#1A1A1A]">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-[6px] focus:border-2 focus:border-[#1A1A1A] focus:bg-[#6BBF59] focus:px-4 focus:py-2 focus:font-mono focus:text-xs focus:font-bold focus:text-[#1A1A1A] focus:shadow-[3px_3px_0_#1A1A1A] focus:outline-none"
      >
        Skip to roadmap
      </a>

      {/* Scramble Sticky Top Navigation Bar */}
      <header className="sticky top-0 z-20 border-b-2 border-[#1A1A1A] bg-[#F0EBDD]/95 backdrop-blur-sm">
        <div className="mx-auto flex h-[64px] max-w-[1360px] items-center justify-between gap-4 px-4 sm:px-6">
          <div className="flex items-center gap-2.5">
            <div
              aria-hidden="true"
              className="flex h-8 w-8 items-center justify-center rounded-[6px] border-2 border-[#1A1A1A] bg-[#6BBF59] shadow-[2px_2px_0_#1A1A1A]"
            >
              <svg
                viewBox="0 0 24 24"
                fill="none"
                className="h-4 w-4 text-[#1A1A1A]"
                stroke="currentColor"
                strokeWidth="2.6"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <circle cx="11" cy="11" r="6" />
                <path d="M16 16l4 4" />
              </svg>
            </div>
            <div className="flex items-center gap-2.5">
              <span className="font-display text-xl font-bold tracking-tight text-[#1A1A1A]">
                EduLens
              </span>
              <span className="hidden font-mono text-[11px] font-bold uppercase tracking-wider text-[#45433C] sm:inline-block">
                Adaptive Roadmap
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            {/* Scramble-style Proof Pill */}
            <div className="flex items-center gap-2 rounded-[6px] border-2 border-[#1A1A1A] bg-[#FAF8F1] px-2 py-1 shadow-[2px_2px_0_#1A1A1A]">
              <span
                className={`rounded-[3px] border border-[#1A1A1A] px-1.5 py-0.5 font-mono text-[11px] font-bold tabular-nums text-[#1A1A1A] ${
                  isOverBudget ? 'bg-[#D98A2B]' : 'bg-[#6BBF59]'
                }`}
              >
                {totalPlannedHours}/{draftWeeklyHours}h
              </span>
              <span className="hidden font-mono text-[11px] font-bold uppercase tracking-wider text-[#1A1A1A] sm:inline">
                {isOverBudget ? 'Over budget' : 'Planned'}
              </span>
            </div>

            {hasModifications && (
              <button
                type="button"
                aria-label="Reset roadmap"
                onClick={handleReset}
                className="brutal-btn-sm inline-flex items-center gap-1.5 bg-[#FAF8F1] px-3 py-1.5 font-mono text-[11px] font-bold uppercase tracking-wide text-[#1A1A1A] hover:bg-[#ECE6D6] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1A1A1A]"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Reset</span>
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Split Stationery Workspace */}
      <main
        id="main-content"
        className="mx-auto max-w-[1360px] px-4 py-5 sm:px-6 sm:py-6"
      >
        <div role="status" aria-live="polite" className="sr-only">
          {lastUpdateMeta && !isUpdating ? lastUpdateMeta.summaryHeadline : ''}
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[360px_minmax(0,1fr)] lg:items-start xl:grid-cols-[380px_minmax(0,1fr)]">
          {/* Left Control Rail (scrolls naturally with the canvas to avoid a nested scrollbar) */}
          <aside
            aria-label="Profile and life updates"
            className="space-y-4 lg:self-start"
          >
            <ProfileHeader
              profile={profile}
              baselineGoal={INITIAL_PROFILE.careerGoal}
              draftWeeklyHours={draftWeeklyHours}
              totalPlannedHours={totalPlannedHours}
              isUpdating={isUpdating}
              onDraftHoursChange={setDraftWeeklyHours}
              onRebalanceForHours={(hours) =>
                schedulePlanUpdate({ targetWeeklyHours: hours })
              }
            />

            <LifeUpdateBox
              isUpdating={isUpdating}
              activeScenarioId={lastUpdateMeta?.scenarioId}
              onTriggerScenario={(scenarioId) => schedulePlanUpdate({ scenarioId })}
              onSubmitCustomNote={(customNote) => schedulePlanUpdate({ customNote })}
            />
          </aside>

          {/* Right Main Roadmap Canvas */}
          <div className="min-w-0 space-y-5">
            {/* Inline Skip Feedback Notice */}
            {skipNotice && !isUpdating && (
              <div
                role="status"
                aria-live="polite"
                className="flex items-center justify-between gap-3 rounded-[6px] border-2 border-[#1A1A1A] bg-[#E6F3E1] px-4 py-2.5 text-xs font-semibold text-[#1A1A1A] shadow-[3px_3px_0_#1A1A1A] sm:text-[13px]"
              >
                <span className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-[#2C6B20]" />
                  {skipNotice}
                </span>
                <button
                  type="button"
                  aria-label="Dismiss swap notice"
                  onClick={() => setSkipNotice(null)}
                  className="rounded-[4px] border border-[#1A1A1A]/40 p-1 text-[#1A1A1A] hover:bg-[#6BBF59] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1A1A1A]"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
            )}

            <div ref={roadmapSectionRef} className="scroll-mt-20">
              {isUpdating ? (
                <RoadmapSkeleton showDiffLayout={diffEntries !== null} />
              ) : diffEntries && previousSteps && lastUpdateMeta ? (
                <PlanDiffView
                  diffEntries={diffEntries}
                  previousSteps={previousSteps}
                  currentSteps={currentSteps}
                  pinnedIds={pinnedIds}
                  triggerLabel={lastUpdateMeta.triggerLabel}
                  summaryHeadline={lastUpdateMeta.summaryHeadline}
                  profileChanges={lastUpdateMeta.profileChanges}
                  viewMode={viewMode}
                  onViewModeChange={setViewMode}
                  onTogglePin={handleTogglePin}
                  onSkip={handleSkipStep}
                  onReset={handleReset}
                />
              ) : (
                <section
                  aria-label="Next 3 suggested study steps"
                  className="space-y-5"
                >
                  {/* Scramble Flush 3-Column Monospace Stats Strip */}
                  <div className="grid grid-cols-3 divide-x-2 divide-[#1A1A1A] rounded-[6px] border-2 border-[#1A1A1A] bg-[#FAF8F1] shadow-[4px_4px_0_#1A1A1A]">
                    <div className="px-3 py-3 sm:px-4">
                      <p className="font-mono text-lg font-bold tabular-nums text-[#1A1A1A] sm:text-xl">
                        {totalPlannedHours}h
                      </p>
                      <p className="mt-0.5 font-mono text-[10px] font-bold uppercase tracking-wider text-[#5E5B52]">
                        Planned / wk
                      </p>
                    </div>
                    <div className="px-3 py-3 sm:px-4">
                      <p className="font-mono text-lg font-bold tabular-nums text-[#1A1A1A] sm:text-xl">
                        {draftWeeklyHours}h
                      </p>
                      <p className="mt-0.5 font-mono text-[10px] font-bold uppercase tracking-wider text-[#5E5B52]">
                        Budget / wk
                      </p>
                    </div>
                    <div className="px-3 py-3 sm:px-4">
                      <p className="font-mono text-lg font-bold tabular-nums text-[#1A1A1A] sm:text-xl">
                        {pinnedIds.length}/3
                      </p>
                      <p className="mt-0.5 font-mono text-[10px] font-bold uppercase tracking-wider text-[#5E5B52]">
                        Steps pinned
                      </p>
                    </div>
                  </div>

                  {/* Section Header with Scramble Dark Number Badge */}
                  <div>
                    <div className="flex flex-wrap items-center gap-2.5">
                      <span className="rounded-[4px] bg-[#1A1A1A] px-2 py-0.5 font-mono text-xs font-bold text-[#FAF8F1]">
                        01
                      </span>
                      <h2 className="font-display text-2xl font-bold tracking-tight text-[#1A1A1A]">
                        Your next 3 study steps
                      </h2>
                    </div>
                    <p className="mt-1 flex items-center gap-1.5 text-xs text-[#45433C] sm:text-sm">
                      <Pin className="h-3.5 w-3.5 text-[#B8721F]" />
                      Pin priorities so they stay locked when life updates happen.
                    </p>
                  </div>

                  {/* Connected 3-Step Vertical Roadmap Track */}
                  <div>
                    {currentSteps.map((step, index) => {
                      const isPinned = pinnedIds.includes(step.id);
                      const isSwappedIn = manuallySwappedIds.includes(step.id);
                      const isFirst = index === 0;
                      const isLast = index === currentSteps.length - 1;

                      return (
                        <div
                          key={step.id}
                          className="grid grid-cols-[36px_minmax(0,1fr)] gap-3.5"
                        >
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
                                  : isSwappedIn
                                    ? 'bg-[#6BBF59] text-[#1A1A1A]'
                                    : 'bg-[#1A1A1A] text-[#FAF8F1]'
                              }`}
                            >
                              {isPinned ? (
                                <Lock className="h-3.5 w-3.5" />
                              ) : (
                                `0${index + 1}`
                              )}
                            </span>
                          </div>

                          <div className={isLast ? '' : 'pb-4'}>
                            <StepCard
                              step={step}
                              slotIndex={index}
                              status={
                                isPinned ? 'Pinned' : isSwappedIn ? 'New' : 'Kept'
                              }
                              hideStepBadge
                              showStatusBadge={isPinned || isSwappedIn}
                              isPinned={isPinned}
                              reason={
                                isPinned
                                  ? 'Locked — this step stays unchanged during life updates.'
                                  : isSwappedIn
                                    ? 'Swapped in from backup suggestions to replace a skipped step.'
                                    : undefined
                              }
                              onTogglePin={handleTogglePin}
                              onSkip={handleSkipStep}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </section>
              )}
            </div>
          </div>
        </div>
      </main>

      <footer className="mt-10 border-t-2 border-[#1A1A1A] bg-[#F0EBDD]">
        <div className="mx-auto flex max-w-[1360px] flex-col items-center justify-between gap-2 px-4 py-5 text-xs text-[#45433C] sm:flex-row sm:px-6">
          <p className="font-medium">
            EduLens Frontend Engineer Intern Assessment, built with React, TypeScript, and Tailwind CSS.
          </p>
          <p className="font-mono text-[11px] font-bold uppercase tracking-wider text-[#5E5B52]">
            Local mock engine &middot; No backend
          </p>
        </div>
      </footer>
    </div>
  );
}

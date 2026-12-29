import { useEffect, useRef, useState } from 'react';
import {
  RotateCcw,
  Pin,
  Sparkles,
  CheckCircle2,
  X,
  Clock,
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
        <div className="h-24 rounded-2xl border border-slate-200 bg-white p-5">
          <div className="skeleton-shimmer h-4 w-40 rounded-md" />
          <div className="skeleton-shimmer mt-3 h-5 w-3/4 rounded-md" />
        </div>
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          {[0, 1, 2].map((i) => (
            <div
              key={`skel-pair-${i}`}
              className="contents"
            >
              <div className="rounded-xl border border-slate-200 bg-white p-5 space-y-3">
                <div className="skeleton-shimmer h-5 w-24 rounded-full" />
                <div className="skeleton-shimmer h-5 w-4/5 rounded-md" />
                <div className="skeleton-shimmer h-4 w-full rounded-md" />
              </div>
              <div className="hidden lg:block rounded-xl border border-slate-200 bg-white p-5 space-y-3">
                <div className="skeleton-shimmer h-5 w-24 rounded-full" />
                <div className="skeleton-shimmer h-5 w-4/5 rounded-md" />
                <div className="skeleton-shimmer h-4 w-full rounded-md" />
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div
      role="status"
      aria-live="polite"
      aria-label="Adapting your roadmap"
      className="grid grid-cols-1 gap-4 md:grid-cols-3"
    >
      {[0, 1, 2].map((i) => (
        <div
          key={`skel-${i}`}
          className="rounded-xl border border-slate-200 bg-white p-5 space-y-3"
        >
          <div className="flex items-center justify-between">
            <div className="skeleton-shimmer h-5 w-20 rounded-full" />
            <div className="skeleton-shimmer h-5 w-12 rounded-md" />
          </div>
          <div className="skeleton-shimmer h-5 w-4/5 rounded-md" />
          <div className="skeleton-shimmer h-4 w-full rounded-md" />
          <div className="skeleton-shimmer h-4 w-2/3 rounded-md" />
        </div>
      ))}
    </div>
  );
}

export default function App() {
  const [profile, setProfile] = useState<StudentProfile>(INITIAL_PROFILE);
  const [draftWeeklyHours, setDraftWeeklyHours] = useState<number>(INITIAL_PROFILE.weeklyHours);
  const [currentSteps, setCurrentSteps] = useState<PlanStep[]>(INITIAL_STEPS);
  const [previousSteps, setPreviousSteps] = useState<PlanStep[] | null>(null);
  const [diffEntries, setDiffEntries] = useState<DiffEntry[] | null>(null);
  const [pinnedIds, setPinnedIds] = useState<string[]>([]);
  const [skippedHistoryIds, setSkippedHistoryIds] = useState<string[]>([]);
  const [lastUpdateMeta, setLastUpdateMeta] = useState<UpdateMeta | null>(null);
  const [isUpdating, setIsUpdating] = useState(false);
  const [skipNotice, setSkipNotice] = useState<string | null>(null);
  const [manuallySwappedIds, setManuallySwappedIds] = useState<string[]>([]);

  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, []);

  const totalPlannedHours = sumStepHours(currentSteps);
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

    // Snapshot latest state synchronously inside callback so rapid triggers stay consistent.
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
    setManuallySwappedIds([]);
    setSkipNotice(null);
    setIsUpdating(false);
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      {/* Top Navigation Bar */}
      <header className="sticky top-0 z-20 border-b border-slate-200/80 bg-white/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-2.5">
            <div
              aria-hidden="true"
              className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-600 shadow-xs"
            >
              <svg
                viewBox="0 0 24 24"
                fill="none"
                className="h-4.5 w-4.5 text-white"
                stroke="currentColor"
                strokeWidth="2.4"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <circle cx="11" cy="11" r="6" />
                <path d="M16 16l4 4" />
              </svg>
            </div>
            <div>
              <span className="font-display text-base font-extrabold tracking-tight text-slate-900">
                EduLens
              </span>
              <span className="ml-2 hidden rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-500 sm:inline-block">
                Adaptive Roadmap Prototype
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <span className="hidden items-center gap-1.5 rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-semibold tabular-nums text-slate-700 sm:inline-flex">
              <Clock className="h-3.5 w-3.5 text-indigo-600" />
              {totalPlannedHours} / {draftWeeklyHours} hrs planned
            </span>

            {hasModifications && (
              <button
                type="button"
                onClick={handleReset}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:border-slate-300 hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Reset
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto max-w-6xl space-y-6 px-4 py-6 sm:px-6 sm:py-8">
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

        {/* Inline Skip Feedback Notice */}
        {skipNotice && !isUpdating && (
          <div
            role="status"
            aria-live="polite"
            className="flex items-center justify-between gap-3 rounded-xl border border-emerald-200 bg-emerald-50/90 px-4 py-2.5 text-xs font-medium text-emerald-900 sm:text-[13px]"
          >
            <span className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
              {skipNotice}
            </span>
            <button
              type="button"
              aria-label="Dismiss swap notice"
              onClick={() => setSkipNotice(null)}
              className="rounded-md p-1 text-emerald-700 hover:bg-emerald-100"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        )}

        {/* Active Roadmap or Before/After Diff */}
        {isUpdating ? (
          <RoadmapSkeleton showDiffLayout />
        ) : diffEntries && previousSteps && lastUpdateMeta ? (
          <PlanDiffView
            diffEntries={diffEntries}
            previousSteps={previousSteps}
            currentSteps={currentSteps}
            pinnedIds={pinnedIds}
            triggerLabel={lastUpdateMeta.triggerLabel}
            summaryHeadline={lastUpdateMeta.summaryHeadline}
            profileChanges={lastUpdateMeta.profileChanges}
            onTogglePin={handleTogglePin}
            onSkip={handleSkipStep}
            onReset={handleReset}
          />
        ) : (
          <section aria-label="Next 3 suggested study steps" className="space-y-4">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <h2 className="font-display text-base font-bold text-slate-900 sm:text-lg">
                  Your Next 3 Suggested Steps
                </h2>
                <p className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-500 sm:text-sm">
                  <span className="inline-flex items-center gap-1">
                    <Pin className="h-3.5 w-3.5 text-amber-600" />
                    Pin steps you want to keep locked before triggering a Life Update.
                  </span>
                </p>
              </div>
              <span className="inline-flex w-fit items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3 py-1 text-xs font-semibold tabular-nums text-slate-700 shadow-xs">
                <Sparkles className="h-3.5 w-3.5 text-indigo-600" />
                Total: {totalPlannedHours} hrs this week
              </span>
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
              {currentSteps.map((step, index) => {
                const isPinned = pinnedIds.includes(step.id);
                const isSwappedIn = manuallySwappedIds.includes(step.id);
                return (
                  <StepCard
                    key={step.id}
                    step={step}
                    slotIndex={index}
                    status={isPinned ? 'Pinned' : isSwappedIn ? 'New' : 'Kept'}
                    isPinned={isPinned}
                    reason={
                      isPinned
                        ? 'Locked — this step stays unchanged during Life Updates.'
                        : isSwappedIn
                          ? 'Swapped in from backup suggestions to replace a skipped step.'
                          : undefined
                    }
                    onTogglePin={handleTogglePin}
                    onSkip={handleSkipStep}
                  />
                );
              })}
            </div>
          </section>
        )}
      </main>

      <footer className="mt-10 border-t border-slate-200/80 bg-white/60">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-2 px-4 py-4 text-xs text-slate-500 sm:flex-row sm:px-6">
          <p>
            EduLens Frontend Engineer Intern Assessment — built with React, TypeScript &amp; Tailwind CSS.
          </p>
          <p className="font-medium text-slate-400">
            Local deterministic mock engine · No backend or paid APIs
          </p>
        </div>
      </footer>
    </div>
  );
}

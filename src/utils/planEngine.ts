import { BACKUP_STEPS_CATALOG, SAMPLE_SCENARIOS } from '../data/mockData';
import type {
  DiffEntry,
  PlanStep,
  PlanUpdateInput,
  PlanUpdateResult,
  StudentProfile,
} from '../types/roadmap';

type UpdateIntent =
  | 'less-time'
  | 'more-time'
  | 'uiux'
  | 'advanced'
  | 'typescript-testing'
  | 'portfolio-interview'
  | 'fullstack-api'
  | 'general';

interface ParsedIntent {
  intent: UpdateIntent;
  targetWeeklyHours: number;
  targetCareerGoal: string;
  triggerLabel: string;
  summaryHeadline: string;
  addSkills: string[];
  addInterests: string[];
  preferredIds: string[];
  reasonForStep: (step: PlanStep, prev: PlanStep, targetHours: number) => string;
  reasonForPinned: (targetHours: number) => string;
  reasonForKept: (step: PlanStep, targetHours: number) => string;
}

const MAX_WEEKLY_HOURS = 20;
const MIN_WEEKLY_HOURS = 4;

export function roundHours(value: number): number {
  return Math.round(value * 10) / 10;
}

export function sumStepHours(steps: PlanStep[]): number {
  return roundHours(steps.reduce((acc, s) => acc + s.estimatedHours, 0));
}

function clampHours(hours: number): number {
  return Math.max(MIN_WEEKLY_HOURS, Math.min(MAX_WEEKLY_HOURS, Math.round(hours)));
}

function extractExplicitHours(note: string): number | null {
  const match = note.match(/\b(\d{1,2})\s*(?:h|hr|hrs|hour|hours)\b/i);
  if (!match) return null;
  const parsed = Number.parseInt(match[1], 10);
  if (Number.isNaN(parsed) || parsed < 1) return null;
  return clampHours(parsed);
}

function uniquePush(list: string[], additions: string[]): string[] {
  const next = [...list];
  for (const item of additions) {
    if (!next.some((existing) => existing.toLowerCase() === item.toLowerCase())) {
      next.push(item);
    }
  }
  return next;
}

function truncateNote(note: string, maxLength = 42): string {
  const clean = note.trim().replace(/\s+/g, ' ');
  if (clean.length <= maxLength) return clean;
  return `${clean.slice(0, maxLength - 1).trimEnd()}…`;
}

function resolveIntent(input: PlanUpdateInput): ParsedIntent {
  const { profile, scenarioId, customNote = '', targetWeeklyHours } = input;
  const note = customNote.trim();
  const lower = note.toLowerCase();
  const explicitHours = extractExplicitHours(note);

  if (scenarioId) {
    const scenario = SAMPLE_SCENARIOS.find((s) => s.id === scenarioId);
    if (scenarioId === 'part-time-job') {
      const nextHours = scenario?.targetWeeklyHours ?? 5;
      return {
        intent: 'less-time',
        targetWeeklyHours: nextHours,
        targetCareerGoal: profile.careerGoal,
        triggerLabel: scenario?.label ?? 'Got a part-time job',
        summaryHeadline: `Trimmed your roadmap into async micro-tasks to fit ${nextHours} hrs/week.`,
        addSkills: [],
        addInterests: [],
        preferredIds: [
          'micro-css-grid-drills',
          'micro-semantic-aria',
          'micro-react-cleanup',
          'micro-toast-component',
        ],
        reasonForStep: (step, prev, hours) =>
          `Replaced "${truncateNote(prev.title, 28)}" (${prev.estimatedHours}h) with a ${step.estimatedHours}h async task to fit your ${hours} hrs/week schedule.`,
        reasonForPinned: (hours) =>
          `Pinned by you — kept locked even with your reduced ${hours} hrs/week schedule.`,
        reasonForKept: (step, hours) =>
          `Kept because ${step.estimatedHours}h still fits comfortably inside your ${hours} hrs/week budget.`,
      };
    }

    if (scenarioId === 'switch-uiux') {
      const nextGoal = scenario?.targetCareerGoal ?? 'UI/UX Engineer';
      return {
        intent: 'uiux',
        targetWeeklyHours: profile.weeklyHours,
        targetCareerGoal: nextGoal,
        triggerLabel: scenario?.label ?? 'Switched goal to UI/UX Engineer',
        summaryHeadline: `Pivoted unpinned steps toward design tokens, motion, and accessibility for ${nextGoal}.`,
        addSkills: [],
        addInterests: ['Design Tokens', 'WCAG Accessibility'],
        preferredIds: [
          'figma-tailwind-tokens',
          'wcag-focus-audit',
          'motion-micro-interactions',
          'micro-toast-component',
        ],
        reasonForStep: (step) =>
          `Swapped in ${step.category.toLowerCase()} practice to match your new UI/UX Engineer goal.`,
        reasonForPinned: () =>
          `Pinned by you — kept locked while redirecting the rest of your plan toward UI/UX Engineer.`,
        reasonForKept: (step) =>
          `Kept because ${step.category.toLowerCase()} skills transfer directly to UI/UX engineering.`,
      };
    }

    // finished-react
    return {
      intent: 'advanced',
      targetWeeklyHours: profile.weeklyHours,
      targetCareerGoal: profile.careerGoal,
      triggerLabel: scenario?.label ?? 'Finished React basics early',
      summaryHeadline:
        'Unlocked intermediate architecture, URL state, and testing after completing React basics.',
      addSkills: ['React Fundamentals (Completed)'],
      addInterests: [],
      preferredIds: [
        'compound-components',
        'url-state-optimistic',
        'vitest-ui-testing',
        'perf-profiling-lab',
      ],
      reasonForStep: (step) =>
        `Leveled up to ${step.difficulty} ${step.category.toLowerCase()} since you finished React basics early.`,
      reasonForPinned: () =>
        `Pinned by you — kept locked while other slots moved up to intermediate React topics.`,
      reasonForKept: (step) =>
        `Kept as a useful foundation alongside your new intermediate React work (${step.estimatedHours}h).`,
    };
  }

  // Explicit hours adjustment triggered from ProfileHeader slider
  if (typeof targetWeeklyHours === 'number' && !note) {
    const nextHours = clampHours(targetWeeklyHours);
    const isReducing = nextHours < profile.weeklyHours || nextHours < sumStepHours(input.currentSteps);
    if (isReducing) {
      return {
        intent: 'less-time',
        targetWeeklyHours: nextHours,
        targetCareerGoal: profile.careerGoal,
        triggerLabel: `Adjusted budget to ${nextHours} hrs/week`,
        summaryHeadline: `Rebalanced your roadmap to fit inside ${nextHours} hrs/week.`,
        addSkills: [],
        addInterests: [],
        preferredIds: [
          'micro-css-grid-drills',
          'micro-semantic-aria',
          'micro-react-cleanup',
          'micro-toast-component',
        ],
        reasonForStep: (step, prev, hours) =>
          `Swapped out a ${prev.estimatedHours}h task for a ${step.estimatedHours}h async micro-task to fit ${hours} hrs/week.`,
        reasonForPinned: (hours) =>
          `Pinned by you — kept locked while trimming other steps to fit ${hours} hrs/week.`,
        reasonForKept: (step, hours) =>
          `Kept at ${step.estimatedHours}h — fits within your updated ${hours} hrs/week goal.`,
      };
    }

    return {
      intent: 'more-time',
      targetWeeklyHours: nextHours,
      targetCareerGoal: profile.careerGoal,
      triggerLabel: `Adjusted budget to ${nextHours} hrs/week`,
      summaryHeadline: `Expanded your plan with deeper project work for your ${nextHours} hrs/week schedule.`,
      addSkills: [],
      addInterests: [],
      preferredIds: [
        'compound-components',
        'rest-api-states',
        'url-state-optimistic',
        'frontend-system-design',
      ],
      reasonForStep: (step, _prev, hours) =>
        `Upgraded to a deeper ${step.estimatedHours}h ${step.category.toLowerCase()} step to use your ${hours} hrs/week budget.`,
      reasonForPinned: () =>
        `Pinned by you — kept locked while adding deeper work to your open slots.`,
      reasonForKept: (step) =>
        `Kept to preserve momentum alongside your expanded ${step.estimatedHours}h weekly budget.`,
    };
  }

  // Custom note keyword matching
  const triggerLabel = `Custom update: “${truncateNote(note, 36)}”`;

  const matchesLessTime =
    /\b(job|part[\s-]?time|busy|finals?|exam|exams|midterm|less time|crunch|work|shift|overwhelmed|tired|sick|travel|vacation)\b/i.test(
      lower,
    ) ||
    (explicitHours !== null && explicitHours < profile.weeklyHours);

  const matchesUiUx =
    /\b(ui|ux|design|figma|css|tailwind|motion|animation|accessibility|a11y|wcag|visual|prototype)\b/i.test(
      lower,
    );

  const matchesAdvanced =
    /\b(finish|finished|completed?|done|already know|mastered|easy|too basic|skip basics|intermediate|advanced|level up|hooks)\b/i.test(
      lower,
    );

  const matchesTestingTs =
    /\b(typescript|ts|types?|generics?|test|testing|vitest|jest|unit test|qa)\b/i.test(lower);

  const matchesPortfolio =
    /\b(portfolio|interview|resume|job hunt|apply|applying|hiring|deploy|vercel|case study)\b/i.test(
      lower,
    );

  const matchesFullstack =
    /\b(api|backend|fullstack|full-stack|node|fetch|rest|server|database|data)\b/i.test(lower);

  const matchesMoreTime =
    /\b(more time|free week|break|summer|weekend|extra hours|open schedule)\b/i.test(lower) ||
    (explicitHours !== null && explicitHours > profile.weeklyHours);

  if (matchesLessTime) {
    const nextHours = explicitHours ?? Math.max(4, Math.min(profile.weeklyHours - 3, 6));
    return {
      intent: 'less-time',
      targetWeeklyHours: nextHours,
      targetCareerGoal: profile.careerGoal,
      triggerLabel,
      summaryHeadline: `Lightened your load into shorter async tasks for ${nextHours} hrs/week.`,
      addSkills: [],
      addInterests: [],
      preferredIds: [
        'micro-css-grid-drills',
        'micro-semantic-aria',
        'micro-react-cleanup',
        'micro-toast-component',
      ],
      reasonForStep: (step, prev, hours) =>
        `Swapped ${prev.estimatedHours}h step for a ${step.estimatedHours}h async micro-task to fit your ${hours} hrs/week note.`,
      reasonForPinned: (hours) =>
        `Pinned by you — kept locked even with your tighter ${hours} hrs/week schedule.`,
      reasonForKept: (step, hours) =>
        `Kept because ${step.estimatedHours}h fits neatly in your ${hours} hrs/week schedule.`,
    };
  }

  if (matchesUiUx) {
    return {
      intent: 'uiux',
      targetWeeklyHours: explicitHours ?? profile.weeklyHours,
      targetCareerGoal: lower.includes('ui/ux') || lower.includes('ui') ? 'UI/UX Engineer' : profile.careerGoal,
      triggerLabel,
      summaryHeadline: 'Prioritized design systems, motion polish, and accessibility steps.',
      addSkills: [],
      addInterests: ['Design Tokens', 'WCAG Accessibility'],
      preferredIds: [
        'figma-tailwind-tokens',
        'wcag-focus-audit',
        'motion-micro-interactions',
        'micro-toast-component',
      ],
      reasonForStep: (step) =>
        `Added ${step.category.toLowerCase()} focus to match your note (“${truncateNote(note, 26)}”).`,
      reasonForPinned: () =>
        `Pinned by you — kept locked while updating other steps toward UI/UX craft.`,
      reasonForKept: (step) =>
        `Kept because ${step.category.toLowerCase()} already supports your UI/UX direction.`,
    };
  }

  if (matchesAdvanced) {
    return {
      intent: 'advanced',
      targetWeeklyHours: explicitHours ?? profile.weeklyHours,
      targetCareerGoal: profile.careerGoal,
      triggerLabel,
      summaryHeadline: 'Replaced introductory tasks with intermediate architecture and patterns.',
      addSkills: lower.includes('react') ? ['React Fundamentals (Completed)'] : [],
      addInterests: [],
      preferredIds: [
        'compound-components',
        'url-state-optimistic',
        'perf-profiling-lab',
        'vitest-ui-testing',
      ],
      reasonForStep: (step) =>
        `Moved up to ${step.difficulty} ${step.category.toLowerCase()} based on your progress update.`,
      reasonForPinned: () =>
        `Pinned by you — kept locked while other slots leveled up.`,
      reasonForKept: (step) =>
        `Kept because ${step.title.split(' ').slice(0, 3).join(' ')}… still adds practical depth.`,
    };
  }

  if (matchesTestingTs) {
    return {
      intent: 'typescript-testing',
      targetWeeklyHours: explicitHours ?? profile.weeklyHours,
      targetCareerGoal: profile.careerGoal,
      triggerLabel,
      summaryHeadline: 'Added deeper TypeScript typing and Vitest testing practice.',
      addSkills: [],
      addInterests: ['Automated Testing'],
      preferredIds: [
        'vitest-ui-testing',
        'ts-generics-uikit',
        'micro-react-cleanup',
        'compound-components',
      ],
      reasonForStep: (step) =>
        `Prioritized ${step.category.toLowerCase()} to match your TypeScript/testing focus.`,
      reasonForPinned: () =>
        `Pinned by you — kept locked while shifting open slots to TypeScript and testing.`,
      reasonForKept: () =>
        'Kept to complement your TypeScript and testing workflow.',
    };
  }

  if (matchesPortfolio) {
    return {
      intent: 'portfolio-interview',
      targetWeeklyHours: explicitHours ?? profile.weeklyHours,
      targetCareerGoal: profile.careerGoal,
      triggerLabel,
      summaryHeadline: 'Focused your week on portfolio storytelling and interview readiness.',
      addSkills: [],
      addInterests: ['Technical Interviews'],
      preferredIds: [
        'portfolio-case-study',
        'frontend-system-design',
        'wcag-focus-audit',
        'vitest-ui-testing',
      ],
      reasonForStep: () =>
        `Swapped in career-ready practice to support your portfolio and interview goal.`,
      reasonForPinned: () =>
        `Pinned by you — kept locked while adding interview/portfolio steps.`,
      reasonForKept: () =>
        'Kept because this makes a strong concrete talking point in interviews.',
    };
  }

  if (matchesFullstack) {
    return {
      intent: 'fullstack-api',
      targetWeeklyHours: explicitHours ?? profile.weeklyHours,
      targetCareerGoal: profile.careerGoal,
      triggerLabel,
      summaryHeadline: 'Shifted your plan toward real API integration and resilient data states.',
      addSkills: [],
      addInterests: ['API Integration'],
      preferredIds: [
        'rest-api-states',
        'url-state-optimistic',
        'vitest-ui-testing',
        'micro-toast-component',
      ],
      reasonForStep: () =>
        'Added real-world API/state handling to match your backend and data note.',
      reasonForPinned: () =>
        `Pinned by you — kept locked while adding API integration work.`,
      reasonForKept: () =>
        'Kept to pair directly with your upcoming API integration work.',
    };
  }

  if (matchesMoreTime) {
    const nextHours = explicitHours ?? clampHours(profile.weeklyHours + 4);
    return {
      intent: 'more-time',
      targetWeeklyHours: nextHours,
      targetCareerGoal: profile.careerGoal,
      triggerLabel,
      summaryHeadline: `Opened up deeper project blocks to match your ${nextHours} hrs/week availability.`,
      addSkills: [],
      addInterests: [],
      preferredIds: [
        'compound-components',
        'rest-api-states',
        'url-state-optimistic',
        'portfolio-case-study',
      ],
      reasonForStep: (step, _prev, hours) =>
        `Upgraded to a deeper ${step.estimatedHours}h step to make the most of ${hours} hrs/week.`,
      reasonForPinned: () =>
        `Pinned by you — kept locked while expanding the rest of your plan.`,
      reasonForKept: () =>
        'Kept as a core anchor alongside your extra weekly study time.',
    };
  }

  // General deterministic fallback for any custom text
  return {
    intent: 'general',
    targetWeeklyHours: explicitHours ?? profile.weeklyHours,
    targetCareerGoal: profile.careerGoal,
    triggerLabel,
    summaryHeadline: `Refreshed unpinned steps around your note: “${truncateNote(note, 48)}”.`,
    addSkills: [],
    addInterests: [],
    preferredIds: [
      'url-state-optimistic',
      'vitest-ui-testing',
      'portfolio-case-study',
      'micro-toast-component',
    ],
    reasonForStep: () =>
      `Adjusted based on your note (“${truncateNote(note, 28)}”) to keep momentum practical.`,
    reasonForPinned: () =>
      `Pinned by you — kept locked while adapting unpinned steps to your note.`,
    reasonForKept: () =>
      'Kept as your core anchor step while rotating adjacent tasks around your update.',
  };
}

function chooseReplacementStep(
  preferredIds: string[],
  usedIds: Set<string>,
  remainingBudget: number,
  intent: UpdateIntent,
): PlanStep | null {
  const available = BACKUP_STEPS_CATALOG.filter((step) => !usedIds.has(step.id));
  if (available.length === 0) return null;

  const preferred = preferredIds
    .map((id) => available.find((step) => step.id === id))
    .filter((step): step is PlanStep => Boolean(step));

  if (intent === 'less-time') {
    const fittingPreferred = preferred.find((step) => step.estimatedHours <= remainingBudget);
    if (fittingPreferred) return fittingPreferred;

    const shortPreferred = preferred.find((step) => step.isAsyncMicro || step.estimatedHours <= 2);
    if (shortPreferred) return shortPreferred;

    const shortest = [...available].sort((a, b) => a.estimatedHours - b.estimatedHours)[0];
    return shortest ?? null;
  }

  if (preferred.length > 0) {
    return preferred[0];
  }

  return available[0] ?? null;
}

export function computePlanUpdate(input: PlanUpdateInput): PlanUpdateResult {
  const { profile, currentSteps, pinnedIds } = input;
  const pinnedSet = new Set(pinnedIds);
  const parsed = resolveIntent(input);

  const updatedProfile: StudentProfile = {
    ...profile,
    weeklyHours: parsed.targetWeeklyHours,
    careerGoal: parsed.targetCareerGoal,
    skills: uniquePush(profile.skills, parsed.addSkills),
    interests: uniquePush(profile.interests, parsed.addInterests),
  };

  const profileChanges: string[] = [];
  if (updatedProfile.weeklyHours !== profile.weeklyHours) {
    profileChanges.push(`${profile.weeklyHours} → ${updatedProfile.weeklyHours} hrs/wk`);
  }
  if (updatedProfile.careerGoal !== profile.careerGoal) {
    profileChanges.push(`Goal: ${profile.careerGoal} → ${updatedProfile.careerGoal}`);
  }
  for (const skill of parsed.addSkills) {
    if (!profile.skills.includes(skill)) {
      profileChanges.push(`+ Skill: ${skill}`);
    }
  }

  // Reserve pinned steps so they are never duplicated or moved.
  const usedIds = new Set<string>(
    currentSteps.filter((step) => pinnedSet.has(step.id)).map((step) => step.id),
  );
  const pinnedHours = currentSteps
    .filter((step) => pinnedSet.has(step.id))
    .reduce((sum, step) => sum + step.estimatedHours, 0);

  let allocatedHours = pinnedHours;
  let replacedCount = 0;

  // Decide how many slots to replace for each intent while preserving realism.
  const unpinnedCount = currentSteps.filter((step) => !pinnedSet.has(step.id)).length;
  const maxReplacements =
    parsed.intent === 'general' && unpinnedCount >= 2 ? 2 : currentSteps.length;

  const diffEntries: DiffEntry[] = [];
  const updatedSteps: PlanStep[] = [];

  for (let i = 0; i < currentSteps.length; i++) {
    const prev = currentSteps[i];

    if (pinnedSet.has(prev.id)) {
      updatedSteps.push(prev);
      diffEntries.push({
        slotIndex: i,
        previousStep: prev,
        updatedStep: prev,
        status: 'Pinned',
        previousStatus: 'Pinned',
        reason: parsed.reasonForPinned(updatedProfile.weeklyHours),
      });
      continue;
    }

    const shouldSkipSwap =
      replacedCount >= maxReplacements ||
      (parsed.intent === 'less-time' &&
        prev.estimatedHours <= 2 &&
        allocatedHours + prev.estimatedHours <= updatedProfile.weeklyHours) ||
      (parsed.intent === 'more-time' &&
        prev.estimatedHours >= 3.5 &&
        replacedCount >= 1);

    if (shouldSkipSwap) {
      usedIds.add(prev.id);
      allocatedHours = roundHours(allocatedHours + prev.estimatedHours);
      updatedSteps.push(prev);
      diffEntries.push({
        slotIndex: i,
        previousStep: prev,
        updatedStep: prev,
        status: 'Kept',
        previousStatus: 'Kept',
        reason: parsed.reasonForKept(prev, updatedProfile.weeklyHours),
      });
      continue;
    }

    const remainingBudget = Math.max(
      1.5,
      roundHours(updatedProfile.weeklyHours - allocatedHours),
    );
    const replacement = chooseReplacementStep(
      parsed.preferredIds,
      usedIds,
      remainingBudget,
      parsed.intent,
    );

    if (!replacement || replacement.id === prev.id) {
      usedIds.add(prev.id);
      allocatedHours = roundHours(allocatedHours + prev.estimatedHours);
      updatedSteps.push(prev);
      diffEntries.push({
        slotIndex: i,
        previousStep: prev,
        updatedStep: prev,
        status: 'Kept',
        previousStatus: 'Kept',
        reason: parsed.reasonForKept(prev, updatedProfile.weeklyHours),
      });
      continue;
    }

    usedIds.add(replacement.id);
    allocatedHours = roundHours(allocatedHours + replacement.estimatedHours);
    replacedCount += 1;
    updatedSteps.push(replacement);
    diffEntries.push({
      slotIndex: i,
      previousStep: prev,
      updatedStep: replacement,
      status: 'New',
      previousStatus: 'Replaced',
      reason: parsed.reasonForStep(replacement, prev, updatedProfile.weeklyHours),
    });
  }

  const summaryHeadline =
    unpinnedCount === 0
      ? 'All 3 steps are pinned, so your roadmap stayed locked. Unpin a step to let EduLens adapt it.'
      : parsed.summaryHeadline;

  return {
    updatedProfile,
    updatedSteps,
    diffEntries,
    triggerLabel: parsed.triggerLabel,
    summaryHeadline,
    profileChanges,
  };
}

export interface SkipStepResult {
  updatedSteps: PlanStep[];
  replacementStep: PlanStep;
  replacedStep: PlanStep;
  nextSkippedHistoryIds: string[];
}

export function skipPlanStep(
  currentSteps: PlanStep[],
  stepId: string,
  skippedHistoryIds: string[],
  profile: StudentProfile,
): SkipStepResult | null {
  const index = currentSteps.findIndex((step) => step.id === stepId);
  if (index === -1) return null;

  const replacedStep = currentSteps[index];
  const currentIds = new Set(currentSteps.map((step) => step.id));
  const historySet = new Set([...skippedHistoryIds, stepId]);

  let candidates = BACKUP_STEPS_CATALOG.filter(
    (step) => !currentIds.has(step.id) && !historySet.has(step.id),
  );

  // Gracefully recycle previously skipped backups if pool is exhausted.
  let baseHistory = [...skippedHistoryIds, stepId];
  if (candidates.length === 0) {
    candidates = BACKUP_STEPS_CATALOG.filter((step) => !currentIds.has(step.id));
    baseHistory = [stepId];
  }

  if (candidates.length === 0) return null;

  const goalIsUiUx = profile.careerGoal.toLowerCase().includes('ui/ux');
  const tightSchedule = profile.weeklyHours <= 6;

  const scored = candidates
    .map((candidate) => {
      let score = 0;
      if (tightSchedule && (candidate.isAsyncMicro || candidate.estimatedHours <= 2)) {
        score += 3;
      }
      if (
        goalIsUiUx &&
        (candidate.category === 'Design Systems' ||
          candidate.category === 'Accessibility' ||
          candidate.category === 'UI Engineering')
      ) {
        score += 3;
      }
      if (candidate.category !== replacedStep.category) {
        score += 1;
      }
      return { candidate, score };
    })
    .sort((a, b) => b.score - a.score || a.candidate.estimatedHours - b.candidate.estimatedHours);

  const replacementStep = scored[0].candidate;
  const updatedSteps = [...currentSteps];
  updatedSteps[index] = replacementStep;

  return {
    updatedSteps,
    replacementStep,
    replacedStep,
    nextSkippedHistoryIds: baseHistory,
  };
}

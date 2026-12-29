import { describe, expect, it } from 'vitest';
import { INITIAL_PROFILE, INITIAL_STEPS } from '../data/mockData';
import { computePlanUpdate, skipPlanStep, sumStepHours } from './planEngine';

describe('planEngine', () => {
  it('adapts all unpinned steps to shorter async micro-tasks for part-time-job', () => {
    const result = computePlanUpdate({
      profile: INITIAL_PROFILE,
      currentSteps: INITIAL_STEPS,
      pinnedIds: [],
      scenarioId: 'part-time-job',
    });

    expect(result.updatedProfile.weeklyHours).toBe(5);
    expect(result.updatedSteps).toHaveLength(3);
    expect(new Set(result.updatedSteps.map((s) => s.id)).size).toBe(3);
    expect(sumStepHours(result.updatedSteps)).toBeLessThanOrEqual(5);
    expect(result.diffEntries.every((entry) => entry.reason.length > 0)).toBe(true);
    expect(result.profileChanges.some((change) => change.includes('10 → 5 hrs/wk'))).toBe(true);
  });

  it('pivots profile goal and steps for switch-uiux scenario', () => {
    const result = computePlanUpdate({
      profile: INITIAL_PROFILE,
      currentSteps: INITIAL_STEPS,
      pinnedIds: [],
      scenarioId: 'switch-uiux',
    });

    expect(result.updatedProfile.careerGoal).toBe('UI/UX Engineer');
    expect(result.updatedSteps.map((s) => s.category)).toEqual(
      expect.arrayContaining(['Design Systems', 'Accessibility']),
    );
    expect(result.diffEntries.every((d) => d.status === 'New')).toBe(true);
  });

  it('levels up to intermediate/testing work for finished-react scenario', () => {
    const result = computePlanUpdate({
      profile: INITIAL_PROFILE,
      currentSteps: INITIAL_STEPS,
      pinnedIds: [],
      scenarioId: 'finished-react',
    });

    expect(result.updatedProfile.skills).toContain('React Fundamentals (Completed)');
    expect(result.updatedSteps.some((s) => s.category === 'Architecture')).toBe(true);
    expect(new Set(result.updatedSteps.map((s) => s.id)).size).toBe(3);
  });

  it('strictly keeps pinned steps locked in their exact slot', () => {
    const pinnedId = INITIAL_STEPS[1].id;
    const result = computePlanUpdate({
      profile: INITIAL_PROFILE,
      currentSteps: INITIAL_STEPS,
      pinnedIds: [pinnedId],
      scenarioId: 'part-time-job',
    });

    expect(result.updatedSteps[1].id).toBe(pinnedId);
    expect(result.diffEntries[1].status).toBe('Pinned');
    expect(result.diffEntries[1].previousStatus).toBe('Pinned');
    expect(result.diffEntries[1].reason.toLowerCase()).toContain('pinned');
    expect(result.diffEntries[0].status).toBe('New');
    expect(result.diffEntries[2].status).toBe('New');
    expect(new Set(result.updatedSteps.map((s) => s.id)).size).toBe(3);
  });

  it('handles all 3 steps pinned without changing any step', () => {
    const allIds = INITIAL_STEPS.map((s) => s.id);
    const result = computePlanUpdate({
      profile: INITIAL_PROFILE,
      currentSteps: INITIAL_STEPS,
      pinnedIds: allIds,
      scenarioId: 'switch-uiux',
    });

    expect(result.updatedProfile.careerGoal).toBe('UI/UX Engineer');
    expect(result.updatedSteps.map((s) => s.id)).toEqual(allIds);
    expect(result.diffEntries.every((entry) => entry.status === 'Pinned')).toBe(true);
    expect(result.summaryHeadline.toLowerCase()).toContain('all 3 steps are pinned');
  });

  it('parses explicit hours from custom notes', () => {
    const result = computePlanUpdate({
      profile: INITIAL_PROFILE,
      currentSteps: INITIAL_STEPS,
      pinnedIds: [],
      customNote: 'Only have 4 hrs during finals week',
    });

    expect(result.updatedProfile.weeklyHours).toBe(4);
    expect(result.diffEntries.some((d) => d.status === 'New')).toBe(true);
    expect(result.updatedSteps.some((s) => s.isAsyncMicro)).toBe(true);
  });

  it('produces a sensible shift for unmatched custom notes', () => {
    const result = computePlanUpdate({
      profile: INITIAL_PROFILE,
      currentSteps: INITIAL_STEPS,
      pinnedIds: [],
      customNote: 'Joining a campus hackathon next month',
    });

    expect(result.diffEntries.filter((d) => d.status === 'New').length).toBeGreaterThanOrEqual(1);
    expect(result.diffEntries.every((d) => d.reason.length > 0)).toBe(true);
    expect(new Set(result.updatedSteps.map((s) => s.id)).size).toBe(3);
  });

  it('skipPlanStep replaces only the target slot with a unique backup step', () => {
    const skipResult = skipPlanStep(INITIAL_STEPS, INITIAL_STEPS[0].id, [], INITIAL_PROFILE);

    expect(skipResult).not.toBeNull();
    if (!skipResult) return;

    expect(skipResult.updatedSteps[0].id).not.toBe(INITIAL_STEPS[0].id);
    expect(skipResult.updatedSteps[1].id).toBe(INITIAL_STEPS[1].id);
    expect(skipResult.updatedSteps[2].id).toBe(INITIAL_STEPS[2].id);
    expect(new Set(skipResult.updatedSteps.map((s) => s.id)).size).toBe(3);
    expect(skipResult.nextSkippedHistoryIds).toContain(INITIAL_STEPS[0].id);
  });

  it('skipPlanStep recycles pool gracefully after many skips', () => {
    let steps = INITIAL_STEPS;
    let history: string[] = [];

    for (let i = 0; i < 20; i++) {
      const res = skipPlanStep(steps, steps[0].id, history, INITIAL_PROFILE);
      expect(res).not.toBeNull();
      if (!res) break;
      steps = res.updatedSteps;
      history = res.nextSkippedHistoryIds;
      expect(new Set(steps.map((s) => s.id)).size).toBe(3);
    }
  });
});

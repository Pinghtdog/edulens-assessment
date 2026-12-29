export type StepStatus = 'Kept' | 'New' | 'Replaced' | 'Pinned';

export type StepCategory =
  | 'Frontend Core'
  | 'UI Engineering'
  | 'Design Systems'
  | 'TypeScript'
  | 'Portfolio'
  | 'Async Micro-Task'
  | 'Architecture'
  | 'Accessibility';

export type StepDifficulty = 'beginner' | 'intermediate' | 'advanced';

export interface StudentProfile {
  name: string;
  yearAndMajor: string;
  careerGoal: string;
  weeklyHours: number;
  skills: string[];
  interests: string[];
}

export interface PlanStep {
  id: string;
  title: string;
  description: string;
  estimatedHours: number;
  category: StepCategory;
  tags: string[];
  difficulty: StepDifficulty;
  isAsyncMicro?: boolean;
}

export type ScenarioId = 'part-time-job' | 'switch-uiux' | 'finished-react';

export interface LifeUpdateScenario {
  id: ScenarioId;
  label: string;
  shortHint: string;
  description: string;
  targetWeeklyHours?: number;
  targetCareerGoal?: string;
}

export interface DiffEntry {
  slotIndex: number;
  previousStep: PlanStep;
  updatedStep: PlanStep;
  status: 'Pinned' | 'New' | 'Kept';
  previousStatus: 'Replaced' | 'Kept' | 'Pinned';
  reason: string;
}

export interface PlanUpdateInput {
  profile: StudentProfile;
  currentSteps: PlanStep[];
  pinnedIds: string[];
  scenarioId?: ScenarioId;
  customNote?: string;
  targetWeeklyHours?: number;
}

export interface PlanUpdateResult {
  updatedProfile: StudentProfile;
  updatedSteps: PlanStep[];
  diffEntries: DiffEntry[];
  triggerLabel: string;
  summaryHeadline: string;
  profileChanges: string[];
}

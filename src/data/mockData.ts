import type {
  LifeUpdateScenario,
  PlanStep,
  StudentProfile,
} from '../types/roadmap';

export const INITIAL_PROFILE: StudentProfile = {
  name: 'Maya Rivera',
  yearAndMajor: '3rd-Year B.S. Computer Science',
  careerGoal: 'Frontend Software Engineer',
  weeklyHours: 10,
  skills: ['HTML & CSS', 'JavaScript (ES6+)', 'React Basics', 'Git & GitHub'],
  interests: ['Design Systems', 'Interactive UI', 'Web Accessibility'],
};

export const INITIAL_STEPS: PlanStep[] = [
  {
    id: 'react-state-project',
    title: 'Build a Filterable Course Dashboard in React',
    description:
      'Practice lifted state, derived filtering, and controlled inputs using a multi-tag student catalog.',
    estimatedHours: 4,
    category: 'Frontend Core',
    tags: ['react', 'state', 'frontend', 'project', 'hooks'],
    difficulty: 'beginner',
  },
  {
    id: 'ts-component-props',
    title: 'Type Component Props & API Responses in TypeScript',
    description:
      'Convert plain JSX cards and fetch helpers to strict interfaces, union states, and safe null checks.',
    estimatedHours: 3,
    category: 'TypeScript',
    tags: ['typescript', 'ts', 'types', 'frontend', 'api'],
    difficulty: 'beginner',
  },
  {
    id: 'responsive-layout-lab',
    title: 'Responsive Grid & Accessible Form Patterns',
    description:
      'Build a mobile-first signup and settings view with CSS Grid, clear focus rings, and inline validation.',
    estimatedHours: 2.5,
    category: 'UI Engineering',
    tags: ['ui', 'css', 'responsive', 'forms', 'accessibility', 'a11y'],
    difficulty: 'beginner',
  },
];

export const SAMPLE_SCENARIOS: LifeUpdateScenario[] = [
  {
    id: 'part-time-job',
    label: 'Got a part-time job',
    shortHint: 'Drop to 5 hrs/week',
    description:
      'Rebalances your plan into shorter, async micro-tasks that still keep momentum on busy work weeks.',
    targetWeeklyHours: 5,
  },
  {
    id: 'switch-uiux',
    label: 'Switched goal to UI/UX Engineer',
    shortHint: 'Focus on design & a11y',
    description:
      'Shifts your roadmap toward design tokens, micro-interactions, and WCAG accessibility audits.',
    targetCareerGoal: 'UI/UX Engineer',
  },
  {
    id: 'finished-react',
    label: 'Finished React basics early',
    shortHint: 'Level up to architecture',
    description:
      'Marks React fundamentals complete and swaps beginner drills for intermediate hooks and state patterns.',
  },
];

export const BACKUP_STEPS_CATALOG: PlanStep[] = [
  // Async Micro-Tasks (short, flexible 1–2 hr blocks)
  {
    id: 'micro-css-grid-drills',
    title: 'Async CSS Grid & Flex Layout Drills',
    description:
      'Complete three bite-sized card and navbar layout fixes you can pause and resume between shifts.',
    estimatedHours: 1.5,
    category: 'Async Micro-Task',
    tags: ['micro', 'async', 'css', 'ui', 'layout', 'responsive', 'short'],
    difficulty: 'beginner',
    isAsyncMicro: true,
  },
  {
    id: 'micro-semantic-aria',
    title: 'Refactor One Component to Semantic HTML & ARIA',
    description:
      'Pick an existing modal or dropdown, swap clickable divs for native elements, and verify keyboard nav.',
    estimatedHours: 1.5,
    category: 'Async Micro-Task',
    tags: ['micro', 'async', 'accessibility', 'a11y', 'ui', 'short'],
    difficulty: 'beginner',
    isAsyncMicro: true,
  },
  {
    id: 'micro-react-cleanup',
    title: 'Async Code Review: Simplify React State Hooks',
    description:
      'Trim redundant useEffect calls and replace synced state with clean derived values in a small sample repo.',
    estimatedHours: 1.5,
    category: 'Async Micro-Task',
    tags: ['micro', 'async', 'react', 'hooks', 'state', 'short'],
    difficulty: 'intermediate',
    isAsyncMicro: true,
  },
  {
    id: 'micro-toast-component',
    title: 'Micro-Build: Keyboard-Friendly Toast Notification',
    description:
      'Ship a tiny reusable alert banner with auto-dismiss pause-on-hover and aria-live announcements.',
    estimatedHours: 2,
    category: 'Async Micro-Task',
    tags: ['micro', 'async', 'ui', 'ux', 'accessibility', 'react', 'short'],
    difficulty: 'intermediate',
    isAsyncMicro: true,
  },

  // UI/UX Engineer & Design Systems
  {
    id: 'figma-tailwind-tokens',
    title: 'Figma-to-Tailwind Design Tokens Workshop',
    description:
      'Translate spacing, typography, and color roles from a design spec into reusable CSS theme variables.',
    estimatedHours: 3,
    category: 'Design Systems',
    tags: ['ui', 'ux', 'design', 'figma', 'tailwind', 'css', 'tokens'],
    difficulty: 'intermediate',
  },
  {
    id: 'motion-micro-interactions',
    title: 'Interactive Micro-Interactions & Motion Polish',
    description:
      'Add crisp state transitions, press feedback, and reduced-motion fallbacks to buttons, tabs, and drawers.',
    estimatedHours: 2.5,
    category: 'UI Engineering',
    tags: ['ui', 'ux', 'motion', 'animation', 'design', 'css'],
    difficulty: 'intermediate',
  },
  {
    id: 'wcag-focus-audit',
    title: 'WCAG 2.2 Accessibility & Focus Trap Audit',
    description:
      'Audit contrast ratios, keyboard tab order, and screen-reader labels across a multi-step checkout flow.',
    estimatedHours: 2.5,
    category: 'Accessibility',
    tags: ['accessibility', 'a11y', 'ux', 'ui', 'design', 'audit'],
    difficulty: 'intermediate',
  },

  // Intermediate / Advanced React & Architecture
  {
    id: 'compound-components',
    title: 'Custom Hooks & Compound Component Patterns',
    description:
      'Design a flexible Tabs and Accordion API using context, composable slots, and clean prop ergonomics.',
    estimatedHours: 3.5,
    category: 'Architecture',
    tags: ['react', 'hooks', 'architecture', 'advanced', 'intermediate', 'frontend'],
    difficulty: 'intermediate',
  },
  {
    id: 'url-state-optimistic',
    title: 'URL-Synced Filters & Optimistic UI Flows',
    description:
      'Persist search and tab state in query params while handling instant UI updates with rollback on error.',
    estimatedHours: 3,
    category: 'Architecture',
    tags: ['react', 'state', 'architecture', 'advanced', 'intermediate', 'ux'],
    difficulty: 'intermediate',
  },
  {
    id: 'perf-profiling-lab',
    title: 'Frontend Performance Profiling & Memoization',
    description:
      'Use React DevTools Profiler to spot wasted renders in a large table and apply targeted optimizations.',
    estimatedHours: 3,
    category: 'Architecture',
    tags: ['performance', 'react', 'advanced', 'architecture', 'frontend'],
    difficulty: 'advanced',
  },

  // TypeScript & Testing
  {
    id: 'vitest-ui-testing',
    title: 'Unit Testing UI Logic with Vitest',
    description:
      'Write focused tests for filtering helpers, validation edge cases, and asynchronous plan updates.',
    estimatedHours: 2.5,
    category: 'TypeScript',
    tags: ['test', 'testing', 'vitest', 'typescript', 'quality', 'frontend'],
    difficulty: 'intermediate',
  },
  {
    id: 'ts-generics-uikit',
    title: 'Strict TypeScript Generics for Reusable UI Kits',
    description:
      'Type a generic DataTable and Select component so callers get full autocomplete with zero any casts.',
    estimatedHours: 3,
    category: 'TypeScript',
    tags: ['typescript', 'ts', 'types', 'generics', 'advanced', 'design-systems'],
    difficulty: 'intermediate',
  },

  // Portfolio, Interview & API Integration
  {
    id: 'portfolio-case-study',
    title: 'Case Study Write-Up & Live Vercel Deployment',
    description:
      'Turn your best project into a clear engineering case study covering tradeoffs, screenshots, and metrics.',
    estimatedHours: 2.5,
    category: 'Portfolio',
    tags: ['portfolio', 'resume', 'deploy', 'vercel', 'interview', 'career'],
    difficulty: 'beginner',
  },
  {
    id: 'frontend-system-design',
    title: 'Frontend System Design: Autocomplete Widget',
    description:
      'Practice scoping debouncing, caching, keyboard navigation, and error recovery like a real interview.',
    estimatedHours: 3,
    category: 'Portfolio',
    tags: ['interview', 'system-design', 'portfolio', 'advanced', 'architecture'],
    difficulty: 'advanced',
  },
  {
    id: 'rest-api-states',
    title: 'REST API Integration with Loading & Error States',
    description:
      'Connect a public JSON endpoint with AbortController cancellation, skeleton loaders, and retry UX.',
    estimatedHours: 3.5,
    category: 'Frontend Core',
    tags: ['api', 'backend', 'fullstack', 'fetch', 'node', 'data', 'frontend'],
    difficulty: 'intermediate',
  },
];

export const ALL_STEPS_BY_ID: Record<string, PlanStep> = Object.fromEntries(
  [...INITIAL_STEPS, ...BACKUP_STEPS_CATALOG].map((step) => [step.id, step]),
);

import { useState, type FormEvent } from 'react';
import {
  Briefcase,
  Palette,
  Rocket,
  Loader2,
  Send,
  AlertCircle,
  Zap,
} from 'lucide-react';
import { SAMPLE_SCENARIOS } from '../data/mockData';
import type { ScenarioId } from '../types/roadmap';

interface LifeUpdateBoxProps {
  isUpdating: boolean;
  activeScenarioId?: ScenarioId;
  onTriggerScenario: (scenarioId: ScenarioId) => void;
  onSubmitCustomNote: (note: string) => void;
}

const SCENARIO_ICONS: Record<ScenarioId, typeof Briefcase> = {
  'part-time-job': Briefcase,
  'switch-uiux': Palette,
  'finished-react': Rocket,
};

const SCENARIO_ACCENTS: Record<ScenarioId, string> = {
  'part-time-job': 'bg-amber-50 text-amber-700 border-amber-200/80',
  'switch-uiux': 'bg-violet-50 text-violet-700 border-violet-200/80',
  'finished-react': 'bg-emerald-50 text-emerald-700 border-emerald-200/80',
};

export function LifeUpdateBox({
  isUpdating,
  activeScenarioId,
  onTriggerScenario,
  onSubmitCustomNote,
}: LifeUpdateBoxProps) {
  const [note, setNote] = useState('');
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const trimmed = note.trim();
    if (!trimmed) {
      setError(
        'Please enter a life update or choose one of the sample scenarios above.',
      );
      return;
    }
    setError(null);
    onSubmitCustomNote(trimmed);
    setNote('');
  };

  const handleScenarioClick = (scenarioId: ScenarioId) => {
    setError(null);
    onTriggerScenario(scenarioId);
  };

  return (
    <section
      aria-label="Simulate a life update"
      className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs sm:p-6"
    >
      <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="flex items-center gap-2 font-display text-base font-bold text-slate-900 sm:text-lg">
            <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600">
              <Zap className="h-4 w-4" />
            </span>
            Simulate a Life Update
          </h2>
          <p className="mt-1 text-xs text-slate-500 sm:text-sm">
            Pick a scenario or describe what changed — EduLens adapts your next 3 steps while keeping pinned steps locked.
          </p>
        </div>
      </div>

      {/* 3 One-Click Scenarios */}
      <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-3">
        {SAMPLE_SCENARIOS.map((scenario) => {
          const Icon = SCENARIO_ICONS[scenario.id];
          const isSelected = activeScenarioId === scenario.id;
          return (
            <button
              key={scenario.id}
              type="button"
              disabled={isUpdating}
              onClick={() => handleScenarioClick(scenario.id)}
              className={`group flex items-start gap-3 rounded-xl border p-3.5 text-left transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 disabled:cursor-not-allowed disabled:opacity-60 ${
                isSelected
                  ? 'border-indigo-400 bg-indigo-50/50 ring-1 ring-indigo-200'
                  : 'border-slate-200 bg-slate-50/60 hover:border-indigo-300 hover:bg-indigo-50/30'
              }`}
            >
              <span
                className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border ${SCENARIO_ACCENTS[scenario.id]}`}
              >
                <Icon className="h-4 w-4" />
              </span>
              <span className="min-w-0">
                <span className="block font-display text-xs font-bold text-slate-900 sm:text-[13px]">
                  {scenario.label}
                </span>
                <span className="mt-0.5 block text-[11px] font-medium text-slate-500">
                  {scenario.shortHint}
                </span>
              </span>
            </button>
          );
        })}
      </div>

      {/* Custom Note Input Form */}
      <form onSubmit={handleSubmit} noValidate className="mt-4">
        <label htmlFor="life-update-input" className="sr-only">
          Describe a custom life update
        </label>
        <div className="flex flex-col gap-2.5 sm:flex-row">
          <div className="relative flex-1">
            <input
              id="life-update-input"
              type="text"
              value={note}
              disabled={isUpdating}
              aria-invalid={Boolean(error)}
              aria-describedby={error ? 'life-update-error' : undefined}
              placeholder='Try: "Finals week, only 4 hrs" or "Want to prep for frontend interviews"'
              onChange={(e) => {
                setNote(e.target.value);
                if (error) setError(null);
              }}
              className={`w-full rounded-xl border bg-white px-4 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 transition focus:outline-none focus:ring-2 disabled:cursor-not-allowed disabled:bg-slate-50 ${
                error
                  ? 'border-rose-400 focus:border-rose-500 focus:ring-rose-200'
                  : 'border-slate-200 focus:border-indigo-500 focus:ring-indigo-100'
              }`}
            />
          </div>
          <button
            type="submit"
            disabled={isUpdating}
            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white shadow-xs transition hover:bg-indigo-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 disabled:cursor-not-allowed disabled:bg-indigo-400"
          >
            {isUpdating ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Adapting plan…
              </>
            ) : (
              <>
                <Send className="h-4 w-4" />
                Update Plan
              </>
            )}
          </button>
        </div>

        {error && (
          <p
            id="life-update-error"
            role="alert"
            className="mt-2 flex items-center gap-1.5 text-xs font-medium text-rose-600"
          >
            <AlertCircle className="h-3.5 w-3.5 shrink-0" />
            {error}
          </p>
        )}
      </form>
    </section>
  );
}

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
  'part-time-job': 'bg-[#FFFBEB] text-[#D97706] border-[#FCD34D]',
  'switch-uiux': 'bg-[#F5F3FF] text-[#7C3AED] border-[#C4B5FD]',
  'finished-react': 'bg-[#ECFDF5] text-[#16A34A] border-[#86EFAC]',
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
        'Please enter a life update or choose one of the quick scenarios above.',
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
      className="study-card rounded-[22px] p-5 sm:p-6"
    >
      <div>
        <h2 className="flex items-center gap-2.5 font-display text-lg font-black text-[#1C1917]">
          <span className="inline-flex h-8 w-8 items-center justify-center rounded-[10px] bg-[#EEF2FF] text-[#4F46E5]">
            <Zap className="h-4 w-4" />
          </span>
          Life happened? Let&apos;s adjust your plan.
        </h2>
        <p className="mt-1 text-xs text-[#57534E] sm:text-sm">
          Pick a quick scenario or type what changed — pinned steps always stay locked.
        </p>
      </div>

      {/* 3 Tactile One-Click Scenarios */}
      <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
        {SAMPLE_SCENARIOS.map((scenario) => {
          const Icon = SCENARIO_ICONS[scenario.id];
          const isSelected = activeScenarioId === scenario.id;
          return (
            <button
              key={scenario.id}
              type="button"
              disabled={isUpdating}
              onClick={() => handleScenarioClick(scenario.id)}
              className={`group flex items-center gap-3 rounded-2xl border-2 p-3.5 text-left transition duration-150 hover:-translate-y-0.5 active:translate-y-[1.5px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4F46E5] disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:translate-y-0 ${
                isSelected
                  ? 'border-[#4F46E5] bg-[#EEF2FF]/70 shadow-[0_3px_0_#C7D2FE]'
                  : 'border-[#E8E2D9] bg-[#FAF8F5] shadow-[0_3px_0_#E8E2D9] hover:border-[#C7D2FE] hover:bg-[#EEF2FF]/40'
              }`}
            >
              <span
                className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border-[1.5px] ${SCENARIO_ACCENTS[scenario.id]}`}
              >
                <Icon className="h-4.5 w-4.5" />
              </span>
              <span className="min-w-0">
                <span className="block font-display text-[13px] font-extrabold leading-snug text-[#1C1917]">
                  {scenario.label}
                </span>
                <span className="mt-0.5 block text-[11px] font-medium text-[#78716C]">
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
        <div className="flex flex-col gap-3 sm:flex-row">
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
              className={`w-full rounded-[14px] border-2 bg-[#FAF8F5] px-4 py-3 text-sm text-[#1C1917] placeholder:text-[#78716C] transition focus:bg-white focus:outline-none focus:ring-2 disabled:cursor-not-allowed disabled:opacity-70 ${
                error
                  ? 'border-[#FB7185] focus:border-[#E11D48] focus:ring-[#FFE4E6]'
                  : 'border-[#E8E2D9] focus:border-[#4F46E5] focus:ring-[#EEF2FF]'
              }`}
            />
          </div>
          <button
            type="submit"
            disabled={isUpdating}
            className="tactile-btn-primary inline-flex shrink-0 items-center justify-center gap-2 rounded-xl px-5 py-3 font-display text-sm font-extrabold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4F46E5] disabled:cursor-not-allowed disabled:opacity-75"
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
            className="mt-2.5 flex items-center gap-1.5 text-xs font-semibold text-[#E11D48]"
          >
            <AlertCircle className="h-3.5 w-3.5 shrink-0" />
            {error}
          </p>
        )}
      </form>
    </section>
  );
}

import { useState, type FormEvent } from 'react';
import {
  Loader2,
  ArrowRight,
  AlertCircle,
  Check,
} from 'lucide-react';
import { SAMPLE_SCENARIOS } from '../data/mockData';
import type { ScenarioId } from '../types/roadmap';

interface LifeUpdateBoxProps {
  isUpdating: boolean;
  activeScenarioId?: ScenarioId;
  onTriggerScenario: (scenarioId: ScenarioId) => void;
  onSubmitCustomNote: (note: string) => void;
}

const CHOICE_LETTERS = ['A.', 'B.', 'C.'];

function WindowDots() {
  return (
    <span aria-hidden="true" className="flex items-center gap-1">
      <span className="h-2.5 w-2.5 bg-[#FAF8F1]" />
      <span className="h-2.5 w-2.5 border border-[#FAF8F1]/60" />
      <span className="h-2.5 w-2.5 border border-[#FAF8F1]/60" />
    </span>
  );
}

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
      setError('Enter a life update or pick one of the scenarios above.');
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

  const hasSelection = Boolean(activeScenarioId);

  return (
    <section
      aria-label="Simulate a life update"
      className="brutal-card overflow-hidden"
    >
      {/* Scramble Dark Window Titlebar */}
      <div className="flex items-center justify-between border-b-2 border-[#1A1A1A] bg-[#1A1A1A] px-3.5 py-2 text-[#FAF8F1]">
        <span className="font-mono text-[11px] font-bold uppercase tracking-wider">
          Life Update &middot; Practice
        </span>
        <WindowDots />
      </div>

      <div className="bg-[#FAF8F1] p-3.5 sm:p-4">
        <h2 className="font-display text-base font-bold leading-snug text-[#1A1A1A]">
          Life happened?
        </h2>
        <p className="mt-0.5 text-xs leading-snug text-[#45433C]">
          Pick a scenario or note what changed &mdash; pinned steps stay locked.
        </p>

        {/* Scramble-style A / B / C Interactive Choice Rows */}
        <div className="mt-3 flex flex-col gap-2">
          {SAMPLE_SCENARIOS.map((scenario, index) => {
            const isSelected = activeScenarioId === scenario.id;
            const letter = CHOICE_LETTERS[index] ?? `${index + 1}.`;
            return (
              <button
                key={scenario.id}
                type="button"
                aria-pressed={isSelected}
                disabled={isUpdating}
                onClick={() => handleScenarioClick(scenario.id)}
                className={`flex items-center gap-2.5 rounded-[6px] border-2 px-2.5 py-2 text-left transition-[border-color,background-color,box-shadow,transform,color] duration-100 active:translate-x-[2px] active:translate-y-[2px] active:shadow-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1A1A1A] disabled:cursor-not-allowed disabled:opacity-60 disabled:active:translate-x-0 disabled:active:translate-y-0 ${
                  isSelected
                    ? 'border-[#52A642] bg-[#E6F3E1] text-[#1A1A1A] shadow-[2px_2px_0_#1A1A1A]'
                    : hasSelection
                      ? 'border-[#1A1A1A]/30 bg-[#FAF8F1] text-[#45433C] hover:border-[#1A1A1A] hover:bg-[#ECE6D6] hover:text-[#1A1A1A]'
                      : 'border-[#1A1A1A] bg-[#FAF8F1] text-[#1A1A1A] hover:-translate-x-[1px] hover:-translate-y-[1px] hover:bg-[#ECE6D6] hover:shadow-[3px_3px_0_#1A1A1A]'
                }`}
              >
                <span
                  className={`inline-flex h-6 w-7 shrink-0 items-center justify-center rounded-[4px] border font-mono text-[11px] font-bold ${
                    isSelected
                      ? 'border-[#1A1A1A] bg-[#6BBF59] text-[#1A1A1A]'
                      : 'border-[#1A1A1A]/35 bg-[#ECE6D6] text-[#1A1A1A]'
                  }`}
                >
                  {letter}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-[13px] font-semibold leading-snug">
                    {scenario.label}
                  </span>
                  <span className="block font-mono text-[10px] font-medium text-[#5E5B52]">
                    {scenario.shortHint}
                  </span>
                </span>
                {isSelected && (
                  <span
                    aria-hidden="true"
                    className="flex h-5 w-5 shrink-0 items-center justify-center rounded-[4px] border border-[#1A1A1A] bg-[#6BBF59] text-[#1A1A1A]"
                  >
                    <Check className="h-3 w-3" strokeWidth={3} />
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Custom Note Input Form */}
        <form
          onSubmit={handleSubmit}
          noValidate
          className="mt-3 border-t border-[#1A1A1A]/20 pt-3"
        >
          <label htmlFor="life-update-input" className="sr-only">
            Describe a custom life update
          </label>
          <div className="space-y-2.5">
            <input
              id="life-update-input"
              type="text"
              value={note}
              disabled={isUpdating}
              aria-invalid={Boolean(error)}
              aria-describedby={error ? 'life-update-error' : undefined}
              placeholder='e.g. "Finals week, only 4 hrs"'
              onChange={(e) => {
                setNote(e.target.value);
                if (error) setError(null);
              }}
              className={`w-full rounded-[6px] border-2 px-3 py-2 text-sm text-[#1A1A1A] placeholder:text-[#5E5B52] transition focus:outline-none focus:ring-2 disabled:cursor-not-allowed disabled:opacity-70 ${
                error
                  ? 'border-[#B8452F] bg-[#F8E6E2]/50 focus:border-[#B8452F] focus:ring-[#D6604D]/30'
                  : 'border-[#1A1A1A] bg-[#FAF8F1] focus:bg-white focus:ring-[#6BBF59]/45'
              }`}
            />

            <button
              type="submit"
              disabled={isUpdating}
              className="brutal-btn-primary inline-flex w-full items-center justify-center gap-2 px-4 py-2.5 font-display text-sm font-bold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1A1A1A] disabled:cursor-not-allowed disabled:opacity-75"
            >
              {isUpdating ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Adapting plan…
                </>
              ) : (
                <>
                  Update plan
                  <ArrowRight className="h-4 w-4" />
                </>
              )}
            </button>
          </div>

          {error && (
            <p
              id="life-update-error"
              role="alert"
              className="mt-2 flex items-start gap-1.5 text-xs font-semibold text-[#9C3220]"
            >
              <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
              <span>{error}</span>
            </p>
          )}
        </form>
      </div>
    </section>
  );
}

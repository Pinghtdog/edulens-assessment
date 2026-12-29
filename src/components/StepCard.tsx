import {
  Clock,
  Pin,
  PinOff,
  SkipForward,
  Sparkles,
  CheckCircle2,
  ArrowLeftRight,
  Lock,
} from 'lucide-react';
import type { PlanStep, StepStatus } from '../types/roadmap';

export type StepCardVariant = 'active' | 'previous-replaced' | 'previous-kept';

interface StepCardProps {
  step: PlanStep;
  slotIndex: number;
  status: StepStatus;
  variant?: StepCardVariant;
  isPinned?: boolean;
  reason?: string;
  compact?: boolean;
  onTogglePin?: (stepId: string) => void;
  onSkip?: (stepId: string) => void;
}

const STATUS_STYLES: Record<
  StepStatus,
  { badge: string; icon: typeof Pin; label: string }
> = {
  Pinned: {
    badge: 'border-amber-200 bg-amber-50 text-amber-800',
    icon: Lock,
    label: 'Pinned',
  },
  New: {
    badge: 'border-emerald-200 bg-emerald-50 text-emerald-800',
    icon: Sparkles,
    label: 'New',
  },
  Kept: {
    badge: 'border-slate-200 bg-slate-100 text-slate-700',
    icon: CheckCircle2,
    label: 'Kept',
  },
  Replaced: {
    badge: 'border-rose-200 bg-rose-50 text-rose-700',
    icon: ArrowLeftRight,
    label: 'Replaced',
  },
};

export function StepCard({
  step,
  slotIndex,
  status,
  variant = 'active',
  isPinned = false,
  reason,
  compact = false,
  onTogglePin,
  onSkip,
}: StepCardProps) {
  const isReplaced = variant === 'previous-replaced';
  const isReadOnlyPrevious = variant !== 'active';
  const statusMeta = STATUS_STYLES[status];
  const StatusIcon = statusMeta.icon;

  let containerClass = 'border-slate-200 bg-white shadow-xs hover:border-slate-300';
  if (isReplaced) {
    containerClass = 'border-dashed border-rose-200/90 bg-slate-50/80 opacity-75';
  } else if (variant === 'previous-kept') {
    containerClass = 'border-slate-200/80 bg-slate-50/60';
  } else if (isPinned) {
    containerClass = 'border-amber-300 bg-amber-50/25 shadow-xs ring-1 ring-amber-100';
  } else if (status === 'New') {
    containerClass = 'border-emerald-300 bg-emerald-50/20 shadow-xs ring-1 ring-emerald-100';
  }

  return (
    <article
      className={`flex h-full flex-col justify-between rounded-xl border transition-all duration-200 ${
        compact ? 'p-3.5' : 'p-4 sm:p-5'
      } ${containerClass}`}
    >
      <div className="space-y-2.5">
        {/* Top Metadata Row */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="inline-flex h-6 min-w-6 items-center justify-center rounded-md bg-slate-100 px-1.5 font-display text-[11px] font-bold tabular-nums text-slate-600">
              0{slotIndex + 1}
            </span>
            <span
              className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] font-semibold ${statusMeta.badge}`}
            >
              <StatusIcon className="h-3 w-3" />
              {statusMeta.label}
            </span>
            {step.isAsyncMicro && !isReplaced && (
              <span className="rounded-full bg-violet-50 px-2 py-0.5 text-[11px] font-medium text-violet-700">
                Async
              </span>
            )}
          </div>

          <span className="inline-flex items-center gap-1 rounded-md bg-slate-100/90 px-2 py-0.5 text-xs font-semibold tabular-nums text-slate-700">
            <Clock className="h-3.5 w-3.5 text-slate-500" />
            {step.estimatedHours} {step.estimatedHours === 1 ? 'hr' : 'hrs'}
          </span>
        </div>

        {/* Title & Description */}
        <div>
          <h3
            className={`font-display text-sm font-bold leading-snug sm:text-[15px] ${
              isReplaced ? 'text-slate-500 line-through decoration-rose-400/80' : 'text-slate-900'
            }`}
          >
            {step.title}
          </h3>
          {!compact && (
            <p
              className={`mt-1 text-xs leading-relaxed sm:text-[13px] ${
                isReplaced ? 'text-slate-400' : 'text-slate-600'
              }`}
            >
              {step.description}
            </p>
          )}
        </div>

        {/* Category & Difficulty Pills */}
        <div className="flex flex-wrap items-center gap-1.5">
          <span
            className={`rounded-md px-2 py-0.5 text-[11px] font-medium ${
              isReplaced
                ? 'bg-slate-100 text-slate-400'
                : 'bg-indigo-50 text-indigo-700'
            }`}
          >
            {step.category}
          </span>
          <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-medium capitalize text-slate-500">
            {step.difficulty}
          </span>
        </div>

        {/* 1-Line Reason Banner */}
        {reason && !isReadOnlyPrevious && (
          <div
            className={`flex items-start gap-2 rounded-lg px-2.5 py-2 text-xs leading-snug ${
              isPinned
                ? 'bg-amber-50 text-amber-900 border border-amber-200/70'
                : status === 'New'
                  ? 'bg-emerald-50 text-emerald-900 border border-emerald-200/70'
                  : 'bg-slate-100/90 text-slate-700 border border-slate-200/80'
            }`}
          >
            <Sparkles
              className={`mt-0.5 h-3.5 w-3.5 shrink-0 ${
                isPinned
                  ? 'text-amber-600'
                  : status === 'New'
                    ? 'text-emerald-600'
                    : 'text-slate-500'
              }`}
            />
            <span>{reason}</span>
          </div>
        )}
      </div>

      {/* Interactive Controls */}
      {!isReadOnlyPrevious && onTogglePin && onSkip && (
        <div className="mt-4 flex items-center justify-between gap-2 border-t border-slate-100 pt-3">
          <button
            type="button"
            aria-pressed={isPinned}
            onClick={() => onTogglePin(step.id)}
            className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 ${
              isPinned
                ? 'border border-amber-300 bg-amber-100/80 text-amber-900 hover:bg-amber-100'
                : 'border border-slate-200 bg-white text-slate-700 hover:border-amber-300 hover:bg-amber-50 hover:text-amber-800'
            }`}
          >
            {isPinned ? (
              <>
                <PinOff className="h-3.5 w-3.5" />
                Unpin
              </>
            ) : (
              <>
                <Pin className="h-3.5 w-3.5" />
                Pin
              </>
            )}
          </button>

          <button
            type="button"
            disabled={isPinned}
            title={isPinned ? 'Unpin step to skip' : 'Swap for a backup suggestion'}
            onClick={() => onSkip(step.id)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-600 transition hover:border-slate-300 hover:bg-slate-50 hover:text-slate-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 disabled:cursor-not-allowed disabled:opacity-45 disabled:hover:border-slate-200 disabled:hover:bg-white disabled:hover:text-slate-600"
          >
            <SkipForward className="h-3.5 w-3.5" />
            Skip
          </button>
        </div>
      )}
    </article>
  );
}

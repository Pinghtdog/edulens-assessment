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
    badge: 'border-[#FCD34D] bg-[#FFFBEB] text-[#92400E]',
    icon: Lock,
    label: 'Pinned',
  },
  New: {
    badge: 'border-[#86EFAC] bg-[#ECFDF5] text-[#166534]',
    icon: Sparkles,
    label: 'New',
  },
  Kept: {
    badge: 'border-[#E8E2D9] bg-[#F3EFE8] text-[#57534E]',
    icon: CheckCircle2,
    label: 'Kept',
  },
  Replaced: {
    badge: 'border-[#FECDD3] bg-[#FFF1F2] text-[#9F1239]',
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

  let containerClass =
    'border-2 border-[#E8E2D9] bg-white shadow-[0_3px_0_#E8E2D9] hover:border-[#D6CDC0]';
  if (isReplaced) {
    containerClass =
      'border-2 border-dashed border-[#FECDD3] bg-[#F3EFE8] opacity-80';
  } else if (variant === 'previous-kept') {
    containerClass = 'border-[1.5px] border-[#E8E2D9] bg-[#F3EFE8]';
  } else if (isPinned) {
    containerClass =
      'border-2 border-[#FCD34D] bg-[#FFFBEB] shadow-[0_3px_0_#FDE68A]';
  } else if (status === 'New') {
    containerClass =
      'border-2 border-[#86EFAC] bg-[#ECFDF5] shadow-[0_3px_0_#BBF7D0]';
  }

  return (
    <article
      className={`flex h-full flex-col justify-between rounded-[20px] transition-all duration-200 ${
        compact ? 'p-3.5' : 'p-4 sm:p-5'
      } ${containerClass}`}
    >
      <div className="space-y-3">
        {/* Top Metadata Row */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-1.5">
            <span className="inline-flex h-6 items-center justify-center rounded-full bg-white/90 px-2.5 font-display text-[11px] font-extrabold tabular-nums text-[#57534E] border border-[#E8E2D9]">
              {compact ? `0${slotIndex + 1}` : `Step 0${slotIndex + 1}`}
            </span>
            <span
              className={`inline-flex items-center gap-1 rounded-full border-[1.5px] px-2.5 py-0.5 font-display text-[11px] font-extrabold ${statusMeta.badge}`}
            >
              <StatusIcon className="h-3 w-3" />
              {statusMeta.label}
            </span>
            {step.isAsyncMicro && !isReplaced && (
              <span className="rounded-full bg-[#F5F3FF] px-2 py-0.5 font-display text-[11px] font-extrabold text-[#6D28D9]">
                Async
              </span>
            )}
          </div>

          <span
            className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 font-display text-[11px] font-extrabold tabular-nums ${
              isReplaced
                ? 'bg-white/80 text-[#78716C]'
                : 'bg-[#F3EFE8] text-[#1C1917]'
            }`}
          >
            <Clock className="h-3 w-3 text-[#78716C]" />
            {step.estimatedHours} {step.estimatedHours === 1 ? 'hr' : 'hrs'}
          </span>
        </div>

        {/* Title & Description */}
        <div>
          <h3
            className={`font-display text-[15px] font-extrabold leading-snug sm:text-base ${
              isReplaced
                ? 'text-[#78716C] line-through decoration-[#E11D48]/70 decoration-2'
                : 'text-[#1C1917]'
            }`}
          >
            {step.title}
          </h3>
          {!compact && (
            <p
              className={`mt-1 text-xs leading-relaxed sm:text-[13px] ${
                isReplaced ? 'text-[#78716C]' : 'text-[#57534E]'
              }`}
            >
              {step.description}
            </p>
          )}
        </div>

        {/* Category & Difficulty Pills */}
        <div className="flex flex-wrap items-center gap-1.5">
          <span
            className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
              isReplaced
                ? 'bg-white/70 text-[#78716C]'
                : 'bg-[#EEF2FF] text-[#4F46E5]'
            }`}
          >
            {step.category}
          </span>
          <span
            className={`rounded-full px-2.5 py-0.5 text-[11px] font-medium capitalize ${
              isReplaced
                ? 'bg-white/60 text-[#78716C]'
                : 'bg-white/80 text-[#78716C] border border-[#E8E2D9]/80'
            }`}
          >
            {step.difficulty}
          </span>
        </div>

        {/* 1-Line Reason Banner */}
        {reason && !isReadOnlyPrevious && (
          <div
            className={`flex items-start gap-2 rounded-xl border px-3 py-2 text-xs font-semibold leading-snug ${
              isPinned
                ? 'border-[#FCD34D] bg-white text-[#92400E]'
                : status === 'New'
                  ? 'border-[#86EFAC] bg-white text-[#166534]'
                  : 'border-[#E8E2D9] bg-[#FAF8F5] text-[#57534E]'
            }`}
          >
            <Sparkles
              className={`mt-0.5 h-3.5 w-3.5 shrink-0 ${
                isPinned
                  ? 'text-[#D97706]'
                  : status === 'New'
                    ? 'text-[#16A34A]'
                    : 'text-[#78716C]'
              }`}
            />
            <span>{reason}</span>
          </div>
        )}
      </div>

      {/* Tactile Interactive Controls */}
      {!isReadOnlyPrevious && onTogglePin && onSkip && (
        <div
          className={`mt-4 flex items-center justify-between gap-2 border-t-[1.5px] pt-3 ${
            isPinned
              ? 'border-[#FDE68A]'
              : status === 'New'
                ? 'border-[#BBF7D0]'
                : 'border-[#F3EFE8]'
          }`}
        >
          <button
            type="button"
            aria-pressed={isPinned}
            onClick={() => onTogglePin(step.id)}
            className={`inline-flex items-center gap-1.5 rounded-[11px] border-[1.5px] px-3 py-1.5 font-display text-xs font-extrabold transition active:translate-y-[1px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4F46E5] ${
              isPinned
                ? 'border-[#FCD34D] bg-white text-[#92400E] shadow-[0_2px_0_#FCD34D] hover:bg-[#FEF3C7]'
                : 'border-[#E8E2D9] bg-white text-[#57534E] shadow-[0_2px_0_#E8E2D9] hover:border-[#FCD34D] hover:bg-[#FFFBEB] hover:text-[#92400E]'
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
            className="inline-flex items-center gap-1.5 rounded-[11px] border-[1.5px] border-[#E8E2D9] bg-white px-3 py-1.5 font-display text-xs font-extrabold text-[#57534E] shadow-[0_2px_0_#E8E2D9] transition hover:border-[#D6CDC0] hover:bg-[#FAF8F5] hover:text-[#1C1917] active:translate-y-[1px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4F46E5] disabled:cursor-not-allowed disabled:opacity-45 disabled:shadow-none disabled:hover:border-[#E8E2D9] disabled:hover:bg-white disabled:hover:text-[#57534E] disabled:active:translate-y-0"
          >
            <SkipForward className="h-3.5 w-3.5" />
            Skip
          </button>
        </div>
      )}
    </article>
  );
}

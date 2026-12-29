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
  showStatusBadge?: boolean;
  hideStepBadge?: boolean;
  variant?: StepCardVariant;
  isPinned?: boolean;
  reason?: string;
  compact?: boolean;
  onTogglePin?: (stepId: string) => void;
  onSkip?: (stepId: string) => void;
}

const DIFFICULTY_DOT_CLASSES: Record<PlanStep['difficulty'], string> = {
  beginner: 'bg-[#52A642]',
  intermediate: 'bg-[#D98A2B]',
  advanced: 'bg-[#1A1A1A]',
};

const STATUS_STYLES: Record<
  StepStatus,
  { badge: string; icon: typeof Pin; label: string }
> = {
  Pinned: {
    badge: 'border-[#1A1A1A] bg-[#D98A2B] text-[#1A1A1A]',
    icon: Lock,
    label: 'Pinned',
  },
  New: {
    badge: 'border-[#1A1A1A] bg-[#6BBF59] text-[#1A1A1A]',
    icon: Sparkles,
    label: 'New',
  },
  Kept: {
    badge: 'border-[#1A1A1A] bg-[#ECE6D6] text-[#1A1A1A]',
    icon: CheckCircle2,
    label: 'Kept',
  },
  Replaced: {
    badge: 'border-[#B8452F] bg-[#F8E6E2] text-[#9C3220]',
    icon: ArrowLeftRight,
    label: 'Replaced',
  },
};

export function StepCard({
  step,
  slotIndex,
  status,
  showStatusBadge = true,
  hideStepBadge = false,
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
    'border-2 border-[#1A1A1A] bg-[#FAF8F1] shadow-[4px_4px_0_#1A1A1A]';
  if (isReplaced) {
    containerClass =
      'border-2 border-dashed border-[#B8452F] bg-[#ECE6D6]/75 opacity-85';
  } else if (variant === 'previous-kept') {
    containerClass = 'border-2 border-[#1A1A1A]/40 bg-[#ECE6D6]/65';
  } else if (isPinned) {
    containerClass =
      'border-2 border-[#1A1A1A] bg-[#FAECD6] shadow-[4px_4px_0_#1A1A1A]';
  } else if (status === 'New') {
    containerClass =
      'border-2 border-[#1A1A1A] bg-[#E6F3E1] shadow-[4px_4px_0_#1A1A1A]';
  }

  return (
    <article
      className={`flex flex-col justify-between rounded-[6px] transition-[border-color,background-color,box-shadow,opacity] duration-150 ${
        isReadOnlyPrevious ? '' : 'h-full'
      } ${compact ? 'p-3.5' : 'p-4 sm:p-5'} ${containerClass}`}
    >
      <div className="space-y-2.5">
        {/* Top Metadata Row */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            {!hideStepBadge && (
              <span className="inline-flex h-6 items-center justify-center rounded-[4px] border border-[#1A1A1A] bg-[#1A1A1A] px-2 font-mono text-[10px] font-bold tabular-nums text-[#FAF8F1]">
                {`0${slotIndex + 1}`}
              </span>
            )}
            {showStatusBadge && (
              <span
                className={`inline-flex items-center gap-1 rounded-[4px] border-2 px-2 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider ${statusMeta.badge}`}
              >
                <StatusIcon className="h-3 w-3" />
                {statusMeta.label}
              </span>
            )}
          </div>

          <span
            className={`inline-flex items-center gap-1 rounded-[4px] border px-2 py-0.5 font-mono text-[11px] font-bold tabular-nums ${
              isReplaced
                ? 'border-[#1A1A1A]/25 bg-[#FAF8F1]/80 text-[#45433C]'
                : 'border-[#1A1A1A]/35 bg-[#F0EBDD] text-[#1A1A1A]'
            }`}
          >
            <Clock className="h-3 w-3" />
            {step.estimatedHours} {step.estimatedHours === 1 ? 'hr' : 'hrs'}
          </span>
        </div>

        {/* Title & Description */}
        <div>
          <h3
            className={`font-display font-bold leading-snug ${
              compact ? 'text-sm' : 'text-base sm:text-[17px]'
            } ${
              isReplaced
                ? 'text-[#45433C] line-through decoration-[#B8452F] decoration-2'
                : 'text-[#1A1A1A]'
            }`}
          >
            {step.title}
          </h3>
          {!compact && (
            <p className="mt-1 max-w-[68ch] text-[13px] leading-relaxed text-[#45433C]">
              {step.description}
            </p>
          )}
        </div>

        {/* Category Pill & Inline Difficulty */}
        <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1.5">
          <span
            className={`rounded-[4px] border-2 px-2 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider ${
              isReplaced
                ? 'border-[#1A1A1A]/30 bg-[#FAF8F1]/80 text-[#45433C]'
                : 'border-[#1A1A1A] bg-[#FAF8F1] text-[#1A1A1A]'
            }`}
          >
            {step.category}
          </span>
          <span className="inline-flex items-center gap-1.5 font-mono text-[11px] font-semibold capitalize text-[#45433C]">
            <span
              aria-hidden="true"
              className={`h-2 w-2 rounded-full border border-[#1A1A1A]/40 ${
                isReplaced ? 'bg-[#78756A]' : DIFFICULTY_DOT_CLASSES[step.difficulty]
              }`}
            />
            {step.difficulty}
          </span>
          {step.isAsyncMicro &&
            step.category !== 'Async Micro-Task' &&
            !isReplaced && (
              <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-[#2C6B20]">
                Async
              </span>
            )}
        </div>

        {/* 1-Line Reason Callout */}
        {reason && !isReadOnlyPrevious && (
          <div className="flex items-start gap-2 rounded-[6px] border-2 border-[#1A1A1A]/25 bg-[#FAF8F1] px-3 py-2 text-xs font-medium leading-snug text-[#1A1A1A]">
            <Sparkles className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#1A1A1A]" />
            <span>{reason}</span>
          </div>
        )}
      </div>

      {/* Tactile Neo-Brutalist Controls */}
      {!isReadOnlyPrevious && onTogglePin && onSkip && (
        <div className="mt-3.5 flex items-center justify-between gap-2 border-t-2 border-[#1A1A1A]/15 pt-3">
          <button
            type="button"
            aria-pressed={isPinned}
            onClick={() => onTogglePin(step.id)}
            className={`brutal-btn-sm inline-flex items-center gap-1.5 px-3 py-1.5 font-mono text-[11px] font-bold uppercase tracking-wide focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1A1A1A] ${
              isPinned
                ? 'bg-[#D98A2B] text-[#1A1A1A] hover:bg-[#B8721F] hover:text-[#FAF8F1]'
                : 'bg-[#FAF8F1] text-[#1A1A1A] hover:bg-[#FAECD6]'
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
            className="brutal-btn-sm inline-flex items-center gap-1.5 bg-[#FAF8F1] px-3 py-1.5 font-mono text-[11px] font-bold uppercase tracking-wide text-[#1A1A1A] hover:bg-[#ECE6D6] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1A1A1A] disabled:cursor-not-allowed disabled:opacity-40 disabled:shadow-none"
          >
            <SkipForward className="h-3.5 w-3.5" />
            Skip
          </button>
        </div>
      )}
    </article>
  );
}

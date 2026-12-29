import { Target, Clock, ArrowRight } from 'lucide-react';
import type { StudentProfile } from '../types/roadmap';
import { roundHours } from '../utils/planEngine';

interface ProfileHeaderProps {
  profile: StudentProfile;
  baselineGoal: string;
  draftWeeklyHours: number;
  totalPlannedHours: number;
  isUpdating: boolean;
  onDraftHoursChange: (hours: number) => void;
  onRebalanceForHours: (hours: number) => void;
}

const HOUR_PRESETS = [5, 10, 15];

function getInitials(name: string): string {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('');
}

function WindowDots() {
  return (
    <span aria-hidden="true" className="flex items-center gap-1">
      <span className="h-2.5 w-2.5 bg-[#FAF8F1]" />
      <span className="h-2.5 w-2.5 border border-[#FAF8F1]/60" />
      <span className="h-2.5 w-2.5 border border-[#FAF8F1]/60" />
    </span>
  );
}

export function ProfileHeader({
  profile,
  baselineGoal,
  draftWeeklyHours,
  totalPlannedHours,
  isUpdating,
  onDraftHoursChange,
  onRebalanceForHours,
}: ProfileHeaderProps) {
  const goalShifted = profile.careerGoal !== baselineGoal;
  const loadPercent = Math.min(100, Math.round((totalPlannedHours / draftWeeklyHours) * 100));
  const isOverBudget = totalPlannedHours > draftWeeklyHours;
  const hasSignificantHourGap = draftWeeklyHours !== profile.weeklyHours;
  const shouldShowRebalanceCta = hasSignificantHourGap || isOverBudget;

  const remainingHours = roundHours(Math.abs(draftWeeklyHours - totalPlannedHours));

  return (
    <section
      aria-label="Student profile and weekly study budget"
      className="brutal-card overflow-hidden"
    >
      {/* Scramble Dark Window Titlebar */}
      <div className="flex items-center justify-between border-b-2 border-[#1A1A1A] bg-[#1A1A1A] px-3.5 py-2 text-[#FAF8F1]">
        <span className="font-mono text-[11px] font-bold uppercase tracking-wider">
          Student &middot; Profile
        </span>
        <WindowDots />
      </div>

      {/* Identity Body */}
      <div className="bg-[#FAF8F1] p-3.5 sm:p-4">
        <div className="flex items-start gap-3">
          <div
            aria-hidden="true"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[4px] border-2 border-[#1A1A1A] bg-[#6BBF59] font-mono text-sm font-bold text-[#1A1A1A] shadow-[2px_2px_0_#1A1A1A]"
          >
            {getInitials(profile.name)}
          </div>
          <div className="min-w-0">
            <h1 className="font-display text-lg font-bold leading-tight tracking-tight text-[#1A1A1A]">
              {profile.name}
            </h1>
            <p className="mt-0.5 text-xs font-medium text-[#45433C]">
              {profile.yearAndMajor}
            </p>
          </div>
        </div>

        <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
          <span className="inline-flex items-center gap-1.5 rounded-[4px] border-2 border-[#1A1A1A] bg-[#E6F3E1] px-2 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wide text-[#1A1A1A]">
            <Target className="h-3 w-3 shrink-0" />
            <span>Goal: {profile.careerGoal}</span>
          </span>
          {goalShifted && (
            <span className="inline-flex items-center rounded-[4px] border-2 border-[#1A1A1A] bg-[#6BBF59] px-1.5 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wide text-[#1A1A1A]">
              Updated
            </span>
          )}
        </div>

        <div className="mt-3 space-y-2">
          <div>
            <p className="mb-1 font-mono text-[10px] font-bold uppercase tracking-wider text-[#5E5B52]">
              Current skills
            </p>
            <div className="flex flex-wrap gap-1">
              {profile.skills.map((skill) => (
                <span
                  key={skill}
                  className="rounded-[4px] border border-[#1A1A1A]/35 bg-[#F0EBDD] px-2 py-0.5 text-[11px] font-medium text-[#1A1A1A]"
                >
                  {skill}
                </span>
              ))}
            </div>
          </div>

          <div>
            <p className="mb-1 font-mono text-[10px] font-bold uppercase tracking-wider text-[#5E5B52]">
              Interests
            </p>
            <div className="flex flex-wrap gap-1">
              {profile.interests.map((interest) => (
                <span
                  key={interest}
                  className="rounded-[4px] border border-[#52A642]/60 bg-[#E6F3E1] px-2 py-0.5 text-[11px] font-medium text-[#1A1A1A]"
                >
                  {interest}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Inset Weekly Study Goal Section */}
      <div className="border-t-2 border-[#1A1A1A] bg-[#ECE6D6] p-3.5 sm:p-4">
        <div className="flex items-center justify-between gap-2">
          <label
            htmlFor="weekly-hours-slider"
            className="inline-flex items-center gap-1.5 font-mono text-[11px] font-bold uppercase tracking-wider text-[#1A1A1A]"
          >
            <Clock className="h-3.5 w-3.5" />
            Weekly goal
          </label>
          <span className="font-mono text-base font-bold tabular-nums text-[#1A1A1A]">
            {draftWeeklyHours}{' '}
            <span className="text-[11px] font-semibold text-[#45433C]">hrs/wk</span>
          </span>
        </div>

        <input
          id="weekly-hours-slider"
          type="range"
          min={4}
          max={20}
          step={1}
          value={draftWeeklyHours}
          aria-valuetext={`${draftWeeklyHours} hours per week`}
          disabled={isUpdating}
          onChange={(e) => onDraftHoursChange(Number(e.target.value))}
          className="study-slider mt-2.5 w-full"
        />

        <div className="mt-2 flex items-center justify-between gap-2">
          <span className="font-mono text-[11px] font-bold text-[#45433C]">4h</span>
          <div className="flex items-center gap-1.5">
            {HOUR_PRESETS.map((preset) => {
              const active = draftWeeklyHours === preset;
              return (
                <button
                  key={preset}
                  type="button"
                  disabled={isUpdating}
                  onClick={() => onDraftHoursChange(preset)}
                  className={`rounded-[4px] border-2 border-[#1A1A1A] px-2.5 py-0.5 font-mono text-[11px] font-bold tabular-nums transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1A1A1A] ${
                    active
                      ? 'bg-[#1A1A1A] text-[#FAF8F1]'
                      : 'bg-[#FAF8F1] text-[#1A1A1A] hover:bg-[#E6F3E1]'
                  } disabled:cursor-not-allowed disabled:opacity-60`}
                >
                  {preset}h
                </button>
              );
            })}
          </div>
          <span className="font-mono text-[11px] font-bold text-[#45433C]">20h</span>
        </div>

        <div className="mt-2.5 space-y-1.5 border-t border-[#1A1A1A]/20 pt-2.5">
          <div className="flex items-center justify-between font-mono text-[11px]">
            <span className="font-semibold text-[#45433C]">
              Planned: <strong className="tabular-nums text-[#1A1A1A]">{totalPlannedHours}h</strong>
            </span>
            <span
              className={`font-bold tabular-nums ${
                isOverBudget ? 'text-[#9C3220]' : 'text-[#2C6B20]'
              }`}
            >
              {isOverBudget ? `${remainingHours}h over` : `${remainingHours}h buffer`}
            </span>
          </div>
          <div
            role="progressbar"
            aria-label="Weekly planned hours"
            aria-valuenow={totalPlannedHours}
            aria-valuemin={0}
            aria-valuemax={draftWeeklyHours}
            className="h-3 w-full overflow-hidden rounded-[4px] border-2 border-[#1A1A1A] bg-[#FAF8F1]"
          >
            <div
              className={`h-full transition-all duration-300 ${
                isOverBudget ? 'bg-[#D98A2B]' : 'bg-[#6BBF59]'
              }`}
              style={{ width: `${loadPercent}%` }}
            />
          </div>
        </div>

        {shouldShowRebalanceCta && (
          <button
            type="button"
            disabled={isUpdating}
            onClick={() => onRebalanceForHours(draftWeeklyHours)}
            className="brutal-btn-primary mt-3 inline-flex w-full items-center justify-center gap-1.5 px-3.5 py-2 font-display text-xs font-bold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1A1A1A] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {hasSignificantHourGap
              ? `Adapt plan to ${draftWeeklyHours} hrs/wk`
              : `Rebalance to fit ${draftWeeklyHours} hrs/wk`}
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        )}
      </div>
    </section>
  );
}

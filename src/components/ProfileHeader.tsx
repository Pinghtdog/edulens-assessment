import { GraduationCap, Target, Clock, Sparkles, ArrowRight } from 'lucide-react';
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

function getFirstName(name: string): string {
  return name.split(' ').filter(Boolean)[0] ?? name;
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
  const hasSignificantHourGap =
    draftWeeklyHours !== profile.weeklyHours ||
    isOverBudget ||
    draftWeeklyHours - totalPlannedHours >= 4;

  const remainingHours = roundHours(Math.abs(draftWeeklyHours - totalPlannedHours));

  return (
    <section
      aria-label="Student profile and weekly study budget"
      className="study-card rounded-[22px] p-5 sm:p-6"
    >
      <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
        {/* Student Identity & Warm Chips */}
        <div className="min-w-0 flex-1 space-y-5">
          <div className="flex items-center gap-4">
            <div
              aria-hidden="true"
              className="flex h-14 w-14 shrink-0 items-center justify-center rounded-[18px] bg-[#4F46E5] font-display text-lg font-black text-white ring-4 ring-[#EEF2FF] shadow-[0_3px_0_#3730A3] sm:h-15 sm:w-15 sm:text-xl"
            >
              {getInitials(profile.name)}
            </div>
            <div className="min-w-0">
              <h1 className="font-display text-xl font-black tracking-tight text-[#1C1917] sm:text-2xl">
                Welcome back, {getFirstName(profile.name)}!
              </h1>

              <div className="mt-1.5 flex flex-wrap items-center gap-2 text-xs">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#F3EFE8] px-2.5 py-1 font-semibold text-[#57534E]">
                  <GraduationCap className="h-3.5 w-3.5 text-[#78716C]" />
                  {profile.yearAndMajor}
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#EEF2FF] px-2.5 py-1 font-bold text-[#4F46E5]">
                  <Target className="h-3.5 w-3.5" />
                  Goal: {profile.careerGoal}
                </span>
                {goalShifted && (
                  <span className="inline-flex items-center gap-1 rounded-full border-[1.5px] border-[#86EFAC] bg-[#ECFDF5] px-2.5 py-0.5 font-display text-[11px] font-extrabold text-[#166534]">
                    <Sparkles className="h-3 w-3" />
                    Updated
                  </span>
                )}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <p className="mb-2 font-display text-[11px] font-extrabold uppercase tracking-wider text-[#78716C]">
                Current Skills
              </p>
              <div className="flex flex-wrap gap-1.5">
                {profile.skills.map((skill) => (
                  <span
                    key={skill}
                    className="rounded-full border-[1.5px] border-[#E8E2D9] bg-[#F3EFE8] px-2.5 py-1 text-xs font-semibold text-[#1C1917]"
                  >
                    {skill}
                  </span>
                ))}
              </div>
            </div>

            <div>
              <p className="mb-2 font-display text-[11px] font-extrabold uppercase tracking-wider text-[#78716C]">
                Interests
              </p>
              <div className="flex flex-wrap gap-1.5">
                {profile.interests.map((interest) => (
                  <span
                    key={interest}
                    className="rounded-full border-[1.5px] border-[#BAE6FD] bg-[#F0F9FF] px-2.5 py-1 text-xs font-semibold text-[#075985]"
                  >
                    {interest}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Warm Sand Weekly Study Hours Panel */}
        <div className="w-full shrink-0 rounded-[18px] border-[1.5px] border-[#E8E2D9] bg-[#F3EFE8] p-4 sm:p-5 lg:w-80">
          <div className="flex items-center justify-between gap-2">
            <label
              htmlFor="weekly-hours-slider"
              className="inline-flex items-center gap-1.5 font-display text-[11px] font-extrabold uppercase tracking-wider text-[#78716C]"
            >
              <Clock className="h-3.5 w-3.5 text-[#4F46E5]" />
              Weekly Study Goal
            </label>
            <span className="font-display text-xl font-black tabular-nums text-[#1C1917]">
              {draftWeeklyHours}{' '}
              <span className="text-xs font-bold text-[#78716C]">hrs/wk</span>
            </span>
          </div>

          <input
            id="weekly-hours-slider"
            type="range"
            min={4}
            max={20}
            step={1}
            value={draftWeeklyHours}
            disabled={isUpdating}
            onChange={(e) => onDraftHoursChange(Number(e.target.value))}
            className="mt-3.5 h-2.5 w-full cursor-pointer appearance-none rounded-full bg-[#E8E2D9] accent-[#4F46E5] disabled:cursor-not-allowed disabled:opacity-60"
          />

          <div className="mt-2.5 flex items-center justify-between gap-2">
            <span className="text-[11px] font-semibold text-[#78716C]">4h</span>
            <div className="flex items-center gap-1.5">
              {HOUR_PRESETS.map((preset) => {
                const active = draftWeeklyHours === preset;
                return (
                  <button
                    key={preset}
                    type="button"
                    disabled={isUpdating}
                    onClick={() => onDraftHoursChange(preset)}
                    className={`rounded-full px-2.5 py-1 font-display text-[11px] font-extrabold tabular-nums transition ${
                      active
                        ? 'bg-[#4F46E5] text-white shadow-[0_2px_0_#3730A3]'
                        : 'border-[1.5px] border-[#E8E2D9] bg-white text-[#57534E] hover:border-[#4F46E5] hover:text-[#4F46E5]'
                    } disabled:cursor-not-allowed disabled:opacity-60`}
                  >
                    {preset}h
                  </button>
                );
              })}
            </div>
            <span className="text-[11px] font-semibold text-[#78716C]">20h</span>
          </div>

          {/* Chunky Friendly Progress Meter */}
          <div className="mt-4 space-y-2 border-t-[1.5px] border-[#E8E2D9] pt-3">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-[#57534E]">
                Planned: <strong className="tabular-nums text-[#1C1917]">{totalPlannedHours} hrs</strong>
              </span>
              <span
                className={`font-display font-extrabold tabular-nums ${
                  isOverBudget ? 'text-[#92400E]' : 'text-[#166534]'
                }`}
              >
                {isOverBudget ? `${remainingHours}h over budget` : `${remainingHours}h buffer`}
              </span>
            </div>
            <div className="h-3 w-full overflow-hidden rounded-full bg-[#E8E2D9]">
              <div
                className={`h-full rounded-full transition-all duration-300 ${
                  isOverBudget ? 'bg-[#D97706]' : 'bg-[#16A34A]'
                }`}
                style={{ width: `${loadPercent}%` }}
              />
            </div>
          </div>

          {hasSignificantHourGap && draftWeeklyHours !== profile.weeklyHours && (
            <button
              type="button"
              disabled={isUpdating}
              onClick={() => onRebalanceForHours(draftWeeklyHours)}
              className="tactile-btn-primary mt-3.5 inline-flex w-full items-center justify-center gap-1.5 rounded-xl px-3.5 py-2.5 font-display text-xs font-extrabold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4F46E5] disabled:cursor-not-allowed disabled:opacity-60"
            >
              Adapt plan to {draftWeeklyHours} hrs/wk
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </div>
    </section>
  );
}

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
      className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs sm:p-6"
    >
      <div className="flex flex-col gap-6 lg:flex-row lg:items-start lg:justify-between">
        {/* Student Identity & Tags */}
        <div className="min-w-0 flex-1 space-y-4">
          <div className="flex items-start gap-3.5">
            <div
              aria-hidden="true"
              className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-600 to-violet-600 font-display text-base font-bold text-white shadow-sm"
            >
              {getInitials(profile.name)}
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="font-display text-lg font-bold tracking-tight text-slate-900 sm:text-xl">
                  {profile.name}
                </h1>
                <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-600">
                  <GraduationCap className="h-3.5 w-3.5 text-slate-500" />
                  {profile.yearAndMajor}
                </span>
              </div>

              <div className="mt-1.5 flex flex-wrap items-center gap-2 text-sm text-slate-600">
                <span className="inline-flex items-center gap-1.5 font-medium text-slate-800">
                  <Target className="h-4 w-4 text-indigo-600" />
                  Goal: {profile.careerGoal}
                </span>
                {goalShifted && (
                  <span className="inline-flex items-center gap-1 rounded-full border border-indigo-200 bg-indigo-50 px-2 py-0.5 text-[11px] font-semibold text-indigo-700">
                    <Sparkles className="h-3 w-3" />
                    Updated
                  </span>
                )}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 pt-1 sm:grid-cols-2">
            <div>
              <p className="mb-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                Current Skills
              </p>
              <div className="flex flex-wrap gap-1.5">
                {profile.skills.map((skill) => (
                  <span
                    key={skill}
                    className="rounded-md border border-slate-200 bg-slate-50 px-2 py-1 text-xs font-medium text-slate-700"
                  >
                    {skill}
                  </span>
                ))}
              </div>
            </div>

            <div>
              <p className="mb-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                Interests
              </p>
              <div className="flex flex-wrap gap-1.5">
                {profile.interests.map((interest) => (
                  <span
                    key={interest}
                    className="rounded-md border border-indigo-100 bg-indigo-50/70 px-2 py-1 text-xs font-medium text-indigo-700"
                  >
                    {interest}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Weekly Study Hours Control */}
        <div className="w-full shrink-0 rounded-xl border border-slate-200/80 bg-slate-50/80 p-4 lg:w-80">
          <div className="flex items-center justify-between gap-2">
            <label
              htmlFor="weekly-hours-slider"
              className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-500"
            >
              <Clock className="h-3.5 w-3.5 text-indigo-600" />
              Weekly Study Hours
            </label>
            <span className="font-display text-lg font-bold tabular-nums text-slate-900">
              {draftWeeklyHours} <span className="text-xs font-medium text-slate-500">hrs/wk</span>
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
            className="mt-3 h-2 w-full cursor-pointer appearance-none rounded-full bg-slate-200 accent-indigo-600 disabled:cursor-not-allowed disabled:opacity-60"
          />

          <div className="mt-2.5 flex items-center justify-between gap-2">
            <span className="text-[11px] font-medium text-slate-400">4 hrs</span>
            <div className="flex items-center gap-1.5">
              {HOUR_PRESETS.map((preset) => {
                const active = draftWeeklyHours === preset;
                return (
                  <button
                    key={preset}
                    type="button"
                    disabled={isUpdating}
                    onClick={() => onDraftHoursChange(preset)}
                    className={`rounded-md px-2 py-0.5 text-[11px] font-semibold tabular-nums transition ${
                      active
                        ? 'bg-indigo-600 text-white shadow-xs'
                        : 'border border-slate-200 bg-white text-slate-600 hover:border-indigo-300 hover:text-indigo-700'
                    } disabled:cursor-not-allowed disabled:opacity-60`}
                  >
                    {preset}h
                  </button>
                );
              })}
            </div>
            <span className="text-[11px] font-medium text-slate-400">20 hrs</span>
          </div>

          {/* Weekly Load Meter */}
          <div className="mt-4 space-y-1.5 border-t border-slate-200/80 pt-3">
            <div className="flex items-center justify-between text-xs">
              <span className="font-medium text-slate-600">
                Planned: <strong className="tabular-nums text-slate-900">{totalPlannedHours} hrs</strong>
              </span>
              <span
                className={`font-medium tabular-nums ${
                  isOverBudget ? 'text-amber-700' : 'text-emerald-700'
                }`}
              >
                {isOverBudget ? `${remainingHours}h over budget` : `${remainingHours}h buffer`}
              </span>
            </div>
            <div className="h-2 w-full overflow-hidden rounded-full bg-slate-200">
              <div
                className={`h-full rounded-full transition-all duration-300 ${
                  isOverBudget ? 'bg-amber-500' : 'bg-emerald-500'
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
              className="mt-3 inline-flex w-full items-center justify-center gap-1.5 rounded-lg bg-indigo-600 px-3 py-2 text-xs font-semibold text-white shadow-xs transition hover:bg-indigo-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 disabled:cursor-not-allowed disabled:opacity-60"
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

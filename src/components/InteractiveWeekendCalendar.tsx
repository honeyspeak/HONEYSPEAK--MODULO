import { useState } from 'react';
import { CalendarDays, CheckCircle2, Sparkles, XCircle } from 'lucide-react';
import type { WeekendCalendarState } from '../types/curriculum';

interface InteractiveWeekendCalendarProps {
  state: WeekendCalendarState;
  title?: string;
  compact?: boolean;
  interactive?: boolean;
  onSelectDay?: (day: 'fri' | 'sat' | 'sun') => void;
}

const DAY_META: Array<{
  key: 'fri' | 'sat' | 'sun';
  short: string;
  full: string;
  dateNum: string;
}> = [
  { key: 'fri', short: 'FRI', full: 'Friday', dateNum: '18' },
  { key: 'sat', short: 'SAT', full: 'Saturday', dateNum: '19' },
  { key: 'sun', short: 'SUN', full: 'Sunday', dateNum: '20' },
];

export function InteractiveWeekendCalendar({
  state,
  title,
  compact = false,
  interactive = true,
  onSelectDay,
}: InteractiveWeekendCalendarProps) {
  const [inspectedDay, setInspectedDay] = useState<'fri' | 'sat' | 'sun'>(
    state.highlightDay || (state.sun === 'free' || state.sun === 'agreed' ? 'sun' : 'sat'),
  );

  const activeDay = state.highlightDay || inspectedDay;

  const getStatus = (day: 'fri' | 'sat' | 'sun'): 'free' | 'busy' | 'agreed' => {
    if (day === 'fri') return state.fri || 'busy';
    if (day === 'sat') return state.sat;
    return state.sun;
  };

  const activeStatus = getStatus(activeDay);
  const activeDayLabel = DAY_META.find((d) => d.key === activeDay)?.full || 'Weekend';
  const headerTitle = title || state.ownerLabel || 'December Weekend Planner';

  return (
    <div className={`w-full ${compact ? 'max-w-[260px]' : 'max-w-md'} rounded-3xl bg-white border-2 border-[#663399]/20 shadow-sm overflow-hidden`}>
      {/* Header bar */}
      <div className="bg-[#663399] text-white px-3.5 py-2.5 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <CalendarDays className="w-4 h-4 text-[#FFD600] shrink-0" aria-hidden="true" />
          <span className="font-display text-xs sm:text-sm font-extrabold tracking-tight truncate">
            {headerTitle}
          </span>
        </div>
        {state.planLabel && (
          <span className="text-[10px] font-extrabold bg-[#FFD600] text-[#2A1442] px-2 py-0.5 rounded-lg shrink-0">
            {state.planLabel}
          </span>
        )}
      </div>

      {/* 3 interactive day tiles */}
      <div className={`${compact ? 'p-2.5 gap-1.5' : 'p-3.5 gap-2.5'} grid grid-cols-3 bg-[#FAF7FF]`}>
        {DAY_META.map((day) => {
          const status = getStatus(day.key);
          const isSelected = activeDay === day.key;

          const cardStyle =
            status === 'agreed'
              ? 'bg-[#FFF7CC] border-[#D9A700] text-[#2A1442] shadow-sm'
              : status === 'free'
                ? 'bg-emerald-50 border-emerald-400 text-emerald-950'
                : 'bg-rose-50/90 border-rose-300 text-rose-950';

          return (
            <button
              key={day.key}
              type="button"
              disabled={!interactive}
              onClick={() => {
                setInspectedDay(day.key);
                onSelectDay?.(day.key);
              }}
              aria-pressed={isSelected}
              className={`rounded-2xl border-2 p-2.5 flex flex-col items-center gap-1 transition-all ${cardStyle} ${
                isSelected ? 'ring-2 ring-[#663399] scale-[1.02]' : 'opacity-90 hover:opacity-100'
              }`}
            >
              <span className="text-[11px] font-extrabold tracking-wider opacity-75">
                {day.short}
              </span>
              <span className="font-display text-2xl font-extrabold leading-none">
                {day.dateNum}
              </span>
              <span className="mt-1 inline-flex items-center gap-1 text-[11px] font-extrabold">
                {status === 'agreed' ? (
                  <>
                    <Sparkles className="w-3.5 h-3.5 text-[#663399]" aria-hidden="true" />
                    <span>Plan!</span>
                  </>
                ) : status === 'free' ? (
                  <>
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" aria-hidden="true" />
                    <span>Free</span>
                  </>
                ) : (
                  <>
                    <XCircle className="w-3.5 h-3.5 text-rose-600" aria-hidden="true" />
                    <span>Busy</span>
                  </>
                )}
              </span>
            </button>
          );
        })}
      </div>

      {/* Live status caption */}
      <div className="px-4 py-2 bg-white border-t border-[#663399]/10 text-xs font-bold text-[#594372] flex items-center justify-between">
        <span>{activeDayLabel}:</span>
        <span
          className={
            activeStatus === 'agreed'
              ? 'text-[#663399]'
              : activeStatus === 'free'
                ? 'text-emerald-700'
                : 'text-rose-700'
          }
        >
          {activeStatus === 'agreed'
            ? 'Hangout confirmed! ★'
            : activeStatus === 'free'
              ? 'Available — Free to hang out ✓'
              : 'Busy — Not available ✕'}
        </span>
      </div>
    </div>
  );
}

import { ChevronRight, Star, Trophy } from 'lucide-react';
import type { StudentRewardsSummary } from '../data/lessonRewards';

interface RewardStatusStripProps {
  rewards: StudentRewardsSummary;
  onOpenRewards: () => void;
}

/**
 * Compact, high-clarity reward progress bar rendered on normal lessons' WelcomeScreen
 * so students immediately see their level, real stars, and unlocked accessories.
 */
export function RewardStatusStrip({ rewards, onOpenRewards }: RewardStatusStripProps) {
  const {
    totalStars,
    levelInfo,
    levelProgressPercent,
    starsToNextLevel,
    unlockedAccessories,
    accessories,
  } = rewards;

  return (
    <div className="bg-white rounded-2xl border border-[#FFD600]/85 px-4 py-3 sm:px-5 sm:py-3.5 shadow-2xs flex flex-col sm:flex-row sm:items-center justify-between gap-3">
      <div className="flex items-center gap-3 min-w-0 flex-1">
        <span className="w-10 h-10 rounded-xl bg-[#FFF7CC] border border-[#FFD600] text-[#2A1442] flex items-center justify-center shrink-0">
          <Trophy className="w-5 h-5 text-[#663399]" aria-hidden="true" />
        </span>

        <div className="min-w-0 flex-1 space-y-1">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs sm:text-sm">
            <span className="font-display font-extrabold text-[#2A1442]">
              Nivel {levelInfo.level}: {levelInfo.nameEs}
            </span>
            <span aria-hidden="true" className="text-[#8B7AA0]">·</span>
            <span className="font-extrabold text-[#7A5E00] inline-flex items-center gap-1 tabular-nums">
              <Star className="w-3.5 h-3.5 text-[#D9A700] fill-[#FFD600]" aria-hidden="true" />
              {totalStars} estrellas
            </span>
            <span aria-hidden="true" className="text-[#8B7AA0] hidden sm:inline">·</span>
            <span className="text-xs font-semibold text-[#594372] tabular-nums hidden sm:inline">
              {unlockedAccessories.length}/{accessories.length} premios
            </span>
          </div>

          <div className="flex items-center gap-2.5">
            <div className="flex-1 max-w-xs h-2 rounded-full bg-[#EFE7F7] overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#663399] to-[#FFD600] transition-[width] duration-500"
                style={{ width: `${Math.max(totalStars > 0 ? 8 : 0, levelProgressPercent)}%` }}
              />
            </div>
            <span className="text-[11px] font-semibold text-[#594372] tabular-nums whitespace-nowrap">
              {starsToNextLevel > 0 ? `${starsToNextLevel} ★ para Nivel ${levelInfo.level + 1}` : '¡Nivel máximo!'}
            </span>
          </div>
        </div>
      </div>

      <button
        type="button"
        onClick={onOpenRewards}
        className="min-h-[40px] px-3.5 py-2 rounded-xl bg-[#FFFDF2] hover:bg-[#FFF7CC] border border-[#FFD600] text-[#2A1442] font-display text-xs font-extrabold inline-flex items-center justify-center gap-1 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#663399]"
      >
        <span>Mis premios</span>
        <ChevronRight className="w-4 h-4 text-[#663399]" aria-hidden="true" />
      </button>
    </div>
  );
}

interface StarEarnedToastProps {
  visible: boolean;
  starsLabel: string;
  message: string;
}

/**
 * Lightweight, non-blocking floating star celebration shown during normal lesson milestones.
 */
export function StarEarnedToast({ visible, starsLabel, message }: StarEarnedToastProps) {
  if (!visible) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed top-16 sm:top-20 left-1/2 -translate-x-1/2 z-50 pointer-events-none px-4 py-2.5 rounded-2xl bg-[#2A1442] text-white border-2 border-[#FFD600] shadow-lg flex items-center gap-2.5 animate-mission-pop"
    >
      <span className="w-7 h-7 rounded-full bg-[#FFD600] text-[#2A1442] flex items-center justify-center shrink-0">
        <Star className="w-4 h-4 fill-current" aria-hidden="true" />
      </span>
      <span className="font-display text-sm font-extrabold text-[#FFD600] tabular-nums whitespace-nowrap">
        {starsLabel}
      </span>
      <span className="text-xs sm:text-sm font-semibold text-white whitespace-nowrap">
        {message}
      </span>
    </div>
  );
}

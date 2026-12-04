import { useState } from 'react';
import { Lock, Play, RefreshCw, Sparkles, Star, Users } from 'lucide-react';
import type { CurriculumLessonRef } from '../types/curriculum';
import {
  ALL_MODULE_OPTIONS,
  formatModuleLabel,
  formatModuleShortLabel,
  isTrialModule,
  MODALITY_META,
  PROGRAM_META,
  SESSION_NUMBERS,
  TRIAL_SESSION_NUMBERS,
  type AcademyProgram,
  type ClassGroupDoc,
} from '../types/groups';

interface SessionMapProps {
  activeGroup: ClassGroupDoc | null;
  studentName: string;
  program: AcademyProgram;
  moduleNumber: number;
  unlockedSessions: number[];
  completedSessions: number[];
  selectedSessionNumber: number;
  lessonsBySession: Record<number, CurriculumLessonRef | undefined>;
  isTeacherPreview: boolean;
  isTeacherUser?: boolean;
  allowedPrograms?: AcademyProgram[];
  onSelectSession: (sessionNumber: number) => void;
  onOpenSwitchGroup: () => void;
  onExitGroupToTeacherPreview?: () => void;
  onTeacherPreviewChange?: (program: AcademyProgram, moduleNumber: number) => void;
}

export function SessionMap({
  activeGroup,
  studentName,
  program,
  moduleNumber,
  unlockedSessions,
  completedSessions,
  selectedSessionNumber,
  lessonsBySession,
  isTeacherPreview,
  isTeacherUser,
  allowedPrograms,
  onSelectSession,
  onOpenSwitchGroup,
  onExitGroupToTeacherPreview,
  onTeacherPreviewChange,
}: SessionMapProps) {
  const [lockedNotice, setLockedNotice] = useState<string | null>(null);
  const meta = PROGRAM_META[program];
  const isTrial = isTrialModule(moduleNumber);
  const unlockedSet = new Set(unlockedSessions);
  const completedSet = new Set(completedSessions);

  // For trial families, only show unlocked trial activities (hide map completely if just 1 activity is open!)
  const visibleSlots: readonly number[] = isTrial
    ? isTeacherPreview
      ? TRIAL_SESSION_NUMBERS
      : TRIAL_SESSION_NUMBERS.filter((n) => unlockedSet.has(n))
    : SESSION_NUMBERS;

  const showSlotsGrid = !isTrial || isTeacherPreview || visibleSlots.length > 1;

  const handleTileTap = (sessionNum: number) => {
    const isUnlocked = isTeacherPreview || unlockedSet.has(sessionNum);
    if (!isUnlocked) {
      setLockedNotice(`Tu maestra abrirá la Sesión ${sessionNum} cuando toque verla en clase.`);
      return;
    }
    setLockedNotice(null);
    onSelectSession(sessionNum);
  };

  return (
    <div className="bg-white rounded-3xl border border-[#663399]/14 p-4 sm:p-5 shadow-sm space-y-3.5">
      {/* Top Group Identity Bar OR Teacher Free-Preview Selector */}
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex flex-wrap items-center gap-2 min-w-0">
          <span
            className={`px-3 py-1 rounded-xl font-display text-xs font-extrabold inline-flex items-center gap-1.5 ${meta.badgeBg} ${meta.badgeText}`}
          >
            {isTrial && <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />}
            <span>
              {meta.label} · {formatModuleLabel(moduleNumber)}
            </span>
          </span>

          {activeGroup ? (
            <span className="text-xs font-semibold text-[#594372] truncate">
              {studentName ? `Hola, ${studentName}` : activeGroup.name} ·{' '}
              {MODALITY_META[activeGroup.modality].label}
            </span>
          ) : isTeacherPreview ? (
            <span className="text-xs font-bold text-[#663399]">
              Vista previa de Maestra (todas desbloqueadas)
            </span>
          ) : (
            <span className="text-xs font-semibold text-[#594372]">
              Modo demostración
            </span>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {isTeacherUser && activeGroup && onExitGroupToTeacherPreview && (
            <button
              type="button"
              onClick={onExitGroupToTeacherPreview}
              className="min-h-[36px] px-3 py-1.5 rounded-xl bg-[#FFD600] hover:bg-[#F2CA00] text-[#2A1442] text-xs font-extrabold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap"
            >
              <Sparkles className="w-3.5 h-3.5 text-[#663399]" aria-hidden="true" />
              <span>Vista Maestra</span>
            </button>
          )}

          <button
            type="button"
            onClick={onOpenSwitchGroup}
            className="min-h-[36px] px-3 py-1.5 rounded-xl bg-[#FAF5FF] hover:bg-[#EFE4FA] text-[#663399] text-xs font-bold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap"
          >
            {activeGroup ? (
              <>
                <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Cambiar alumno</span>
              </>
            ) : (
              <>
                <Users className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Ingresar código de grupo</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Teacher-Only Preview Switcher (lets Miss Ale test Clases Muestra + M1-M3 freely, scoped to allowedPrograms for invited teachers) */}
      {isTeacherPreview && !activeGroup && onTeacherPreviewChange && (
        <div className="flex flex-wrap items-center gap-2 pt-1 pb-1 border-y border-[#663399]/10">
          <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-[#F2ECF8]">
            {(allowedPrograms && allowedPrograms.length > 0
              ? allowedPrograms
              : (['honeybees', 'explorers', 'royals'] as const)
            ).map((prog) => (
              <button
                key={prog}
                type="button"
                onClick={() => onTeacherPreviewChange(prog, moduleNumber)}
                className={`min-h-[34px] px-3 py-1 rounded-lg text-xs font-bold transition-colors ${
                  program === prog
                    ? 'bg-[#663399] text-white'
                    : 'text-[#594372] hover:text-[#2A1442]'
                }`}
              >
                {PROGRAM_META[prog].label}
              </button>
            ))}
          </div>

          <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-[#FDFBF7] border border-[#663399]/12">
            {ALL_MODULE_OPTIONS.map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => onTeacherPreviewChange(program, m)}
                className={`min-h-[34px] px-2.5 py-1 rounded-lg text-xs font-bold transition-colors inline-flex items-center gap-1 ${
                  moduleNumber === m
                    ? 'bg-[#FFD600] text-[#2A1442]'
                    : 'text-[#594372] hover:text-[#2A1442]'
                }`}
              >
                {isTrialModule(m) && <Sparkles className="w-3 h-3" aria-hidden="true" />}
                <span>{formatModuleShortLabel(m)}</span>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Session Map (12 slots for regular modules, clean trial picker for Clases Muestra) */}
      {showSlotsGrid && (
        <div className="space-y-2">
          <div className="flex items-center justify-between gap-2">
            <p className="font-display text-xs font-bold text-[#2A1442]">
              {isTrial ? 'Actividades de Clase Muestra' : `Misiones del Módulo ${moduleNumber}`}
            </p>
            <p className="text-[11px] font-semibold text-[#594372] tabular-nums">
              {isTrial
                ? isTeacherPreview
                  ? 'Espacio independiente de Módulos 1–3'
                  : `${visibleSlots.length} disponibles`
                : isTeacherPreview
                  ? `${visibleSlots.length} abiertas (Maestra)`
                  : `${unlockedSessions.length} de ${visibleSlots.length} abiertas`}
            </p>
          </div>

          <div
            className={`grid gap-2 sm:gap-2.5 ${
              isTrial ? 'grid-cols-2 sm:grid-cols-4' : 'grid-cols-3 sm:grid-cols-6'
            }`}
            role="tablist"
            aria-label={isTrial ? 'Actividades de Clase Muestra' : `Misiones del Módulo ${moduleNumber}`}
          >
            {visibleSlots.map((num) => {
              const lessonRef = lessonsBySession[num];
              const isUnlocked = isTeacherPreview || unlockedSet.has(num);
              const isCompleted = completedSet.has(num);
              const isSelected = selectedSessionNumber === num;
              const isDraftReview =
                isTeacherPreview && lessonRef?.reviewStatus === 'draft_pending_review';

              return (
                <button
                  key={num}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  aria-label={`${isTrial ? 'Muestra' : 'Sesión'} ${num}${lessonRef ? `: ${lessonRef.shortTitle}` : ''}${!isUnlocked ? ' (bloqueada)' : ''}`}
                  onClick={() => handleTileTap(num)}
                  className={`relative min-h-[64px] sm:min-h-[72px] px-1.5 py-2 rounded-2xl border-2 flex flex-col items-center justify-center gap-0.5 text-center transition-all active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#663399] ${
                    isSelected && isUnlocked
                      ? 'bg-[#663399] border-[#663399] text-white shadow-md shadow-[#663399]/25'
                      : isUnlocked
                        ? isCompleted
                          ? 'bg-[#FFFDF2] border-[#FFD600] text-[#2A1442] hover:bg-[#FFF7CC]'
                          : 'bg-white border-[#663399]/25 text-[#2A1442] hover:border-[#663399] hover:bg-[#FAF5FF]'
                        : 'bg-[#F5F2F8] border-transparent text-[#8B7AA0] cursor-not-allowed'
                  }`}
                >
                  <div className="flex items-center justify-center gap-1">
                    {!isUnlocked ? (
                      <Lock className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    ) : isCompleted ? (
                      <Star
                        className={`w-3.5 h-3.5 shrink-0 ${
                          isSelected
                            ? 'text-[#FFD600] fill-[#FFD600]'
                            : 'text-[#E6BE00] fill-[#FFD600]'
                        }`}
                        aria-hidden="true"
                      />
                    ) : isSelected ? (
                      <Play className="w-3 h-3 fill-current text-[#FFD600] shrink-0" aria-hidden="true" />
                    ) : null}
                    <span className="font-display text-sm sm:text-base font-extrabold tabular-nums leading-none">
                      {isTrial ? `Muestra ${num}` : num}
                    </span>
                  </div>

                  <span
                    className={`text-[10px] sm:text-[11px] font-bold leading-tight line-clamp-1 max-w-full px-0.5 ${
                      isSelected && isUnlocked
                        ? 'text-white/90'
                        : isUnlocked
                          ? 'text-[#594372]'
                          : 'text-[#8B7AA0]'
                    }`}
                  >
                    {lessonRef ? lessonRef.shortTitle : isUnlocked ? 'Pronto' : 'Cerrada'}
                  </span>

                  {isDraftReview && (
                    <span
                      className={`text-[9px] font-bold leading-none ${
                        isSelected ? 'text-[#FFD600]' : 'text-amber-700'
                      }`}
                    >
                      En revisión
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {lockedNotice && (
            <p
              role="status"
              aria-live="polite"
              className="text-xs font-semibold text-[#663399] bg-[#FAF5FF] border border-[#663399]/16 rounded-xl px-3.5 py-2 text-center"
            >
              {lockedNotice}
            </p>
          )}
        </div>
      )}
    </div>
  );
}

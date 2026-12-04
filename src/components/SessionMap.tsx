import { useState } from 'react';
import { Globe, Lock, MapPin, Play, RefreshCw, Sparkles, Star, Users } from 'lucide-react';
import type { CurriculumLessonRef } from '../types/curriculum';
import {
  ALL_MODULE_OPTIONS,
  formatModuleLabel,
  formatModuleShortLabel,
  getSessionNumbersForTotal,
  isTrialModule,
  MODALITY_META,
  PROGRAM_META,
  TRIAL_SESSION_NUMBERS,
  type AcademyProgram,
  type ClassGroupDoc,
  type ClassModality,
} from '../types/groups';
import { QuestionVisualCard } from './QuestionVisualCard';

interface SessionMapProps {
  activeGroup: ClassGroupDoc | null;
  studentName: string;
  program: AcademyProgram;
  modality: ClassModality;
  moduleNumber: number;
  moduleTitle?: string;
  totalSessions?: number;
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
  onTeacherPreviewChange?: (
    program: AcademyProgram,
    moduleNumber: number,
    modality?: ClassModality,
  ) => void;
}

export function SessionMap({
  activeGroup,
  studentName,
  program,
  modality,
  moduleNumber,
  moduleTitle,
  totalSessions,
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

  // For trial families, only show unlocked trial activities (hide map completely if just 1 activity is open)
  const visibleSlots: readonly number[] = isTrial
    ? isTeacherPreview
      ? TRIAL_SESSION_NUMBERS
      : TRIAL_SESSION_NUMBERS.filter((n) => unlockedSet.has(n))
    : getSessionNumbersForTotal(totalSessions);

  const showSlotsGrid = !isTrial || isTeacherPreview || visibleSlots.length > 1;
  const routeBadgeLabel = isTrial
    ? 'Clase Muestra'
    : modality === 'presencial'
      ? 'Presencial'
      : 'Online LIVE';

  const handleTileTap = (sessionNum: number) => {
    const lessonRef = lessonsBySession[sessionNum];
    const isUnlocked = isTeacherPreview || unlockedSet.has(sessionNum);
    if (!isUnlocked) {
      setLockedNotice(
        lessonRef
          ? `Tu maestra abrirá la Semana ${sessionNum} (${lessonRef.shortTitle}) cuando terminen esta clase.`
          : `La Semana ${sessionNum} aún está bloqueada y pendiente de liberación por tu maestra.`,
      );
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

          <span className="text-xs font-bold text-[#663399] inline-flex items-center gap-1">
            {!isTrial &&
              (modality === 'presencial' ? (
                <MapPin className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              ) : (
                <Globe className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              ))}
            <span>{routeBadgeLabel}</span>
          </span>

          {activeGroup ? (
            <span className="text-xs font-semibold text-[#594372] truncate">
              · {studentName ? `Hola, ${studentName}` : activeGroup.name}
            </span>
          ) : isTeacherPreview ? (
            <span className="text-xs font-semibold text-[#594372]">
              · Vista previa docente
            </span>
          ) : (
            <span className="text-xs font-semibold text-[#594372]">
              · Modo demostración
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

      {/* Teacher-Only Preview Switcher: Route (Presencial / Online LIVE) + Program + Module */}
      {isTeacherPreview && !activeGroup && onTeacherPreviewChange && (
        <div className="flex flex-wrap items-center gap-2 pt-1.5 pb-1.5 border-y border-[#663399]/10">
          {!isTrial && (
            <div
              role="group"
              aria-label="Modalidad curricular"
              className="inline-flex items-center gap-1 p-1 rounded-xl bg-[#FAF5FF] border border-[#663399]/14"
            >
              {(['presencial', 'online'] as const).map((modOpt) => (
                <button
                  key={modOpt}
                  type="button"
                  onClick={() => onTeacherPreviewChange(program, moduleNumber, modOpt)}
                  className={`min-h-[34px] px-2.5 py-1 rounded-lg text-xs font-bold inline-flex items-center gap-1 whitespace-nowrap transition-colors ${
                    modality === modOpt
                      ? 'bg-[#2A1442] text-white'
                      : 'text-[#594372] hover:text-[#2A1442]'
                  }`}
                >
                  {modOpt === 'presencial' ? (
                    <MapPin className="w-3 h-3" aria-hidden="true" />
                  ) : (
                    <Globe className="w-3 h-3" aria-hidden="true" />
                  )}
                  <span>{MODALITY_META[modOpt].label}</span>
                </button>
              ))}
            </div>
          )}

          <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-[#F2ECF8]">
            {(allowedPrograms && allowedPrograms.length > 0
              ? allowedPrograms
              : (['honeybees', 'explorers', 'royals'] as const)
            ).map((prog) => (
              <button
                key={prog}
                type="button"
                onClick={() => onTeacherPreviewChange(prog, moduleNumber, modality)}
                className={`min-h-[34px] px-3 py-1 rounded-lg text-xs font-bold whitespace-nowrap transition-colors ${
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
                onClick={() => onTeacherPreviewChange(program, m, modality)}
                className={`min-h-[34px] px-2.5 py-1 rounded-lg text-xs font-bold whitespace-nowrap transition-colors inline-flex items-center gap-1 ${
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

      {/* Session Map (12 or 13 weekly slots for regular modules, clean trial picker for Clases Muestra) */}
      {showSlotsGrid && (
        <div className="space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="font-display text-xs sm:text-sm font-extrabold text-[#2A1442]">
              {isTrial
                ? 'Actividades de Clase Muestra'
                : moduleTitle || `Misiones del Módulo ${moduleNumber} (${routeBadgeLabel})`}
            </p>
            <p className="text-[11px] font-semibold text-[#594372] tabular-nums">
              {isTrial
                ? isTeacherPreview
                  ? 'Ruta independiente de Módulos 1–3'
                  : `${visibleSlots.length} disponibles`
                : isTeacherPreview
                  ? `${Object.keys(lessonsBySession).length} de ${visibleSlots.length} semanas cargadas`
                  : `${unlockedSessions.filter((n) => visibleSlots.includes(n)).length} de ${visibleSlots.length} abiertas`}
            </p>
          </div>

          <div
            className={`grid gap-2 sm:gap-2.5 ${
              isTrial ? 'grid-cols-2 sm:grid-cols-4' : 'grid-cols-3 sm:grid-cols-5 lg:grid-cols-7'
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
              const statusText = !isUnlocked
                ? lessonRef
                  ? 'Bloqueada'
                  : 'Pendiente'
                : !lessonRef
                  ? 'Pronto'
                  : isCompleted
                    ? 'Repetir'
                    : isSelected
                      ? 'Actual'
                      : 'Disponible';

              return (
                <button
                  key={num}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  aria-label={`${isTrial ? 'Muestra' : 'Semana'} ${num}${lessonRef ? `: ${lessonRef.shortTitle}` : ''}${!isUnlocked ? ' (bloqueada)' : ''}`}
                  onClick={() => handleTileTap(num)}
                  className={`relative min-h-[76px] sm:min-h-[84px] px-2 py-2 rounded-2xl border-2 flex flex-col items-center justify-center gap-1 text-center transition-all active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#663399] ${
                    isSelected && isUnlocked
                      ? 'bg-[#663399] border-[#663399] text-white shadow-md shadow-[#663399]/25'
                      : isUnlocked
                        ? isCompleted
                          ? 'bg-[#FFFDF2] border-[#FFD600] text-[#2A1442] hover:bg-[#FFF7CC]'
                          : lessonRef
                            ? 'bg-white border-[#663399]/25 text-[#2A1442] hover:border-[#663399] hover:bg-[#FAF5FF]'
                            : 'bg-[#FAF8FC] border-[#663399]/10 text-[#7E6B94] hover:border-[#663399]/25'
                        : 'bg-[#F5F2F8] border-transparent text-[#8B7AA0] cursor-not-allowed'
                  }`}
                >
                  {lessonRef?.cardVisualType && (
                    <div
                      className={`w-10 h-7 rounded-lg overflow-hidden shrink-0 ${
                        isUnlocked ? '' : 'opacity-45 grayscale'
                      }`}
                      aria-hidden="true"
                    >
                      <QuestionVisualCard
                        visualType={lessonRef.cardVisualType}
                        label={lessonRef.shortTitle}
                        size="sm"
                      />
                    </div>
                  )}

                  <div className="flex items-center justify-center gap-1">
                    {!isUnlocked ? (
                      <Lock className="w-3 h-3 shrink-0" aria-hidden="true" />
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
                    <span className="font-display text-xs sm:text-sm font-extrabold tabular-nums leading-none">
                      {isTrial ? `Muestra ${num}` : `S${num}`}
                    </span>
                  </div>

                  <span
                    className={`text-[10px] sm:text-[11px] font-bold leading-tight line-clamp-1 max-w-full px-0.5 ${
                      isSelected && isUnlocked
                        ? 'text-white/95'
                        : isUnlocked
                          ? 'text-[#2A1442]'
                          : 'text-[#8B7AA0]'
                    }`}
                  >
                    {lessonRef ? lessonRef.shortTitle : 'Por crear'}
                  </span>

                  <span
                    className={`text-[9px] font-bold leading-none ${
                      isDraftReview
                        ? isSelected
                          ? 'text-[#FFD600]'
                          : 'text-amber-700'
                        : isSelected && isUnlocked
                          ? 'text-[#FFD600]'
                          : isCompleted
                            ? 'text-[#8C6D00]'
                            : 'text-[#7E6B94]'
                    }`}
                  >
                    {isDraftReview ? 'En revisión' : statusText}
                  </span>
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

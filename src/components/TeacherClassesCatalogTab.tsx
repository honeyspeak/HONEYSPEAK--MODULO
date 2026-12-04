import { BookOpen, Eye, Play, Presentation, Sparkles, Users } from 'lucide-react';
import type { CurriculumManifest } from '../types/curriculum';
import {
  formatModuleLabel,
  isTrialModule,
  MODALITY_META,
  PROGRAM_META,
  type AcademyProgram,
  type ClassGroupDoc,
} from '../types/groups';

interface TeacherClassesCatalogTabProps {
  teacherDisplayName: string;
  allowedPrograms: AcademyProgram[];
  canAccessLiveClass: boolean;
  manifest: CurriculumManifest | null;
  assignedGroups: ClassGroupDoc[];
  onPreviewLesson: (program: AcademyProgram, moduleNumber: number, week: number) => void;
  onPreviewGroup?: (group: ClassGroupDoc) => void;
  onOpenLiveClass?: () => void;
}

export function TeacherClassesCatalogTab({
  teacherDisplayName,
  allowedPrograms,
  canAccessLiveClass,
  manifest,
  assignedGroups,
  onPreviewLesson,
  onPreviewGroup,
  onOpenLiveClass,
}: TeacherClassesCatalogTabProps) {
  const allowedSet = new Set<AcademyProgram>(
    allowedPrograms.length > 0 ? allowedPrograms : ['honeybees', 'explorers', 'royals'],
  );

  const visibleModules = (manifest?.modules || []).filter((mod) => {
    const prog = (mod.program || 'honeybees') as AcademyProgram;
    return allowedSet.has(prog) && mod.lessons.length > 0;
  });

  return (
    <div className="space-y-6">
      {/* Scope Info Banner */}
      <div className="bg-white rounded-3xl border border-[#663399]/16 p-5 sm:p-6 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-1.5 text-xs font-bold text-[#663399]">
            <Eye className="w-4 h-4" aria-hidden="true" />
            <span>Acceso de Maestra · Clases y Actividades</span>
          </div>
          <h2 className="font-display text-xl sm:text-2xl font-extrabold text-[#2A1442]">
            Hola, {teacherDisplayName} — Clases que puedes impartir
          </h2>
          <p className="text-xs sm:text-sm text-[#594372] max-w-2xl">
            {canAccessLiveClass ? (
              <>
                Aquí puedes revisar y practicar las actividades interactivas de los niveles que tienes autorizados, o abrir el material de{' '}
                <strong className="text-[#2A1442]">Clase en Vivo (40 min)</strong> para proyectar en tu sesión.
              </>
            ) : (
              <>
                Aquí puedes revisar y practicar las actividades interactivas de los niveles que tienes autorizados.
              </>
            )}
          </p>

          <div className="flex flex-wrap items-center gap-2 pt-1">
            {Array.from(allowedSet).map((prog) => (
              <span
                key={prog}
                className={`px-3 py-1 rounded-xl font-display text-xs font-extrabold ${PROGRAM_META[prog].badgeBg} ${PROGRAM_META[prog].badgeText}`}
              >
                {PROGRAM_META[prog].label} ({PROGRAM_META[prog].ageRange})
              </span>
            ))}
          </div>
        </div>

        {canAccessLiveClass && onOpenLiveClass && (
          <button
            type="button"
            onClick={onOpenLiveClass}
            className="min-h-[48px] px-5 py-2.5 rounded-2xl bg-[#FFD600] hover:bg-[#F2CA00] border-b-4 border-[#D4AC00] active:translate-y-0.5 active:border-b-2 text-[#2A1442] font-display text-xs sm:text-sm font-extrabold inline-flex items-center justify-center gap-2 whitespace-nowrap shrink-0 transition-all"
          >
            <Presentation className="w-4 h-4 text-[#663399]" aria-hidden="true" />
            Abrir Clase en Vivo (40 min)
          </button>
        )}
      </div>

      {/* Optional Assigned Groups (Read-Only Reference) */}
      {assignedGroups.length > 0 && (
        <div className="space-y-3">
          <h3 className="font-display text-base font-extrabold text-[#2A1442] inline-flex items-center gap-2">
            <Users className="w-4 h-4 text-[#663399]" aria-hidden="true" />
            Tus horarios asignados ({assignedGroups.length})
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            {assignedGroups.map((group) => {
              const progMeta = PROGRAM_META[group.program];
              return (
                <div
                  key={group.code}
                  className="bg-white rounded-2xl border border-[#663399]/14 p-4 shadow-sm flex items-center justify-between gap-3"
                >
                  <div className="min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span
                        className={`px-2 py-0.5 rounded-lg text-[11px] font-extrabold ${progMeta.badgeBg} ${progMeta.badgeText}`}
                      >
                        {progMeta.label} · {formatModuleLabel(group.activeModule)}
                      </span>
                      <span className="text-[11px] font-semibold text-[#594372]">
                        {MODALITY_META[group.modality].label}
                      </span>
                    </div>
                    <p className="font-display text-sm font-extrabold text-[#2A1442] truncate">
                      {group.name}
                    </p>
                    <p className="text-[11px] text-[#594372]">
                      Sesiones abiertas: {group.unlockedSessions.join(', ') || 'Ninguna'}
                    </p>
                  </div>

                  {onPreviewGroup && (
                    <button
                      type="button"
                      onClick={() => onPreviewGroup(group)}
                      className="min-h-[40px] px-3.5 py-2 rounded-xl bg-[#FAF5FF] hover:bg-[#EFE4FA] text-[#663399] text-xs font-extrabold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors"
                    >
                      <Play className="w-3.5 h-3.5 fill-current" aria-hidden="true" />
                      Ver clase
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Authorized Lessons & Activities Catalog */}
      <div className="space-y-4">
        <h3 className="font-display text-lg font-extrabold text-[#2A1442] inline-flex items-center gap-2">
          <BookOpen className="w-5 h-5 text-[#663399]" aria-hidden="true" />
          Catálogo de clases y actividades
        </h3>

        {visibleModules.length === 0 ? (
          <div className="bg-white rounded-3xl border border-[#663399]/14 p-8 text-center text-sm text-[#594372]">
            Todavía no hay lecciones cargadas para los niveles autorizados.
          </div>
        ) : (
          <div className="space-y-5">
            {visibleModules.map((mod) => {
              const prog = (mod.program || 'honeybees') as AcademyProgram;
              const modNum = mod.moduleNumber ?? 1;
              const progMeta = PROGRAM_META[prog];
              const isTrial = isTrialModule(modNum);

              return (
                <section
                  key={mod.id}
                  className="bg-white rounded-3xl border border-[#663399]/14 p-5 shadow-sm space-y-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#663399]/10">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`px-3 py-1 rounded-xl font-display text-xs font-extrabold inline-flex items-center gap-1.5 ${progMeta.badgeBg} ${progMeta.badgeText}`}
                      >
                        {isTrial && <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />}
                        {progMeta.label} · {formatModuleLabel(modNum)}
                      </span>
                      <span className="text-xs font-semibold text-[#594372]">
                        Edades {mod.ageRange}
                      </span>
                    </div>
                    <span className="text-xs font-bold text-[#663399]">
                      {mod.lessons.length}{' '}
                      {mod.lessons.length === 1 ? 'clase cargada' : 'clases cargadas'}
                    </span>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
                    {mod.lessons.map((lessonRef) => {
                      const isDraft = lessonRef.reviewStatus === 'draft_pending_review';
                      return (
                        <article
                          key={lessonRef.id}
                          className="rounded-2xl bg-[#FDFBF7] border border-[#663399]/14 p-4 flex flex-col justify-between gap-3.5"
                        >
                          <div className="space-y-1.5">
                            <div className="flex items-center justify-between gap-2">
                              <p className="text-[11px] font-extrabold text-[#663399]">
                                {isTrial ? `Clase Muestra ${lessonRef.week}` : `Misión ${String(lessonRef.week).padStart(2, '0')}`} · {lessonRef.level}
                              </p>
                              <span
                                className={`text-[10px] font-bold ${
                                  isDraft ? 'text-amber-700' : 'text-emerald-700'
                                }`}
                              >
                                {isDraft ? 'En revisión pedagógica' : 'Oficial'}
                              </span>
                            </div>
                            <h4 className="font-display text-base font-extrabold text-[#2A1442] leading-snug">
                              {lessonRef.shortTitle}
                            </h4>
                            <p className="text-xs text-[#594372] leading-relaxed">
                              {lessonRef.canDoEs}
                            </p>
                            <p className="text-[11px] font-semibold text-[#4B2273] bg-[#FAF5FF] border border-[#663399]/12 rounded-xl px-2.5 py-1.5">
                              {lessonRef.targetStructure}
                            </p>
                          </div>

                          <button
                            type="button"
                            onClick={() => onPreviewLesson(prog, modNum, lessonRef.week)}
                            className="w-full min-h-[42px] px-4 py-2 rounded-xl bg-[#663399] hover:bg-[#552882] text-white font-display text-xs font-extrabold inline-flex items-center justify-center gap-2 transition-colors"
                          >
                            <Play className="w-3.5 h-3.5 fill-current text-[#FFD600]" aria-hidden="true" />
                            {isDraft ? 'Revisar actividades' : 'Ver actividades'}
                          </button>
                        </article>
                      );
                    })}
                  </div>
                </section>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

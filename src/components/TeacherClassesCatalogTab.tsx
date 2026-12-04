import { useMemo, useState } from 'react';
import {
  AlertCircle,
  BookOpen,
  Calendar,
  Eye,
  Globe,
  Lock,
  MapPin,
  Play,
  Presentation,
  Sparkles,
  Users,
} from 'lucide-react';
import type { CurriculumLessonRef, CurriculumManifest } from '../types/curriculum';
import {
  formatModuleLabel,
  isTrialModule,
  MODALITY_META,
  PROGRAM_META,
  type AcademyProgram,
  type ClassGroupDoc,
  type ClassModality,
} from '../types/groups';
import { QuestionVisualCard } from './QuestionVisualCard';

type CatalogRouteTab = 'presencial' | 'online' | 'trial';

interface TeacherClassesCatalogTabProps {
  teacherDisplayName: string;
  allowedPrograms: AcademyProgram[];
  canAccessLiveClass: boolean;
  manifest: CurriculumManifest | null;
  presencialManifest?: CurriculumManifest | null;
  assignedGroups: ClassGroupDoc[];
  onPreviewLesson: (
    program: AcademyProgram,
    moduleNumber: number,
    week: number,
    modality?: ClassModality,
  ) => void;
  onPreviewPresencialLesson?: (
    program: AcademyProgram,
    lessonRef: CurriculumLessonRef,
    moduleTitle: string,
    moduleNumber?: number,
  ) => void;
  onPreviewGroup?: (group: ClassGroupDoc) => void;
  onOpenLiveClass?: () => void;
}

export function TeacherClassesCatalogTab({
  teacherDisplayName,
  allowedPrograms,
  canAccessLiveClass,
  manifest,
  presencialManifest,
  assignedGroups,
  onPreviewLesson,
  onPreviewPresencialLesson,
  onPreviewGroup,
  onOpenLiveClass,
}: TeacherClassesCatalogTabProps) {
  const allowedSet = useMemo(
    () =>
      new Set<AcademyProgram>(
        allowedPrograms.length > 0 ? allowedPrograms : ['honeybees', 'explorers', 'royals'],
      ),
    [allowedPrograms],
  );

  const presencialModules = useMemo(
    () =>
      (presencialManifest?.modules || []).filter((mod) => {
        const prog = (mod.program || 'honeybees') as AcademyProgram;
        return allowedSet.has(prog) && mod.lessons.length > 0;
      }),
    [presencialManifest, allowedSet],
  );

  const onlineModules = useMemo(
    () =>
      (manifest?.modules || []).filter((mod) => {
        const prog = (mod.program || 'honeybees') as AcademyProgram;
        const modNum = mod.moduleNumber ?? 1;
        return allowedSet.has(prog) && !isTrialModule(modNum) && mod.lessons.length > 0;
      }),
    [manifest, allowedSet],
  );

  const trialModules = useMemo(
    () =>
      (manifest?.modules || []).filter((mod) => {
        const prog = (mod.program || 'honeybees') as AcademyProgram;
        const modNum = mod.moduleNumber ?? 1;
        return allowedSet.has(prog) && isTrialModule(modNum) && mod.lessons.length > 0;
      }),
    [manifest, allowedSet],
  );

  const [activeRouteTab, setActiveRouteTab] = useState<CatalogRouteTab>(() =>
    presencialModules.length > 0 ? 'presencial' : 'online',
  );
  const [selectedPresencialProgram, setSelectedPresencialProgram] = useState<AcademyProgram>(
    () => (presencialModules[0]?.program as AcademyProgram) || 'honeybees',
  );

  const activePresencialModule =
    presencialModules.find((m) => (m.program || 'honeybees') === selectedPresencialProgram) ||
    presencialModules[0] ||
    null;

  const pendingWeeksForPresencial = useMemo(() => {
    if (!activePresencialModule) return [];
    const total = activePresencialModule.totalSessions ?? 13;
    const loadedWeeks = new Set(activePresencialModule.lessons.map((l) => l.week));
    const pending: number[] = [];
    for (let w = 1; w <= total; w += 1) {
      if (!loadedWeeks.has(w)) pending.push(w);
    }
    return pending;
  }, [activePresencialModule]);

  return (
    <div className="space-y-6">
      {/* Scope Info Banner */}
      <div className="bg-white rounded-3xl border border-[#663399]/16 p-5 sm:p-6 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-1.5 text-xs font-bold text-[#663399]">
            <Eye className="w-4 h-4" aria-hidden="true" />
            <span>Catálogo Curricular por Modalidad · 3 Rutas Independientes</span>
          </div>
          <h2 className="font-display text-xl sm:text-2xl font-extrabold text-[#2A1442]">
            Hola, {teacherDisplayName} — Clases y Misiones
          </h2>
          <p className="text-xs sm:text-sm text-[#594372] max-w-2xl">
            {canAccessLiveClass ? (
              <>
                Revisa los tres currículos separados (Presencial regular, Online LIVE y Clases muestra), verifica sus chunks antes de aprobarlos o abre{' '}
                <strong className="text-[#2A1442]">Clase en Vivo (40 min)</strong>.
              </>
            ) : (
              <>
                Revisa los currículos autorizados separados por modalidad: Presencial regular, Online LIVE y Clases muestra.
              </>
            )}
          </p>

          <p className="text-xs font-semibold text-[#4B2273] pt-0.5">
            Niveles autorizados:{' '}
            {Array.from(allowedSet)
              .map((prog) => `${PROGRAM_META[prog].label} (${PROGRAM_META[prog].ageRange})`)
              .join(' · ')}
          </p>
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
                    <p className="text-[11px] font-bold text-[#663399]">
                      {progMeta.label} · {MODALITY_META[group.modality].label} ·{' '}
                      {formatModuleLabel(group.activeModule)}
                    </p>
                    <p className="font-display text-sm font-extrabold text-[#2A1442] truncate">
                      {group.name}
                    </p>
                    <p className="text-[11px] text-[#594372]">
                      Semanas abiertas: {group.unlockedSessions.join(', ') || 'Ninguna'}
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

      {/* 3 Independent Route Tabs */}
      <div
        role="tablist"
        aria-label="Rutas curriculares de Honey Speak"
        className="inline-flex flex-wrap items-center gap-1.5 p-1.5 bg-[#F2ECF8] rounded-2xl"
      >
        <button
          type="button"
          role="tab"
          aria-selected={activeRouteTab === 'presencial'}
          onClick={() => setActiveRouteTab('presencial')}
          className={`min-h-[44px] px-4 py-2 rounded-xl font-display text-xs sm:text-sm font-extrabold inline-flex items-center gap-2 whitespace-nowrap transition-colors ${
            activeRouteTab === 'presencial'
              ? 'bg-[#663399] text-white shadow-xs'
              : 'text-[#594372] hover:text-[#2A1442]'
          }`}
        >
          <MapPin className="w-4 h-4 shrink-0" aria-hidden="true" />
          Presencial regular · M2 (15)
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={activeRouteTab === 'online'}
          onClick={() => setActiveRouteTab('online')}
          className={`min-h-[44px] px-4 py-2 rounded-xl font-display text-xs sm:text-sm font-extrabold inline-flex items-center gap-2 whitespace-nowrap transition-colors ${
            activeRouteTab === 'online'
              ? 'bg-[#663399] text-white shadow-xs'
              : 'text-[#594372] hover:text-[#2A1442]'
          }`}
        >
          <Globe className="w-4 h-4 shrink-0" aria-hidden="true" />
          Online LIVE ({onlineModules.reduce((sum, m) => sum + m.lessons.length, 0)})
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={activeRouteTab === 'trial'}
          onClick={() => setActiveRouteTab('trial')}
          className={`min-h-[44px] px-4 py-2 rounded-xl font-display text-xs sm:text-sm font-extrabold inline-flex items-center gap-2 whitespace-nowrap transition-colors ${
            activeRouteTab === 'trial'
              ? 'bg-[#FFD600] text-[#2A1442] shadow-xs'
              : 'text-[#594372] hover:text-[#2A1442]'
          }`}
        >
          <Sparkles className="w-4 h-4 shrink-0" aria-hidden="true" />
          Clases muestra ({trialModules.reduce((sum, m) => sum + m.lessons.length, 0)})
        </button>
      </div>

      {/* ROUTE A: Presencial Regular — Módulo 2 My Environment */}
      {activeRouteTab === 'presencial' && (
        <section className="bg-white rounded-3xl border-2 border-[#663399]/22 p-5 sm:p-6 shadow-sm space-y-5">
          {!activePresencialModule ? (
            <p className="text-sm text-[#594372] text-center py-6">
              Todavía no hay módulos presenciales cargados para los niveles autorizados.
            </p>
          ) : (
            <>
              <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4 pb-4 border-b border-[#663399]/12">
                <div className="space-y-1.5">
                  <p className="text-xs font-extrabold text-[#663399] inline-flex flex-wrap items-center gap-1.5">
                    <MapPin className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>Ruta Presencial regular · {activePresencialModule.id}</span>
                  </p>
                  <h3 className="font-display text-lg sm:text-xl font-extrabold text-[#2A1442]">
                    Módulo {activePresencialModule.moduleNumber ?? 2}: {activePresencialModule.title}
                  </h3>
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#594372]">
                    {activePresencialModule.periodLabel && (
                      <span className="inline-flex items-center gap-1 font-semibold text-[#42285E]">
                        <Calendar className="w-3.5 h-3.5 text-[#663399]" aria-hidden="true" />
                        {activePresencialModule.periodLabel}
                      </span>
                    )}
                    <span>
                      {activePresencialModule.lessons.length} misiones listas para revisión ·{' '}
                      {pendingWeeksForPresencial.length} pendientes (Semanas 6–{activePresencialModule.totalSessions ?? 13})
                    </span>
                  </div>
                  <p className="text-xs text-[#594372]">
                    Currículo compartido para grupos sabatinos, lunes/miércoles y martes/jueves. La aprobación pedagógica y la liberación por grupo son independientes.
                  </p>
                </div>

                <div
                  role="tablist"
                  aria-label="Nivel presencial Módulo 2"
                  className="inline-flex flex-wrap items-center gap-1.5 bg-[#FAF5FF] p-1.5 rounded-2xl border border-[#663399]/14 shrink-0"
                >
                  {presencialModules.map((mod) => {
                    const prog = (mod.program || 'honeybees') as AcademyProgram;
                    const isActive = (activePresencialModule.program || 'honeybees') === prog;
                    return (
                      <button
                        key={mod.id}
                        type="button"
                        role="tab"
                        aria-selected={isActive}
                        onClick={() => setSelectedPresencialProgram(prog)}
                        className={`min-h-[42px] px-3.5 py-2 rounded-xl font-display text-xs font-extrabold whitespace-nowrap transition-colors ${
                          isActive
                            ? 'bg-[#663399] text-white shadow-xs'
                            : 'text-[#594372] hover:text-[#2A1442]'
                        }`}
                      >
                        {PROGRAM_META[prog].label} · {mod.ageRange}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {activePresencialModule.lessons.map((lessonRef) => {
                  const prog = (activePresencialModule.program || 'honeybees') as AcademyProgram;
                  const modNum = activePresencialModule.moduleNumber ?? 2;
                  const isDraft = lessonRef.reviewStatus === 'draft_pending_review';
                  return (
                    <article
                      key={lessonRef.id}
                      className="rounded-2xl bg-[#FDFBF7] border border-[#663399]/16 p-4 flex flex-col justify-between gap-3.5"
                    >
                      <div className="space-y-2.5">
                        <div className="flex items-start justify-between gap-3">
                          <div className="space-y-1 min-w-0">
                            <p className="text-[11px] font-extrabold text-[#663399]">
                              Semana {lessonRef.week} · {PROGRAM_META[prog].label}
                            </p>
                            <h4 className="font-display text-base font-extrabold text-[#2A1442] leading-snug">
                              {lessonRef.title.replace(/^Misión\s+\d+:\s*/i, '')}
                            </h4>
                            <p className="text-[11px] font-semibold text-[#594372]">
                              {lessonRef.shortTitle}
                            </p>
                          </div>

                          {lessonRef.cardVisualType && (
                            <div className="w-16 h-16 rounded-xl bg-white border border-[#663399]/12 flex items-center justify-center shrink-0 overflow-hidden p-1">
                              <QuestionVisualCard
                                visualType={lessonRef.cardVisualType}
                                label={lessonRef.shortTitle}
                                size="sm"
                              />
                            </div>
                          )}
                        </div>

                        <div className="flex flex-wrap items-center justify-between gap-1 text-[10px] font-bold">
                          <span className="font-mono text-[#7E6B94]">{lessonRef.id}</span>
                          <span className={isDraft ? 'text-amber-700' : 'text-emerald-700'}>
                            {isDraft ? 'Pendiente de revisión' : 'Aprobada'}
                          </span>
                        </div>

                        <p className="text-xs text-[#594372] leading-relaxed">
                          {lessonRef.communicativeObjectiveEs || lessonRef.canDoEs}
                        </p>

                        <div className="text-[11px] font-semibold text-[#4B2273] bg-[#FAF5FF] border border-[#663399]/12 rounded-xl px-2.5 py-2 space-y-1">
                          <p className="text-[10px] font-extrabold text-[#663399] uppercase tracking-wide">
                            Chunks objetivo
                          </p>
                          <p>
                            {lessonRef.mainChunks?.length
                              ? lessonRef.mainChunks.join(' · ')
                              : lessonRef.targetStructure}
                          </p>
                        </div>

                        {lessonRef.validationNoteEs && (
                          <p className="text-[11px] font-semibold text-amber-900 bg-amber-50 border border-amber-200/80 rounded-xl px-2.5 py-1.5 flex items-start gap-1.5 leading-snug">
                            <AlertCircle className="w-3.5 h-3.5 text-amber-700 shrink-0 mt-0.5" aria-hidden="true" />
                            <span>{lessonRef.validationNoteEs}</span>
                          </p>
                        )}
                      </div>

                      <button
                        type="button"
                        onClick={() => {
                          if (onPreviewPresencialLesson) {
                            onPreviewPresencialLesson(
                              prog,
                              lessonRef,
                              activePresencialModule.title,
                              modNum,
                            );
                          } else {
                            onPreviewLesson(prog, modNum, lessonRef.week, 'presencial');
                          }
                        }}
                        className="w-full min-h-[44px] px-4 py-2 rounded-xl bg-[#663399] hover:bg-[#552882] text-white font-display text-xs font-extrabold inline-flex items-center justify-center gap-2 whitespace-nowrap transition-colors"
                      >
                        <Play className="w-3.5 h-3.5 fill-current text-[#FFD600]" aria-hidden="true" />
                        Previsualizar misión
                      </button>
                    </article>
                  );
                })}
              </div>

              {/* Pending Weeks 6–13 Roadmap Strip */}
              {pendingWeeksForPresencial.length > 0 && (
                <div className="rounded-2xl bg-[#FAF5FF]/70 border border-dashed border-[#663399]/22 p-4 space-y-2">
                  <p className="text-xs font-extrabold text-[#4B2273] inline-flex items-center gap-1.5">
                    <Lock className="w-3.5 h-3.5 text-[#663399]" aria-hidden="true" />
                    Semanas {pendingWeeksForPresencial[0]} a{' '}
                    {pendingWeeksForPresencial[pendingWeeksForPresencial.length - 1]} — Pendientes de desarrollo
                  </p>
                  <p className="text-xs text-[#594372]">
                    Estas semanas quedan reservadas dentro del módulo de 13 semanas (Noviembre 2026 – Febrero 2027) para desarrollarse después de revisar y validar las primeras 5 misiones con el equipo docente.
                  </p>
                </div>
              )}
            </>
          )}
        </section>
      )}

      {/* ROUTE B: Online LIVE Catalog (Unchanged existing lessons) */}
      {activeRouteTab === 'online' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="font-display text-lg font-extrabold text-[#2A1442] inline-flex items-center gap-2">
              <Globe className="w-5 h-5 text-[#663399]" aria-hidden="true" />
              Ruta Online LIVE
            </h3>
            <p className="text-xs font-semibold text-[#594372]">
              Secuencia independiente para grupos Online LIVE · Sin cambios sobre misiones existentes
            </p>
          </div>

          {onlineModules.length === 0 ? (
            <div className="bg-white rounded-3xl border border-[#663399]/14 p-8 text-center text-sm text-[#594372]">
              Todavía no hay lecciones Online LIVE cargadas para los niveles autorizados.
            </div>
          ) : (
            <div className="space-y-5">
              {onlineModules.map((mod) => {
                const prog = (mod.program || 'honeybees') as AcademyProgram;
                const modNum = mod.moduleNumber ?? 1;
                const progMeta = PROGRAM_META[prog];

                return (
                  <section
                    key={mod.id}
                    className="bg-white rounded-3xl border border-[#663399]/14 p-5 shadow-sm space-y-4"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#663399]/10">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-display text-sm font-extrabold text-[#2A1442]">
                          {progMeta.label} · {formatModuleLabel(modNum)}
                        </span>
                        <span className="text-xs font-semibold text-[#594372]">
                          Edades {mod.ageRange}
                        </span>
                      </div>
                      <span className="text-xs font-bold text-[#663399]">
                        {mod.lessons.length}{' '}
                        {mod.lessons.length === 1 ? 'misión cargada' : 'misiones cargadas'}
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
                                  Misión {String(lessonRef.week).padStart(2, '0')} · {lessonRef.level}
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
                              onClick={() =>
                                onPreviewLesson(prog, modNum, lessonRef.week, 'online')
                              }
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
      )}

      {/* ROUTE C: Clases Muestra Catalog (Unchanged existing lessons) */}
      {activeRouteTab === 'trial' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="font-display text-lg font-extrabold text-[#2A1442] inline-flex items-center gap-2">
              <BookOpen className="w-5 h-5 text-[#663399]" aria-hidden="true" />
              Ruta Clases Muestra
            </h3>
            <p className="text-xs font-semibold text-[#594372]">
              Misiones introductorias independientes para familias nuevas
            </p>
          </div>

          {trialModules.length === 0 ? (
            <div className="bg-white rounded-3xl border border-[#663399]/14 p-8 text-center text-sm text-[#594372]">
              Todavía no hay Clases Muestra cargadas para los niveles autorizados.
            </div>
          ) : (
            <div className="space-y-5">
              {trialModules.map((mod) => {
                const prog = (mod.program || 'honeybees') as AcademyProgram;
                const modNum = mod.moduleNumber ?? 0;
                const progMeta = PROGRAM_META[prog];

                return (
                  <section
                    key={mod.id}
                    className="bg-white rounded-3xl border border-[#FFD600]/70 p-5 shadow-sm space-y-4"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#663399]/10">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-display text-sm font-extrabold text-[#2A1442] inline-flex items-center gap-1.5">
                          <Sparkles className="w-4 h-4 text-[#663399]" aria-hidden="true" />
                          {progMeta.label} · {formatModuleLabel(modNum)}
                        </span>
                        <span className="text-xs font-semibold text-[#594372]">
                          Edades {mod.ageRange}
                        </span>
                      </div>
                      <span className="text-xs font-bold text-[#663399]">
                        {mod.lessons.length}{' '}
                        {mod.lessons.length === 1 ? 'clase muestra' : 'clases muestra'}
                      </span>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
                      {mod.lessons.map((lessonRef) => (
                        <article
                          key={lessonRef.id}
                          className="rounded-2xl bg-[#FDFBF7] border border-[#663399]/14 p-4 flex flex-col justify-between gap-3.5"
                        >
                          <div className="space-y-1.5">
                            <p className="text-[11px] font-extrabold text-[#663399]">
                              Clase Muestra {lessonRef.week} · {lessonRef.level}
                            </p>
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
                            onClick={() =>
                              onPreviewLesson(prog, modNum, lessonRef.week, 'online')
                            }
                            className="w-full min-h-[42px] px-4 py-2 rounded-xl bg-[#663399] hover:bg-[#552882] text-white font-display text-xs font-extrabold inline-flex items-center justify-center gap-2 transition-colors"
                          >
                            <Play className="w-3.5 h-3.5 fill-current text-[#FFD600]" aria-hidden="true" />
                            Ver clase muestra
                          </button>
                        </article>
                      ))}
                    </div>
                  </section>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

import { useMemo } from 'react';
import {
  Award,
  BookOpen,
  CheckCircle2,
  ClipboardCheck,
  Cloud,
  GraduationCap,
  Loader2,
  Lock,
  MessageSquareHeart,
  Play,
  Star,
} from 'lucide-react';
import {
  buildSessionChestRewardId,
  computeStudentRewardsSummary,
  getSessionRewardSticker,
  type EquippedAccessoryValue,
} from '../data/lessonRewards';
import { computeTotalStars, completedMapToKeys, mergeUniqueStrings } from '../services/studentProgressService';
import type { CurriculumLessonRef } from '../types/curriculum';
import {
  DEFAULT_TEACHER_NAME,
  formatModuleLabel,
  isTrialModule,
  PROGRAM_META,
  SESSION_NUMBERS,
  TRIAL_SESSION_NUMBERS,
  type AcademyProgram,
  type ClassGroupDoc,
  type StudentProgressDoc,
} from '../types/groups';
import {
  EVALUATION_CADENCE_META,
  RUBRIC_AREAS,
  RUBRIC_LEVEL_META,
  type StudentEvaluationDoc,
} from '../types/evaluations';
import type { StudentSubmissionDoc } from '../types/submissions';
import { HoneyBotMascot } from './HoneyBotMascot';
import { HoneyBeesTrialProgressView } from './HoneyBeesTrialProgressView';
import { NormalRewardsPanel } from './NormalRewardsPanel';
import { RoyalsTrialProgressView } from './RoyalsTrialProgressView';
import { TrialWhatsNextCard } from './TrialWhatsNextCard';

interface StudentProgressTabProps {
  studentName: string;
  activeGroup: ClassGroupDoc | null;
  program: AcademyProgram;
  moduleNumber: number;
  unlockedSessions: number[];
  completedSessions: number[];
  completedSessionsMap: Record<string, number[]>;
  gamesBadges: string[];
  claimedRewardIds?: string[];
  equippedAccessory?: EquippedAccessoryValue;
  onEquipAccessory?: (accessoryId: EquippedAccessoryValue) => void;
  lessonsBySession: Record<number, CurriculumLessonRef | undefined>;
  activeProgressDoc: StudentProgressDoc | null;
  mySubmissions: StudentSubmissionDoc[];
  myEvaluations?: StudentEvaluationDoc[];
  isCloudConnected: boolean;
  isTeacherPreview?: boolean;
  syncingCloud?: boolean;
  hasStartedMission?: boolean;
  onConnectGoogleForProgress?: () => Promise<void>;
  onSelectSessionToPractice: (sessionNumber: number) => void;
  onStartMissionFromProgress?: () => void;
}

function normalizeStudentNameForMatch(name: string): string {
  return (name || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}

function formatShortDate(ts: { toDate?: () => Date } | null | undefined): string {
  if (!ts || typeof ts.toDate !== 'function') return '';
  return ts.toDate().toLocaleDateString('es-MX', {
    day: 'numeric',
    month: 'short',
  });
}

export function StudentProgressTab({
  studentName,
  activeGroup,
  program,
  moduleNumber,
  unlockedSessions,
  completedSessions,
  completedSessionsMap,
  gamesBadges,
  claimedRewardIds = [],
  equippedAccessory = '',
  onEquipAccessory,
  lessonsBySession,
  activeProgressDoc,
  mySubmissions,
  myEvaluations = [],
  isCloudConnected,
  isTeacherPreview = false,
  syncingCloud = false,
  hasStartedMission = false,
  onConnectGoogleForProgress,
  onSelectSessionToPractice,
  onStartMissionFromProgress,
}: StudentProgressTabProps) {
  const progMeta = PROGRAM_META[program];
  const isTrial = isTrialModule(moduleNumber);
  const slotNumbers = isTrial ? TRIAL_SESSION_NUMBERS : SESSION_NUMBERS;
  const teacherName = activeGroup?.teacherName?.trim() || DEFAULT_TEACHER_NAME;

  // Filter submissions to this student (important when siblings share a parent Google account)
  const studentSubmissions = useMemo(() => {
    const cleanTarget = normalizeStudentNameForMatch(studentName);
    if (!cleanTarget) return mySubmissions;
    return mySubmissions.filter((sub) => {
      const subName = normalizeStudentNameForMatch(sub.studentName);
      if (!subName) return true;
      return subName === cleanTarget || subName.includes(cleanTarget) || cleanTarget.includes(subName);
    });
  }, [mySubmissions, studentName]);

  // Filter evaluations to this student (handles siblings sharing a parent Google account)
  const studentEvaluations = useMemo(() => {
    if (activeProgressDoc?.progressId) {
      const exact = myEvaluations.filter((ev) => ev.progressId === activeProgressDoc.progressId);
      if (exact.length > 0) return exact;
    }
    const cleanTarget = normalizeStudentNameForMatch(studentName);
    if (!cleanTarget) return myEvaluations;
    return myEvaluations.filter((ev) => {
      const evName = normalizeStudentNameForMatch(ev.studentName);
      return !evName || evName === cleanTarget || evName.includes(cleanTarget) || cleanTarget.includes(evName);
    });
  }, [myEvaluations, activeProgressDoc?.progressId, studentName]);

  // Latest submission per lessonId (prefers reviewed submission if multiple exist for same lesson)
  const latestSubmissionByLesson = useMemo(() => {
    const map: Record<string, StudentSubmissionDoc> = {};
    for (const sub of studentSubmissions) {
      const prev = map[sub.lessonId];
      if (!prev) {
        map[sub.lessonId] = sub;
      } else if (prev.teacherStatus !== 'reviewed' && sub.teacherStatus === 'reviewed') {
        map[sub.lessonId] = sub;
      }
    }
    return map;
  }, [studentSubmissions]);

  const lessonsInModule = useMemo(
    () => slotNumbers.map((num) => ({ num, ref: lessonsBySession[num] })),
    [slotNumbers, lessonsBySession],
  );

  const loadedLessonsCount = useMemo(
    () => lessonsInModule.filter((s) => Boolean(s.ref)).length,
    [lessonsInModule],
  );

  const completedInModuleCount = useMemo(
    () =>
      lessonsInModule.filter(({ num, ref }) => {
        if (completedSessions.includes(num)) return true;
        if (ref && latestSubmissionByLesson[ref.id]) return true;
        return false;
      }).length,
    [lessonsInModule, completedSessions, latestSubmissionByLesson],
  );

  const badgesInModuleCount = useMemo(
    () =>
      lessonsInModule.filter(({ ref }) => Boolean(ref && gamesBadges.includes(ref.id))).length,
    [lessonsInModule, gamesBadges],
  );

  const effectiveClaimedRewardIds = useMemo(
    () => mergeUniqueStrings(claimedRewardIds, activeProgressDoc?.claimedRewardIds || [], 40),
    [claimedRewardIds, activeProgressDoc?.claimedRewardIds],
  );

  const completedSessionKeys = useMemo(
    () => completedMapToKeys(completedSessionsMap),
    [completedSessionsMap],
  );

  const totalStars = useMemo(() => {
    const computed = computeTotalStars(
      completedSessionKeys,
      gamesBadges,
      effectiveClaimedRewardIds,
    );
    if (activeProgressDoc && typeof activeProgressDoc.totalStars === 'number') {
      return Math.max(activeProgressDoc.totalStars, computed);
    }
    return computed;
  }, [activeProgressDoc, completedSessionKeys, gamesBadges, effectiveClaimedRewardIds]);

  const rewardsSummary = useMemo(
    () =>
      computeStudentRewardsSummary({
        completedSessionKeys,
        gamesBadges,
        claimedRewardIds: effectiveClaimedRewardIds,
        totalStars,
        hasPerfectSubmission: studentSubmissions.some((s) => s.scorePercent >= 100),
      }),
    [completedSessionKeys, gamesBadges, effectiveClaimedRewardIds, totalStars, studentSubmissions],
  );

  const progressDenominator = Math.max(1, isTrial ? Math.max(1, loadedLessonsCount) : slotNumbers.length);
  const progressPercent = Math.min(100, Math.round((completedInModuleCount / progressDenominator) * 100));

  const generalTeacherComment = activeProgressDoc?.teacherComment?.trim() || '';
  const generalCommentDate = formatShortDate(activeProgressDoc?.teacherCommentUpdatedAt);

  const reviewedNotesCount = useMemo(
    () =>
      Object.values(latestSubmissionByLesson).filter(
        (sub) => sub.teacherStatus === 'reviewed' || Boolean(sub.teacherNote.trim()),
      ).length,
    [latestSubmissionByLesson],
  );

  if (program === 'royals' && isTrial) {
    return (
      <RoyalsTrialProgressView
        studentName={studentName}
        teacherName={teacherName}
        mission1Completed={completedInModuleCount > 0}
        hasGamesBadge={badgesInModuleCount > 0}
        hasStartedMission={hasStartedMission}
        totalStars={totalStars}
        isCloudConnected={isCloudConnected}
        isTeacherPreview={isTeacherPreview}
        syncingCloud={syncingCloud}
        generalTeacherComment={generalTeacherComment}
        generalCommentDate={generalCommentDate}
        reviewedNotesCount={reviewedNotesCount}
        onConnectGoogleForProgress={onConnectGoogleForProgress}
        onPracticeMission1={() => {
          if (onStartMissionFromProgress) {
            onStartMissionFromProgress();
          } else {
            onSelectSessionToPractice(1);
          }
        }}
      />
    );
  }

  if (program === 'honeybees' && isTrial) {
    return (
      <HoneyBeesTrialProgressView
        studentName={studentName}
        teacherName={teacherName}
        mission1Completed={completedInModuleCount > 0}
        hasGamesBadge={badgesInModuleCount > 0}
        hasStartedMission={hasStartedMission}
        totalStars={totalStars}
        isCloudConnected={isCloudConnected}
        isTeacherPreview={isTeacherPreview}
        syncingCloud={syncingCloud}
        generalTeacherComment={generalTeacherComment}
        generalCommentDate={generalCommentDate}
        reviewedNotesCount={reviewedNotesCount}
        onConnectGoogleForProgress={onConnectGoogleForProgress}
        onPracticeMission1={() => {
          if (onStartMissionFromProgress) {
            onStartMissionFromProgress();
          } else {
            onSelectSessionToPractice(1);
          }
        }}
      />
    );
  }

  return (
    <div className="space-y-4 sm:space-y-5">
      {/* 1. Student + Teacher Header Summary Card */}
      <div className="bg-white rounded-3xl border border-[#663399]/14 p-5 sm:p-7 shadow-sm space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3.5 min-w-0">
            <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-[#FFF7CC]/85 flex items-center justify-center p-1.5 shrink-0">
              <HoneyBotMascot mood="happy" size="sm" />
            </div>
            <div className="min-w-0 space-y-0.5">
              <p className="text-xs font-bold text-[#663399]">
                {progMeta.label} · {formatModuleLabel(moduleNumber)}
                {activeGroup ? ` · ${activeGroup.code}` : ''}
              </p>
              <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#2A1442] tracking-tight truncate">
                {studentName ? `Progreso de ${studentName}` : 'Mi Progreso'}
              </h1>
              <p className="text-xs sm:text-sm font-semibold text-[#594372] inline-flex items-center gap-1.5">
                <GraduationCap className="w-4 h-4 text-[#663399] shrink-0" aria-hidden="true" />
                <span>
                  Maestra: <strong className="text-[#2A1442]">{teacherName}</strong> · Happy English
                </span>
              </p>
            </div>
          </div>

          {/* 3 Compact Achievement Counters */}
          <div className="grid grid-cols-3 gap-2 sm:gap-2.5 shrink-0">
            <div className="rounded-2xl bg-[#FAF5FF] border border-[#663399]/14 px-3 py-2.5 text-center">
              <p className="font-display text-xl sm:text-2xl font-extrabold text-[#2A1442] tabular-nums leading-none">
                {completedInModuleCount}/{progressDenominator}
              </p>
              <p className="text-[11px] font-bold text-[#594372] mt-1">Logrados</p>
            </div>
            <div className="rounded-2xl bg-[#FFFDF2] border border-[#FFD600]/75 px-3 py-2.5 text-center">
              <p className="font-display text-xl sm:text-2xl font-extrabold text-[#2A1442] tabular-nums leading-none inline-flex items-center justify-center gap-1">
                <Award className="w-4 h-4 text-[#D9A700]" aria-hidden="true" />
                {badgesInModuleCount}
              </p>
              <p className="text-[11px] font-bold text-[#594372] mt-1">Insignias</p>
            </div>
            <div className="rounded-2xl bg-[#FFFDF2] border border-[#FFD600]/75 px-3 py-2.5 text-center">
              <p className="font-display text-xl sm:text-2xl font-extrabold text-[#2A1442] tabular-nums leading-none inline-flex items-center justify-center gap-1">
                <Star className="w-4 h-4 text-[#D9A700] fill-[#FFD600]" aria-hidden="true" />
                {totalStars}
              </p>
              <p className="text-[11px] font-bold text-[#594372] mt-1">Estrellas</p>
            </div>
          </div>
        </div>

        {/* Module Progress Bar */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-xs font-bold text-[#594372]">
            <span>Avance en {formatModuleLabel(moduleNumber)}</span>
            <span className="text-[#663399] tabular-nums">{progressPercent}%</span>
          </div>
          <div className="w-full h-3 rounded-full bg-[#EFE7F7] overflow-hidden">
            <div
              className="h-full rounded-full bg-gradient-to-r from-[#663399] to-[#8C52CC] transition-[width] duration-500"
              style={{ width: `${Math.max(progressPercent > 0 ? 8 : 0, progressPercent)}%` }}
            />
          </div>
        </div>
      </div>

      {/* 1.5 Normal-Lesson Rewards Center (Level Ladder, Benny Wardrobe & Milestone Medals) */}
      {!isTrial && (
        <NormalRewardsPanel
          rewards={rewardsSummary}
          equippedAccessory={equippedAccessory}
          onEquipAccessory={(nextId) => onEquipAccessory?.(nextId)}
        />
      )}

      {/* 2. Teacher Feedback & Comments Box */}
      <div className="bg-white rounded-3xl border border-[#663399]/14 p-5 sm:p-6 shadow-sm space-y-3">
        <div className="flex items-center justify-between gap-2">
          <h2 className="font-display text-lg font-extrabold text-[#2A1442] inline-flex items-center gap-2">
            <MessageSquareHeart className="w-5 h-5 text-[#663399] shrink-0" aria-hidden="true" />
            Comentarios de {teacherName}
          </h2>
          {generalCommentDate && (
            <span className="text-[11px] font-semibold text-[#594372]">
              Actualizado: {generalCommentDate}
            </span>
          )}
        </div>

        {!isCloudConnected && !isTeacherPreview ? (
          <div className="rounded-2xl bg-[#FFFDF2] border border-[#FFD600]/80 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="space-y-0.5">
              <p className="text-sm font-bold text-[#2A1442]">
                Conecta tu cuenta de Google para recibir los comentarios de {teacherName}
              </p>
              <p className="text-xs text-[#594372] leading-relaxed">
                Ahora mismo tu progreso se guarda solo en este celular. Al conectar Google no perderás nada y podrás ver aquí las notas y calificaciones de tu maestra.
              </p>
            </div>
            {onConnectGoogleForProgress && (
              <button
                type="button"
                disabled={syncingCloud}
                onClick={() => void onConnectGoogleForProgress()}
                className="min-h-[44px] px-4 py-2.5 rounded-xl bg-[#663399] hover:bg-[#552882] disabled:opacity-60 text-white text-xs font-extrabold inline-flex items-center justify-center gap-2 whitespace-nowrap shrink-0 transition-colors"
              >
                {syncingCloud ? (
                  <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                ) : (
                  <Cloud className="w-4 h-4 text-[#FFD600]" aria-hidden="true" />
                )}
                {syncingCloud ? 'Conectando…' : 'Conectar Google'}
              </button>
            )}
          </div>
        ) : generalTeacherComment ? (
          <div className="rounded-2xl bg-[#FFFDF2] border border-[#FFD600]/80 p-4 space-y-1.5">
            <p className="text-sm sm:text-base font-semibold text-[#2A1442] leading-relaxed whitespace-pre-line">
              “{generalTeacherComment}”
            </p>
            <p className="text-xs font-bold text-[#663399]">— {teacherName}, Happy English</p>
          </div>
        ) : (
          <div className="rounded-2xl bg-[#FAF5FF] border border-[#663399]/12 p-4 text-xs sm:text-sm text-[#594372] leading-relaxed">
            {reviewedNotesCount > 0 ? (
              <p>
                {teacherName} ya revisó{' '}
                <strong className="text-[#2A1442]">
                  {reviewedNotesCount} {reviewedNotesCount === 1 ? 'tema' : 'temas'}
                </strong>
                . Puedes leer sus notas directamente en cada tema aquí abajo.
              </p>
            ) : (
              <p>
                Cuando {teacherName} te deje un mensaje o revise tus audios en Happy English, aparecerá aquí automáticamente.
              </p>
            )}
          </div>
        )}
      </div>

      {/* 2.5 Periodic Teacher Evaluations (Weekly / Biweekly / Monthly / On-demand) */}
      {studentEvaluations.length > 0 && (
        <div className="bg-white rounded-3xl border border-[#663399]/14 p-5 sm:p-6 shadow-sm space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-display text-lg font-extrabold text-[#2A1442] inline-flex items-center gap-2">
              <ClipboardCheck className="w-5 h-5 text-[#663399] shrink-0" aria-hidden="true" />
              Evaluaciones de {teacherName}
            </h2>
            <span className="text-xs font-bold text-[#663399]">
              {studentEvaluations.length}{' '}
              {studentEvaluations.length === 1 ? 'reporte' : 'reportes'}
            </span>
          </div>

          <div className="space-y-3.5">
            {studentEvaluations.map((ev) => {
              const evalDate = formatShortDate(ev.createdAt);
              const canJumpRecommended =
                ev.recommendedSession > 0 &&
                (isTeacherPreview || unlockedSessions.includes(ev.recommendedSession));
              return (
                <article
                  key={ev.evaluationId}
                  className="rounded-2xl bg-[#FDFBF7] border border-[#663399]/16 p-4 space-y-3"
                >
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div className="space-y-0.5">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="px-2 py-0.5 rounded-lg bg-[#FFF7CC] text-[#7A5E00] text-[11px] font-extrabold">
                          {EVALUATION_CADENCE_META[ev.cadence].shortEs}
                        </span>
                        {evalDate && (
                          <span className="text-[11px] font-semibold text-[#594372]">
                            {evalDate}
                          </span>
                        )}
                      </div>
                      <h3 className="font-display text-base font-extrabold text-[#2A1442]">
                        {ev.periodLabel}
                      </h3>
                    </div>

                    {ev.overallScore > 0 && (
                      <span className="px-3 py-1 rounded-xl bg-[#FAF5FF] border border-[#663399]/18 font-display text-sm font-extrabold text-[#663399] tabular-nums">
                        {ev.overallScore}%
                      </span>
                    )}
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    {RUBRIC_AREAS.map((area) => {
                      const meta = RUBRIC_LEVEL_META[ev[area.key]];
                      return (
                        <div
                          key={area.key}
                          className="rounded-xl bg-white border border-[#663399]/10 px-3 py-2 flex flex-col gap-1"
                        >
                          <span className="text-[11px] font-semibold text-[#594372] leading-tight">
                            {area.labelEs}
                          </span>
                          <span
                            className={`self-start px-2 py-0.5 rounded-md text-[11px] font-extrabold ${meta.badgeBg} ${meta.badgeText}`}
                          >
                            {meta.labelEs}
                          </span>
                        </div>
                      );
                    })}
                  </div>

                  {(ev.highlightNote || ev.homePracticeNote) && (
                    <div className="rounded-xl bg-[#FFFDF2] border border-[#FFD600]/70 p-3 space-y-1.5 text-xs sm:text-sm text-[#42285E]">
                      {ev.highlightNote && (
                        <p>
                          <strong className="text-[#2A1442]">Logro destacado:</strong>{' '}
                          {ev.highlightNote}
                        </p>
                      )}
                      {ev.homePracticeNote && (
                        <p>
                          <strong className="text-[#2A1442]">Para reforzar en casa:</strong>{' '}
                          {ev.homePracticeNote}
                        </p>
                      )}
                    </div>
                  )}

                  {canJumpRecommended && (
                    <button
                      type="button"
                      onClick={() => onSelectSessionToPractice(ev.recommendedSession)}
                      className="min-h-[40px] px-4 py-2 rounded-xl bg-[#663399] hover:bg-[#552882] text-white font-display text-xs font-extrabold inline-flex items-center gap-1.5 transition-colors"
                    >
                      <Play className="w-3.5 h-3.5 fill-current text-[#FFD600]" aria-hidden="true" />
                      Practicar Misión {String(ev.recommendedSession).padStart(2, '0')}
                    </button>
                  )}
                </article>
              );
            })}
          </div>
        </div>
      )}

      {/* 3. Topic-by-Topic Learning Achievements ("Tema 1 logrado · I am ... (happy, sad, angry, sleepy)") */}
      <div className="bg-white rounded-3xl border border-[#663399]/14 p-5 sm:p-6 shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
          <h2 className="font-display text-lg font-extrabold text-[#2A1442] inline-flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-[#663399] shrink-0" aria-hidden="true" />
            Temas y lo que ya sabe decir
          </h2>
          <p className="text-xs text-[#594372]">
            Toca cualquier tema disponible para practicar o repasar
          </p>
        </div>

        <div className="space-y-3">
          {lessonsInModule.map(({ num, ref }) => {
            const unlocked = isTeacherPreview || unlockedSessions.includes(num);
            const submission = ref ? latestSubmissionByLesson[ref.id] : undefined;
            const completed = completedSessions.includes(num) || Boolean(submission);
            const hasBadge = Boolean(ref && gamesBadges.includes(ref.id));
            const topicLabel = isTrial ? `Tema Muestra ${num}` : `Tema ${num}`;

            // Compact muted row for future topics without curriculum content yet
            // On Trial Classes, hide empty placeholder slots so parents see the crisp "Lo que viene" roadmap instead
            if (!ref) {
              if (isTrial) return null;
              return (
                <div
                  key={num}
                  className="rounded-2xl bg-[#FAF9FC] border border-[#663399]/10 px-4 py-3 flex items-center justify-between gap-3 text-xs text-[#7E6B94]"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span className="w-7 h-7 rounded-lg bg-[#EFEBF5] text-[#7E6B94] flex items-center justify-center shrink-0">
                      <Lock className="w-3.5 h-3.5" aria-hidden="true" />
                    </span>
                    <span className="font-bold truncate">
                      {topicLabel} · Próximamente
                    </span>
                  </div>
                  <span className="text-[11px] font-semibold shrink-0">
                    {unlocked ? 'En preparación' : 'Bloqueado'}
                  </span>
                </div>
              );
            }

            const vocabList = ref.vocabulary && ref.vocabulary.length > 0 ? ref.vocabulary : [];
            const vocabInline = vocabList.length > 0 ? `(${vocabList.join(', ')})` : '';
            const statusText = completed
              ? `${topicLabel} logrado`
              : hasBadge
                ? `${topicLabel} · Juegos completos`
                : unlocked
                  ? `${topicLabel} · Disponible`
                  : `${topicLabel} · Bloqueado`;

            return (
              <article
                key={ref.id}
                className={`rounded-2xl border p-4 sm:p-5 space-y-3 transition-colors ${
                  completed
                    ? 'bg-emerald-50/50 border-emerald-200'
                    : hasBadge
                      ? 'bg-[#FFFDF2] border-[#FFD600]/80'
                      : unlocked
                        ? 'bg-[#FDFBF7] border-[#663399]/18'
                        : 'bg-[#FAF9FC] border-[#663399]/10 opacity-80'
                }`}
              >
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                  <div className="space-y-1.5 min-w-0">
                    {/* Status Row */}
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-lg text-xs font-extrabold ${
                          completed
                            ? 'bg-emerald-100 text-emerald-900'
                            : hasBadge
                              ? 'bg-[#FFD600] text-[#2A1442]'
                              : unlocked
                                ? 'bg-[#EFE4FA] text-[#663399]'
                                : 'bg-gray-100 text-gray-500'
                        }`}
                      >
                        {completed ? (
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-700" aria-hidden="true" />
                        ) : hasBadge ? (
                          <Award className="w-3.5 h-3.5 text-[#2A1442]" aria-hidden="true" />
                        ) : unlocked ? (
                          <Play className="w-3 h-3 fill-current" aria-hidden="true" />
                        ) : (
                          <Lock className="w-3 h-3" aria-hidden="true" />
                        )}
                        {statusText}
                      </span>

                      {hasBadge && completed && (
                        <span className="text-[11px] font-bold text-[#7A5E00] inline-flex items-center gap-1">
                          <Award className="w-3.5 h-3.5 text-[#D9A700]" aria-hidden="true" />
                          Insignia de juegos
                        </span>
                      )}

                      {!isTrial &&
                        effectiveClaimedRewardIds.includes(
                          buildSessionChestRewardId(program, moduleNumber, num),
                        ) && (
                          <span className="text-[11px] font-bold text-[#663399] inline-flex items-center gap-1">
                            <Star className="w-3.5 h-3.5 text-[#D9A700] fill-[#FFD600]" aria-hidden="true" />
                            Sello: {getSessionRewardSticker(num).titleEs}
                          </span>
                        )}

                      {submission && (
                        <span className="text-[11px] font-extrabold text-[#663399] tabular-nums">
                          · Voz: {submission.scorePercent}%
                        </span>
                      )}
                    </div>

                    {/* Clear Target Structure & Vocabulary Example */}
                    <div className="space-y-0.5">
                      <h3 className="font-display text-base sm:text-lg font-extrabold text-[#2A1442] leading-snug">
                        {ref.targetStructure ? (
                          <>
                            <span>{ref.targetStructure}</span>{' '}
                            {vocabInline && (
                              <span className="font-sans text-sm sm:text-base font-semibold text-[#594372]">
                                {vocabInline}
                              </span>
                            )}
                          </>
                        ) : (
                          ref.shortTitle
                        )}
                      </h3>
                      {ref.canDoEs && (
                        <p className="text-xs sm:text-sm text-[#594372] leading-relaxed">
                          {ref.canDoEs}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Quick Practice / Review Button */}
                  {unlocked && (
                    <button
                      type="button"
                      onClick={() => onSelectSessionToPractice(num)}
                      className={`min-h-[42px] px-4 py-2 rounded-xl font-display text-xs sm:text-sm font-extrabold inline-flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0 transition-colors ${
                        completed
                          ? 'bg-white border border-emerald-300 text-emerald-900 hover:bg-emerald-50'
                          : 'bg-[#663399] hover:bg-[#552882] text-white'
                      }`}
                    >
                      <Play className="w-3.5 h-3.5 fill-current" aria-hidden="true" />
                      {completed ? 'Repasar' : 'Practicar'}
                    </button>
                  )}
                </div>

                {/* Per-lesson Teacher Comment & Review Status (automatically pulled from Calificaciones y Audios) */}
                {submission && (submission.teacherStatus === 'reviewed' || submission.teacherNote.trim()) && (
                  <div className="rounded-xl bg-white border border-[#663399]/16 px-3.5 py-2.5 space-y-1">
                    <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-bold">
                      <span className="text-[#663399] inline-flex items-center gap-1">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" aria-hidden="true" />
                        Revisado por {teacherName}
                      </span>
                      {submission.updatedAt && (
                        <span className="text-[#7E6B94] font-semibold">
                          {formatShortDate(submission.updatedAt)}
                        </span>
                      )}
                    </div>
                    {submission.teacherNote.trim() && (
                      <p className="text-xs sm:text-sm font-medium text-[#2A1442] leading-relaxed">
                        “{submission.teacherNote.trim()}”
                      </p>
                    )}
                  </div>
                )}
              </article>
            );
          })}
        </div>
      </div>

      {/* 4. Exclusive Trial-Class "Lo que viene" Roadmap inside Mi Progreso */}
      {isTrial && (
        <TrialWhatsNextCard
          program={program}
          studentName={studentName}
          teacherName={teacherName}
          completedTrialLesson={completedInModuleCount > 0}
        />
      )}
    </div>
  );
}

import { useMemo, useState } from 'react';
import type { User } from 'firebase/auth';
import {
  ArrowRight,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  CloudUpload,
  Loader2,
  LogIn,
  Mic,
  RotateCcw,
  Star,
  TrendingUp,
  Trophy,
} from 'lucide-react';
import type {
  BennyAccessoryId,
  EquippedAccessoryValue,
  EvaluatedAccessory,
} from '../data/lessonRewards';
import { signInWithGoogle } from '../firebase';
import { submitSessionToTeacher } from '../services/submissionsService';
import type { Lesson, RoutineCard } from '../types/curriculum';
import { DEFAULT_TEACHER_NAME, type AcademyProgram } from '../types/groups';
import type { SessionAnswerCapture } from '../types/submissions';
import { ActionIllustration } from './ActionIllustration';
import type { AgreedMissionPlan } from './AskBennyStage';
import { HoneyBotMascot } from './HoneyBotMascot';
import { LessonRewardChestCard } from './LessonRewardChestCard';
import { MissionFinaleShowcase } from './MissionFinaleShowcase';
import { RoyalsTrialCelebration } from './RoyalsTrialCelebration';
import { TrialWhatsNextCard } from './TrialWhatsNextCard';

interface CompletionScreenProps {
  lesson: Lesson;
  program: AcademyProgram;
  isTrial?: boolean;
  sessionNumber?: number;
  teacherName?: string;
  completedCount: number;
  totalStars?: number;
  totalStarsBeforeClaim?: number;
  chestAlreadyClaimed?: boolean;
  perfectBonusAvailable?: boolean;
  newlyUnlockedAccessory?: EvaluatedAccessory | null;
  equippedAccessory?: EquippedAccessoryValue;
  onClaimChest?: () => void;
  onEquipAccessory?: (accessoryId: BennyAccessoryId) => void;
  orderedRoutineCards?: RoutineCard[];
  agreedPlan?: AgreedMissionPlan | null;
  sessionCaptures: Record<string, SessionAnswerCapture>;
  user: User | null;
  defaultStudentName?: string;
  defaultGroupName?: string;
  groupCode?: string;
  assignedTeacherUids?: string[];
  onPlayAgain: () => void;
  onPlayCelebration: () => void;
  onGoHome: () => void;
  onGoToProgress: () => void;
}

export function CompletionScreen({
  lesson,
  program,
  isTrial = false,
  sessionNumber = 1,
  teacherName = DEFAULT_TEACHER_NAME,
  completedCount,
  totalStars = 0,
  totalStarsBeforeClaim,
  chestAlreadyClaimed = false,
  perfectBonusAvailable = false,
  newlyUnlockedAccessory = null,
  equippedAccessory = '',
  onClaimChest,
  onEquipAccessory,
  orderedRoutineCards = [],
  agreedPlan = null,
  sessionCaptures,
  user,
  defaultStudentName = '',
  defaultGroupName = '',
  groupCode = '',
  assignedTeacherUids = [],
  onPlayAgain,
  onPlayCelebration,
  onGoHome,
  onGoToProgress,
}: CompletionScreenProps) {
  const [studentName, setStudentName] = useState(defaultStudentName);
  const [groupName, setGroupName] = useState(defaultGroupName);
  const [includeAudio, setIncludeAudio] = useState(true);
  const [parentConsent, setParentConsent] = useState(false);
  const [showAudioPreview, setShowAudioPreview] = useState(isTrial);

  const [signingIn, setSigningIn] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const recordedClips = useMemo(() => {
    const base = lesson.questions
      .map((q, idx) => ({
        question: q,
        order: idx + 1,
        capture: sessionCaptures[q.id],
      }))
      .filter((entry) => Boolean(entry.capture?.audioDataUrl));

    const askCapture = sessionCaptures['ask_benny'];
    if (lesson.askBenny && askCapture?.audioDataUrl) {
      base.push({
        question: {
          id: 'ask_benny',
          order: lesson.questions.length + 1,
          visualType: lesson.askBenny.visualType,
          promptText: `Ask Benny: ${lesson.askBenny.targetQuestionText}`,
          promptAudioId: lesson.askBenny.targetQuestionAudioId,
          exampleText: lesson.askBenny.targetQuestionText,
          exampleAudioId: lesson.askBenny.targetQuestionAudioId,
          parentTipEs: '',
          quickChoices: [],
          rules: [],
        },
        order: lesson.questions.length + 1,
        capture: askCapture,
      });
    }
    return base;
  }, [lesson.askBenny, lesson.questions, sessionCaptures]);

  const audioClipCount = recordedClips.length;
  const scorePercent = Math.round(
    (completedCount / Math.max(1, lesson.questions.length)) * 100,
  );

  const handleParentSignIn = async () => {
    setSigningIn(true);
    setErrorMsg(null);
    try {
      await signInWithGoogle();
    } catch {
      setErrorMsg('No se pudo iniciar sesión con Google. Inténtalo de nuevo.');
    } finally {
      setSigningIn(false);
    }
  };

  const handleSaveSubmission = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (!studentName.trim()) {
      setErrorMsg('Por favor escribe el nombre o apodo del alumno.');
      return;
    }
    if (!parentConsent) {
      setErrorMsg('Marca la casilla de autorización de mamá/papá antes de guardar.');
      return;
    }

    setSubmitting(true);
    await new Promise<void>((resolve) => {
      requestAnimationFrame(() => resolve());
    });
    try {
      await submitSessionToTeacher({
        lesson,
        studentName,
        groupName,
        groupCode,
        assignedTeacherUids,
        includeAudio,
        parentConsent,
        capturesByQuestionId: sessionCaptures,
      });
      setSubmitted(true);
    } catch (err) {
      setErrorMsg(
        err instanceof Error && !err.message.startsWith('{')
          ? err.message
          : 'No pudimos guardar la práctica en la nube. Verifica tu conexión e inténtalo de nuevo.',
      );
    } finally {
      setSubmitting(false);
    }
  };

  if ((program === 'royals' || program === 'honeybees') && isTrial) {
    return (
      <RoyalsTrialCelebration
        lesson={lesson}
        program={program}
        studentName={defaultStudentName}
        completedCount={completedCount}
        totalStars={totalStars}
        sessionCaptures={sessionCaptures}
        onGoToProgress={onGoToProgress}
        onPlayAgain={onPlayAgain}
        onPlayCelebration={onPlayCelebration}
      />
    );
  }

  return (
    <section className="w-full max-w-4xl mx-auto px-4 sm:px-6 py-6 sm:py-10 space-y-6">
      {/* 1. Celebration Card — Single Dominant Primary Action */}
      <div className="bg-white rounded-3xl border border-[#663399]/15 p-7 sm:p-10 text-center shadow-sm flex flex-col items-center gap-5">
        <div className="w-44 h-44 sm:w-52 sm:h-52 rounded-full bg-[#FFF7CC]/85 flex items-center justify-center p-2">
          <HoneyBotMascot mood="celebrating" size="lg" />
        </div>

        <div className="flex items-center justify-center gap-2" aria-hidden="true">
          {Array.from({ length: Math.min(7, Math.max(3, lesson.questions.length)) }).map((_, i) => (
            <Star
              key={i}
              className={`w-7 h-7 sm:w-8 sm:h-8 ${
                i < completedCount
                  ? 'text-[#FFD600] fill-[#FFD600]'
                  : 'text-[#FFD600]/45 fill-[#FFD600]/30'
              }`}
            />
          ))}
        </div>

        <div className="space-y-2 max-w-lg">
          <p className="text-xs sm:text-sm font-semibold text-[#663399]">
            {lesson.title}
            {isTrial ? ' · Clase Muestra completada' : ''}
          </p>
          <h2 className="font-display text-3xl sm:text-4xl font-extrabold text-[#2A1442] text-balance">
            Amazing Job! · ¡Lo lograste!
          </h2>
          <p className="text-base text-[#594372]">{lesson.completionText}</p>
          <p className="text-sm font-bold text-[#663399] tabular-nums pt-1">
            {completedCount} / {lesson.questions.length} completed · completadas ({scorePercent}%)
          </p>
        </div>

        {/* Dynamic Week 5 Mission Finale (Custom Party / Agreed Hangout Plan / Discovered Workshop Toys) */}
        <MissionFinaleShowcase
          lesson={lesson}
          orderedRoutineCards={orderedRoutineCards}
          agreedPlan={agreedPlan}
          sessionCaptures={sessionCaptures}
        />

        {/* Intuitive Primary CTA: For Trial -> Jump straight to Mi Progreso; For Regular -> Play Again */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3 w-full sm:w-auto pt-1">
          {isTrial ? (
            <button
              type="button"
              onClick={onGoToProgress}
              className="min-h-[58px] px-7 py-3 rounded-2xl bg-[#663399] hover:bg-[#552882] active:scale-[0.98] text-white font-display text-lg font-bold shadow-lg shadow-[#663399]/25 inline-flex items-center justify-center gap-2.5 transition-all whitespace-nowrap shrink-0"
            >
              <TrendingUp className="w-5 h-5 text-[#FFD600]" aria-hidden="true" />
              <span>Ver Mi Progreso y lo que viene</span>
              <ArrowRight className="w-5 h-5" aria-hidden="true" />
            </button>
          ) : (
            <button
              type="button"
              onClick={onPlayAgain}
              className="min-h-[58px] px-7 py-3 rounded-2xl bg-[#663399] hover:bg-[#552882] active:scale-[0.98] text-white font-display text-lg font-bold shadow-lg shadow-[#663399]/25 inline-flex items-center justify-center gap-2.5 transition-all whitespace-nowrap shrink-0"
            >
              <RotateCcw className="w-5 h-5" aria-hidden="true" />
              <span>Play again · Volver a jugar</span>
            </button>
          )}

          <button
            type="button"
            onClick={onPlayCelebration}
            className="min-h-[58px] pl-2.5 pr-6 py-2 rounded-2xl bg-[#FFD600] hover:bg-[#F2CA00] border border-[#E6BE00] active:scale-[0.98] text-[#2A1442] font-display text-base font-extrabold inline-flex items-center justify-center gap-2.5 transition-all whitespace-nowrap shrink-0"
          >
            <ActionIllustration kind="listen" size="sm" />
            <span>Listen · Escuchar</span>
          </button>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-4">
          {isTrial ? (
            <button
              type="button"
              onClick={onPlayAgain}
              className="text-sm font-semibold text-[#663399] hover:text-[#4B2273] underline underline-offset-4 min-h-[44px] px-3 inline-flex items-center gap-1.5"
            >
              <RotateCcw className="w-4 h-4" aria-hidden="true" />
              Volver a practicar
            </button>
          ) : (
            <button
              type="button"
              onClick={onGoToProgress}
              className="text-sm font-semibold text-[#663399] hover:text-[#4B2273] underline underline-offset-4 min-h-[44px] px-3 inline-flex items-center gap-1.5"
            >
              <Trophy className="w-4 h-4 text-[#D9A700]" aria-hidden="true" />
              Ver mis premios · Mi Progreso
            </button>
          )}
          <button
            type="button"
            onClick={onGoHome}
            className="text-sm font-semibold text-[#594372] hover:text-[#2A1442] underline underline-offset-4 min-h-[44px] px-3"
          >
            Home · Ir al inicio
          </button>
        </div>
      </div>

      {/* 1.5 Normal-Lesson Interactive Reward Chest (never shown on Trial classes) */}
      {!isTrial && onClaimChest && (
        <LessonRewardChestCard
          sessionNumber={sessionNumber}
          lessonTitle={lesson.title}
          scorePercent={scorePercent}
          chestAlreadyClaimed={chestAlreadyClaimed}
          perfectBonusAvailable={perfectBonusAvailable}
          totalStarsBeforeClaim={totalStarsBeforeClaim ?? totalStars}
          totalStarsCurrent={totalStars}
          newlyUnlockedAccessory={newlyUnlockedAccessory}
          equippedAccessory={equippedAccessory}
          onClaimChest={onClaimChest}
          onEquipAccessory={(accessoryId) => onEquipAccessory?.(accessoryId)}
          onGoToRewards={onGoToProgress}
        />
      )}

      {/* 2. Save Practice & Audios Card — Trial saves to "Mi Progreso"; Regular sends to Teacher */}
      <div className="bg-white rounded-3xl border border-[#663399]/18 p-6 sm:p-8 shadow-sm space-y-5">
        <div className="flex items-start gap-3.5">
          {isTrial ? (
            <span className="w-12 h-12 rounded-2xl bg-[#FAF5FF] border border-[#663399]/15 text-[#663399] flex items-center justify-center shrink-0">
              <TrendingUp className="w-6 h-6" aria-hidden="true" />
            </span>
          ) : (
            <ActionIllustration kind="send_teacher" size="md" />
          )}
          <div className="space-y-1">
            <h3 className="font-display text-xl font-extrabold text-[#2A1442]">
              {isTrial
                ? 'Guardar esta práctica y audios en Mi Progreso'
                : 'Enviar resultado y audios a la maestra'}
            </h3>
            <p className="text-xs sm:text-sm text-[#594372] leading-relaxed">
              {isTrial
                ? `Guarda el avance (${completedCount}/${lesson.questions.length})${audioClipCount > 0 ? ` y los ${audioClipCount} audios grabados` : ''} en la pestaña Mi Progreso para ver su historial y recibir un comentario de bienvenida de ${teacherName}.`
                : `Envía la calificación (${completedCount}/${lesson.questions.length}) y los ${audioClipCount} audios grabados al Panel privado de tu maestra de Happy English.`}
            </p>
          </div>
        </div>

        {/* Parent & Child Audio Preview (expanded by default on Trial so parents hear their child right away!) */}
        {audioClipCount > 0 && (
          <div className="rounded-2xl bg-[#FDFBF7] border border-[#663399]/14 overflow-hidden">
            <button
              type="button"
              onClick={() => setShowAudioPreview((prev) => !prev)}
              className="w-full min-h-[56px] px-4 py-2.5 flex items-center justify-between gap-2 text-left hover:bg-[#FAF5FF] transition-colors"
            >
              <span className="font-display text-xs sm:text-sm font-bold text-[#663399] inline-flex items-center gap-2.5">
                <ActionIllustration kind="my_voice" size="sm" />
                <span>
                  {isTrial
                    ? `Escucha los ${audioClipCount} audios que grabó hoy`
                    : `Escuchar tus ${audioClipCount} audios grabados antes de enviar`}
                </span>
              </span>
              {showAudioPreview ? (
                <ChevronUp className="w-4 h-4 text-[#663399] shrink-0" aria-hidden="true" />
              ) : (
                <ChevronDown className="w-4 h-4 text-[#663399] shrink-0" aria-hidden="true" />
              )}
            </button>

            {showAudioPreview && (
              <div className="px-4 pb-4 pt-1 space-y-2.5 border-t border-[#663399]/10">
                {recordedClips.map(({ question, order, capture }) => (
                  <div
                    key={question.id}
                    className="rounded-xl bg-white border border-[#663399]/12 p-3 space-y-2"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-xs font-bold text-[#2A1442]">
                        {order}. {question.promptText}
                      </p>
                      <span className="text-[11px] font-semibold text-[#594372] tabular-nums shrink-0">
                        {capture.audioDurationSec}s
                      </span>
                    </div>
                    <audio
                      controls
                      preload="none"
                      src={capture.audioDataUrl}
                      className="w-full h-9"
                    />
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {submitted ? (
          <div className="rounded-2xl bg-emerald-50 border border-emerald-200 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-start gap-3">
              <CheckCircle2 className="w-6 h-6 text-emerald-700 shrink-0 mt-0.5" aria-hidden="true" />
              <div className="space-y-1">
                <p className="font-display font-bold text-base text-emerald-900">
                  {isTrial
                    ? '¡Listo! Ya quedó guardado en Mi Progreso'
                    : '¡Enviado a tu maestra de Happy English!'}
                </p>
                <p className="text-xs text-emerald-800 leading-relaxed">
                  {isTrial
                    ? `El resultado de ${studentName} (${completedCount}/${lesson.questions.length})${includeAudio && audioClipCount > 0 ? ` y sus ${audioClipCount} audios` : ''} ya están en Mi Progreso y ${teacherName} podrá dejarle su comentario de bienvenida.`
                    : `La calificación de ${studentName} (${completedCount}/${lesson.questions.length})${includeAudio && audioClipCount > 0 ? ` y ${audioClipCount} audios` : ''} ya están disponibles de forma privada en el Panel de Maestra.`}
                </p>
              </div>
            </div>

            {isTrial && (
              <button
                type="button"
                onClick={onGoToProgress}
                className="min-h-[46px] px-5 py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-display text-sm font-extrabold inline-flex items-center justify-center gap-2 whitespace-nowrap shrink-0 transition-colors"
              >
                <span>Ir a Mi Progreso</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
            )}
          </div>
        ) : !user ? (
          <div className="rounded-2xl bg-[#FAF5FF] border border-[#663399]/14 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <p className="text-sm font-bold text-[#2A1442]">
                {isTrial
                  ? 'Conecta tu cuenta de Google para guardarlo en Mi Progreso'
                  : 'Verificación de mamá o papá requerida'}
              </p>
              <p className="text-xs text-[#594372] leading-relaxed">
                {isTrial
                  ? 'Así podrás consultar su progreso y los comentarios de su maestra desde cualquier dispositivo (100% privado).'
                  : 'Para proteger la privacidad infantil, inicia sesión con una cuenta de Google antes de enviar la práctica a la maestra.'}
              </p>
            </div>
            <button
              type="button"
              onClick={handleParentSignIn}
              disabled={signingIn}
              className="min-h-[48px] px-5 py-3 rounded-xl bg-[#663399] hover:bg-[#552882] disabled:opacity-60 text-white text-sm font-bold inline-flex items-center justify-center gap-2 whitespace-nowrap shrink-0 transition-colors"
            >
              {signingIn ? (
                <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
              ) : (
                <LogIn className="w-4 h-4" aria-hidden="true" />
              )}
              <span>Entrar con Google</span>
            </button>
          </div>
        ) : (
          <form onSubmit={handleSaveSubmission} className="space-y-4">
            <div className={`grid grid-cols-1 ${isTrial ? '' : 'sm:grid-cols-2'} gap-4`}>
              <label className="space-y-1.5 block">
                <span className="text-xs font-bold text-[#2A1442]">
                  Nombre o apodo del alumno *
                </span>
                <input
                  type="text"
                  required
                  maxLength={60}
                  value={studentName}
                  onChange={(e) => setStudentName(e.target.value)}
                  placeholder="Ej. Sofi M."
                  className="w-full min-h-[46px] px-4 py-2.5 rounded-xl bg-[#FDFBF7] border border-[#663399]/20 text-sm text-[#2A1442] focus:outline-none focus:border-[#663399]"
                />
              </label>

              {!isTrial && (
                <label className="space-y-1.5 block">
                  <span className="text-xs font-bold text-[#2A1442]">
                    Grupo / Salón (opcional)
                  </span>
                  <input
                    type="text"
                    maxLength={40}
                    value={groupName}
                    onChange={(e) => setGroupName(e.target.value)}
                    placeholder="Ej. HoneyBees A"
                    className="w-full min-h-[46px] px-4 py-2.5 rounded-xl bg-[#FDFBF7] border border-[#663399]/20 text-sm text-[#2A1442] focus:outline-none focus:border-[#663399]"
                  />
                </label>
              )}
            </div>

            {audioClipCount > 0 && (
              <label className="flex items-start gap-3 p-3.5 rounded-2xl bg-[#FAF5FF] cursor-pointer">
                <input
                  type="checkbox"
                  checked={includeAudio}
                  onChange={(e) => setIncludeAudio(e.target.checked)}
                  className="mt-0.5 w-5 h-5 accent-[#663399] shrink-0"
                />
                <span className="text-xs text-[#2A1442] leading-relaxed">
                  <strong className="inline-flex items-center gap-1">
                    <Mic className="w-3.5 h-3.5 text-[#663399]" aria-hidden="true" />
                    Incluir los {audioClipCount} audios grabados en esta sesión
                  </strong>{' '}
                  {isTrial
                    ? `para guardarlos en Mi Progreso y que ${teacherName} pueda felicitar su pronunciación.`
                    : 'para que la maestra pueda escuchar cómo pronunció mi peque (solo visibles para la maestra).'}
                </span>
              </label>
            )}

            <label className="flex items-start gap-3 p-3.5 rounded-2xl bg-[#FFFDF2] border border-[#FFD600]/60 cursor-pointer">
              <input
                type="checkbox"
                required
                checked={parentConsent}
                onChange={(e) => setParentConsent(e.target.checked)}
                className="mt-0.5 w-5 h-5 accent-[#663399] shrink-0"
              />
              <span className="text-xs text-[#2A1442] leading-relaxed">
                <strong>Autorización parental:</strong> Soy madre, padre o tutor y autorizo guardar este avance y los audios seleccionados de forma privada en Happy English.
              </span>
            </label>

            {errorMsg && (
              <p className="text-xs font-semibold text-red-700 bg-red-50 rounded-xl p-3">
                {errorMsg}
              </p>
            )}

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
              <p className="text-xs text-[#594372]">Cuenta activa: {user.email}</p>
              <button
                type="submit"
                disabled={submitting}
                className="min-h-[48px] px-6 py-3 rounded-xl bg-[#663399] hover:bg-[#552882] disabled:opacity-60 text-white font-display font-bold text-sm inline-flex items-center justify-center gap-2 transition-colors whitespace-nowrap"
              >
                {submitting ? (
                  <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                ) : (
                  <CloudUpload className="w-4 h-4" aria-hidden="true" />
                )}
                <span>
                  {submitting
                    ? 'Guardando…'
                    : isTrial
                      ? 'Guardar en Mi Progreso'
                      : 'Enviar a la maestra'}
                </span>
              </button>
            </div>
          </form>
        )}
      </div>

      {/* 3. Exclusive Trial-Class "Lo que viene" Preview */}
      {isTrial && (
        <TrialWhatsNextCard
          program={program}
          studentName={studentName}
          teacherName={teacherName}
          completedTrialLesson
          onGoToProgress={onGoToProgress}
        />
      )}
    </section>
  );
}

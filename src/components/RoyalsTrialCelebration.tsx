import { useMemo, useState } from 'react';
import {
  ArrowRight,
  Award,
  ChevronDown,
  ChevronUp,
  RotateCcw,
  Star,
  TrendingUp,
} from 'lucide-react';
import { HONEYBEES_ACTIVITY_ART } from '../data/honeybeesActivityArt';
import type { Lesson } from '../types/curriculum';
import type { AcademyProgram } from '../types/groups';
import type { SessionAnswerCapture } from '../types/submissions';
import { ActionIllustration } from './ActionIllustration';
import { HoneyBotMascot } from './HoneyBotMascot';

interface RoyalsTrialCelebrationProps {
  lesson: Lesson;
  program?: AcademyProgram;
  studentName: string;
  completedCount: number;
  totalStars: number;
  sessionCaptures: Record<string, SessionAnswerCapture>;
  onGoToProgress: () => void;
  onPlayAgain: () => void;
  onPlayCelebration: () => void;
}

/**
 * Clean, joyful celebration screen exclusively for Royals · Clase Muestra.
 * Zero login prompts, zero ads — celebrates real stars + unlocks "First English Mission"
 * and guides straight to Mi Progreso.
 */
export function RoyalsTrialCelebration({
  lesson,
  program = 'royals',
  studentName,
  completedCount,
  totalStars,
  sessionCaptures,
  onGoToProgress,
  onPlayAgain,
  onPlayCelebration,
}: RoyalsTrialCelebrationProps) {
  const isHoneyBees = program === 'honeybees';
  const [showRecordings, setShowRecordings] = useState(false);

  const cleanName = studentName.trim();
  const totalQuestions = Math.max(1, lesson.questions.length);
  const earnedQuestionStars = Math.min(totalQuestions, Math.max(0, completedCount));
  const unlockedFirstMissionBadge = completedCount > 0;

  const recordedClips = useMemo(
    () =>
      lesson.questions
        .map((q, idx) => ({
          question: q,
          order: idx + 1,
          capture: sessionCaptures[q.id],
        }))
        .filter((entry) => Boolean(entry.capture?.audioDataUrl)),
    [lesson.questions, sessionCaptures],
  );

  return (
    <section className="w-full max-w-2xl mx-auto px-4 sm:px-6 py-6 sm:py-10 space-y-5">
      <div className="bg-white rounded-3xl border border-[#663399]/14 p-6 sm:p-10 text-center shadow-sm flex flex-col items-center gap-5 animate-mission-pop">
        {/* Celebrating Royal Benny */}
        <button
          type="button"
          onClick={onPlayCelebration}
          aria-label="Volver a escuchar la felicitación"
          className="group relative flex flex-col items-center focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#663399] rounded-full"
        >
          <div className="w-40 h-40 sm:w-48 sm:h-48 rounded-full bg-gradient-to-br from-[#FFF7CC] via-[#FFE97A] to-[#FFD600] border-4 border-[#663399]/18 shadow-md flex items-center justify-center p-2">
            <HoneyBotMascot mood="celebrating" size="lg" />
          </div>
          {isHoneyBees ? (
            <span className="absolute -bottom-1 -right-2 w-16 h-16 rounded-2xl overflow-hidden border-4 border-white shadow-md bg-[#FFFDF2] flex items-center justify-center">
              <img
                src={HONEYBEES_ACTIVITY_ART.celebrationGoodbye}
                alt="Abejita celebrando con confeti"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </span>
          ) : (
            <span
              aria-hidden="true"
              className="absolute -bottom-1 -right-1 w-11 h-11 rounded-2xl bg-[#663399] text-[#FFD600] border-4 border-white shadow-md flex items-center justify-center"
            >
              <Award className="w-5 h-5" />
            </span>
          )}
        </button>

        {/* Real Earned Stars Row */}
        <div className="flex flex-col items-center gap-1.5">
          <div
            className="flex items-center justify-center gap-2"
            aria-label={`${earnedQuestionStars} de ${totalQuestions} estrellas logradas en el reto de voz`}
          >
            {Array.from({ length: totalQuestions }).map((_, idx) => {
              const earned = idx < earnedQuestionStars;
              return (
                <Star
                  key={idx}
                  className={`w-7 h-7 sm:w-8 sm:h-8 transition-transform ${
                    earned
                      ? 'text-[#FFD600] fill-[#FFD600] animate-mission-star'
                      : 'text-[#663399]/18 fill-[#663399]/8'
                  }`}
                  style={earned ? { animationDelay: `${idx * 80}ms` } : undefined}
                  aria-hidden="true"
                />
              );
            })}
          </div>
          <p className="text-xs font-bold text-[#594372] tabular-nums">
            {earnedQuestionStars} de {totalQuestions} frases completadas
            {totalStars > 0 ? ` · ${totalStars} estrellas en tu perfil` : ''}
          </p>
        </div>

        {/* Personalized Celebration Headline */}
        <div className="space-y-1.5 max-w-md">
          <p className="font-display text-xs sm:text-sm font-extrabold tracking-wide text-[#663399]">
            MISSION COMPLETE!
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-[#2A1442] tracking-tight text-balance">
            {cleanName ? `Great job, ${cleanName}!` : 'Great job!'}
          </h1>
          <p className="text-sm sm:text-base font-semibold text-[#594372]">
            ¡Completaste tu primera misión en inglés!
          </p>
        </div>

        {/* Unlocked Badge: First English Mission (only when genuinely completed) */}
        {unlockedFirstMissionBadge && (
          <div className="w-full max-w-sm rounded-2xl bg-[#FFFDF2] border-2 border-[#FFD600] px-4 py-3.5 flex items-center gap-3.5 text-left">
            {isHoneyBees ? (
              <img
                src={HONEYBEES_ACTIVITY_ART.starMedalBadge}
                alt="Medalla estrella First English Mission"
                referrerPolicy="no-referrer"
                className="w-14 h-14 rounded-2xl object-cover border border-[#FFD600] bg-white shrink-0 shadow-xs"
              />
            ) : (
              <span className="w-11 h-11 rounded-2xl bg-[#663399] text-[#FFD600] flex items-center justify-center shrink-0 shadow-xs">
                <Award className="w-6 h-6" aria-hidden="true" />
              </span>
            )}
            <div className="min-w-0">
              <p className="text-[11px] font-bold text-[#663399]">Insignia desbloqueada</p>
              <p className="font-display text-base font-extrabold text-[#2A1442] leading-tight">
                First English Mission
              </p>
            </div>
          </div>
        )}

        {/* Primary CTA: Ver mi progreso | Secondary: Volver a practicar */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3 w-full sm:w-auto pt-1">
          <button
            type="button"
            onClick={onGoToProgress}
            className="min-h-[60px] px-8 py-3.5 rounded-2xl bg-[#663399] hover:bg-[#552882] border-b-4 border-[#4A1F75] active:translate-y-0.5 active:border-b-2 text-white font-display text-lg font-extrabold shadow-lg shadow-[#663399]/25 inline-flex items-center justify-center gap-2.5 transition-all whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#663399]"
          >
            <TrendingUp className="w-5 h-5 text-[#FFD600] shrink-0" aria-hidden="true" />
            <span>Ver mi progreso</span>
            <ArrowRight className="w-5 h-5 shrink-0" aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={onPlayAgain}
            className="min-h-[56px] px-6 py-3 rounded-2xl bg-[#FAF5FF] hover:bg-[#EFE4FA] border border-[#663399]/20 border-b-4 border-b-[#D9C6EE] active:translate-y-0.5 active:border-b-2 text-[#4B2273] font-display text-base font-extrabold inline-flex items-center justify-center gap-2 transition-all whitespace-nowrap shrink-0"
          >
            <RotateCcw className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>Volver a practicar</span>
          </button>
        </div>

        {/* Quiet Optional Replay Audio Trigger */}
        <button
          type="button"
          onClick={onPlayCelebration}
          className="min-h-[40px] px-3 py-1.5 rounded-xl text-xs font-bold text-[#594372] hover:text-[#663399] inline-flex items-center gap-2 transition-colors"
        >
          <ActionIllustration kind="listen" size="xs" />
          <span>Escuchar felicitación</span>
        </button>

        {/* Quiet Collapsible Voice Replay (only if student recorded voice clips; zero login required) */}
        {recordedClips.length > 0 && (
          <div className="w-full pt-2 border-t border-[#663399]/10">
            <button
              type="button"
              onClick={() => setShowRecordings((prev) => !prev)}
              className="w-full min-h-[44px] px-3 py-2 rounded-xl hover:bg-[#FAF5FF] flex items-center justify-between gap-2 text-xs font-bold text-[#663399] transition-colors"
            >
              <span className="inline-flex items-center gap-2">
                <ActionIllustration kind="my_voice" size="xs" />
                <span>Escuchar tus {recordedClips.length} audios grabados</span>
              </span>
              {showRecordings ? (
                <ChevronUp className="w-4 h-4 shrink-0" aria-hidden="true" />
              ) : (
                <ChevronDown className="w-4 h-4 shrink-0" aria-hidden="true" />
              )}
            </button>

            {showRecordings && (
              <div className="pt-2 space-y-2 text-left">
                {recordedClips.map(({ question, order, capture }) => (
                  <div
                    key={question.id}
                    className="rounded-xl bg-[#FDFBF7] border border-[#663399]/12 p-3 space-y-1.5"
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
      </div>
    </section>
  );
}

import { ArrowRight, Award, Check, Gift, Home, Mic, RotateCcw, Sparkles, Star, Users } from 'lucide-react';
import { HONEYBEES_ACTIVITY_ART } from '../data/honeybeesActivityArt';
import type { AcademyProgram } from '../types/groups';
import { HoneyBotMascot } from './HoneyBotMascot';

interface GamesCompleteStageProps {
  lessonTitle: string;
  studentName: string;
  program?: AcademyProgram;
  isTrial?: boolean;
  completedGamesLabels: string[];
  questionCount: number;
  onStartSpeakingVoice: () => void;
  onStartSpeakingManual: () => void;
  onSaveForLater: () => void;
  onReplayGames: () => void;
}

/**
 * Celebratory milestone screen awarded right after completing the independent pre-speaking games.
 * Gives the student an immediate "Insignia de Juegos Lograda" badge and cleanly introduces the
 * microphone speaking challenge.
 */
export function GamesCompleteStage({
  lessonTitle,
  studentName,
  program = 'honeybees',
  isTrial = false,
  completedGamesLabels,
  questionCount,
  onStartSpeakingVoice,
  onStartSpeakingManual,
  onSaveForLater,
  onReplayGames,
}: GamesCompleteStageProps) {
  const displayName = studentName.trim();
  const isRoyals = program === 'royals';

  return (
    <section className="w-full max-w-3xl mx-auto px-4 sm:px-6 py-5 sm:py-8 space-y-5">
      <div className="bg-white rounded-3xl border border-[#663399]/14 p-6 sm:p-9 shadow-sm space-y-6 text-center">
        {/* Dominant Focal Anchor: Golden Games Badge + Celebrating HoneyBot */}
        <div className="flex flex-col items-center gap-4">
          <div className="relative flex items-center justify-center">
            <div className="w-32 h-32 sm:w-36 sm:h-36 rounded-full bg-gradient-to-br from-[#FFF7CC] via-[#FFE97A] to-[#FFD600] border-4 border-[#663399]/20 shadow-md flex items-center justify-center">
              <HoneyBotMascot mood="celebrating" size="md" />
            </div>
            {program === 'honeybees' ? (
              <span className="absolute -bottom-2 -right-3 w-16 h-16 rounded-2xl overflow-hidden border-4 border-white shadow-md bg-[#FFFDF2] flex items-center justify-center">
                <img
                  src={HONEYBEES_ACTIVITY_ART.starMedalBadge}
                  alt="Insignia estrella HoneySpeak"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </span>
            ) : (
              <span
                aria-hidden="true"
                className="absolute -bottom-2 -right-2 w-12 h-12 rounded-2xl bg-[#663399] text-[#FFD600] border-4 border-white shadow-md flex items-center justify-center"
              >
                <Award className="w-6 h-6" />
              </span>
            )}
          </div>

          <div className="space-y-1.5 max-w-lg">
            <p className="text-xs sm:text-sm font-bold text-[#663399]">
              {lessonTitle} · Games Badge · Insignia de Juegos
            </p>
            <h1 className="font-display text-2xl sm:text-4xl font-extrabold text-[#2A1442] text-balance">
              {displayName
                ? `Great job, ${displayName}! · ¡Lo lograste!`
                : 'Games Badge! · ¡Insignia Lograda!'}
            </h1>
            <p className="text-sm sm:text-base text-[#594372] leading-relaxed">
              <strong className="text-[#2A1442]">You finished all the games!</strong>{' '}
              · Terminaste los juegos y ganaste tu <strong className="text-[#2A1442]">Insignia HoneySpeak</strong>.
            </p>
          </div>

          {/* 3 Golden Achievement Stars + Clean Unboxed List of Completed Games */}
          <div className="flex flex-col items-center gap-2">
            <div className="flex items-center justify-center gap-1.5" aria-hidden="true">
              <Star className="w-7 h-7 text-[#FFD600] fill-[#FFD600]" />
              <Star className="w-9 h-9 text-[#FFD600] fill-[#FFD600] -mt-1.5" />
              <Star className="w-7 h-7 text-[#FFD600] fill-[#FFD600]" />
            </div>

            {!isTrial && (
              <p className="text-xs sm:text-sm font-extrabold text-[#7A5E00] tabular-nums">
                +5 ★ ganadas por tu Insignia de Juegos
              </p>
            )}

            {completedGamesLabels.length > 0 && (
              <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-xs sm:text-sm font-semibold text-emerald-800">
                {completedGamesLabels.map((label) => (
                  <span key={label} className="inline-flex items-center gap-1">
                    <Check className="w-4 h-4 text-emerald-600 stroke-[3]" aria-hidden="true" />
                    <span>{label}</span>
                  </span>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Clean Hairline Divider separating Independent Games from Speaking Challenge */}
        <div className="border-t border-[#663399]/12 pt-6 space-y-4">
          <div className="space-y-1.5 max-w-md mx-auto">
            <p className="text-xs font-bold text-[#663399] inline-flex items-center justify-center gap-1.5">
              {isRoyals ? (
                <>
                  <Sparkles className="w-4 h-4" aria-hidden="true" />
                  <span>Final Challenge · Último paso</span>
                </>
              ) : (
                <>
                  <Users className="w-4 h-4" aria-hidden="true" />
                  <span>With Mom or Dad · Con Papá o Mamá (opcional ahora)</span>
                </>
              )}
            </p>
            <h2 className="font-display text-xl sm:text-2xl font-extrabold text-[#2A1442] text-balance">
              Speaking Challenge · Reto de Hablar ({questionCount})
            </h2>
            <p className="text-xs sm:text-sm text-[#594372] leading-relaxed">
              <strong className="text-[#2A1442]">Tap the mic and say the phrases!</strong>{' '}
              {isRoyals
                ? isTrial
                  ? '· Usa tu micrófono para practicar tu pronunciación en inglés y ver tu progreso al terminar.'
                  : '· Usa tu micrófono para practicar tu pronunciación en inglés y guardar tus audios.'
                : isTrial
                  ? '· Aquí tu peque usa el micrófono para practicar su voz y ver su progreso al terminar.'
                  : '· Aquí tu peque usa el micrófono para practicar su voz y enviar sus audios a Miss. Pueden hacerlo ahora o volver después.'}
            </p>
            {!isTrial && (
              <p className="text-xs sm:text-sm font-bold text-[#663399] inline-flex items-center justify-center gap-1.5 pt-1">
                <Gift className="w-4 h-4 text-[#D9A700] shrink-0" aria-hidden="true" />
                <span>¡Al terminar abre tu Cofre de Recompensa (+10 ★ y sello coleccionable)!</span>
              </p>
            )}
          </div>

          {/* Clear Choice: Do Speaking Now OR Save for Later */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3 pt-1">
            <button
              type="button"
              onClick={onStartSpeakingVoice}
              className="min-h-[58px] px-7 py-3.5 rounded-2xl bg-[#663399] hover:bg-[#552882] border-b-4 border-[#4A1F75] active:translate-y-0.5 active:border-b-2 text-white font-display text-base sm:text-lg font-extrabold shadow-lg shadow-[#663399]/25 inline-flex items-center justify-center gap-2.5 transition-all whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#663399]"
            >
              <Mic className="w-5 h-5 text-[#FFD600] shrink-0" aria-hidden="true" />
              <span>Speak Now · Reto de Hablar</span>
              <ArrowRight className="w-5 h-5 shrink-0" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={onSaveForLater}
              className="min-h-[54px] px-5 py-3 rounded-2xl bg-[#FAF5FF] hover:bg-[#EFE4FA] border border-[#663399]/18 text-[#663399] font-display text-sm sm:text-base font-bold inline-flex items-center justify-center gap-2 transition-colors whitespace-nowrap"
            >
              <Home className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Later · Más tarde</span>
            </button>
          </div>

          {/* Quiet Fallback Utility */}
          <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1.5 pt-1 text-xs text-[#594372]">
            <button
              type="button"
              onClick={onStartSpeakingManual}
              className="font-semibold text-[#663399] underline underline-offset-4 hover:text-[#4B2273] min-h-[36px] inline-flex items-center"
            >
              {isRoyals ? 'Prefiero tocar mi respuesta (sin micrófono)' : 'Sin micrófono (Padres)'}
            </button>
            <span aria-hidden="true">·</span>
            <button
              type="button"
              onClick={onReplayGames}
              className="font-semibold text-[#594372] hover:text-[#663399] min-h-[36px] inline-flex items-center gap-1"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Play again · Volver a jugar</span>
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}

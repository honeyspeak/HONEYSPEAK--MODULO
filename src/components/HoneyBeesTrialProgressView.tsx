import { useState } from 'react';
import {
  Award,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Cloud,
  Compass,
  Home,
  Loader2,
  Lock,
  MessageCircle,
  MessageSquareHeart,
  Play,
  Smartphone,
  Sparkles,
  Star,
  TrendingUp,
  Users,
  Volume2,
} from 'lucide-react';
import {
  getHoneyBeesKidFeelingArt,
  HONEYBEES_ACTIVITY_ART,
} from '../data/honeybeesActivityArt';
import {
  HONEYBEES_13_MISSIONS,
  HONEYBEES_FEATURED_UPCOMING_MISSIONS,
  HONEYBEES_MISSION1_PRACTICED_CARDS,
  HONEYBEES_TRIAL_TOTAL_MISSIONS,
} from '../data/honeybeesTrialMissions';
import { audioPlayer } from '../services/audioPlayer';
import { HoneyBotMascot } from './HoneyBotMascot';
import { QuestionVisualCard } from './QuestionVisualCard';

interface HoneyBeesTrialProgressViewProps {
  studentName: string;
  teacherName: string;
  mission1Completed: boolean;
  hasGamesBadge: boolean;
  hasStartedMission: boolean;
  totalStars: number;
  isCloudConnected: boolean;
  isTeacherPreview?: boolean;
  syncingCloud?: boolean;
  generalTeacherComment: string;
  generalCommentDate: string;
  reviewedNotesCount: number;
  onConnectGoogleForProgress?: () => Promise<void>;
  onPracticeMission1: () => void;
}

/**
 * Mobile-first, high-clarity "Mi Progreso" experience designed exclusively for
 * HoneyBees · Clase Muestra students (4–7 yrs) and their parents arriving via WhatsApp.
 */
export function HoneyBeesTrialProgressView({
  studentName,
  teacherName,
  mission1Completed,
  hasGamesBadge,
  hasStartedMission,
  totalStars,
  isCloudConnected,
  isTeacherPreview = false,
  syncingCloud = false,
  generalTeacherComment,
  generalCommentDate,
  reviewedNotesCount,
  onConnectGoogleForProgress,
  onPracticeMission1,
}: HoneyBeesTrialProgressViewProps) {
  const [showAllMissions, setShowAllMissions] = useState(false);
  const [playingAudioId, setPlayingAudioId] = useState<string | null>(null);

  const cleanName = studentName.trim();
  const completedMissionsCount = mission1Completed ? 1 : 0;
  const unlockedBadgesCount = (mission1Completed ? 1 : 0) + (hasGamesBadge ? 1 : 0);
  const progressPercent = Math.round(
    (completedMissionsCount / HONEYBEES_TRIAL_TOTAL_MISSIONS) * 100,
  );

  const handlePlayPhrase = async (audioId: string, fallbackText: string) => {
    audioPlayer.unlock();
    setPlayingAudioId(audioId);
    try {
      await audioPlayer.playClip(audioId, fallbackText);
    } finally {
      setPlayingAudioId((current) => (current === audioId ? null : current));
    }
  };

  return (
    <div className="space-y-4 sm:space-y-5">
      {/* 1. Student Progress Summary (Real progress, real stars, real badges) */}
      <section className="bg-white rounded-3xl border border-[#663399]/14 p-5 sm:p-7 shadow-sm space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3.5 min-w-0">
            <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-[#FFF7CC]/85 border border-[#FFD600]/60 flex items-center justify-center p-1.5 shrink-0">
              <HoneyBotMascot mood={mission1Completed ? 'celebrating' : 'happy'} size="sm" />
            </div>
            <div className="min-w-0 space-y-0.5">
              <p className="text-xs font-bold text-[#663399]">
                HoneySpeak · HoneyBees
              </p>
              <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#2A1442] tracking-tight truncate">
                {cleanName || 'Mi Progreso'}
              </h1>
              <p className="text-xs sm:text-sm font-bold text-[#4B2273]">
                {mission1Completed
                  ? '1 de 13 misiones completadas'
                  : '0 de 13 misiones completadas'}
              </p>
              <p className="text-xs font-semibold text-[#594372]">
                {mission1Completed
                  ? '¡Tu aventura apenas comienza!'
                  : 'Completa Mission 01 para desbloquear tu primera insignia.'}
              </p>
            </div>
          </div>

          {/* Compact Real Counters: Estrellas + Insignias */}
          <div className="grid grid-cols-2 gap-2.5 shrink-0">
            <div className="rounded-2xl bg-[#FFFDF2] border border-[#FFD600]/75 px-4 py-2.5 text-center min-w-[104px]">
              <p className="font-display text-xl sm:text-2xl font-extrabold text-[#2A1442] tabular-nums leading-none inline-flex items-center justify-center gap-1">
                <Star className="w-4 h-4 text-[#D9A700] fill-[#FFD600]" aria-hidden="true" />
                {totalStars}
              </p>
              <p className="text-[11px] font-bold text-[#594372] mt-1">Estrellas</p>
            </div>
            <div className="rounded-2xl bg-[#FAF5FF] border border-[#663399]/16 px-4 py-2.5 text-center min-w-[104px]">
              <p className="font-display text-xl sm:text-2xl font-extrabold text-[#2A1442] tabular-nums leading-none inline-flex items-center justify-center gap-1">
                <Award className="w-4 h-4 text-[#663399]" aria-hidden="true" />
                {unlockedBadgesCount}
              </p>
              <p className="text-[11px] font-bold text-[#594372] mt-1">Insignias</p>
            </div>
          </div>
        </div>

        {/* 13-Mission Progress Bar + Digital Practice Clarification */}
        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs font-bold text-[#594372]">
            <span>Progreso digital en HoneySpeak (módulo de 13 clases)</span>
            <span className="text-[#663399] tabular-nums">
              {completedMissionsCount}/{HONEYBEES_TRIAL_TOTAL_MISSIONS}
            </span>
          </div>
          <div className="w-full h-3 rounded-full bg-[#EFE7F7] overflow-hidden">
            <div
              className="h-full rounded-full bg-gradient-to-r from-[#663399] to-[#9B5DE5] transition-[width] duration-500"
              style={{ width: `${mission1Completed ? Math.max(8, progressPercent) : 0}%` }}
            />
          </div>
          <p className="text-[11px] text-[#594372] leading-relaxed">
            Este avance muestra las misiones de repaso completadas en la app (el módulo incluye tu clase muestra y 12 clases más en vivo).
          </p>
        </div>

        {/* Unlocked Real Badges Strip OR Quick CTA to Complete Mission 01 */}
        {mission1Completed || hasGamesBadge ? (
          <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[#663399]/10">
            <div className="flex flex-wrap items-center gap-2">
              {mission1Completed && (
                <span className="inline-flex items-center gap-2 pl-1.5 pr-3 py-1 rounded-xl bg-[#FFFDF2] border border-[#FFD600] text-xs font-display font-extrabold text-[#2A1442]">
                  <img
                    src={HONEYBEES_ACTIVITY_ART.starMedalBadge}
                    alt="Medalla First English Mission"
                    referrerPolicy="no-referrer"
                    className="w-7 h-7 rounded-lg object-cover shrink-0"
                  />
                  First English Mission
                </span>
              )}
              {hasGamesBadge && (
                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#FAF5FF] border border-[#663399]/18 text-xs font-display font-bold text-[#4B2273]">
                  <Sparkles className="w-3.5 h-3.5 text-[#663399] shrink-0" aria-hidden="true" />
                  Juegos de Mission 01
                </span>
              )}
            </div>

            <button
              type="button"
              onClick={onPracticeMission1}
              className="min-h-[42px] px-4 py-2 rounded-xl bg-[#FAF5FF] hover:bg-[#EFE4FA] border border-[#663399]/18 text-[#663399] font-display text-xs sm:text-sm font-extrabold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap"
            >
              <Play className="w-3.5 h-3.5 fill-current" aria-hidden="true" />
              <span>{mission1Completed ? 'Volver a practicar' : 'Continuar mi misión'}</span>
            </button>
          </div>
        ) : (
          <div className="pt-2 border-t border-[#663399]/10 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <p className="text-xs font-semibold text-[#594372]">
              Aún no completas Mission 01. ¡Solo toma de 5 a 10 minutos!
            </p>
            <button
              type="button"
              onClick={onPracticeMission1}
              className="min-h-[46px] px-5 py-2.5 rounded-2xl bg-[#663399] hover:bg-[#552882] border-b-4 border-[#4A1F75] active:translate-y-0.5 active:border-b-2 text-white font-display text-sm font-extrabold inline-flex items-center justify-center gap-2 transition-all whitespace-nowrap shrink-0"
            >
              <Play className="w-4 h-4 fill-current text-[#FFD600]" aria-hidden="true" />
              <span>{hasStartedMission ? 'Continuar mi misión' : 'Comenzar mi misión'}</span>
            </button>
          </div>
        )}
      </section>

      {/* 2. Look what you practiced! — 4 Illustrated Emotion Cards with 1-Tap Studio Audio */}
      <section className="bg-white rounded-3xl border border-[#663399]/14 p-5 sm:p-7 shadow-sm space-y-4">
        <div className="space-y-1">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-display text-xl sm:text-2xl font-extrabold text-[#2A1442]">
              Look what you practiced!
            </h2>
            {mission1Completed && (
              <span className="text-xs font-bold text-emerald-700 inline-flex items-center gap-1 shrink-0">
                <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                Mission 01
              </span>
            )}
          </div>
          <p className="text-xs sm:text-sm text-[#594372]">
            {mission1Completed
              ? 'Mira las emociones que practicaste en tu primera misión. Toca cualquier tarjeta para escucharla.'
              : 'Estas son las emociones de tu primera misión. Toca cada tarjeta para escucharla y practícalas en Mission 01.'}
          </p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {HONEYBEES_MISSION1_PRACTICED_CARDS.map((card) => {
            const isPlaying = playingAudioId === card.audioId;
            return (
              <button
                key={card.id}
                type="button"
                onClick={() => void handlePlayPhrase(card.audioId, card.fallbackText)}
                aria-label={`Escuchar: ${card.phrase}`}
                className={`rounded-2xl border p-3 text-center flex flex-col items-center justify-between gap-2 transition-all active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#663399] ${
                  isPlaying
                    ? 'bg-[#FFF7CC] border-[#663399] shadow-xs'
                    : 'bg-[#FDFBF7] hover:bg-[#FFFDF2] border-[#663399]/14'
                }`}
              >
                {(() => {
                  const kidArt = getHoneyBeesKidFeelingArt(card.visualType);
                  if (kidArt) {
                    return (
                      <div className="w-full aspect-[4/3] rounded-xl overflow-hidden border border-[#663399]/12 bg-[#FFFDF2]">
                        <img
                          src={kidArt.src}
                          alt={kidArt.alt}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover"
                        />
                      </div>
                    );
                  }
                  return (
                    <QuestionVisualCard
                      visualType={card.visualType}
                      label={card.labelEn}
                      size="sm"
                    />
                  );
                })()}

                <div className="space-y-0.5">
                  <p className="font-display text-sm sm:text-base font-extrabold text-[#2A1442] leading-tight">
                    {card.phrase}
                  </p>
                  <p className="text-[11px] font-semibold text-[#594372]">
                    {card.labelEs}
                  </p>
                </div>

                <span
                  className={`w-full min-h-[34px] px-2.5 py-1 rounded-xl text-xs font-display font-extrabold inline-flex items-center justify-center gap-1.5 transition-colors ${
                    isPlaying
                      ? 'bg-[#663399] text-white'
                      : 'bg-[#FFD600] text-[#2A1442]'
                  }`}
                >
                  <Volume2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>{isPlaying ? 'Sonando…' : 'Escuchar'}</span>
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* 3. Your Next Adventure — Preview of Missions 02, 03, 04 + Expandable 13 Missions */}
      <section className="bg-white rounded-3xl border border-[#663399]/14 p-5 sm:p-7 shadow-sm space-y-5">
        <div className="space-y-1">
          <p className="text-xs font-bold text-[#663399] inline-flex items-center gap-1.5">
            <Compass className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>Curso completo HoneyBees · 13 misiones</span>
          </p>
          <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-[#2A1442] text-balance">
            Your Next Adventure
          </h2>
          <p className="text-sm font-semibold text-[#594372]">
            12 nuevas misiones te esperan.
          </p>
        </div>

        {/* Highlighted Next 3 Missions */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {HONEYBEES_FEATURED_UPCOMING_MISSIONS.map((mission) => (
            <article
              key={mission.number}
              className={`rounded-2xl p-4 sm:p-5 flex flex-col justify-between gap-3 ${
                mission.highlight
                  ? 'bg-gradient-to-b from-[#FAF5FF] to-[#FFFDF2] border-2 border-[#663399] shadow-xs'
                  : 'bg-[#FDFBF7] border border-[#663399]/14'
              }`}
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`font-display text-xs font-extrabold tabular-nums ${
                      mission.highlight ? 'text-[#663399]' : 'text-[#594372]'
                    }`}
                  >
                    Mission {mission.number}
                  </span>
                  {mission.highlight ? (
                    <span className="text-[11px] font-extrabold text-[#2A1442] bg-[#FFD600] px-2.5 py-0.5 rounded-lg">
                      Próxima aventura
                    </span>
                  ) : (
                    <Lock className="w-3.5 h-3.5 text-[#7E6B94]" aria-hidden="true" />
                  )}
                </div>

                <h3 className="font-display text-lg font-extrabold text-[#2A1442] leading-snug">
                  {mission.title}
                </h3>

                <p className="text-xs font-bold text-[#4B2273] leading-snug">
                  {mission.questionEs}
                </p>

                <p className="text-xs text-[#594372] leading-relaxed">
                  {mission.detailEs}
                </p>
              </div>

              <div className="pt-2.5 border-t border-[#663399]/10">
                <p className="text-[11px] font-semibold text-[#7E6B94]">Ejemplo:</p>
                <p className="font-display text-sm font-extrabold text-[#2A1442]">
                  “{mission.exampleEn}”
                </p>
              </div>
            </article>
          ))}
        </div>

        {/* Discreet Note About Unlocking During the Full Course */}
        <p className="text-xs text-[#594372] leading-relaxed">
          Las próximas misiones estarán disponibles conforme avancen en el curso completo junto con su maestra.
        </p>

        {/* Expandable Full 13-Mission Roadmap */}
        <div className="rounded-2xl border border-[#663399]/16 bg-[#FDFBF7] overflow-hidden">
          <button
            type="button"
            aria-expanded={showAllMissions}
            onClick={() => setShowAllMissions((prev) => !prev)}
            className="w-full min-h-[52px] px-4 py-3 flex items-center justify-between gap-3 text-left hover:bg-[#FAF5FF] transition-colors focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-[#663399]"
          >
            <span className="font-display text-sm sm:text-base font-extrabold text-[#2A1442]">
              Descubre las 13 misiones
            </span>
            <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#663399] shrink-0">
              <span>{showAllMissions ? 'Ocultar' : 'Ver ruta'}</span>
              {showAllMissions ? (
                <ChevronUp className="w-4 h-4" aria-hidden="true" />
              ) : (
                <ChevronDown className="w-4 h-4" aria-hidden="true" />
              )}
            </span>
          </button>

          {showAllMissions && (
            <ol className="divide-y divide-[#663399]/10 border-t border-[#663399]/12 bg-white px-4 py-1">
              {HONEYBEES_13_MISSIONS.map((item) => {
                const isFirstDone = Boolean(item.isTrialMission && mission1Completed);
                const isFirstAvailable = Boolean(item.isTrialMission && !mission1Completed);
                return (
                  <li
                    key={item.number}
                    className="py-3 flex items-start justify-between gap-3"
                  >
                    <div className="flex items-start gap-3 min-w-0">
                      <span
                        className={`font-display text-xs font-extrabold tabular-nums w-7 h-7 rounded-lg flex items-center justify-center shrink-0 mt-0.5 ${
                          isFirstDone
                            ? 'bg-emerald-100 text-emerald-800'
                            : isFirstAvailable
                              ? 'bg-[#FFD600] text-[#2A1442]'
                              : 'bg-[#F3E8FF] text-[#663399]'
                        }`}
                      >
                        {item.number}
                      </span>
                      <div className="min-w-0">
                        <p className="font-display text-sm font-extrabold text-[#2A1442] leading-snug">
                          {item.title}
                        </p>
                        <p className="text-xs text-[#594372] leading-relaxed">
                          {item.summaryEs}
                        </p>
                      </div>
                    </div>

                    <span className="shrink-0 pt-1">
                      {isFirstDone ? (
                        <CheckCircle2
                          className="w-4 h-4 text-emerald-600"
                          aria-label="Completada"
                        />
                      ) : isFirstAvailable ? (
                        <span className="text-[11px] font-extrabold text-[#663399]">
                          Hoy
                        </span>
                      ) : (
                        <Lock
                          className="w-3.5 h-3.5 text-[#7E6B94]/70"
                          aria-label="Disponible en el curso completo"
                        />
                      )}
                    </span>
                  </li>
                );
              })}
            </ol>
          )}
        </div>
      </section>

      {/* 4. Elegant Closing Section for Parents: "Esto es solo el comienzo." */}
      <section className="bg-gradient-to-br from-[#2A1442] to-[#4B2273] text-white rounded-3xl p-6 sm:p-8 shadow-sm space-y-5">
        <div className="space-y-2 max-w-2xl">
          <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-white text-balance">
            Esto es solo el comienzo.
          </h2>
          <p className="text-sm text-white/88 leading-relaxed">
            Con nuestro método <strong className="text-[#FFD600]">Honey Speak™</strong>, los pequeños de 4 a 7 años aprenden inglés jugando, escuchando y repitiendo frases útiles en clases en vivo y repasos interactivos desde casa.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          <div className="rounded-2xl bg-white/10 border border-white/12 px-4 py-3 flex items-center gap-3">
            <Users className="w-4 h-4 text-[#FFD600] shrink-0" aria-hidden="true" />
            <span className="text-xs sm:text-sm font-semibold text-white">
              Clases en vivo dinámicas.
            </span>
          </div>
          <div className="rounded-2xl bg-white/10 border border-white/12 px-4 py-3 flex items-center gap-3">
            <MessageCircle className="w-4 h-4 text-[#FFD600] shrink-0" aria-hidden="true" />
            <span className="text-xs sm:text-sm font-semibold text-white">
              Frases reales desde el primer día.
            </span>
          </div>
          <div className="rounded-2xl bg-white/10 border border-white/12 px-4 py-3 flex items-center gap-3">
            <Home className="w-4 h-4 text-[#FFD600] shrink-0" aria-hidden="true" />
            <span className="text-xs sm:text-sm font-semibold text-white">
              Repaso interactivo en casa.
            </span>
          </div>
          <div className="rounded-2xl bg-white/10 border border-white/12 px-4 py-3 flex items-center gap-3">
            <TrendingUp className="w-4 h-4 text-[#FFD600] shrink-0" aria-hidden="true" />
            <span className="text-xs sm:text-sm font-semibold text-white">
              Progreso visible para mamá y papá.
            </span>
          </div>
        </div>

        <p className="font-display text-sm sm:text-base font-extrabold text-[#FFD600] pt-1">
          Continúa su aventura en inglés con Happy English.
        </p>
      </section>

      {/* 5. Secondary, Low-Profile Storage & Teacher Comments Area (Zero friction) */}
      <section className="rounded-2xl bg-white/80 border border-[#663399]/12 px-4 py-3.5 sm:px-5 sm:py-4 space-y-3">
        {generalTeacherComment && (
          <div className="rounded-xl bg-[#FFFDF2] border border-[#FFD600]/75 p-3.5 space-y-1">
            <div className="flex items-center justify-between gap-2 text-xs font-bold text-[#663399]">
              <span className="inline-flex items-center gap-1.5">
                <MessageSquareHeart className="w-4 h-4 shrink-0" aria-hidden="true" />
                Nota de {teacherName}
              </span>
              {generalCommentDate && (
                <span className="text-[11px] text-[#594372] font-semibold">
                  {generalCommentDate}
                </span>
              )}
            </div>
            <p className="text-sm font-medium text-[#2A1442] leading-relaxed whitespace-pre-line">
              “{generalTeacherComment}”
            </p>
          </div>
        )}

        {!isCloudConnected && !isTeacherPreview ? (
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 text-xs text-[#594372]">
            <span className="inline-flex items-start sm:items-center gap-2">
              <Smartphone className="w-4 h-4 text-[#663399] shrink-0 mt-0.5 sm:mt-0" aria-hidden="true" />
              <span>
                Tu progreso actual se guarda únicamente en este dispositivo.
              </span>
            </span>

            {onConnectGoogleForProgress && (
              <button
                type="button"
                disabled={syncingCloud}
                onClick={() => void onConnectGoogleForProgress()}
                className="min-h-[38px] px-3 py-1.5 rounded-xl text-xs font-bold text-[#663399] hover:bg-[#FAF5FF] border border-[#663399]/16 inline-flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0 transition-colors self-start sm:self-auto"
              >
                {syncingCloud ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
                ) : (
                  <Cloud className="w-3.5 h-3.5" aria-hidden="true" />
                )}
                <span>{syncingCloud ? 'Guardando…' : 'Respaldar con Google (opcional)'}</span>
              </button>
            )}
          </div>
        ) : (
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#594372]">
            <span className="inline-flex items-center gap-1.5">
              <Cloud className="w-3.5 h-3.5 text-[#663399] shrink-0" aria-hidden="true" />
              <span>
                {isTeacherPreview
                  ? 'Vista previa de maestra · HoneyBees Clase Muestra'
                  : 'Avance sincronizado con tu cuenta de Google.'}
              </span>
            </span>
            {reviewedNotesCount > 0 && (
              <span className="font-semibold text-[#663399]">
                {teacherName} ya dejó comentarios en tu práctica.
              </span>
            )}
          </div>
        )}
      </section>
    </div>
  );
}

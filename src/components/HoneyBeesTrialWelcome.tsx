import { Clock, Music, Play, TrendingUp, Volume2 } from 'lucide-react';
import type { WhisperStatus } from '../types/curriculum';
import { ActionIllustration } from './ActionIllustration';
import { HoneyBotMascot } from './HoneyBotMascot';
import { ModelLoaderBanner } from './ModelLoaderBanner';

interface HoneyBeesTrialWelcomeProps {
  studentName: string;
  isSpeaking: boolean;
  hasStartedMission: boolean;
  whisperStatus: WhisperStatus;
  onStartMission: () => void;
  onOpenSongs: () => void;
  onOpenProgress: () => void;
  onPlayWelcome: () => void;
  onTestSound: () => void;
  onRetryModelLoad: () => void;
  onStartManualPractice: () => void;
}

/**
 * Streamlined, joyful, mobile-first welcome screen exclusively for HoneyBees · Clase Muestra (4–7 yrs).
 * Single focal objective: start (or continue) Mission 01 — I Am (Feelings).
 */
export function HoneyBeesTrialWelcome({
  studentName,
  isSpeaking,
  hasStartedMission,
  whisperStatus,
  onStartMission,
  onOpenSongs,
  onOpenProgress,
  onPlayWelcome,
  onTestSound,
  onRetryModelLoad,
  onStartManualPractice,
}: HoneyBeesTrialWelcomeProps) {
  const cleanName = studentName.trim();

  return (
    <div className="space-y-4">
      <div className="bg-white rounded-3xl border border-[#663399]/14 p-5 sm:p-9 shadow-sm">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-9 items-center">
          {/* Mascot & Quick Sound Check */}
          <div className="lg:col-span-5 flex flex-col items-center text-center gap-3">
            <button
              type="button"
              onClick={onPlayWelcome}
              aria-label="Escuchar saludo de HoneyBot"
              className="group flex flex-col items-center gap-2.5 rounded-3xl p-1 transition-transform active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#663399]"
            >
              <div className="w-40 h-40 sm:w-48 sm:h-48 rounded-full bg-gradient-to-b from-[#FFF7CC] to-[#FFFDF2] border-2 border-[#FFD600]/60 flex items-center justify-center p-2 shadow-xs">
                <HoneyBotMascot mood={isSpeaking ? 'speaking' : 'greeting'} size="lg" />
              </div>

              <span className="min-h-[42px] pl-2.5 pr-4 py-1.5 rounded-2xl bg-[#FFD600] group-hover:bg-[#F2CA00] border border-[#E6BE00] border-b-4 border-b-[#D4AC00] group-active:translate-y-0.5 group-active:border-b-2 text-[#2A1442] font-display font-extrabold text-xs sm:text-sm inline-flex items-center gap-2 transition-all">
                <ActionIllustration kind="listen" size="xs" animated={isSpeaking} />
                <span>{isSpeaking ? 'Escuchando…' : 'Escuchar saludo'}</span>
              </span>
            </button>
          </div>

          {/* Focused Mission 01 Hero Content */}
          <div className="lg:col-span-7 flex flex-col items-center lg:items-start text-center lg:text-left gap-4">
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center justify-center lg:justify-start gap-x-2 gap-y-0.5 text-xs sm:text-sm font-bold text-[#663399]">
                <span>HoneyBees</span>
                <span aria-hidden="true" className="text-[#663399]/35">
                  ·
                </span>
                <span>Mission 01</span>
                {cleanName && (
                  <>
                    <span aria-hidden="true" className="text-[#663399]/35">
                      ·
                    </span>
                    <span className="text-[#2A1442]">{cleanName}</span>
                  </>
                )}
              </div>

              <h1 className="font-display text-3xl sm:text-4xl lg:text-5xl font-extrabold text-[#2A1442] tracking-tight text-balance">
                I Am (Feelings)
              </h1>

              <p className="text-sm sm:text-base font-semibold text-[#4A3562] max-w-md leading-relaxed">
                ¡Repasa las emociones en inglés que aprendiste en tu primera clase!
              </p>
            </div>

            {/* Quiet Practical Meta: Duration + Discreet Sound Cue */}
            <div className="flex flex-wrap items-center justify-center lg:justify-start gap-x-4 gap-y-2 text-xs font-semibold text-[#594372]">
              <span className="inline-flex items-center gap-1.5">
                <Clock className="w-4 h-4 text-[#663399] shrink-0" aria-hidden="true" />
                <span>5 a 10 minutos</span>
              </span>

              <span aria-hidden="true" className="text-[#663399]/30 hidden sm:inline">
                ·
              </span>

              <button
                type="button"
                onClick={onTestSound}
                className="inline-flex items-center gap-1.5 text-[#594372] hover:text-[#663399] transition-colors min-h-[36px] rounded-lg px-1 focus-visible:outline-2 focus-visible:outline-[#663399]"
              >
                <Volume2 className="w-4 h-4 text-[#D4A700] shrink-0" aria-hidden="true" />
                <span>Activa el sonido de tu celular</span>
              </button>
            </div>

            {/* ONE Dominant Primary Action + Quiet Secondary Access to Mi Progreso */}
            <div className="flex flex-col items-stretch sm:items-center lg:items-start gap-3 w-full sm:w-auto pt-1">
              <button
                type="button"
                onClick={onStartMission}
                className="w-full sm:w-auto min-h-[64px] px-8 py-4 rounded-2xl bg-[#663399] hover:bg-[#552882] border-b-4 border-[#4A1F75] active:translate-y-0.5 active:border-b-2 text-white font-display text-lg sm:text-xl font-extrabold shadow-lg shadow-[#663399]/25 inline-flex items-center justify-center gap-3 transition-all whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#663399]"
              >
                <span className="w-9 h-9 rounded-full bg-[#FFD600] text-[#2A1442] flex items-center justify-center shrink-0">
                  <Play className="w-5 h-5 fill-current ml-0.5" aria-hidden="true" />
                </span>
                <span>{hasStartedMission ? 'Continuar mi misión' : 'Comenzar mi misión'}</span>
              </button>

              <div className="flex flex-wrap items-center justify-center lg:justify-start gap-2 w-full sm:w-auto">
                <button
                  type="button"
                  onClick={onOpenSongs}
                  className="flex-1 sm:flex-initial min-h-[44px] px-4 py-2 rounded-xl text-sm font-display font-bold text-[#663399] hover:bg-[#FAF5FF] border border-[#663399]/16 inline-flex items-center justify-center gap-2 transition-colors whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#663399]"
                >
                  <Music className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>Songs · Canciones</span>
                </button>

                <button
                  type="button"
                  onClick={onOpenProgress}
                  className="flex-1 sm:flex-initial min-h-[44px] px-4 py-2 rounded-xl text-sm font-display font-bold text-[#663399] hover:bg-[#FAF5FF] inline-flex items-center justify-center gap-2 transition-colors whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#663399]"
                >
                  <TrendingUp className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>Mi Progreso</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Friendly loader banner (hidden when idle or ready) */}
      <ModelLoaderBanner
        status={whisperStatus}
        onRetryLoad={onRetryModelLoad}
        onEnableParentMode={onStartManualPractice}
      />
    </div>
  );
}

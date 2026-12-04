import { useEffect, useRef, useState } from 'react';
import {
  Check,
  ChevronDown,
  ChevronUp,
  HandHeart,
  Loader2,
  Mic,
  Play,
  Square,
  Volume2,
} from 'lucide-react';
import {
  getHoneyBeesKidFeelingArt,
  HONEYBEES_ACTIVITY_ART,
} from '../data/honeybeesActivityArt';
import { detectHolidayActivityVisual } from '../data/week5VisualAssets';
import type {
  LessonVideoSettings,
  MascotMood,
  MatchResult,
  PracticeQuestion,
  RoutineCard,
  WhisperStatus,
} from '../types/curriculum';
import type { SessionAnswerCapture } from '../types/submissions';
import { ActionIllustration } from './ActionIllustration';
import { HoneyBotMascot } from './HoneyBotMascot';
import { HoneycombProgress } from './HoneycombProgress';
import { InteractiveWeekendCalendar } from './InteractiveWeekendCalendar';
import { ModelLoaderBanner } from './ModelLoaderBanner';
import { QuestionVisualCard } from './QuestionVisualCard';
import { VolumeInlineNotice } from './VolumeCheckButton';

interface PracticeStageProps {
  lessonTitle: string;
  lessonVideo: LessonVideoSettings | null;
  isRoyals?: boolean;
  isHoneyBees?: boolean;
  cueStripTitle?: string;
  question: PracticeQuestion;
  questionIndex: number;
  totalQuestions: number;
  questionIds: string[];
  completedIds: Set<string>;
  currentCapture?: SessionAnswerCapture;
  orderedRoutineCards: RoutineCard[];
  mascotMood: MascotMood;
  isRecording: boolean;
  isProcessing: boolean;
  isSpeaking: boolean;
  audioLevel: number;
  showExample: boolean;
  lastResult: MatchResult | null;
  micErrorEs: string | null;
  voiceModeWarning: boolean;
  whisperStatus: WhisperStatus;
  parentAssistedMode: boolean;
  onPlayRoutineCard: (card: RoutineCard) => void;
  onEditRoutineOrder?: () => void;
  onToggleRecord: () => void;
  onRepeatQuestion: () => void;
  onPlayExample: () => void;
  onNextQuestion: () => void;
  onSelectQuestion: (index: number) => void;
  onManualChoice: (spokenValue: string) => void;
  onManualSuccess: () => void;
  onRetryModelLoad: () => void;
  onEnableParentMode: () => void;
  onOpenParentDrawer: () => void;
  onTestSound: () => void;
}

export function PracticeStage({
  lessonTitle,
  isRoyals = false,
  isHoneyBees = false,
  cueStripTitle,
  question,
  questionIndex,
  totalQuestions,
  questionIds,
  completedIds,
  currentCapture,
  orderedRoutineCards,
  mascotMood,
  isRecording,
  isProcessing,
  isSpeaking,
  audioLevel,
  showExample,
  lastResult,
  micErrorEs,
  voiceModeWarning,
  whisperStatus,
  parentAssistedMode,
  onPlayRoutineCard,
  onEditRoutineOrder,
  onToggleRecord,
  onRepeatQuestion,
  onPlayExample,
  onNextQuestion,
  onSelectQuestion,
  onManualChoice,
  onManualSuccess,
  onRetryModelLoad,
  onEnableParentMode,
  onOpenParentDrawer,
  onTestSound,
}: PracticeStageProps) {
  const [showParentTip, setShowParentTip] = useState(false);
  const [isPlayingMyVoice, setIsPlayingMyVoice] = useState(false);
  const myVoiceAudioRef = useRef<HTMLAudioElement | null>(null);

  const isAnswered = completedIds.has(question.id);
  const isLastQuestion = questionIndex === totalQuestions - 1;
  const micDisabled = isProcessing || (!isRecording && whisperStatus.state === 'loading');
  const myAudioUrl = currentCapture?.audioDataUrl || '';

  const stopMyVoicePlayback = () => {
    if (myVoiceAudioRef.current) {
      myVoiceAudioRef.current.pause();
      myVoiceAudioRef.current.currentTime = 0;
      myVoiceAudioRef.current = null;
    }
    setIsPlayingMyVoice(false);
  };

  useEffect(() => {
    stopMyVoicePlayback();
    setShowParentTip(false);
  }, [question.id]);

  useEffect(() => {
    if (isRecording) {
      stopMyVoicePlayback();
    }
  }, [isRecording]);

  useEffect(() => {
    return () => {
      if (myVoiceAudioRef.current) {
        myVoiceAudioRef.current.pause();
        myVoiceAudioRef.current = null;
      }
    };
  }, []);

  const handleTogglePlayMyVoice = () => {
    if (!myAudioUrl) return;
    if (isPlayingMyVoice) {
      stopMyVoicePlayback();
      return;
    }
    stopMyVoicePlayback();
    const audio = new Audio(myAudioUrl);
    myVoiceAudioRef.current = audio;
    audio.onended = () => {
      setIsPlayingMyVoice(false);
      myVoiceAudioRef.current = null;
    };
    audio.onerror = () => {
      setIsPlayingMyVoice(false);
      myVoiceAudioRef.current = null;
    };
    setIsPlayingMyVoice(true);
    void audio.play().catch(() => {
      setIsPlayingMyVoice(false);
      myVoiceAudioRef.current = null;
    });
  };

  const activeBennyMood: MascotMood = isRecording
    ? 'listening'
    : isProcessing
      ? 'thinking'
      : mascotMood === 'happy' || mascotMood === 'celebrating' || mascotMood === 'retry'
        ? mascotMood
        : isSpeaking
          ? 'speaking'
          : mascotMood;

  return (
    <section className="w-full max-w-4xl mx-auto px-4 sm:px-6 py-3 sm:py-5 flex flex-col gap-3.5 sm:gap-4">
      {/* Compact Top Bar: Progress Stars */}
      <div className="flex flex-wrap items-center justify-center sm:justify-between gap-2.5">
        <HoneycombProgress
          total={totalQuestions}
          currentIndex={questionIndex}
          completedIds={completedIds}
          questionIds={questionIds}
          onSelectQuestion={onSelectQuestion}
        />
      </div>

      {/* Friendly loader banner (hidden when idle or ready) */}
      {whisperStatus.state !== 'ready' && !parentAssistedMode && (
        <ModelLoaderBanner
          status={whisperStatus}
          onRetryLoad={onRetryModelLoad}
          onEnableParentMode={onEnableParentMode}
          compact
        />
      )}

      {/* MAIN ZERO-DUPLICATE PRACTICE CARD — Everything fits cleanly on mobile! */}
      <div className="bg-white rounded-3xl border border-[#663399]/14 p-5 sm:p-7 shadow-sm flex flex-col items-center text-center gap-4 sm:gap-5">
        <VolumeInlineNotice isSpeaking={isSpeaking} onTestSound={onTestSound} />

        {/* 1. Visual Prompt Zone: HoneyBot + Picture Card + English Question */}
        <div className="w-full flex flex-col items-center gap-3">
          <p className="text-xs font-bold text-[#663399]">
            Listen &amp; Speak! · Escucha y repite en voz alta ({questionIndex + 1}/{totalQuestions})
          </p>

          <div className="flex items-center justify-center gap-3 sm:gap-6 w-full">
            <button
              type="button"
              onClick={onRepeatQuestion}
              disabled={isRecording}
              aria-label="Listen to question — Toca a Benny para escuchar la pregunta"
              className="rounded-full p-1 transition-transform active:scale-95 disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#663399] shrink-0"
            >
              <HoneyBotMascot mood={activeBennyMood} size="sm" audioLevel={audioLevel} />
            </button>

            {(() => {
              if (isHoneyBees) {
                const kidArt = getHoneyBeesKidFeelingArt(question.visualType);
                if (kidArt) {
                  return (
                    <div className="w-full max-w-[272px] sm:max-w-[300px] aspect-[4/3] rounded-3xl bg-[#FFFDF2] border-2 border-[#FFD600]/70 overflow-hidden shadow-sm">
                      <img
                        src={kidArt.src}
                        alt={kidArt.alt}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                    </div>
                  );
                }
                if (question.visualType === 'feelings') {
                  return (
                    <div className="w-full max-w-[272px] sm:max-w-[300px] aspect-[4/3] rounded-3xl bg-[#FFD600]/45 border-2 border-[#FFD600]/70 overflow-hidden shadow-sm grid grid-cols-2 grid-rows-2 gap-0.5">
                      <img
                        src={HONEYBEES_ACTIVITY_ART.kidHappy}
                        alt="Happy"
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                      <img
                        src={HONEYBEES_ACTIVITY_ART.kidSad}
                        alt="Sad"
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                      <img
                        src={HONEYBEES_ACTIVITY_ART.kidAngry}
                        alt="Angry"
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                      <img
                        src={HONEYBEES_ACTIVITY_ART.kidSleepy}
                        alt="Sleepy"
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                    </div>
                  );
                }
              }

              if (
                question.visualType === 'calendar_sat_free' ||
                question.visualType === 'calendar_sat_busy_sun_free'
              ) {
                const spokenText = (lastResult?.rawText || currentCapture?.transcript || '').toLowerCase();
                const isSatFree = question.visualType === 'calendar_sat_free';
                const agreedSun = /sunday/.test(spokenText) && Boolean(lastResult?.matched || currentCapture?.matched);
                const agreedSat = /saturday/.test(spokenText) && isSatFree && Boolean(lastResult?.matched || currentCapture?.matched);
                return (
                  <InteractiveWeekendCalendar
                    state={{
                      fri: 'busy',
                      sat: agreedSat ? 'agreed' : isSatFree ? 'free' : 'busy',
                      sun: agreedSun ? 'agreed' : isSatFree ? 'busy' : 'free',
                      highlightDay: agreedSun ? 'sun' : agreedSat ? 'sat' : isSatFree ? 'sat' : 'sun',
                      planLabel: agreedSun ? 'Sunday Plan!' : agreedSat ? 'Saturday Plan!' : undefined,
                    }}
                  />
                );
              }

              const spokenOrCaptured = lastResult?.rawText || currentCapture?.transcript || '';
              const isHolidayPlanQuestion =
                question.visualType.startsWith('xmas_') ||
                question.visualType === 'royals_games' ||
                question.visualType === 'royals_music' ||
                question.visualType === 'royals_pizza';
              const resolvedVisual =
                spokenOrCaptured && isHolidayPlanQuestion
                  ? detectHolidayActivityVisual(spokenOrCaptured, question.visualType)
                  : { visualType: question.visualType, label: question.promptText };

              return (
                <QuestionVisualCard
                  visualType={resolvedVisual.visualType}
                  label={resolvedVisual.label}
                  size="lg"
                />
              );
            })()}
          </div>

          <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-[#2A1442] tracking-tight text-balance">
            {question.promptText}
          </h2>

          {showExample && (
            <div
              className="inline-flex items-center gap-2 px-4 py-2 rounded-2xl bg-[#FFF7CC] border-2 border-[#FFD600] text-[#2A1442] font-display text-base sm:text-lg font-bold"
              aria-live="polite"
            >
              <ActionIllustration kind="example" size="xs" />
              <span>“{question.exampleText}”</span>
            </div>
          )}

          {lastResult && (
            <div
              className={`mx-auto max-w-md px-5 py-3 rounded-2xl font-display text-lg font-bold flex items-center justify-center gap-2.5 ${
                lastResult.matched
                  ? 'bg-[#FFD600] text-[#2A1442]'
                  : 'bg-[#FAF5FF] border border-[#663399]/20 text-[#663399]'
              }`}
              role="status"
              aria-live="polite"
            >
              {lastResult.matched && (
                <span className="w-7 h-7 rounded-full bg-[#663399] text-white flex items-center justify-center shrink-0">
                  <Check className="w-4 h-4 stroke-[3]" aria-hidden="true" />
                </span>
              )}
              <div className="flex flex-col items-start text-left">
                <span>{lastResult.feedbackText}</span>
                {lastResult.matched && lastResult.tierLabelEs && (
                  <span className="font-sans text-[11px] font-bold text-[#4B2273] leading-tight">
                    {lastResult.tierLabelEs}
                  </span>
                )}
              </div>
            </div>
          )}

          {/* Contextual "My Voice · Escuchar mi voz" button (only appears after recording!) */}
          {myAudioUrl && !isRecording && !isProcessing && (
            <button
              type="button"
              onClick={handleTogglePlayMyVoice}
              className={`min-h-[46px] pl-2 pr-4 py-1.5 rounded-2xl text-xs sm:text-sm font-display font-bold inline-flex items-center gap-2 border transition-all active:scale-95 ${
                isPlayingMyVoice
                  ? 'bg-[#663399] border-[#663399] text-white'
                  : 'bg-white border-[#663399]/24 hover:bg-[#FAF5FF] text-[#663399]'
              }`}
            >
              <ActionIllustration kind="my_voice" size="xs" animated={isPlayingMyVoice} />
              {isPlayingMyVoice ? (
                <>
                  <span>Stop · Detener</span>
                  <Square className="w-3.5 h-3.5 fill-current" aria-hidden="true" />
                </>
              ) : (
                <>
                  <span>My Voice · Escuchar mi voz</span>
                  <Play className="w-3.5 h-3.5 fill-current" aria-hidden="true" />
                </>
              )}
            </button>
          )}
        </div>

        {/* Mic Error Helper if needed */}
        {micErrorEs && (
          <div className="w-full max-w-md rounded-2xl bg-[#FFF7CC] border border-[#E6BE00]/50 p-3.5 text-left space-y-2">
            <p className="text-xs font-semibold text-[#2A1442]">{micErrorEs}</p>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={onOpenParentDrawer}
                className="text-xs font-bold text-[#663399] underline underline-offset-4"
              >
                Ver ayuda
              </button>
              <span className="text-xs text-[#594372]">·</span>
              <button
                type="button"
                onClick={onEnableParentMode}
                className="text-xs font-bold text-[#663399] underline underline-offset-4"
              >
                Continuar sin micrófono
              </button>
            </div>
          </div>
        )}

        {/* 2. Ultra-clear 3-step micro-guide + Giant Center Microphone Button */}
        <div className="flex flex-col items-center gap-2.5 pt-1">
          <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-xs font-bold text-[#594372] pb-1">
            <span>
              <strong className="text-[#663399] tabular-nums">1.</strong> Escucha
            </span>
            <span aria-hidden="true">·</span>
            <span>
              <strong className="text-[#663399] tabular-nums">2.</strong> Toca el micrófono
            </span>
            <span aria-hidden="true">·</span>
            <span>
              <strong className="text-[#663399] tabular-nums">3.</strong> Habla fuerte
            </span>
          </div>

          <div className="relative flex items-center justify-center">
            {isRecording && (
              <>
                <span
                  className="absolute inset-0 rounded-full bg-[#663399]/25 animate-mic-ripple"
                  aria-hidden="true"
                />
                <span
                  className="absolute -inset-3 rounded-full border-4 border-[#FFD600] transition-transform duration-75"
                  style={{
                    transform: `scale(${1 + Math.min(0.24, audioLevel * 0.35)})`,
                  }}
                  aria-hidden="true"
                />
              </>
            )}

            <button
              type="button"
              onClick={onToggleRecord}
              disabled={micDisabled}
              aria-label={
                isRecording
                  ? 'Tap to stop — Vuelve a tocar para parar'
                  : isProcessing
                    ? 'Checking answer — Revisando respuesta'
                    : 'Tap to speak — Toca para hablar'
              }
              aria-pressed={isRecording}
              className={`relative w-28 h-28 sm:w-32 sm:h-32 rounded-full flex items-center justify-center text-white shadow-xl transition-all focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#663399] ${
                isRecording
                  ? 'bg-[#4B2273] border-b-4 border-[#321250] active:translate-y-0.5 active:border-b-2 ring-8 ring-[#FFD600]/65 shadow-[#663399]/35'
                  : micDisabled
                    ? 'bg-[#663399]/45 cursor-not-allowed shadow-none'
                    : 'bg-[#663399] hover:bg-[#582B87] border-b-[5px] border-[#4A1F75] active:translate-y-0.5 active:border-b-2 shadow-[#663399]/30'
              }`}
            >
              {isProcessing ? (
                <Loader2 className="w-11 h-11 animate-spin" aria-hidden="true" />
              ) : isRecording ? (
                <Square className="w-10 h-10 fill-current" aria-hidden="true" />
              ) : (
                <Mic className="w-12 h-12 stroke-[2.2]" aria-hidden="true" />
              )}
            </button>
          </div>

          <div className="space-y-0.5 text-center max-w-xs">
            <p className="font-display text-base sm:text-lg font-extrabold text-[#2A1442] leading-snug">
              {isProcessing
                ? 'Checking… · Revisando…'
                : isRecording
                  ? 'Speak now! · ¡Habla ahora!'
                  : whisperStatus.state === 'loading'
                    ? `Loading voice (${whisperStatus.progress}%)… · Preparando voz…`
                    : 'Tap & Speak · Toca y habla'}
            </p>
            {!isProcessing && whisperStatus.state !== 'loading' && (
              <p
                className={`text-xs sm:text-sm font-bold leading-snug ${
                  isRecording ? 'text-[#663399]' : 'text-[#594372]'
                }`}
              >
                {isRecording
                  ? 'Tap to stop · Toca para parar'
                  : 'Tap again to stop · Toca otra vez para parar'}
              </p>
            )}
          </div>
        </div>

        {/* 3. ONE Clean Row of 3 Big Illustrated Buttons — Unified Yellow Listen + Guarded Next */}
        <div className="grid grid-cols-3 gap-2.5 sm:gap-3 w-full max-w-md pt-1">
          <button
            type="button"
            onClick={onRepeatQuestion}
            disabled={isRecording}
            className={`min-h-[92px] p-2.5 rounded-2xl border border-[#E6BE00] border-b-4 border-b-[#D4AC00] active:translate-y-0.5 active:border-b-2 disabled:opacity-50 flex flex-col items-center justify-center gap-1 transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#663399] ${
              isSpeaking
                ? 'bg-[#FFD600] text-[#2A1442] shadow-sm'
                : 'bg-[#FFD600] hover:bg-[#F2CA00] text-[#2A1442]'
            }`}
          >
            <ActionIllustration kind="listen" size="sm" animated={isSpeaking} />
            <span className="font-display text-xs font-extrabold leading-tight">
              Listen
            </span>
            <span className="text-[11px] font-bold text-[#2A1442]/80 leading-none">
              Escuchar
            </span>
          </button>

          <button
            type="button"
            onClick={onPlayExample}
            disabled={isRecording}
            className="min-h-[92px] p-2.5 rounded-2xl bg-[#FAF5FF] hover:bg-[#F1E6FC] border border-[#663399]/20 border-b-4 border-b-[#D9C6EE] active:translate-y-0.5 active:border-b-2 disabled:opacity-50 text-[#2A1442] flex flex-col items-center justify-center gap-1 transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#663399]"
          >
            <ActionIllustration kind="example" size="sm" />
            <span className="font-display text-xs font-extrabold leading-tight">
              Example
            </span>
            <span className="text-[11px] font-semibold text-[#594372] leading-none">
              Ejemplo
            </span>
          </button>

          <button
            type="button"
            onClick={onNextQuestion}
            disabled={isRecording || isProcessing}
            className={`min-h-[92px] p-2.5 rounded-2xl border active:translate-y-0.5 active:border-b-2 disabled:opacity-45 flex flex-col items-center justify-center gap-1 transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#663399] ${
              isAnswered
                ? 'bg-[#663399] hover:bg-[#552882] border-[#663399] border-b-4 border-b-[#4A1F75] text-white shadow-md shadow-[#663399]/30 ring-2 ring-[#FFD600]'
                : 'bg-[#F8F6FA] hover:bg-[#EFEBF4] border-[#663399]/14 border-b-4 border-b-[#DCD3E6] text-[#594372] opacity-75'
            }`}
          >
            <ActionIllustration kind="next_star" size="sm" />
            <span className="font-display text-xs font-extrabold leading-tight">
              {isLastQuestion ? 'Finish!' : 'Next'}
            </span>
            <span
              className={`text-[11px] font-semibold leading-none ${
                isAnswered ? 'text-[#FFD600]' : 'text-[#594372]/85'
              }`}
            >
              {isLastQuestion ? 'Terminar' : 'Siguiente'}
            </span>
          </button>
        </div>

        {/* Quiet Collapsible Tip + Direct No-Microphone Fallback */}
        {!parentAssistedMode && (
          <div className="w-full max-w-md pt-2 border-t border-[#663399]/10 flex flex-col items-center gap-1.5">
            <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1">
              {question.parentTipEs && (
                <button
                  type="button"
                  onClick={() => setShowParentTip((prev) => !prev)}
                  className="min-h-[36px] px-2.5 py-1 rounded-xl text-xs font-semibold text-[#594372] hover:text-[#663399] inline-flex items-center gap-1 transition-colors"
                >
                  <span>{isRoyals ? 'Ver ayuda de frase' : 'Guía para papás'}</span>
                  {showParentTip ? (
                    <ChevronUp className="w-3.5 h-3.5" aria-hidden="true" />
                  ) : (
                    <ChevronDown className="w-3.5 h-3.5" aria-hidden="true" />
                  )}
                </button>
              )}

              <button
                type="button"
                onClick={onEnableParentMode}
                className="min-h-[36px] px-2.5 py-1 rounded-xl text-xs font-bold text-[#663399] hover:bg-[#FAF5FF] underline underline-offset-4 transition-colors"
              >
                {isRoyals
                  ? '¿Sin micrófono? Prefiero tocar mi respuesta'
                  : '¿Sin micrófono? Tocar respuesta'}
              </button>
            </div>

            {showParentTip && question.parentTipEs && (
              <p className="w-full text-xs text-[#42285E] bg-[#FDFBF7] border border-[#663399]/10 rounded-xl px-3.5 py-2.5 text-left leading-relaxed">
                {question.parentTipEs}
              </p>
            )}
          </div>
        )}

        {voiceModeWarning && (
          <p className="text-xs text-[#594372]">
            Verifica el volumen del celular o lee la pregunta junto con tu peque.
          </p>
        )}
      </div>

      {/* Compact Visual Cue Strip BELOW the mic card so it never pushes the mic off-screen */}
      {orderedRoutineCards.length > 0 && (
        <div className="bg-white rounded-2xl border border-[#FFD600]/75 p-3.5 space-y-2">
          <div className="flex items-center justify-between gap-2">
            <p className="font-display text-xs font-bold text-[#2A1442] inline-flex items-center gap-1.5">
              <Volume2 className="w-4 h-4 text-[#663399] shrink-0" aria-hidden="true" />
              <span>{cueStripTitle || 'Tus dibujos (toca para oír)'}</span>
            </p>
            {onEditRoutineOrder && (
              <button
                type="button"
                onClick={onEditRoutineOrder}
                className="text-xs font-semibold text-[#663399] underline underline-offset-4 whitespace-nowrap"
              >
                Cambiar
              </button>
            )}
          </div>
          <div
            className={`grid gap-2 ${
              orderedRoutineCards.length <= 3
                ? 'grid-cols-3'
                : 'grid-cols-2 sm:grid-cols-4'
            }`}
          >
            {orderedRoutineCards.map((card) => (
              <button
                key={card.id}
                type="button"
                disabled={isRecording}
                onClick={() => onPlayRoutineCard(card)}
                className="p-2 rounded-xl bg-[#FFFDF2] hover:bg-[#FFF7CC] border border-[#FFD600]/60 flex flex-col sm:flex-row items-center gap-1.5 text-center sm:text-left transition-colors"
              >
                <QuestionVisualCard
                  visualType={card.visualType}
                  label={card.label}
                  size="sm"
                />
                <span className="font-display text-[11px] sm:text-xs font-bold text-[#2A1442] leading-tight">
                  {card.label}
                </span>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Simplified Tap-to-Answer / No-Microphone Practice Bar */}
      {(parentAssistedMode || whisperStatus.state === 'error') && (
        <div className="w-full rounded-3xl bg-[#FAF5FF] border border-[#663399]/18 p-5 sm:p-6 space-y-3.5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1.5">
            <div className="flex items-center gap-2 text-[#663399]">
              <HandHeart className="w-5 h-5 shrink-0" aria-hidden="true" />
              <h3 className="font-display text-base font-bold text-[#2A1442]">
                {isRoyals ? 'Modo sin micrófono' : 'Modo sin micrófono (Padres)'}
              </h3>
            </div>
            <p className="text-xs text-[#594372]">
              {lessonTitle} · {isRoyals ? 'Toca tu respuesta en inglés' : 'Toca lo que dijo tu peque'}
            </p>
          </div>

          {question.parentTipEs && (
            <p className="text-xs sm:text-sm text-[#42285E] leading-relaxed">
              {question.parentTipEs}
            </p>
          )}

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            {question.quickChoices.map((choice) => (
              <button
                key={choice.spokenValue}
                type="button"
                onClick={() => onManualChoice(choice.spokenValue)}
                className="min-h-[50px] px-3.5 py-2.5 rounded-2xl bg-white hover:bg-[#FFF7CC] border border-[#663399]/16 text-sm font-bold text-[#2A1442] text-center transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#663399]"
              >
                {choice.label}
              </button>
            ))}
          </div>

          <div className="pt-1 flex justify-start">
            <button
              type="button"
              onClick={onManualSuccess}
              className="min-h-[44px] px-4 py-2 rounded-xl bg-[#663399] hover:bg-[#552882] text-white text-xs font-bold inline-flex items-center gap-1.5 whitespace-nowrap transition-colors"
            >
              <Check className="w-4 h-4" aria-hidden="true" />
              {isRoyals ? 'Ya lo dije en voz alta' : 'Respondió bien'}
            </button>
          </div>
        </div>
      )}
    </section>
  );
}

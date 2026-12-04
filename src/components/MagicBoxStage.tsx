import { useCallback, useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  Check,
  Gift,
  Loader2,
  Mic,
  RotateCcw,
  Sparkles,
  Square,
  Star,
} from 'lucide-react';
import { evaluateSpokenRules, normalizeUtterance } from '../engine/conversationEngine';
import { audioPlayer } from '../services/audioPlayer';
import { LocalAudioRecorder } from '../services/audioRecorder';
import { trimSilence16kHz } from '../services/wavEncoder';
import { whisperClient } from '../services/whisperClient';
import type {
  MagicBoxGameConfig,
  MascotMood,
  MatchResult,
  WhisperStatus,
} from '../types/curriculum';
import { HONEYBEES_MYSTERY_BOX_IMG } from '../data/week5VisualAssets';
import { ActionIllustration } from './ActionIllustration';
import { HoneyBotMascot } from './HoneyBotMascot';
import { ModelLoaderBanner } from './ModelLoaderBanner';
import { QuestionVisualCard } from './QuestionVisualCard';
import { VolumeInlineNotice } from './VolumeCheckButton';

interface MagicBoxStageProps {
  lessonTitle: string;
  config: MagicBoxGameConfig;
  isSpeaking: boolean;
  whisperStatus: WhisperStatus;
  parentAssistedMode: boolean;
  nextStepLabel: string;
  onSpeakClip: (audioId: string, fallbackText: string, mood?: MascotMood) => Promise<unknown>;
  onSpeakBilingualInstruction: (
    enText: string,
    esText: string,
    mood?: MascotMood,
    enAudioId?: string,
  ) => Promise<{ played: boolean; cancelled: boolean }>;
  onTestSound: () => void;
  onRetryModelLoad: () => void;
  onEnableParentMode: () => void;
  onContinue: () => void;
}

/**
 * Voice-unlocks-magic bridge activity ("¡Habla para abrir!").
 * Children speak a short model chunk into the microphone (or tap in Parent/No-Mic mode)
 * to pop open a surprise illustrated magic box and reveal what is inside.
 */
export function MagicBoxStage({
  lessonTitle,
  config,
  isSpeaking,
  whisperStatus,
  parentAssistedMode,
  nextStepLabel,
  onSpeakClip,
  onSpeakBilingualInstruction,
  onTestSound,
  onRetryModelLoad,
  onEnableParentMode,
  onContinue,
}: MagicBoxStageProps) {
  const [boxIndex, setBoxIndex] = useState(0);
  const [openedIds, setOpenedIds] = useState<string[]>([]);
  const [isBoxOpen, setIsBoxOpen] = useState(false);
  const [finished, setFinished] = useState(false);
  const [mascotMood, setMascotMood] = useState<MascotMood>('idle');
  const [isRecording, setIsRecording] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [audioLevel, setAudioLevel] = useState(0);
  const [lastResult, setLastResult] = useState<MatchResult | null>(null);
  const [retryCount, setRetryCount] = useState(0);
  const [micErrorEs, setMicErrorEs] = useState<string | null>(null);

  const recorderRef = useRef<LocalAudioRecorder | null>(null);
  const autoStopTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const mountedRef = useRef(true);

  const totalBoxes = config.items.length;
  const currentBox = config.items[boxIndex] ?? null;
  const micDisabled = isProcessing || (!isRecording && whisperStatus.state === 'loading');

  useEffect(() => {
    mountedRef.current = true;
    setBoxIndex(0);
    setOpenedIds([]);
    setIsBoxOpen(false);
    setFinished(false);
    setLastResult(null);
    setRetryCount(0);
    setMicErrorEs(null);

    const first = config.items[0];
    if (first) {
      void (async () => {
        setMascotMood('speaking');
        const intro = await onSpeakBilingualInstruction(
          config.promptText,
          config.subtitleEs || '¡Di las palabras mágicas en inglés para abrir la caja!',
          'speaking',
          config.promptAudioId,
        );
        if (!mountedRef.current || intro.cancelled) return;
        await new Promise((resolve) => window.setTimeout(resolve, 250));
        if (!mountedRef.current) return;
        await onSpeakClip(first.targetAudioId, first.targetPhrase, 'speaking');
        if (mountedRef.current) setMascotMood('idle');
      })();
    }

    return () => {
      mountedRef.current = false;
      recorderRef.current?.cancel();
      if (autoStopTimerRef.current) {
        clearTimeout(autoStopTimerRef.current);
      }
    };
  }, [config, onSpeakClip, onSpeakBilingualInstruction]);

  const handleListenModel = () => {
    if (!currentBox) return;
    audioPlayer.unlock();
    setMascotMood('speaking');
    void onSpeakClip(currentBox.targetAudioId, currentBox.targetPhrase, 'speaking').then(() => {
      if (mountedRef.current) setMascotMood('idle');
    });
  };

  const unlockCurrentBox = useCallback(
    async (tierLabelEs?: string) => {
      if (!currentBox) return;
      setIsBoxOpen(true);
      setOpenedIds((prev) => (prev.includes(currentBox.id) ? prev : [...prev, currentBox.id]));
      setLastResult({
        matched: true,
        feedbackText: currentBox.revealFeedbackText,
        feedbackAudioId: currentBox.revealFeedbackAudioId,
        tierLabelEs: tierLabelEs || '¡Palabras mágicas logradas!',
        normalizedText: currentBox.targetPhrase.toLowerCase(),
        rawText: currentBox.targetPhrase,
      });
      setMascotMood('celebrating');
      audioPlayer.playChime('celebrate');
      await onSpeakClip(
        currentBox.revealFeedbackAudioId,
        currentBox.revealFeedbackText,
        'celebrating',
      );
    },
    [currentBox, onSpeakClip],
  );

  const handleNextBox = () => {
    audioPlayer.unlock();
    audioPlayer.stop();
    const nextIdx = boxIndex + 1;
    if (nextIdx < totalBoxes) {
      const nextBox = config.items[nextIdx];
      setBoxIndex(nextIdx);
      setIsBoxOpen(false);
      setLastResult(null);
      setRetryCount(0);
      setMascotMood('speaking');
      void onSpeakClip(nextBox.targetAudioId, nextBox.targetPhrase, 'speaking').then(() => {
        if (mountedRef.current) setMascotMood('idle');
      });
    } else {
      setFinished(true);
      setMascotMood('celebrating');
      audioPlayer.playChime('celebrate');
      void onSpeakClip(config.doneAudioId, config.doneText, 'celebrating');
    }
  };

  const handleRestart = () => {
    audioPlayer.unlock();
    audioPlayer.stop();
    recorderRef.current?.cancel();
    setIsRecording(false);
    setBoxIndex(0);
    setOpenedIds([]);
    setIsBoxOpen(false);
    setFinished(false);
    setLastResult(null);
    setRetryCount(0);
    const first = config.items[0];
    if (first) {
      setMascotMood('speaking');
      void onSpeakClip(first.targetAudioId, first.targetPhrase, 'speaking').then(() => {
        if (mountedRef.current) setMascotMood('idle');
      });
    }
  };

  const stopAndEvaluateVoice = useCallback(async () => {
    if (!recorderRef.current || !currentBox) return;
    if (autoStopTimerRef.current) {
      clearTimeout(autoStopTimerRef.current);
      autoStopTimerRef.current = null;
    }
    const activeRecorder = recorderRef.current;
    recorderRef.current = null;

    setIsRecording(false);
    setAudioLevel(0);
    setIsProcessing(true);
    setMascotMood('thinking');
    audioPlayer.playChime('stop');

    await new Promise<void>((resolve) => {
      requestAnimationFrame(() => resolve());
    });

    const recorded = activeRecorder.stop();
    if (recorded.durationSec < 0.22 || recorded.rmsLevel < 0.004) {
      setIsProcessing(false);
      setRetryCount((c) => c + 1);
      setMascotMood('retry');
      setLastResult({
        matched: false,
        feedbackText: `Almost! Say: "${currentBox.targetPhrase}"`,
        feedbackAudioId: currentBox.targetAudioId,
        normalizedText: '',
        rawText: '',
      });
      audioPlayer.playChime('retry');
      await onSpeakClip(currentBox.targetAudioId, currentBox.targetPhrase, 'speaking');
      if (mountedRef.current) setMascotMood('idle');
      return;
    }

    const trimmed = trimSilence16kHz(recorded.samples16kHz);
    try {
      const { text } = await whisperClient.transcribe(trimmed);
      if (!mountedRef.current) return;
      const result = evaluateSpokenRules(
        currentBox.rules,
        text,
        `Let's try again! Say: "${currentBox.targetPhrase}"`,
        currentBox.targetAudioId,
      );
      setIsProcessing(false);
      if (result.matched) {
        await unlockCurrentBox(result.tierLabelEs);
      } else {
        const normalizedText = normalizeUtterance(text);
        const wrongMatch = currentBox.wrongGuessRules?.find((wg) =>
          wg.keywords.some((kw) => normalizedText.includes(normalizeUtterance(kw))),
        );
        setRetryCount((c) => c + 1);
        if (wrongMatch) {
          setLastResult({
            matched: false,
            feedbackText: wrongMatch.replyText,
            feedbackAudioId: wrongMatch.replyAudioId,
            normalizedText,
            rawText: text,
          });
          setMascotMood('retry');
          audioPlayer.playChime('retry');
          await onSpeakClip(wrongMatch.replyAudioId, wrongMatch.replyText, 'speaking');
          if (mountedRef.current) setMascotMood('idle');
        } else {
          setLastResult(result);
          setMascotMood('retry');
          audioPlayer.playChime('retry');
          await onSpeakClip(currentBox.targetAudioId, currentBox.targetPhrase, 'speaking');
          if (mountedRef.current) setMascotMood('idle');
        }
      }
    } catch {
      if (!mountedRef.current) return;
      setIsProcessing(false);
      setRetryCount((c) => c + 1);
      setMascotMood('idle');
    }
  }, [currentBox, onSpeakClip, unlockCurrentBox]);

  const handleToggleRecord = async () => {
    if (!currentBox || isBoxOpen) return;
    if (isRecording) {
      await stopAndEvaluateVoice();
      return;
    }

    setMicErrorEs(null);
    audioPlayer.unlock();
    audioPlayer.stop();

    if (whisperStatus.state === 'idle') {
      whisperClient.load();
    }
    if (whisperStatus.state === 'error') {
      onEnableParentMode();
      return;
    }
    if (!LocalAudioRecorder.isSecureContextReady() || !LocalAudioRecorder.isSupported()) {
      setMicErrorEs('Usa el botón amarillo de abajo para abrir la caja mágica juntos.');
      onEnableParentMode();
      return;
    }

    try {
      const recorder = new LocalAudioRecorder();
      recorderRef.current = recorder;
      await recorder.start(
        (level) => setAudioLevel(level),
        () => {
          void stopAndEvaluateVoice();
        },
      );
      setIsRecording(true);
      setLastResult(null);
      setMascotMood('listening');
      audioPlayer.playChime('start');
      autoStopTimerRef.current = setTimeout(() => {
        void stopAndEvaluateVoice();
      }, 7000);
    } catch {
      recorderRef.current = null;
      setMicErrorEs('No pudimos activar el micrófono. ¡Di la frase fuerte y toca "Abrir juntos"!');
      onEnableParentMode();
    }
  };

  const activeBennyMood: MascotMood = isRecording
    ? 'listening'
    : isProcessing
      ? 'thinking'
      : isBoxOpen || finished
        ? 'celebrating'
        : mascotMood === 'retry'
          ? 'retry'
          : isSpeaking
            ? 'speaking'
            : mascotMood;

  return (
    <section className="w-full max-w-4xl mx-auto px-4 sm:px-6 py-4 sm:py-6 space-y-4">
      {whisperStatus.state !== 'ready' && !parentAssistedMode && !finished && (
        <ModelLoaderBanner
          status={whisperStatus}
          onRetryLoad={onRetryModelLoad}
          onEnableParentMode={onEnableParentMode}
          compact
        />
      )}

      <div className="bg-white rounded-3xl border border-[#663399]/14 p-5 sm:p-7 shadow-sm space-y-5">
        <div className="flex justify-center sm:justify-start">
          <VolumeInlineNotice isSpeaking={isSpeaking} onTestSound={onTestSound} />
        </div>

        {/* Header Row */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pb-4 border-b border-[#663399]/10">
          <div className="flex items-center gap-3 text-left">
            <button
              type="button"
              onClick={handleListenModel}
              disabled={isRecording}
              aria-label="Listen to Benny — Toca a Benny para escuchar"
              className="shrink-0 rounded-full p-0.5 transition-transform active:scale-95 disabled:opacity-60"
            >
              <HoneyBotMascot mood={activeBennyMood} size="sm" audioLevel={audioLevel} />
            </button>
            <div className="space-y-1">
              <p className="text-[11px] font-bold text-[#663399]">
                {lessonTitle} · Magic Box · ¡Habla para abrir!
              </p>
              <h1 className="font-display text-xl sm:text-2xl font-extrabold text-[#2A1442] text-balance">
                {config.title}
              </h1>
              <p className="text-xs sm:text-sm text-[#594372]">{config.subtitleEs}</p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <div className="flex items-center gap-1" aria-label={`Cajas abiertas: ${openedIds.length} de ${totalBoxes}`}>
              {config.items.map((item) => {
                const isOpened = openedIds.includes(item.id);
                return (
                  <Star
                    key={item.id}
                    className={`w-5 h-5 transition-transform ${
                      isOpened ? 'text-[#FFD600] fill-[#FFD600] scale-110' : 'text-[#663399]/20'
                    }`}
                    aria-hidden="true"
                  />
                );
              })}
            </div>
            <span className="text-xs font-bold text-[#594372] tabular-nums">
              {finished ? totalBoxes : boxIndex + 1}/{totalBoxes}
            </span>
          </div>
        </div>

        {!finished && currentBox ? (
          <div className="flex flex-col items-center text-center gap-5">
            {/* Dominant Focal Anchor: Closed Mystery Box OR Popped-Open Surprise! */}
            {!isBoxOpen ? (
              <div className="w-full max-w-md rounded-3xl bg-gradient-to-b from-[#FAF5FF] to-[#FFFDF2] border-2 border-[#663399]/20 p-6 flex flex-col items-center gap-3.5">
                <p className="text-xs font-bold text-[#663399]">
                  {currentBox.boxLabelEs} · {currentBox.clueText}
                </p>

                {/* Animated Custom Illustrated Magic Mystery Box + Layered States */}
                <div className="flex flex-col sm:flex-row items-center justify-center gap-4 sm:gap-6 py-1">
                  {currentBox.isMysteryGuess ? (
                    <div className="relative flex flex-col items-center gap-2">
                      <div
                        className={`relative w-44 h-44 sm:w-52 sm:h-52 rounded-3xl overflow-hidden border-3 shadow-md transition-all duration-300 bg-[#FFFDF2] ${
                          mascotMood === 'retry'
                            ? 'border-rose-400 scale-[0.98] -rotate-2'
                            : isRecording
                              ? 'border-[#FFD600] scale-105 ring-4 ring-[#FFD600]/45'
                              : 'border-[#663399]/25'
                        }`}
                      >
                        <img
                          src={HONEYBEES_MYSTERY_BOX_IMG}
                          alt="Mystery Box cerrada"
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover object-center"
                        />
                        {/* Layered floating mystery ? medallion (never leaks the toy!) */}
                        <span
                          aria-hidden="true"
                          className={`absolute top-2.5 right-2.5 w-11 h-11 rounded-full bg-[#663399] text-[#FFD600] border-3 border-white shadow-md font-display text-2xl font-extrabold flex items-center justify-center ${
                            isRecording ? 'animate-bounce' : ''
                          }`}
                        >
                          ?
                        </span>
                        {/* State overlay when Benny responds negatively ("No, it isn't!") */}
                        {lastResult && !lastResult.matched && (
                          <div className="absolute inset-x-2 bottom-2 rounded-xl bg-rose-600/95 text-white px-2.5 py-1.5 text-xs font-display font-extrabold shadow-sm">
                            No, it isn&apos;t! Try again!
                          </div>
                        )}
                      </div>
                      <span className="text-[11px] font-extrabold text-[#663399]">
                        {isRecording
                          ? 'Benny está escuchando tu pregunta…'
                          : mascotMood === 'retry'
                            ? '¡Benny dice que no! Pregunta por otro juguete'
                            : '¿Qué juguete está escondido adentro?'}
                      </span>
                    </div>
                  ) : (
                    <>
                      <svg
                        viewBox="0 0 180 156"
                        className={`w-36 h-32 sm:w-44 sm:h-36 transition-transform duration-200 shrink-0 ${
                          isRecording ? 'scale-105' : ''
                        }`}
                        fill="none"
                        aria-hidden="true"
                      >
                        <ellipse cx="90" cy="136" rx="64" ry="12" fill="#663399" fillOpacity="0.12" />
                        <rect
                          x="34"
                          y="62"
                          width="112"
                          height="70"
                          rx="16"
                          fill="#663399"
                          stroke="#2A1442"
                          strokeWidth="4"
                        />
                        <rect x="78" y="62" width="24" height="70" fill="#FFD600" />
                        <line x1="78" y1="62" x2="78" y2="132" stroke="#2A1442" strokeWidth="3" />
                        <line x1="102" y1="62" x2="102" y2="132" stroke="#2A1442" strokeWidth="3" />
                        <rect
                          x="24"
                          y="42"
                          width="132"
                          height="26"
                          rx="10"
                          fill="#FFD600"
                          stroke="#2A1442"
                          strokeWidth="4"
                        />
                        <path
                          d="M90 42 C72 16 46 22 58 42 Z"
                          fill="#FF8AA8"
                          stroke="#2A1442"
                          strokeWidth="3.5"
                          strokeLinejoin="round"
                        />
                        <path
                          d="M90 42 C108 16 134 22 122 42 Z"
                          fill="#FF8AA8"
                          stroke="#2A1442"
                          strokeWidth="3.5"
                          strokeLinejoin="round"
                        />
                        <circle cx="90" cy="40" r="8" fill="#FFD600" stroke="#2A1442" strokeWidth="3.5" />
                        <circle cx="90" cy="98" r="18" fill="#FFFFFF" stroke="#2A1442" strokeWidth="3.5" />
                        <text
                          x="90"
                          y="106"
                          textAnchor="middle"
                          fill="#663399"
                          fontSize="24"
                          fontWeight="900"
                          fontFamily="sans-serif"
                        >
                          ?
                        </text>
                        <path
                          d="M26 24 L29 31 L36 34 L29 37 L26 44 L23 37 L16 34 L23 31 Z"
                          fill="#FFD600"
                        />
                        <path
                          d="M154 20 L156.5 26 L162 28.5 L156.5 31 L154 37 L151.5 31 L146 28.5 L151.5 26 Z"
                          fill="#663399"
                        />
                      </svg>

                      <div className="flex flex-col items-center gap-1.5">
                        <span className="text-[11px] font-bold text-[#663399]">Pista visual</span>
                        <div className="rounded-2xl p-1.5 bg-white/90 border-2 border-dashed border-[#663399]/30 opacity-85">
                          <QuestionVisualCard
                            visualType={currentBox.revealVisualType}
                            label={currentBox.clueText}
                            size="sm"
                          />
                        </div>
                      </div>
                    </>
                  )}
                </div>

                {/* Magic Words Prompt + Yellow Listen Model Button */}
                <div className="space-y-2.5">
                  <p className="text-xs font-bold text-[#594372]">
                    Di las palabras mágicas en inglés:
                  </p>
                  <p className="font-display text-2xl sm:text-3xl font-extrabold text-[#2A1442]">
                    “{currentBox.targetPhrase}”
                  </p>
                  <button
                    type="button"
                    disabled={isRecording}
                    onClick={handleListenModel}
                    className="min-h-[50px] pl-3 pr-5 py-2 rounded-2xl bg-[#FFD600] hover:bg-[#F2CA00] border border-[#E6BE00] border-b-4 border-b-[#D4AC00] active:translate-y-0.5 active:border-b-2 disabled:opacity-50 text-[#2A1442] font-display text-sm sm:text-base font-extrabold inline-flex items-center gap-2 transition-all whitespace-nowrap"
                  >
                    <ActionIllustration kind="listen" size="sm" animated={isSpeaking} />
                    <span>Listen · Escuchar</span>
                  </button>
                </div>
              </div>
            ) : (
              /* OPENED SURPRISE REVEAL! */
              <div className="w-full max-w-md rounded-3xl bg-gradient-to-b from-[#FFF7CC] to-white border-2 border-[#FFD600] p-6 flex flex-col items-center gap-3.5 shadow-sm">
                <div className="inline-flex items-center gap-1.5 text-xs font-extrabold text-emerald-700 bg-emerald-50 border border-emerald-200 px-3 py-1 rounded-xl">
                  <Sparkles className="w-4 h-4 text-[#D9A700]" aria-hidden="true" />
                  <span>
                    {currentBox.isMysteryGuess
                      ? `Yes, it is! · ¡Lo descubriste! (${lastResult?.tierLabelEs || '¡Genial!'})`
                      : `¡Sorpresa abierta! · ${lastResult?.tierLabelEs || '¡Excelente!'}`}
                  </span>
                </div>

                <div className="relative">
                  <QuestionVisualCard
                    visualType={currentBox.revealVisualType}
                    label={currentBox.revealTitle}
                    size="lg"
                  />
                  <span
                    aria-hidden="true"
                    className="absolute -top-2.5 -right-2.5 w-10 h-10 rounded-full bg-emerald-600 text-white border-3 border-white shadow-md flex items-center justify-center"
                  >
                    <Check className="w-5 h-5 stroke-[3]" />
                  </span>
                </div>

                <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-[#2A1442]">
                  {currentBox.revealTitle}
                </h2>
                <p className="text-sm sm:text-base font-bold text-[#4B2273]">
                  “{currentBox.revealFeedbackText}”
                </p>

                <button
                  type="button"
                  onClick={handleNextBox}
                  className="mt-1 min-h-[56px] px-7 py-3 rounded-2xl bg-[#663399] hover:bg-[#552882] border-b-4 border-[#4A1F75] active:translate-y-0.5 active:border-b-2 text-white font-display text-base sm:text-lg font-extrabold shadow-lg shadow-[#663399]/25 inline-flex items-center gap-2 transition-all whitespace-nowrap"
                >
                  <span>
                    {boxIndex + 1 < totalBoxes ? 'Next Box! · ¡Siguiente caja!' : 'See All! · ¡Ver todo!'}
                  </span>
                  <ArrowRight className="w-5 h-5" aria-hidden="true" />
                </button>
              </div>
            )}

            {/* Gentle Retry Message */}
            {!isBoxOpen && lastResult && !lastResult.matched && (
              <p
                role="status"
                aria-live="polite"
                className="px-4 py-2 rounded-2xl bg-[#FAF5FF] border border-[#663399]/20 text-sm font-bold text-[#663399]"
              >
                {lastResult.feedbackText}
              </p>
            )}

            {micErrorEs && !isBoxOpen && (
              <p className="text-xs font-semibold text-[#594372] max-w-md">{micErrorEs}</p>
            )}

            {/* Giant Center Microphone OR Fallback Open Button */}
            {!isBoxOpen && (
              <div className="flex flex-col items-center gap-3">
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
                    onClick={() => {
                      void handleToggleRecord();
                    }}
                    disabled={micDisabled}
                    aria-label={
                      isRecording
                        ? 'Tap to stop — Toca para parar'
                        : 'Tap and say the magic words — Toca y di las palabras mágicas'
                    }
                    className={`relative w-24 h-24 sm:w-28 sm:h-28 rounded-full flex items-center justify-center text-white shadow-xl transition-all focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#663399] ${
                      isRecording
                        ? 'bg-[#4B2273] border-b-4 border-[#321250] ring-8 ring-[#FFD600]/65'
                        : micDisabled
                          ? 'bg-[#663399]/45 cursor-not-allowed shadow-none'
                          : 'bg-[#663399] hover:bg-[#582B87] border-b-[5px] border-[#4A1F75] active:translate-y-0.5 active:border-b-2'
                    }`}
                  >
                    {isProcessing ? (
                      <Loader2 className="w-10 h-10 animate-spin" aria-hidden="true" />
                    ) : isRecording ? (
                      <Square className="w-9 h-9 fill-current" aria-hidden="true" />
                    ) : (
                      <Mic className="w-11 h-11 stroke-[2.2]" aria-hidden="true" />
                    )}
                  </button>
                </div>

                <p className="font-display text-sm sm:text-base font-extrabold text-[#2A1442]">
                  {isProcessing
                    ? 'Opening… · Abriendo…'
                    : isRecording
                      ? 'Say it loud! · ¡Dilo fuerte y toca para parar!'
                      : 'Tap mic & say it! · Toca el micrófono y dilo'}
                </p>

                {/* Always-available Zero-Frustration No-Mic / Parent-Assisted Reveal */}
                {(parentAssistedMode || whisperStatus.state === 'error' || retryCount >= 1) ? (
                  <button
                    type="button"
                    disabled={isRecording || isProcessing}
                    onClick={() => {
                      void unlockCurrentBox('¡Lo dijiste en voz alta!');
                    }}
                    className="min-h-[46px] px-5 py-2 rounded-2xl bg-[#FFF7CC] hover:bg-[#FFD600] border border-[#E6BE00] text-[#2A1442] font-display text-sm font-extrabold inline-flex items-center gap-2 transition-colors whitespace-nowrap"
                  >
                    <Gift className="w-4 h-4 text-[#663399]" aria-hidden="true" />
                    <span>Ya lo dije fuerte · ¡Abrir caja!</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    disabled={isRecording || isProcessing}
                    onClick={() => {
                      void unlockCurrentBox('¡Lo dijiste en voz alta!');
                    }}
                    className="min-h-[38px] px-3 py-1 text-xs font-bold text-[#663399] underline underline-offset-4 hover:text-[#4B2273]"
                  >
                    ¿Sin micrófono? Ya lo dije en voz alta · Abrir caja
                  </button>
                )}
              </div>
            )}
          </div>
        ) : (
          /* All Magic Boxes Opened Celebration */
          <div className="py-4 flex flex-col items-center text-center gap-5">
            <div className="space-y-1.5 max-w-md">
              <p className="text-xs font-extrabold text-[#663399]">
                +2 ★ · ¡Abriste todas las cajas mágicas con tu voz!
              </p>
              <h2 className="font-display text-2xl font-extrabold text-[#2A1442] text-balance">
                {config.doneText}
              </h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 w-full max-w-2xl">
              {config.items.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    audioPlayer.unlock();
                    void onSpeakClip(item.targetAudioId, item.targetPhrase, 'happy');
                  }}
                  className="rounded-2xl bg-[#FFFDF4] hover:bg-[#FFF7CC] border border-[#FFD600]/80 p-3 flex flex-col items-center gap-1.5 transition-colors"
                >
                  <QuestionVisualCard
                    visualType={item.revealVisualType}
                    label={item.revealTitle}
                    size="sm"
                  />
                  <span className="font-display text-xs sm:text-sm font-extrabold text-[#2A1442]">
                    {item.targetPhrase}
                  </span>
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
              <button
                type="button"
                onClick={onContinue}
                className="min-h-[58px] px-7 py-3.5 rounded-2xl bg-[#663399] hover:bg-[#552882] border-b-4 border-[#4A1F75] active:translate-y-0.5 active:border-b-2 text-white font-display text-lg font-extrabold shadow-lg shadow-[#663399]/25 inline-flex items-center justify-center gap-2.5 transition-all whitespace-nowrap"
              >
                <span>{nextStepLabel}</span>
                <ArrowRight className="w-5 h-5" aria-hidden="true" />
              </button>

              <button
                type="button"
                onClick={handleRestart}
                className="min-h-[48px] px-4 py-2.5 rounded-2xl bg-[#FAF5FF] hover:bg-[#EFE4FA] text-[#663399] font-display text-sm font-bold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap"
              >
                <RotateCcw className="w-4 h-4" aria-hidden="true" />
                <span>Play again · Otra vez</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}

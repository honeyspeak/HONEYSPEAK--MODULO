import { useCallback, useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  Check,
  Loader2,
  MessageCircleQuestion,
  Mic,
  RefreshCw,
  Sparkles,
  Square,
} from 'lucide-react';
import { evaluateSpokenRules } from '../engine/conversationEngine';
import { audioPlayer } from '../services/audioPlayer';
import { LocalAudioRecorder } from '../services/audioRecorder';
import { encodeCompactWavDataUrl, trimSilence16kHz } from '../services/wavEncoder';
import { whisperClient } from '../services/whisperClient';
import type {
  AskBennyConfig,
  AskBennyReply,
  MascotMood,
  MatchResult,
  WhisperStatus,
} from '../types/curriculum';
import type { AnswerCaptureMode } from '../types/submissions';
import {
  detectHolidayActivityVisual,
  detectToyVisual,
  HONEYBEES_MYSTERY_BOX_IMG,
} from '../data/week5VisualAssets';
import { ActionIllustration } from './ActionIllustration';
import { HoneyBotMascot } from './HoneyBotMascot';
import { ModelLoaderBanner } from './ModelLoaderBanner';
import { QuestionVisualCard } from './QuestionVisualCard';
import { VolumeInlineNotice } from './VolumeCheckButton';

interface AskBennyStageProps {
  lessonTitle: string;
  config: AskBennyConfig;
  isSpeaking: boolean;
  whisperStatus: WhisperStatus;
  parentAssistedMode: boolean;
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
  onCapturedAsk?: (
    result: MatchResult,
    mode: AnswerCaptureMode,
    audioDataUrl?: string,
    audioDurationSec?: number,
  ) => void;
  onComplete: () => void;
}

/**
 * Role-reversal closing turn ("Ask Benny! · ¡Ahora tú le preguntas a Benny!").
 * Trains children (4-7 yrs) not only to answer, but to ASK the mission's main question
 * using their voice (or 1-tap no-mic helper), unlocking a playful illustrated reply from Benny.
 */
export function AskBennyStage({
  lessonTitle,
  config,
  isSpeaking,
  whisperStatus,
  parentAssistedMode,
  onSpeakClip,
  onSpeakBilingualInstruction,
  onTestSound,
  onRetryModelLoad,
  onEnableParentMode,
  onCapturedAsk,
  onComplete,
}: AskBennyStageProps) {
  const [replyIndex, setReplyIndex] = useState<number | null>(null);
  const [askedCount, setAskedCount] = useState(0);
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

  const currentReply: AskBennyReply | null =
    replyIndex !== null ? (config.bennyReplies[replyIndex] ?? null) : null;
  const micDisabled = isProcessing || (!isRecording && whisperStatus.state === 'loading');

  useEffect(() => {
    mountedRef.current = true;
    setReplyIndex(null);
    setAskedCount(0);
    setLastResult(null);
    setRetryCount(0);
    setMicErrorEs(null);

    void (async () => {
      setMascotMood('speaking');
      const intro = await onSpeakBilingualInstruction(
        config.promptText,
        config.subtitleEs || '¡Ahora tú eres la maestra o el maestro! Pregúntale a Benny en inglés.',
        'speaking',
        config.promptAudioId,
      );
      if (!mountedRef.current || intro.cancelled) return;
      await new Promise((resolve) => window.setTimeout(resolve, 260));
      if (!mountedRef.current) return;
      await onSpeakClip(config.targetQuestionAudioId, config.targetQuestionText, 'speaking');
      if (mountedRef.current) setMascotMood('idle');
    })();

    return () => {
      mountedRef.current = false;
      recorderRef.current?.cancel();
      if (autoStopTimerRef.current) {
        clearTimeout(autoStopTimerRef.current);
      }
    };
  }, [config, onSpeakClip, onSpeakBilingualInstruction]);

  const handleHearTargetQuestion = () => {
    audioPlayer.unlock();
    setMascotMood('speaking');
    void onSpeakClip(config.targetQuestionAudioId, config.targetQuestionText, 'speaking').then(
      () => {
        if (mountedRef.current) setMascotMood('idle');
      },
    );
  };

  const getReplyText = (reply: AskBennyReply | null | undefined) =>
    reply?.replyText || reply?.text || 'Great question!';
  const getReplyAudioId = (reply: AskBennyReply | null | undefined) =>
    reply?.replyAudioId || reply?.audioId || config.doneAudioId;
  const getReplyLabel = (reply: AskBennyReply | null | undefined) =>
    reply?.visualLabel || reply?.badgeEs || getReplyText(reply);

  const revealBennyReply = useCallback(
    async (tierLabelEs?: string) => {
      if (config.bennyReplies.length === 0) return;
      const nextIdx =
        replyIndex === null ? 0 : (replyIndex + 1) % config.bennyReplies.length;
      const chosen = config.bennyReplies[nextIdx];
      const text = chosen.replyText || chosen.text || 'Great question!';
      const audioId = chosen.replyAudioId || chosen.audioId || config.doneAudioId;
      setReplyIndex(nextIdx);
      setAskedCount((c) => c + 1);
      setLastResult({
        matched: true,
        feedbackText: text,
        feedbackAudioId: audioId,
        tierLabelEs: tierLabelEs || '¡Gran pregunta en inglés!',
        normalizedText: config.targetQuestionText.toLowerCase(),
        rawText: config.targetQuestionText,
      });
      setMascotMood('celebrating');
      audioPlayer.playChime('celebrate');
      await onSpeakClip(audioId, text, 'happy');
      if (mountedRef.current) {
        setMascotMood('happy');
      }
    },
    [config.bennyReplies, config.doneAudioId, config.targetQuestionText, onSpeakClip, replyIndex],
  );

  const handleAskAgain = () => {
    audioPlayer.unlock();
    audioPlayer.stop();
    setLastResult(null);
    setRetryCount(0);
    setMascotMood('speaking');
    void onSpeakClip(config.targetQuestionAudioId, config.targetQuestionText, 'speaking').then(
      () => {
        if (mountedRef.current) setMascotMood('idle');
      },
    );
  };

  const stopAndEvaluateQuestion = useCallback(async () => {
    if (!recorderRef.current) return;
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
        feedbackText: `Almost! Ask Benny: "${config.targetQuestionText}"`,
        feedbackAudioId: config.targetQuestionAudioId,
        normalizedText: '',
        rawText: '',
      });
      audioPlayer.playChime('retry');
      await onSpeakClip(config.targetQuestionAudioId, config.targetQuestionText, 'speaking');
      if (mountedRef.current) setMascotMood('idle');
      return;
    }

    const trimmed = trimSilence16kHz(recorded.samples16kHz);
    const transcriptionPromise = whisperClient.transcribe(trimmed);
    await new Promise<void>((resolve) => setTimeout(resolve, 0));
    const { dataUrl: compactWavUrl, durationSec: compactDuration } =
      encodeCompactWavDataUrl(trimmed);

    try {
      const { text } = await transcriptionPromise;
      if (!mountedRef.current) return;
      const evaluation = evaluateSpokenRules(
        config.rules,
        text,
        `Let's try again! Ask Benny: "${config.targetQuestionText}"`,
        config.targetQuestionAudioId,
      );
      setIsProcessing(false);
      onCapturedAsk?.(evaluation, 'voice', compactWavUrl, compactDuration);
      if (evaluation.matched) {
        await revealBennyReply(evaluation.tierLabelEs);
      } else {
        setRetryCount((c) => c + 1);
        setLastResult(evaluation);
        setMascotMood('retry');
        audioPlayer.playChime('retry');
        await onSpeakClip(config.targetQuestionAudioId, config.targetQuestionText, 'speaking');
        if (mountedRef.current) setMascotMood('idle');
      }
    } catch {
      if (!mountedRef.current) return;
      setIsProcessing(false);
      setRetryCount((c) => c + 1);
      setMascotMood('idle');
    }
  }, [
    config.rules,
    config.targetQuestionAudioId,
    config.targetQuestionText,
    onCapturedAsk,
    onSpeakClip,
    revealBennyReply,
  ]);

  const handleToggleRecord = async () => {
    if (isRecording) {
      await stopAndEvaluateQuestion();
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
      setMicErrorEs('¡Pregúntale en voz alta y toca el botón de abajo para escuchar a Benny!');
      onEnableParentMode();
      return;
    }

    try {
      const recorder = new LocalAudioRecorder();
      recorderRef.current = recorder;
      await recorder.start(
        (level) => setAudioLevel(level),
        () => {
          void stopAndEvaluateQuestion();
        },
      );
      setIsRecording(true);
      setLastResult(null);
      setMascotMood('listening');
      audioPlayer.playChime('start');
      autoStopTimerRef.current = setTimeout(() => {
        void stopAndEvaluateQuestion();
      }, 7500);
    } catch {
      recorderRef.current = null;
      setMicErrorEs('¡Haz la pregunta en voz alta y toca el botón amarillo para oír a Benny!');
      onEnableParentMode();
    }
  };

  const activeBennyMood: MascotMood = isRecording
    ? 'listening'
    : isProcessing
      ? 'thinking'
      : mascotMood === 'celebrating' || mascotMood === 'happy' || mascotMood === 'retry'
        ? mascotMood
        : isSpeaking
          ? 'speaking'
          : 'idle';

  return (
    <section className="w-full max-w-4xl mx-auto px-4 sm:px-6 py-4 sm:py-6 space-y-4">
      {whisperStatus.state !== 'ready' && !parentAssistedMode && (
        <ModelLoaderBanner
          status={whisperStatus}
          onRetryLoad={onRetryModelLoad}
          onEnableParentMode={onEnableParentMode}
          compact
        />
      )}

      <div className="bg-white rounded-3xl border border-[#663399]/14 p-5 sm:p-7 shadow-sm flex flex-col items-center text-center gap-5">
        <VolumeInlineNotice isSpeaking={isSpeaking} onTestSound={onTestSound} />

        {/* Role-Reversal Header */}
        <div className="space-y-1.5 max-w-xl">
          <p className="text-xs font-extrabold text-[#663399]">
            {lessonTitle} · Role Reversal · ¡Ahora tú le preguntas a Benny!
          </p>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#2A1442] text-balance">
            {config.title}
          </h1>
          <p className="text-xs sm:text-sm text-[#594372]">{config.subtitleEs}</p>
        </div>

        {/* Dominant Stage: Question Card + Benny's Live Answer Reveal */}
        <div className="w-full max-w-2xl rounded-3xl bg-gradient-to-b from-[#FAF5FF] to-[#FFFDF4] border-2 border-[#FFD600]/80 p-5 sm:p-6 flex flex-col items-center gap-4">
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 sm:gap-6 w-full">
            <button
              type="button"
              disabled={isRecording}
              onClick={() => {
                if (currentReply) {
                  audioPlayer.unlock();
                  void onSpeakClip(getReplyAudioId(currentReply), getReplyText(currentReply), 'happy');
                } else {
                  handleHearTargetQuestion();
                }
              }}
              aria-label="Listen to Benny — Toca a Benny"
              className="shrink-0 rounded-full p-1 transition-transform active:scale-95"
            >
              <HoneyBotMascot mood={activeBennyMood} size="md" audioLevel={audioLevel} />
            </button>

            {currentReply ? (
              <div className="flex flex-col items-center sm:items-start text-center sm:text-left gap-2.5">
                <div className="flex flex-wrap items-center gap-1.5 text-xs font-extrabold">
                  <span className="inline-flex items-center gap-1.5 text-emerald-700">
                    <Sparkles className="w-4 h-4 text-[#D9A700]" aria-hidden="true" />
                    <span>
                      Benny responde · {lastResult?.tierLabelEs || '¡Excelente pregunta!'}
                    </span>
                  </span>
                  {currentReply.responseTone === 'accept' && (
                    <span className="px-2 py-0.5 rounded-lg bg-emerald-100 text-emerald-800 border border-emerald-300 text-[11px]">
                      Accepts · ¡Acepta!
                    </span>
                  )}
                  {currentReply.responseTone === 'decline' && (
                    <span className="px-2 py-0.5 rounded-lg bg-rose-100 text-rose-800 border border-rose-300 text-[11px]">
                      Declines politely · Declina amablemente
                    </span>
                  )}
                  {currentReply.responseTone === 'alternative' && (
                    <span className="px-2 py-0.5 rounded-lg bg-[#FFF7CC] text-[#2A1442] border border-[#FFD600] text-[11px]">
                      Alternative · Propone alternativa
                    </span>
                  )}
                </div>
                {(() => {
                  const spokenQ = lastResult?.rawText || '';
                  let replyVisual = currentReply.visualType;
                  let replyLabel = getReplyLabel(currentReply);
                  if (currentReply.responseTone === 'accept' && spokenQ) {
                    const detectedAct = detectHolidayActivityVisual(spokenQ, currentReply.visualType);
                    replyVisual = detectedAct.visualType;
                    replyLabel = detectedAct.label;
                  } else if (config.reactionStyle === 'mystery_box' && spokenQ && /no,/i.test(getReplyText(currentReply))) {
                    const guessedToy = detectToyVisual(spokenQ);
                    if (guessedToy) {
                      replyVisual = guessedToy.visualType;
                      replyLabel = guessedToy.label;
                    }
                  }
                  return (
                    <div className="flex items-center gap-3.5 bg-white rounded-2xl border-2 border-[#FFD600] p-3 shadow-xs">
                      <QuestionVisualCard
                        visualType={replyVisual}
                        label={replyLabel}
                        size="sm"
                      />
                      <p className="font-display text-xl sm:text-2xl font-extrabold text-[#2A1442] text-left leading-snug">
                        “{getReplyText(currentReply)}”
                      </p>
                    </div>
                  );
                })()}
              </div>
            ) : config.hideVisualUntilReply ? (
              <div className="relative w-36 h-36 sm:w-44 sm:h-44 rounded-3xl overflow-hidden border-2 border-[#663399]/25 bg-[#FFFDF2] shadow-sm">
                <img
                  src={HONEYBEES_MYSTERY_BOX_IMG}
                  alt="Caja misteriosa de Benny"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover object-center"
                />
                <span
                  aria-hidden="true"
                  className={`absolute top-2 right-2 w-9 h-9 rounded-full bg-[#663399] text-[#FFD600] border-2 border-white shadow font-display text-xl font-extrabold flex items-center justify-center ${
                    isRecording ? 'animate-bounce' : ''
                  }`}
                >
                  ?
                </span>
              </div>
            ) : (
              <div className="flex flex-col items-center gap-2">
                <QuestionVisualCard
                  visualType={config.visualType}
                  label={config.targetQuestionText}
                  size="md"
                />
              </div>
            )}
          </div>

          {/* Target Question Prompt Box + Yellow Listen Model Button */}
          <div className="w-full border-t border-[#663399]/10 pt-4 flex flex-col items-center gap-2.5">
            <p className="text-xs font-bold text-[#594372] inline-flex items-center gap-1.5">
              <MessageCircleQuestion className="w-4 h-4 text-[#663399]" aria-hidden="true" />
              <span>Pregúntale a Benny en inglés:</span>
            </p>
            <p className="font-display text-2xl sm:text-3xl font-extrabold text-[#2A1442] text-balance">
              “{config.targetQuestionText}”
            </p>
            <button
              type="button"
              disabled={isRecording}
              onClick={handleHearTargetQuestion}
              className="min-h-[50px] pl-3 pr-5 py-2 rounded-2xl bg-[#FFD600] hover:bg-[#F2CA00] border border-[#E6BE00] border-b-4 border-b-[#D4AC00] active:translate-y-0.5 active:border-b-2 disabled:opacity-50 text-[#2A1442] font-display text-sm sm:text-base font-extrabold inline-flex items-center gap-2 transition-all whitespace-nowrap"
            >
              <ActionIllustration kind="listen" size="sm" animated={isSpeaking} />
              <span>Hear Question · Escuchar pregunta</span>
            </button>
          </div>
        </div>

        {/* Retry feedback if needed */}
        {lastResult && !lastResult.matched && (
          <p
            role="status"
            aria-live="polite"
            className="px-4 py-2 rounded-2xl bg-[#FAF5FF] border border-[#663399]/20 text-sm font-bold text-[#663399]"
          >
            {lastResult.feedbackText}
          </p>
        )}

        {micErrorEs && <p className="text-xs font-semibold text-[#594372] max-w-md">{micErrorEs}</p>}

        {/* Mic Control Zone */}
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
                  : 'Tap and ask Benny — Toca y pregúntale a Benny'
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
              ? 'Benny is thinking… · Benny está pensando…'
              : isRecording
                ? 'Ask Benny now! · ¡Pregúntale fuerte y toca para parar!'
                : askedCount > 0
                  ? 'Ask again for another answer! · ¡Pregúntale otra vez!'
                  : 'Tap mic & ask Benny! · Toca el micrófono y pregunta'}
          </p>

          {/* Zero-Frustration Tap-to-Ask Helper */}
          {parentAssistedMode || whisperStatus.state === 'error' || retryCount >= 1 ? (
            <button
              type="button"
              disabled={isRecording || isProcessing}
              onClick={() => {
                onCapturedAsk?.(
                  {
                    matched: true,
                    feedbackText: getReplyText(config.bennyReplies[0]),
                    feedbackAudioId: getReplyAudioId(config.bennyReplies[0]),
                    normalizedText: config.targetQuestionText.toLowerCase(),
                    rawText: config.targetQuestionText,
                  },
                  'parent_assisted',
                );
                void revealBennyReply('¡Le preguntaste a Benny en voz alta!');
              }}
              className="min-h-[46px] px-5 py-2 rounded-2xl bg-[#FFF7CC] hover:bg-[#FFD600] border border-[#E6BE00] text-[#2A1442] font-display text-sm font-extrabold inline-flex items-center gap-2 transition-colors whitespace-nowrap"
            >
              <Check className="w-4 h-4 text-[#663399] stroke-[3]" aria-hidden="true" />
              <span>¡Ya le pregunté! Escuchar a Benny</span>
            </button>
          ) : (
            <button
              type="button"
              disabled={isRecording || isProcessing}
              onClick={() => {
                onCapturedAsk?.(
                  {
                    matched: true,
                    feedbackText: getReplyText(config.bennyReplies[0]),
                    feedbackAudioId: getReplyAudioId(config.bennyReplies[0]),
                    normalizedText: config.targetQuestionText.toLowerCase(),
                    rawText: config.targetQuestionText,
                  },
                  'parent_assisted',
                );
                void revealBennyReply('¡Le preguntaste a Benny en voz alta!');
              }}
              className="min-h-[38px] px-3 py-1 text-xs font-bold text-[#663399] underline underline-offset-4 hover:text-[#4B2273]"
            >
              ¿Sin micrófono? Pregunta en voz alta y toca aquí
            </button>
          )}
        </div>

        {/* Bottom Actions: Ask Another Reply + Finish & Open Reward Chest */}
        <div className="w-full max-w-xl border-t border-[#663399]/10 pt-4 flex flex-col sm:flex-row items-center justify-center gap-3">
          {askedCount > 0 && config.bennyReplies.length > 1 && (
            <button
              type="button"
              disabled={isRecording || isProcessing}
              onClick={handleAskAgain}
              className="min-h-[50px] px-5 py-2.5 rounded-2xl bg-[#FAF5FF] hover:bg-[#EFE4FA] border border-[#663399]/18 text-[#663399] font-display text-sm font-bold inline-flex items-center gap-2 transition-colors whitespace-nowrap"
            >
              <RefreshCw className="w-4 h-4" aria-hidden="true" />
              <span>Ask again · Otra respuesta</span>
            </button>
          )}

          <button
            type="button"
            disabled={isRecording || isProcessing}
            onClick={() => {
              audioPlayer.stop();
              onComplete();
            }}
            className={`min-h-[56px] px-7 py-3 rounded-2xl border-b-4 active:translate-y-0.5 active:border-b-2 font-display text-base sm:text-lg font-extrabold inline-flex items-center justify-center gap-2 transition-all whitespace-nowrap ${
              askedCount > 0
                ? 'bg-[#663399] hover:bg-[#552882] border-[#4A1F75] text-white shadow-lg shadow-[#663399]/25 ring-2 ring-[#FFD600]'
                : 'bg-[#F8F6FA] hover:bg-[#EFEBF4] border-[#DCD3E6] text-[#594372]'
            }`}
          >
            <span>
              {askedCount > 0 ? 'Finish! · ¡Terminar y abrir cofre!' : 'Skip to Finish · Terminar'}
            </span>
            <ArrowRight className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        {config.parentTipEs && (
          <p className="text-xs text-[#594372] max-w-lg leading-relaxed">
            <strong className="text-[#2A1442]">Tip para papás:</strong> {config.parentTipEs}
          </p>
        )}
      </div>
    </section>
  );
}

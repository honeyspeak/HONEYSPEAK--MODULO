import { useCallback, useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  CalendarDays,
  Check,
  CheckCircle2,
  Loader2,
  MessageCircleQuestion,
  Mic,
  PartyPopper,
  RefreshCw,
  Sparkles,
  Square,
} from 'lucide-react';
import {
  evaluateSpokenRules,
  extractWeekendDay,
  normalizeUtterance,
} from '../engine/conversationEngine';
import { audioPlayer } from '../services/audioPlayer';
import { LocalAudioRecorder } from '../services/audioRecorder';
import { encodeCompactWavDataUrl, trimSilence16kHz } from '../services/wavEncoder';
import { whisperClient } from '../services/whisperClient';
import type {
  AskBennyConfig,
  AskBennyReply,
  ContextualPreferenceEntry,
  MascotMood,
  MatchResult,
  QuestionVisualType,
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
import { InteractiveWeekendCalendar } from './InteractiveWeekendCalendar';
import { ModelLoaderBanner } from './ModelLoaderBanner';
import { QuestionVisualCard } from './QuestionVisualCard';
import { VolumeInlineNotice } from './VolumeCheckButton';

export interface AgreedMissionPlan {
  day?: 'Friday' | 'Saturday' | 'Sunday';
  activities: Array<{ id: string; label: string; visualType: QuestionVisualType }>;
}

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
  onAgreedPlanChange?: (plan: AgreedMissionPlan) => void;
  onComplete: () => void;
}

function matchContextualPreference(
  spokenText: string,
  prefs?: ContextualPreferenceEntry[],
): ContextualPreferenceEntry | null {
  if (!prefs || prefs.length === 0) return null;
  const norm = normalizeUtterance(spokenText);
  if (!norm) return null;
  for (const entry of prefs) {
    for (const term of entry.matchTerms) {
      const cleanTerm = normalizeUtterance(term);
      if (!cleanTerm) continue;
      const re = new RegExp(`(?:^|\\s)${cleanTerm.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(?:$|\\s)`, 'i');
      if (re.test(norm)) {
        return entry;
      }
    }
  }
  return null;
}

/**
 * Role-reversal & contextual conversation stage ("Ask Benny! · ¡Ahora tú le preguntas a Benny!").
 * Supports:
 * - Classic Ask Benny replies (HoneyBees & Online LIVE preserved 100%)
 * - Explorers W5 "Our Christmas Party" contextual preference matching & 3-activity shared planner
 * - Royals W3/W5 calendar-coherent availability tracking & "My Christmas Invitation" interactive builder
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
  onAgreedPlanChange,
  onComplete,
}: AskBennyStageProps) {
  const [replyIndex, setReplyIndex] = useState<number | null>(null);
  const [activeReply, setActiveReply] = useState<AskBennyReply | null>(null);
  const [askedCount, setAskedCount] = useState(0);
  const [mascotMood, setMascotMood] = useState<MascotMood>('idle');
  const [isRecording, setIsRecording] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [audioLevel, setAudioLevel] = useState(0);
  const [lastResult, setLastResult] = useState<MatchResult | null>(null);
  const [retryCount, setRetryCount] = useState(0);
  const [micErrorEs, setMicErrorEs] = useState<string | null>(null);

  // Contextual state (Explorers W5 party planning + Royals W3/W5 calendar & invitation)
  const [selectedPrefId, setSelectedPrefId] = useState<string | null>(
    config.bennyPreferences?.[0]?.id ?? null,
  );
  const [agreedActivities, setAgreedActivities] = useState<
    Array<{ id: string; label: string; visualType: QuestionVisualType }>
  >([]);
  const [declinedIds, setDeclinedIds] = useState<string[]>([]);
  const [selectedDay, setSelectedDay] = useState<'fri' | 'sat' | 'sun'>('sun');
  const [agreedDay, setAgreedDay] = useState<'Friday' | 'Saturday' | 'Sunday' | null>(null);
  const [selectedPickerActivityId, setSelectedPickerActivityId] = useState<string>(
    config.dayActivityPicker?.activities[0]?.id ?? '',
  );

  const recorderRef = useRef<LocalAudioRecorder | null>(null);
  const autoStopTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const mountedRef = useRef(true);

  const isContextualMode = Boolean(
    config.contextualMode ||
      (config.bennyPreferences && config.bennyPreferences.length > 0) ||
      config.bennyAvailability ||
      config.dayActivityPicker,
  );

  const targetAgreements = config.targetAgreements ?? 0;

  const currentReply: AskBennyReply | null =
    activeReply ?? (replyIndex !== null ? (config.bennyReplies[replyIndex] ?? null) : null);
  const micDisabled = isProcessing || (!isRecording && whisperStatus.state === 'loading');

  // Dynamic model prompt when student picks an activity or day in contextual mode
  const selectedPref =
    config.bennyPreferences?.find((p) => p.id === selectedPrefId) ??
    config.bennyPreferences?.[0] ??
    null;
  const selectedPickerActivity =
    config.dayActivityPicker?.activities.find((a) => a.id === selectedPickerActivityId) ??
    config.dayActivityPicker?.activities[0] ??
    null;
  const selectedDayLabel =
    selectedDay === 'fri' ? 'Friday' : selectedDay === 'sat' ? 'Saturday' : 'Sunday';

  const displayedTargetQuestion = (() => {
    if (config.contextualMode === 'explorers_party' && selectedPref) {
      return `Do you want to ${selectedPref.label.toLowerCase()}?`;
    }
    if (config.contextualMode === 'royals_invitation' && selectedPickerActivity) {
      return `Would you like to ${selectedPickerActivity.spokenChunk} on ${selectedDayLabel}?`;
    }
    if (config.contextualMode === 'royals_plans') {
      return agreedDay
        ? `Let's watch a movie on ${agreedDay}!`
        : `Are you free on ${selectedDayLabel}?`;
    }
    return config.targetQuestionText;
  })();

  useEffect(() => {
    mountedRef.current = true;
    setReplyIndex(null);
    setActiveReply(null);
    setAskedCount(0);
    setLastResult(null);
    setRetryCount(0);
    setMicErrorEs(null);
    setAgreedActivities([]);
    setDeclinedIds([]);
    setAgreedDay(null);
    setSelectedDay(config.bennyAvailability?.sat === 'free' ? 'sat' : 'sun');
    setSelectedPrefId(config.bennyPreferences?.[0]?.id ?? null);
    setSelectedPickerActivityId(config.dayActivityPicker?.activities[0]?.id ?? '');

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
    void onSpeakClip(config.targetQuestionAudioId, displayedTargetQuestion, 'speaking').then(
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

  const resolveContextualReply = useCallback(
    (
      spokenText: string,
      tierLabelEs?: string,
    ): {
      reply: AskBennyReply;
      nextAgreedActivities: Array<{ id: string; label: string; visualType: QuestionVisualType }>;
      nextAgreedDay: 'Friday' | 'Saturday' | 'Sunday' | null;
      nextDeclinedIds: string[];
    } | null => {
      if (!isContextualMode) return null;

      let nextAgreed = [...agreedActivities];
      let nextDeclined = [...declinedIds];
      let nextDay = agreedDay;

      // 1. Check calendar day availability first (Royals W3 / Royals W5)
      const mentionedDay = extractWeekendDay(spokenText);
      const dayKey =
        mentionedDay === 'friday'
          ? 'fri'
          : mentionedDay === 'saturday'
            ? 'sat'
            : mentionedDay === 'sunday'
              ? 'sun'
              : null;

      if (config.bennyAvailability && dayKey) {
        const status = config.bennyAvailability[dayKey];
        const dayTitle: 'Friday' | 'Saturday' | 'Sunday' =
          dayKey === 'fri' ? 'Friday' : dayKey === 'sat' ? 'Saturday' : 'Sunday';
        setSelectedDay(dayKey);

        if (status === 'busy') {
          const freeDayKey =
            config.bennyAvailability.sun === 'free'
              ? 'Sunday'
              : config.bennyAvailability.sat === 'free'
                ? 'Saturday'
                : 'Friday';
          const busyReply = config.bennyReplies.find((r) => r.responseTone === 'decline');
          const text =
            busyReply?.replyText ||
            `Sorry, I'm busy on ${dayTitle}! How about ${freeDayKey}?`;
          const audioId = busyReply?.replyAudioId || config.doneAudioId;
          return {
            reply: {
              id: `busy-${dayKey}`,
              replyText: text,
              replyAudioId: audioId,
              visualType: 'calendar_sat_busy_sun_free',
              visualLabel: `Busy on ${dayTitle} · Free on ${freeDayKey}`,
              responseTone: 'decline',
            },
            nextAgreedActivities: nextAgreed,
            nextAgreedDay: nextDay,
            nextDeclinedIds: nextDeclined,
          };
        }

        // Day is FREE! Lock agreed day coherently
        nextDay = dayTitle;
      }

      // 2. Match exact activity/topic preference (Explorers W5 / Royals W5)
      const prefMatch =
        matchContextualPreference(spokenText, config.bennyPreferences) ??
        (selectedPref && config.contextualMode === 'explorers_party' ? selectedPref : null);

      if (prefMatch) {
        setSelectedPrefId(prefMatch.id);
        if (prefMatch.accepts) {
          if (!nextAgreed.some((item) => item.id === prefMatch.id)) {
            nextAgreed = [
              ...nextAgreed,
              {
                id: prefMatch.id,
                label: prefMatch.label,
                visualType: prefMatch.visualType,
              },
            ];
          }
          const finalText =
            nextDay && config.contextualMode === 'royals_invitation'
              ? `${prefMatch.replyText} See you on ${nextDay}!`
              : prefMatch.replyText;
          return {
            reply: {
              id: `pref-${prefMatch.id}`,
              replyText: finalText,
              replyAudioId: prefMatch.replyAudioId,
              visualType: prefMatch.visualType,
              visualLabel: prefMatch.label,
              responseTone: 'accept',
            },
            nextAgreedActivities: nextAgreed,
            nextAgreedDay: nextDay,
            nextDeclinedIds: nextDeclined,
          };
        } else {
          if (!nextDeclined.includes(prefMatch.id)) {
            nextDeclined = [...nextDeclined, prefMatch.id];
          }
          return {
            reply: {
              id: `pref-no-${prefMatch.id}`,
              replyText: prefMatch.replyText,
              replyAudioId: prefMatch.replyAudioId,
              visualType: prefMatch.visualType,
              visualLabel: prefMatch.label,
              responseTone: prefMatch.alternativeText ? 'alternative' : 'decline',
            },
            nextAgreedActivities: nextAgreed,
            nextAgreedDay: nextDay,
            nextDeclinedIds: nextDeclined,
          };
        }
      }

      // 3. Calendar-only Royals W3 free-day confirmation (e.g. "How about Sunday?" / "Let's watch a movie!")
      if (config.bennyAvailability && nextDay) {
        const acceptReply =
          config.bennyReplies.find((r) => r.responseTone === 'accept') ?? config.bennyReplies[0];
        const detectedAct = detectHolidayActivityVisual(spokenText, acceptReply?.visualType || 'xmas_movie');
        if (detectedAct.visualType !== 'calendar_sat_busy_sun_free' && !nextAgreed.some((a) => a.visualType === detectedAct.visualType)) {
          nextAgreed = [
            ...nextAgreed,
            {
              id: detectedAct.visualType,
              label: detectedAct.label,
              visualType: detectedAct.visualType,
            },
          ];
        }
        return {
          reply: {
            id: `free-${nextDay}`,
            replyText:
              acceptReply?.replyText ||
              `Yes, I'm free on ${nextDay}! That sounds great!`,
            replyAudioId: acceptReply?.replyAudioId || config.doneAudioId,
            visualType: detectedAct.visualType,
            visualLabel: `${nextDay} · ${detectedAct.label}`,
            responseTone: 'accept',
          },
          nextAgreedActivities: nextAgreed,
          nextAgreedDay: nextDay,
          nextDeclinedIds: nextDeclined,
        };
      }

      // Fallback when contextual mode couldn't detect a specific preference
      const fallback = config.bennyReplies[0];
      if (!fallback) return null;
      return {
        reply: {
          ...fallback,
          badgeEs: tierLabelEs || fallback.badgeEs,
        },
        nextAgreedActivities: nextAgreed,
        nextAgreedDay: nextDay,
        nextDeclinedIds: nextDeclined,
      };
    },
    [
      agreedActivities,
      agreedDay,
      config.bennyAvailability,
      config.bennyPreferences,
      config.bennyReplies,
      config.contextualMode,
      config.doneAudioId,
      declinedIds,
      isContextualMode,
      selectedPref,
    ],
  );

  const revealBennyReply = useCallback(
    async (spokenText: string, tierLabelEs?: string) => {
      if (isContextualMode) {
        const contextual = resolveContextualReply(spokenText, tierLabelEs);
        if (contextual) {
          const text = getReplyText(contextual.reply);
          const audioId = getReplyAudioId(contextual.reply);
          setActiveReply(contextual.reply);
          setAgreedActivities(contextual.nextAgreedActivities);
          setDeclinedIds(contextual.nextDeclinedIds);
          setAgreedDay(contextual.nextAgreedDay);
          setAskedCount((c) => c + 1);
          onAgreedPlanChange?.({
            day: contextual.nextAgreedDay ?? undefined,
            activities: contextual.nextAgreedActivities,
          });
          setLastResult({
            matched: true,
            feedbackText: text,
            feedbackAudioId: audioId,
            tierLabelEs: tierLabelEs || '¡Gran pregunta en inglés!',
            normalizedText: normalizeUtterance(spokenText),
            rawText: spokenText,
          });
          setMascotMood(contextual.reply.responseTone === 'decline' ? 'thinking' : 'celebrating');
          audioPlayer.playChime(contextual.reply.responseTone === 'decline' ? 'start' : 'celebrate');
          await onSpeakClip(audioId, text, 'happy');
          if (mountedRef.current) {
            setMascotMood('happy');
          }
          return;
        }
      }

      if (config.bennyReplies.length === 0) return;
      const nextIdx =
        replyIndex === null ? 0 : (replyIndex + 1) % config.bennyReplies.length;
      const chosen = config.bennyReplies[nextIdx];
      const text = chosen.replyText || chosen.text || 'Great question!';
      const audioId = chosen.replyAudioId || chosen.audioId || config.doneAudioId;
      setReplyIndex(nextIdx);
      setActiveReply(chosen);
      setAskedCount((c) => c + 1);
      setLastResult({
        matched: true,
        feedbackText: text,
        feedbackAudioId: audioId,
        tierLabelEs: tierLabelEs || '¡Gran pregunta en inglés!',
        normalizedText: normalizeUtterance(spokenText),
        rawText: spokenText,
      });
      setMascotMood('celebrating');
      audioPlayer.playChime('celebrate');
      await onSpeakClip(audioId, text, 'happy');
      if (mountedRef.current) {
        setMascotMood('happy');
      }
    },
    [
      config.bennyReplies,
      config.doneAudioId,
      isContextualMode,
      onAgreedPlanChange,
      onSpeakClip,
      replyIndex,
      resolveContextualReply,
    ],
  );

  const handleAskAgain = () => {
    audioPlayer.unlock();
    audioPlayer.stop();
    setLastResult(null);
    setRetryCount(0);
    setMascotMood('speaking');
    void onSpeakClip(config.targetQuestionAudioId, displayedTargetQuestion, 'speaking').then(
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
        feedbackText: `Almost! Ask Benny: "${displayedTargetQuestion}"`,
        feedbackAudioId: config.targetQuestionAudioId,
        normalizedText: '',
        rawText: '',
      });
      audioPlayer.playChime('retry');
      await onSpeakClip(config.targetQuestionAudioId, displayedTargetQuestion, 'speaking');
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
        `Let's try again! Ask Benny: "${displayedTargetQuestion}"`,
        config.targetQuestionAudioId,
      );
      setIsProcessing(false);
      onCapturedAsk?.(evaluation, 'voice', compactWavUrl, compactDuration);
      if (evaluation.matched) {
        await revealBennyReply(text, evaluation.tierLabelEs);
      } else {
        setRetryCount((c) => c + 1);
        setLastResult(evaluation);
        setMascotMood('retry');
        audioPlayer.playChime('retry');
        await onSpeakClip(config.targetQuestionAudioId, displayedTargetQuestion, 'speaking');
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
    displayedTargetQuestion,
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

  const handleAssistedAsk = () => {
    const questionText = displayedTargetQuestion;
    onCapturedAsk?.(
      {
        matched: true,
        feedbackText: getReplyText(config.bennyReplies[0]),
        feedbackAudioId: getReplyAudioId(config.bennyReplies[0]),
        normalizedText: normalizeUtterance(questionText),
        rawText: questionText,
      },
      'parent_assisted',
    );
    void revealBennyReply(questionText, '¡Pregunta realizada con apoyo!');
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

  const partyGoalReached = targetAgreements > 0 && agreedActivities.length >= targetAgreements;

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

        {/* Explorers W5: Shared Party Progress Strip (Find 3 Shared Activities!) */}
        {config.contextualMode === 'explorers_party' && config.bennyPreferences && (
          <div className="w-full max-w-2xl rounded-2xl bg-[#FAF5FF] border border-[#663399]/18 p-3.5 space-y-3 text-left">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <p className="font-display text-xs sm:text-sm font-extrabold text-[#2A1442] inline-flex items-center gap-1.5">
                <PartyPopper className="w-4 h-4 text-[#663399]" aria-hidden="true" />
                <span>Elige una actividad y pregúntale a Benny:</span>
              </p>
              {targetAgreements > 0 && (
                <span
                  className={`px-2.5 py-1 rounded-xl text-xs font-extrabold tabular-nums ${
                    partyGoalReached
                      ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                      : 'bg-[#FFF7CC] text-[#2A1442] border border-[#FFD600]'
                  }`}
                >
                  {agreedActivities.length}/{targetAgreements} actividades acordadas
                </span>
              )}
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {config.bennyPreferences.map((pref) => {
                const isAgreed = agreedActivities.some((a) => a.id === pref.id);
                const isDeclined = declinedIds.includes(pref.id);
                const isSelected = selectedPrefId === pref.id;
                return (
                  <button
                    key={pref.id}
                    type="button"
                    disabled={isRecording || isProcessing}
                    onClick={() => setSelectedPrefId(pref.id)}
                    className={`p-2 rounded-xl border-2 flex items-center gap-2 text-left transition-all ${
                      isAgreed
                        ? 'bg-emerald-50 border-emerald-400 text-emerald-950'
                        : isDeclined
                          ? 'bg-rose-50/80 border-rose-300 text-rose-900 opacity-80'
                          : isSelected
                            ? 'bg-[#FFF7CC] border-[#663399] text-[#2A1442] shadow-xs'
                            : 'bg-white border-[#663399]/15 text-[#2A1442] hover:bg-[#FAF5FF]'
                    }`}
                  >
                    <QuestionVisualCard visualType={pref.visualType} label={pref.label} size="sm" />
                    <div className="min-w-0 flex-1">
                      <p className="font-display text-xs font-extrabold leading-tight truncate">
                        {pref.label}
                      </p>
                      <p className="text-[10px] font-bold opacity-75">
                        {isAgreed ? '¡Aceptó! ✓' : isDeclined ? 'Dijo que no' : 'Toca para preguntar'}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Royals W3 / W5: Live Calendar + Day & Activity Invitation Picker */}
        {(config.bennyAvailability || config.dayActivityPicker) && (
          <div className="w-full max-w-2xl rounded-2xl bg-[#FAF5FF] border border-[#663399]/18 p-4 space-y-3.5 text-left">
            {config.bennyAvailability && (
              <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
                <div className="space-y-1 text-center sm:text-left">
                  <p className="font-display text-xs sm:text-sm font-extrabold text-[#2A1442] inline-flex items-center gap-1.5">
                    <CalendarDays className="w-4 h-4 text-[#663399]" aria-hidden="true" />
                    <span>Calendario de Benny (toca un día para preguntar):</span>
                  </p>
                  <p className="text-xs text-[#594372]">
                    {agreedDay
                      ? `¡Día confirmado: ${agreedDay}!`
                      : 'Mira qué día está libre antes de invitarlo.'}
                  </p>
                </div>
                <InteractiveWeekendCalendar
                  title="Benny's Weekend"
                  compact
                  state={{
                    fri: agreedDay === 'Friday' ? 'agreed' : config.bennyAvailability.fri,
                    sat: agreedDay === 'Saturday' ? 'agreed' : config.bennyAvailability.sat,
                    sun: agreedDay === 'Sunday' ? 'agreed' : config.bennyAvailability.sun,
                    highlightDay: selectedDay,
                    planLabel: agreedDay ? `${agreedDay} Plan!` : undefined,
                  }}
                  onSelectDay={(d) => setSelectedDay(d)}
                />
              </div>
            )}

            {config.dayActivityPicker && (
              <div className="space-y-2 border-t border-[#663399]/12 pt-3">
                <p className="font-display text-xs font-extrabold text-[#663399]">
                  Elige una actividad para tu invitación oral:
                </p>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {config.dayActivityPicker.activities.map((act) => {
                    const isSelected = selectedPickerActivityId === act.id;
                    return (
                      <button
                        key={act.id}
                        type="button"
                        disabled={isRecording || isProcessing}
                        onClick={() => setSelectedPickerActivityId(act.id)}
                        className={`p-2 rounded-xl border-2 flex items-center gap-2 text-left transition-all ${
                          isSelected
                            ? 'bg-[#FFF7CC] border-[#663399] text-[#2A1442] shadow-xs'
                            : 'bg-white border-[#663399]/15 text-[#2A1442] hover:bg-[#FAF5FF]'
                        }`}
                      >
                        <QuestionVisualCard visualType={act.visualType} label={act.label} size="sm" />
                        <span className="font-display text-xs font-extrabold leading-tight">
                          {act.label}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        )}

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
                  if (!isContextualMode && currentReply.responseTone === 'accept' && spokenQ) {
                    const detectedAct = detectHolidayActivityVisual(spokenQ, currentReply.visualType);
                    replyVisual = detectedAct.visualType;
                    replyLabel = detectedAct.label;
                  } else if (
                    config.reactionStyle === 'mystery_box' &&
                    spokenQ &&
                    /no,/i.test(getReplyText(currentReply))
                  ) {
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
                  visualType={
                    selectedPref?.visualType ||
                    selectedPickerActivity?.visualType ||
                    config.visualType
                  }
                  label={displayedTargetQuestion}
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
              “{displayedTargetQuestion}”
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

        {/* Live Agreed Plan Preview Card when agreements are collected */}
        {(agreedActivities.length > 0 || agreedDay) && (
          <div className="w-full max-w-2xl rounded-2xl bg-emerald-50 border border-emerald-300 p-3.5 text-left space-y-2">
            <p className="font-display text-xs sm:text-sm font-extrabold text-emerald-900 inline-flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-700" aria-hidden="true" />
              <span>
                {agreedDay
                  ? `Plan acordado con Benny (${agreedDay}):`
                  : `Actividades acordadas con Benny (${agreedActivities.length}${targetAgreements > 0 ? `/${targetAgreements}` : ''}):`}
              </span>
            </p>
            <div className="flex flex-wrap gap-2">
              {agreedDay && (
                <span className="px-3 py-1 rounded-xl bg-[#FFD600] text-[#2A1442] text-xs font-extrabold">
                  {agreedDay}
                </span>
              )}
              {agreedActivities.map((act) => (
                <span
                  key={act.id}
                  className="px-3 py-1 rounded-xl bg-white border border-emerald-300 text-emerald-950 text-xs font-extrabold"
                >
                  ✓ {act.label}
                </span>
              ))}
            </div>
          </div>
        )}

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
              onClick={handleAssistedAsk}
              className="min-h-[46px] px-5 py-2 rounded-2xl bg-[#FFF7CC] hover:bg-[#FFD600] border border-[#E6BE00] text-[#2A1442] font-display text-sm font-extrabold inline-flex items-center gap-2 transition-colors whitespace-nowrap"
            >
              <Check className="w-4 h-4 text-[#663399] stroke-[3]" aria-hidden="true" />
              <span>¡Ya le pregunté! Escuchar a Benny</span>
            </button>
          ) : (
            <button
              type="button"
              disabled={isRecording || isProcessing}
              onClick={handleAssistedAsk}
              className="min-h-[38px] px-3 py-1 text-xs font-bold text-[#663399] underline underline-offset-4 hover:text-[#4B2273]"
            >
              ¿Sin micrófono? Pregunta en voz alta y toca aquí
            </button>
          )}
        </div>

        {/* Bottom Actions: Ask Another Reply + Finish & Open Reward Chest */}
        <div className="w-full max-w-xl border-t border-[#663399]/10 pt-4 flex flex-col sm:flex-row items-center justify-center gap-3">
          {askedCount > 0 && (config.bennyReplies.length > 1 || isContextualMode) && (
            <button
              type="button"
              disabled={isRecording || isProcessing}
              onClick={handleAskAgain}
              className="min-h-[50px] px-5 py-2.5 rounded-2xl bg-[#FAF5FF] hover:bg-[#EFE4FA] border border-[#663399]/18 text-[#663399] font-display text-sm font-bold inline-flex items-center gap-2 transition-colors whitespace-nowrap"
            >
              <RefreshCw className="w-4 h-4" aria-hidden="true" />
              <span>Ask again · Preguntar otra</span>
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
            <strong className="text-[#2A1442]">Tip:</strong> {config.parentTipEs}
          </p>
        )}
      </div>
    </section>
  );
}

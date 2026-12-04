import { useEffect, useRef, useState } from 'react';
import { ArrowRight, Check, RotateCcw, Sparkles, Star } from 'lucide-react';
import { audioPlayer } from '../services/audioPlayer';
import type {
  HelpBennyChoice,
  HelpBennyGameConfig,
  MascotMood,
} from '../types/curriculum';
import { ActionIllustration } from './ActionIllustration';
import { HoneyBotMascot } from './HoneyBotMascot';
import { InteractiveWeekendCalendar } from './InteractiveWeekendCalendar';
import { QuestionVisualCard } from './QuestionVisualCard';
import { RoyalsGroupChatCard } from './RoyalsGroupChatCard';
import { VolumeInlineNotice } from './VolumeCheckButton';

interface HelpBennyStageProps {
  lessonTitle: string;
  config: HelpBennyGameConfig;
  isSpeaking: boolean;
  nextStepLabel: string;
  onSpeakClip: (audioId: string, fallbackText: string, mood?: MascotMood) => Promise<unknown>;
  onSpeakBilingualInstruction: (
    enText: string,
    esText: string,
    mood?: MascotMood,
    enAudioId?: string,
  ) => Promise<{ played: boolean; cancelled: boolean }>;
  onTestSound: () => void;
  onContinue: () => void;
}

/**
 * Interactive cause-and-effect mini-story stage for HoneyBees (4-7 yrs).
 * Benny faces a relatable situation (weather, hide & seek, gift delivery, action)
 * and the child taps the right illustrated card to help him and trigger a joyful reaction.
 */
export function HelpBennyStage({
  lessonTitle,
  config,
  isSpeaking,
  nextStepLabel,
  onSpeakClip,
  onSpeakBilingualInstruction,
  onTestSound,
  onContinue,
}: HelpBennyStageProps) {
  const [roundIndex, setRoundIndex] = useState(0);
  const [finished, setFinished] = useState(false);
  const [mascotMood, setMascotMood] = useState<MascotMood>('idle');
  const [solvedChoiceId, setSolvedChoiceId] = useState<string | null>(null);
  const [wrongChoiceId, setWrongChoiceId] = useState<string | null>(null);
  const [feedbackText, setFeedbackText] = useState<string | null>(null);
  const [feedbackTone, setFeedbackTone] = useState<'success' | 'retry' | null>(null);
  const [locked, setLocked] = useState(false);
  const mountedRef = useRef(true);

  const totalRounds = config.rounds.length;
  const currentRound = config.rounds[roundIndex] ?? null;

  useEffect(() => {
    mountedRef.current = true;
    setRoundIndex(0);
    setFinished(false);
    setSolvedChoiceId(null);
    setWrongChoiceId(null);
    setFeedbackText(null);
    setFeedbackTone(null);
    setLocked(false);

    const first = config.rounds[0];
    if (first) {
      void (async () => {
        setMascotMood('speaking');
        const intro = await onSpeakBilingualInstruction(
          config.promptText,
          config.subtitleEs || '¡Escucha a Benny y toca el dibujo para ayudarlo!',
          'speaking',
          config.promptAudioId,
        );
        if (!mountedRef.current || intro.cancelled) return;
        await new Promise((resolve) => window.setTimeout(resolve, 260));
        if (!mountedRef.current) return;
        await onSpeakClip(first.bennyPromptAudioId, first.bennyPromptText, 'speaking');
        if (mountedRef.current) setMascotMood('idle');
      })();
    }

    return () => {
      mountedRef.current = false;
    };
  }, [config, onSpeakClip, onSpeakBilingualInstruction]);

  const handleReplayPrompt = () => {
    audioPlayer.unlock();
    if (finished) {
      void onSpeakClip(config.doneAudioId, config.doneText, 'celebrating');
      return;
    }
    if (!currentRound) return;
    setMascotMood('speaking');
    void onSpeakClip(
      currentRound.bennyPromptAudioId,
      currentRound.bennyPromptText,
      'speaking',
    ).then(() => {
      if (mountedRef.current) setMascotMood('idle');
    });
  };

  const handleRestart = () => {
    audioPlayer.unlock();
    audioPlayer.stop();
    setRoundIndex(0);
    setFinished(false);
    setSolvedChoiceId(null);
    setWrongChoiceId(null);
    setFeedbackText(null);
    setFeedbackTone(null);
    setLocked(false);
    const first = config.rounds[0];
    if (first) {
      setMascotMood('speaking');
      void onSpeakClip(first.bennyPromptAudioId, first.bennyPromptText, 'speaking').then(() => {
        if (mountedRef.current) setMascotMood('idle');
      });
    }
  };

  const handlePickChoice = async (choice: HelpBennyChoice) => {
    if (locked || finished || !currentRound) return;
    audioPlayer.unlock();
    setLocked(true);

    if (choice.isCorrect) {
      setWrongChoiceId(null);
      setSolvedChoiceId(choice.id);
      setFeedbackTone('success');
      setFeedbackText(currentRound.successText);
      setMascotMood('celebrating');
      audioPlayer.playChime('success');

      await onSpeakClip(currentRound.successAudioId, currentRound.successText, 'happy');
      if (!mountedRef.current) return;

      await new Promise((resolve) => window.setTimeout(resolve, 550));
      if (!mountedRef.current) return;

      const nextIdx = roundIndex + 1;
      if (nextIdx < totalRounds) {
        const nextRound = config.rounds[nextIdx];
        setRoundIndex(nextIdx);
        setSolvedChoiceId(null);
        setWrongChoiceId(null);
        setFeedbackText(null);
        setFeedbackTone(null);
        setLocked(false);
        setMascotMood('speaking');
        await onSpeakClip(nextRound.bennyPromptAudioId, nextRound.bennyPromptText, 'speaking');
        if (mountedRef.current) setMascotMood('idle');
      } else {
        setFinished(true);
        setFeedbackText(config.doneText);
        setFeedbackTone('success');
        setMascotMood('celebrating');
        setLocked(false);
        audioPlayer.playChime('celebrate');
        await onSpeakClip(config.doneAudioId, config.doneText, 'celebrating');
      }
    } else {
      setWrongChoiceId(choice.id);
      setFeedbackTone('retry');
      setFeedbackText(`${choice.label}! ${currentRound.retryText}`);
      setMascotMood('retry');
      audioPlayer.playChime('retry');
      await onSpeakClip(
        choice.audioId || currentRound.retryAudioId,
        choice.spokenOnTap || `${choice.label}! ${currentRound.retryText}`,
        'retry',
      );
      if (!mountedRef.current) return;
      setWrongChoiceId(null);
      setMascotMood('speaking');
      await onSpeakClip(
        currentRound.bennyPromptAudioId,
        currentRound.bennyPromptText,
        'speaking',
      );
      if (mountedRef.current) {
        setMascotMood('idle');
        setLocked(false);
      }
    }
  };

  return (
    <section className="w-full max-w-4xl mx-auto px-4 sm:px-6 py-4 sm:py-6 space-y-4">
      <div className="bg-white rounded-3xl border border-[#663399]/14 p-5 sm:p-7 shadow-sm space-y-5">
        <div className="flex justify-center sm:justify-start">
          <VolumeInlineNotice isSpeaking={isSpeaking} onTestSound={onTestSound} />
        </div>

        {/* Header Row */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pb-4 border-b border-[#663399]/10">
          <div className="flex items-center gap-3 text-left">
            <button
              type="button"
              onClick={handleReplayPrompt}
              aria-label="Listen to Benny — Toca a Benny para escuchar"
              className="shrink-0 rounded-full p-0.5 transition-transform active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#663399]"
            >
              <HoneyBotMascot
                mood={
                  finished
                    ? 'celebrating'
                    : mascotMood === 'happy' || mascotMood === 'retry' || mascotMood === 'celebrating'
                      ? mascotMood
                      : isSpeaking
                        ? 'speaking'
                        : mascotMood
                }
                size="sm"
              />
            </button>
            <div className="space-y-1">
              <p className="text-[11px] font-bold text-[#663399]">
                {lessonTitle} · Help Benny! · ¡Ayuda a Benny!
              </p>
              <h1 className="font-display text-xl sm:text-2xl font-extrabold text-[#2A1442] text-balance">
                {config.title}
              </h1>
              <p className="text-xs sm:text-sm text-[#594372]">{config.subtitleEs}</p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <div
              className="flex items-center gap-1"
              aria-label={`Progreso: ${finished ? totalRounds : roundIndex} de ${totalRounds}`}
            >
              {config.rounds.map((r, idx) => {
                const isDone = finished || idx < roundIndex;
                return (
                  <Star
                    key={r.id}
                    className={`w-5 h-5 transition-transform ${
                      isDone ? 'text-[#FFD600] fill-[#FFD600] scale-110' : 'text-[#663399]/20'
                    }`}
                    aria-hidden="true"
                  />
                );
              })}
            </div>
            <span className="text-xs font-bold text-[#594372] tabular-nums">
              {finished ? totalRounds : roundIndex + 1}/{totalRounds}
            </span>
          </div>
        </div>

        {!finished && currentRound ? (
          <div className="flex flex-col items-center text-center gap-5">
            {/* Dominant Interactive Scene Card */}
            <div
              className={`w-full rounded-3xl border-2 p-4 sm:p-6 transition-all ${
                solvedChoiceId
                  ? 'bg-emerald-50/70 border-emerald-400'
                  : 'bg-[#FFFDF4] border-[#FFD600]/80'
              }`}
            >
              <div className="flex flex-col lg:flex-row items-center justify-center gap-4 sm:gap-6">
                <div className="shrink-0 relative w-full lg:w-auto flex flex-col items-center gap-3">
                  {currentRound.dualCalendars ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 w-full max-w-xl">
                      <InteractiveWeekendCalendar
                        title={currentRound.dualCalendars.leftLabel}
                        compact
                        state={{
                          ...currentRound.dualCalendars.leftState,
                          sun:
                            solvedChoiceId && currentRound.dualCalendars.leftState.sun === 'free'
                              ? 'agreed'
                              : currentRound.dualCalendars.leftState.sun,
                        }}
                      />
                      <InteractiveWeekendCalendar
                        title={currentRound.dualCalendars.rightLabel}
                        compact
                        state={{
                          ...currentRound.dualCalendars.rightState,
                          sun:
                            solvedChoiceId && currentRound.dualCalendars.rightState.sun === 'free'
                              ? 'agreed'
                              : currentRound.dualCalendars.rightState.sun,
                        }}
                      />
                    </div>
                  ) : currentRound.chatMessages && currentRound.chatMessages.length > 0 ? (
                    <RoyalsGroupChatCard
                      title={currentRound.sceneBadgeEs}
                      messages={currentRound.chatMessages}
                      pendingReplyText={
                        solvedChoiceId
                          ? currentRound.choices.find((c) => c.id === solvedChoiceId)?.label || null
                          : null
                      }
                    />
                  ) : currentRound.calendarState ? (
                    <InteractiveWeekendCalendar
                      state={{
                        ...currentRound.calendarState,
                        sun: solvedChoiceId
                          ? 'agreed'
                          : currentRound.calendarState.sun,
                        planLabel: solvedChoiceId ? 'Plan Confirmed!' : currentRound.calendarState.planLabel,
                      }}
                    />
                  ) : (
                    <QuestionVisualCard
                      visualType={currentRound.sceneVisualType}
                      label={currentRound.sceneBadgeEs}
                      size="lg"
                    />
                  )}
                  {currentRound.chatMessages && currentRound.calendarState && (
                    <InteractiveWeekendCalendar
                      state={{
                        ...currentRound.calendarState,
                        sun: solvedChoiceId ? 'agreed' : currentRound.calendarState.sun,
                      }}
                    />
                  )}
                  {solvedChoiceId &&
                    !currentRound.dualCalendars &&
                    !currentRound.chatMessages &&
                    !currentRound.calendarState && (
                      <span
                        aria-hidden="true"
                        className="absolute -top-2 -right-2 w-10 h-10 rounded-full bg-emerald-600 text-white border-3 border-white shadow-md flex items-center justify-center"
                      >
                        <Check className="w-5 h-5 stroke-[3]" />
                      </span>
                    )}
                </div>

                <div className="flex flex-col items-center sm:items-start text-center sm:text-left gap-2.5 max-w-md">
                  <p className="text-xs font-bold text-[#663399]">
                    Escena {roundIndex + 1} de {totalRounds} · {currentRound.sceneBadgeEs}
                  </p>
                  <p className="font-display text-2xl sm:text-3xl font-extrabold text-[#2A1442] leading-snug text-balance">
                    “{currentRound.bennyPromptText}”
                  </p>
                  <p className="text-xs sm:text-sm font-medium text-[#594372]">
                    {currentRound.helperTipEs}
                  </p>

                  <button
                    type="button"
                    onClick={handleReplayPrompt}
                    className="mt-1 min-h-[52px] pl-3 pr-5 py-2 rounded-2xl bg-[#FFD600] hover:bg-[#F2CA00] border border-[#E6BE00] border-b-4 border-b-[#D4AC00] active:translate-y-0.5 active:border-b-2 text-[#2A1442] font-display text-sm sm:text-base font-extrabold shadow-sm inline-flex items-center gap-2.5 transition-all whitespace-nowrap"
                  >
                    <ActionIllustration kind="listen" size="sm" animated={isSpeaking} />
                    <span>{isSpeaking ? 'Listening… · Escuchando…' : 'Listen · Escuchar'}</span>
                  </button>
                </div>
              </div>
            </div>

            {/* Live Reaction Banner */}
            {feedbackText && (
              <div
                role="status"
                aria-live="polite"
                className={`px-5 py-2.5 rounded-2xl font-display text-base sm:text-lg font-extrabold inline-flex items-center gap-2 ${
                  feedbackTone === 'success'
                    ? 'bg-emerald-100 text-emerald-900 border border-emerald-300'
                    : 'bg-[#FFF7CC] text-[#2A1442] border border-[#FFD600]'
                }`}
              >
                {feedbackTone === 'success' ? (
                  <Sparkles className="w-5 h-5 text-emerald-700 shrink-0" aria-hidden="true" />
                ) : null}
                <span>{feedbackText}</span>
              </div>
            )}

            {/* 3 Big Picture Choice Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5 w-full">
              {currentRound.choices.map((choice) => {
                const isSolved = solvedChoiceId === choice.id;
                const isWrong = wrongChoiceId === choice.id;
                return (
                  <button
                    key={choice.id}
                    type="button"
                    disabled={locked}
                    onClick={() => {
                      void handlePickChoice(choice);
                    }}
                    className={`group relative rounded-3xl p-4 border-2 border-b-4 flex flex-col items-center justify-center gap-2.5 transition-all active:translate-y-0.5 active:border-b-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#663399] ${
                      isSolved
                        ? 'bg-emerald-50 border-emerald-500 border-b-emerald-700 scale-[1.02] shadow-md'
                        : isWrong
                          ? 'bg-[#FFF7CC] border-[#E6BE00] border-b-[#C9A400] opacity-75'
                          : 'bg-white hover:bg-[#FAF5FF] border-[#663399]/20 border-b-[#663399]/35 shadow-xs hover:shadow-md'
                    }`}
                  >
                    {isSolved && (
                      <span
                        aria-hidden="true"
                        className="absolute top-2.5 right-2.5 w-7 h-7 rounded-full bg-emerald-600 text-white flex items-center justify-center"
                      >
                        <Check className="w-4 h-4 stroke-[3]" />
                      </span>
                    )}
                    <QuestionVisualCard
                      visualType={choice.visualType}
                      label={choice.label}
                      size="md"
                    />
                    <span className="font-display text-base sm:text-lg font-extrabold text-[#2A1442] leading-tight">
                      {choice.label}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        ) : (
          /* Celebration State */
          <div className="py-5 flex flex-col items-center text-center gap-4">
            <div className="w-28 h-28 rounded-full bg-[#FFF7CC] border-4 border-[#FFD600] flex items-center justify-center shadow-sm">
              <HoneyBotMascot mood="celebrating" size="md" />
            </div>
            <div className="space-y-1.5 max-w-md">
              <p className="text-xs font-extrabold text-[#663399]">
                +2 ★ · ¡Ayudaste a Benny en todas las escenas!
              </p>
              <h2 className="font-display text-2xl font-extrabold text-[#2A1442] text-balance">
                {config.doneText}
              </h2>
              <p className="text-sm text-[#594372]">
                ¡Benny está feliz con tu ayuda! Vamos al siguiente paso.
              </p>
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

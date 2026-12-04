import { useEffect, useRef, useState } from 'react';
import { ArrowRight, Check, RotateCcw, Star, X } from 'lucide-react';
import { audioPlayer } from '../services/audioPlayer';
import type {
  LessonVideoSettings,
  MascotMood,
  YesNoGameConfig,
} from '../types/curriculum';
import {
  getHoneyBeesKidFeelingArt,
  HONEYBEES_ACTIVITY_ART,
} from '../data/honeybeesActivityArt';
import { ActionIllustration } from './ActionIllustration';
import { HoneyBotMascot } from './HoneyBotMascot';
import { QuestionVisualCard } from './QuestionVisualCard';
import { VolumeInlineNotice } from './VolumeCheckButton';

interface YesNoStageProps {
  lessonTitle: string;
  config: YesNoGameConfig;
  lessonVideo: LessonVideoSettings | null;
  isSpeaking: boolean;
  isRoyals?: boolean;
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
 * Playful "¿Sí o No?" pre-speaking comprehension activity.
 * Displays a storybook illustration and speaks a sentence (sometimes matching, sometimes not).
 */
export function YesNoStage({
  lessonTitle,
  config,
  isSpeaking,
  isRoyals = false,
  nextStepLabel,
  onSpeakClip,
  onSpeakBilingualInstruction,
  onTestSound,
  onContinue,
}: YesNoStageProps) {
  const [roundIndex, setRoundIndex] = useState(0);
  const [finished, setFinished] = useState(false);
  const [mascotMood, setMascotMood] = useState<MascotMood>('idle');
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
    setFeedbackText(null);
    setFeedbackTone(null);
    setLocked(false);

    const first = config.rounds[0];
    if (first) {
      void (async () => {
        setMascotMood('speaking');
        const intro = await onSpeakBilingualInstruction(
          config.promptText,
          config.subtitleEs || '¡Mira el dibujo y elige Sí o No!',
          'speaking',
          config.promptAudioId,
        );
        if (!mountedRef.current || intro.cancelled) return;
        await new Promise((resolve) => window.setTimeout(resolve, 260));
        if (!mountedRef.current) return;
        await onSpeakClip(first.audioId, first.spokenSentence, 'speaking');
        if (!mountedRef.current) return;
        setMascotMood('idle');
      })();
    }

    return () => {
      mountedRef.current = false;
    };
  }, [config, onSpeakClip, onSpeakBilingualInstruction]);

  const handleReplayRound = () => {
    audioPlayer.unlock();
    if (finished) {
      void onSpeakClip(config.doneAudioId, config.doneText, 'celebrating');
      return;
    }
    if (!currentRound) return;
    setMascotMood('speaking');
    void onSpeakClip(currentRound.audioId, currentRound.spokenSentence, 'speaking').then(() => {
      if (mountedRef.current) setMascotMood('idle');
    });
  };

  const handleRestart = () => {
    audioPlayer.unlock();
    audioPlayer.stop();
    setRoundIndex(0);
    setFinished(false);
    setFeedbackText(null);
    setFeedbackTone(null);
    setLocked(false);
    const first = config.rounds[0];
    if (first) {
      setMascotMood('speaking');
      void onSpeakClip(first.audioId, first.spokenSentence, 'speaking').then(() => {
        if (mountedRef.current) setMascotMood('idle');
      });
    }
  };

  const handleAnswer = async (pickedYes: boolean) => {
    if (locked || finished || !currentRound) return;
    audioPlayer.unlock();
    setLocked(true);

    const isCorrect = pickedYes === currentRound.isTrue;

    if (isCorrect) {
      setFeedbackTone('success');
      setFeedbackText(currentRound.correctFeedbackText);
      setMascotMood('happy');
      audioPlayer.playChime('success');
      await onSpeakClip(
        currentRound.correctFeedbackAudioId,
        currentRound.correctFeedbackText,
        'happy',
      );
      if (!mountedRef.current) return;

      const nextIdx = roundIndex + 1;
      if (nextIdx < totalRounds) {
        const nextRound = config.rounds[nextIdx];
        setRoundIndex(nextIdx);
        setFeedbackText(null);
        setFeedbackTone(null);
        setLocked(false);
        setMascotMood('speaking');
        await onSpeakClip(nextRound.audioId, nextRound.spokenSentence, 'speaking');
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
      setFeedbackTone('retry');
      setFeedbackText(currentRound.wrongFeedbackText);
      setMascotMood('retry');
      audioPlayer.playChime('retry');
      await onSpeakClip(
        currentRound.wrongFeedbackAudioId,
        currentRound.wrongFeedbackText,
        'retry',
      );
      if (!mountedRef.current) return;
      setMascotMood('speaking');
      await onSpeakClip(currentRound.audioId, currentRound.spokenSentence, 'speaking');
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

        {/* Header Row: Mascot + Bilingual Instruction + Progress Stars */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pb-4 border-b border-[#663399]/10">
          <div className="flex items-center gap-3 text-left">
            <button
              type="button"
              onClick={handleReplayRound}
              aria-label="Listen to HoneyBot — Toca a HoneyBot para escuchar"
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
                {lessonTitle} · {isRoyals ? 'Quick Check · ¿Sí o No?' : 'Game 2 · Juego 2'}
              </p>
              <h1 className="font-display text-xl sm:text-2xl font-extrabold text-[#2A1442] text-balance">
                {config.title}
              </h1>
              <div className="space-y-0.5">
                <p className="text-xs sm:text-sm font-bold text-[#2A1442]">{config.promptText}</p>
                <p className="text-xs text-[#594372]">{config.subtitleEs}</p>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <div className="flex items-center gap-1" aria-label={`Progreso: ${finished ? totalRounds : roundIndex} de ${totalRounds}`}>
              {config.rounds.map((r, idx) => {
                const isDone = finished || idx < roundIndex;
                return (
                  <Star
                    key={r.id}
                    className={`w-5 h-5 ${
                      isDone ? 'text-[#FFD600] fill-[#FFD600]' : 'text-[#663399]/20'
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
            {/* Big Storybook Illustration Card */}
            {(() => {
              const kidArt = !isRoyals ? getHoneyBeesKidFeelingArt(currentRound.visualType) : null;
              if (kidArt) {
                return (
                  <div className="relative w-full max-w-sm">
                    <div className="w-full aspect-[4/3] rounded-3xl overflow-hidden border-2 border-[#663399]/16 bg-[#FFFDF2] shadow-sm">
                      <img
                        src={kidArt.src}
                        alt={kidArt.alt}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <img
                      src={HONEYBEES_ACTIVITY_ART.sillyJoke}
                      alt="Abejita bromista guiñando el ojo"
                      referrerPolicy="no-referrer"
                      className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl object-cover border-3 border-white shadow-md absolute -bottom-3 -right-2 sm:-right-4 bg-[#FFFDF2]"
                    />
                  </div>
                );
              }
              return (
                <QuestionVisualCard
                  visualType={currentRound.visualType}
                  label={currentRound.visualLabel}
                  size="lg"
                />
              );
            })()}

            {/* What HoneyBot Says + Unified Signature Yellow Speaker Button */}
            <div className="flex flex-col items-center gap-2.5">
              <p className="font-display text-2xl sm:text-3xl font-extrabold text-[#2A1442]">
                “{currentRound.spokenSentence}”
              </p>

              <button
                type="button"
                onClick={handleReplayRound}
                className="min-h-[56px] pl-3 pr-5 py-2 rounded-2xl bg-[#FFD600] hover:bg-[#F2CA00] border border-[#E6BE00] border-b-4 border-b-[#D4AC00] active:translate-y-0.5 active:border-b-2 text-[#2A1442] font-display text-sm sm:text-base font-extrabold shadow-sm inline-flex items-center gap-2.5 transition-all whitespace-nowrap"
              >
                <ActionIllustration kind="listen" size="sm" animated={isSpeaking} />
                <span>{isSpeaking ? 'Listening… · Escuchando…' : 'Listen · Escuchar'}</span>
              </button>
            </div>

            {/* Live Feedback Banner */}
            {feedbackText && (
              <p
                className={`text-sm sm:text-base font-display font-extrabold px-4 py-2 rounded-2xl inline-flex items-center gap-2 ${
                  feedbackTone === 'success'
                    ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                    : 'bg-[#FFF7CC] text-[#2A1442] border border-[#FFD600]'
                }`}
              >
                {feedbackTone === 'success' && (
                  <Check className="w-4 h-4 text-emerald-600 stroke-[3]" aria-hidden="true" />
                )}
                <span>{feedbackText}</span>
              </p>
            )}

            {/* 2 Giant Tactile YES / NO Buttons */}
            {(() => {
              const isToyQuestion = /^is it\b/i.test(currentRound.spokenSentence.trim());
              return (
                <div className="grid grid-cols-2 gap-3.5 sm:gap-5 w-full max-w-md pt-1">
                  <button
                    type="button"
                    disabled={locked}
                    onClick={() => {
                      void handleAnswer(true);
                    }}
                    className="min-h-[86px] px-4 py-4 rounded-3xl bg-emerald-600 hover:bg-emerald-700 border-b-4 border-emerald-800 disabled:opacity-60 active:translate-y-0.5 active:border-b-2 text-white font-display font-extrabold shadow-md shadow-emerald-600/20 flex flex-col items-center justify-center gap-1 transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700"
                  >
                    <span className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center">
                      <Check className="w-6 h-6 stroke-[3]" aria-hidden="true" />
                    </span>
                    <span className="text-lg sm:text-xl leading-none">
                      {isToyQuestion ? 'Yes, it is!' : 'YES!'}
                    </span>
                    <span className="text-xs font-semibold text-white/95">
                      {isToyQuestion ? '¡Sí, sí es!' : 'Sí'}
                    </span>
                  </button>

                  <button
                    type="button"
                    disabled={locked}
                    onClick={() => {
                      void handleAnswer(false);
                    }}
                    className="min-h-[86px] px-4 py-4 rounded-3xl bg-[#E14B4B] hover:bg-[#CC3D3D] border-b-4 border-[#B53131] disabled:opacity-60 active:translate-y-0.5 active:border-b-2 text-white font-display font-extrabold shadow-md shadow-[#E14B4B]/20 flex flex-col items-center justify-center gap-1 transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E14B4B]"
                  >
                    <span className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center">
                      <X className="w-6 h-6 stroke-[3]" aria-hidden="true" />
                    </span>
                    <span className="text-lg sm:text-xl leading-none">
                      {isToyQuestion ? "No, it isn't!" : 'NO!'}
                    </span>
                    <span className="text-xs font-semibold text-white/95">
                      {isToyQuestion ? '¡No, no es!' : 'No'}
                    </span>
                  </button>
                </div>
              );
            })()}
          </div>
        ) : (
          /* Completed Celebration State */
          <div className="py-4 flex flex-col items-center text-center gap-4">
            <div className="relative flex items-center justify-center">
              <div className="w-28 h-28 rounded-full bg-[#FFF7CC] flex items-center justify-center">
                <HoneyBotMascot mood="celebrating" size="md" />
              </div>
              {!isRoyals && (
                <img
                  src={HONEYBEES_ACTIVITY_ART.sillyJoke}
                  alt="Abejita bromista riendo"
                  referrerPolicy="no-referrer"
                  className="w-14 h-14 rounded-2xl object-cover border-3 border-white shadow-md bg-[#FFFDF2] absolute -bottom-1 -right-4"
                />
              )}
            </div>
            <div className="space-y-1 max-w-md">
              <h2 className="font-display text-2xl font-extrabold text-[#2A1442]">
                {config.doneText}
              </h2>
              <p className="text-sm text-[#594372]">
                {isRoyals
                  ? '¡Excelente oído! Completaste este reto. Vamos al siguiente paso.'
                  : '¡Atrapaste todas las bromas de HoneyBot! Vamos al siguiente paso.'}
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

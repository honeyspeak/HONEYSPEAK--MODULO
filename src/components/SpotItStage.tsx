import { useEffect, useRef, useState } from 'react';
import { ArrowRight, Check, Lightbulb, RotateCcw, Search, Star } from 'lucide-react';
import { audioPlayer } from '../services/audioPlayer';
import type { MascotMood, SpotItGameConfig } from '../types/curriculum';
import { ActionIllustration } from './ActionIllustration';
import { HoneyBotMascot } from './HoneyBotMascot';
import { SpotItSceneArt } from './SpotItSceneArt';
import { VolumeInlineNotice } from './VolumeCheckButton';

interface SpotItStageProps {
  lessonTitle: string;
  config: SpotItGameConfig;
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
 * Interactive "Find It in the Picture!" (¡Encuéntralo en la escena!) activity for 4-7 year olds.
 * Children listen to Benny ask for an object/person/room/action and tap it directly inside
 * a colorful illustrated storybook scene, with a friendly golden sparkle hint if needed.
 */
export function SpotItStage({
  lessonTitle,
  config,
  isSpeaking,
  nextStepLabel,
  onSpeakClip,
  onSpeakBilingualInstruction,
  onTestSound,
  onContinue,
}: SpotItStageProps) {
  const [targetIndex, setTargetIndex] = useState(0);
  const [foundHotspotIds, setFoundHotspotIds] = useState<Set<string>>(new Set());
  const [finished, setFinished] = useState(false);
  const [mascotMood, setMascotMood] = useState<MascotMood>('idle');
  const [feedbackText, setFeedbackText] = useState<string | null>(null);
  const [feedbackTone, setFeedbackTone] = useState<'success' | 'retry' | null>(null);
  const [wrongHotspotId, setWrongHotspotId] = useState<string | null>(null);
  const [justFoundHotspotId, setJustFoundHotspotId] = useState<string | null>(null);
  const [showHint, setShowHint] = useState(false);
  const [missCount, setMissCount] = useState(0);
  const [locked, setLocked] = useState(false);
  const mountedRef = useRef(true);

  const totalTargets = config.targets.length;
  const currentTarget = config.targets[targetIndex] ?? null;

  useEffect(() => {
    mountedRef.current = true;
    setTargetIndex(0);
    setFoundHotspotIds(new Set());
    setFinished(false);
    setFeedbackText(null);
    setFeedbackTone(null);
    setWrongHotspotId(null);
    setJustFoundHotspotId(null);
    setShowHint(false);
    setMissCount(0);
    setLocked(false);

    const first = config.targets[0];
    if (first) {
      void (async () => {
        setMascotMood('speaking');
        const intro = await onSpeakBilingualInstruction(
          config.promptText,
          config.subtitleEs || '¡Escucha a Benny y encuentra el dibujo en la escena!',
          'speaking',
          config.promptAudioId,
        );
        if (!mountedRef.current || intro.cancelled) return;
        await new Promise((resolve) => window.setTimeout(resolve, 260));
        if (!mountedRef.current) return;
        await onSpeakClip(first.promptAudioId, first.spokenPrompt, 'speaking');
        if (mountedRef.current) setMascotMood('idle');
      })();
    }

    return () => {
      mountedRef.current = false;
    };
  }, [config, onSpeakClip, onSpeakBilingualInstruction]);

  const handleListenTarget = () => {
    audioPlayer.unlock();
    if (finished) {
      void onSpeakClip(config.doneAudioId, config.doneText, 'celebrating');
      return;
    }
    if (!currentTarget) return;
    setMascotMood('speaking');
    void onSpeakClip(currentTarget.promptAudioId, currentTarget.spokenPrompt, 'speaking').then(
      () => {
        if (mountedRef.current) setMascotMood('idle');
      },
    );
  };

  const handleRestart = () => {
    audioPlayer.unlock();
    audioPlayer.stop();
    setTargetIndex(0);
    setFoundHotspotIds(new Set());
    setFinished(false);
    setFeedbackText(null);
    setFeedbackTone(null);
    setWrongHotspotId(null);
    setJustFoundHotspotId(null);
    setShowHint(false);
    setMissCount(0);
    setLocked(false);
    const first = config.targets[0];
    if (first) {
      setMascotMood('speaking');
      void onSpeakClip(first.promptAudioId, first.spokenPrompt, 'speaking').then(() => {
        if (mountedRef.current) setMascotMood('idle');
      });
    }
  };

  const handleTapHotspot = async (hotspotId: string) => {
    if (locked || finished || !currentTarget) return;
    audioPlayer.unlock();

    // If child taps an already-found item, gently celebrate it without penalizing
    if (foundHotspotIds.has(hotspotId)) {
      const prevFound = config.targets.find((t) => t.hotspotId === hotspotId);
      if (prevFound) {
        void onSpeakClip(prevFound.successAudioId, prevFound.successText, 'happy');
      }
      return;
    }

    setLocked(true);

    if (hotspotId === currentTarget.hotspotId) {
      const nextFound = new Set(foundHotspotIds);
      nextFound.add(hotspotId);
      setFoundHotspotIds(nextFound);
      setWrongHotspotId(null);
      setJustFoundHotspotId(hotspotId);
      setShowHint(false);
      setMissCount(0);
      setFeedbackTone('success');
      setFeedbackText(currentTarget.successText);
      setMascotMood('celebrating');
      audioPlayer.playChime('success');

      await onSpeakClip(currentTarget.successAudioId, currentTarget.successText, 'happy');
      if (!mountedRef.current) return;

      await new Promise((resolve) => window.setTimeout(resolve, 420));
      if (!mountedRef.current) return;

      setJustFoundHotspotId(null);
      const nextIdx = targetIndex + 1;
      if (nextIdx < totalTargets) {
        const nextTarget = config.targets[nextIdx];
        setTargetIndex(nextIdx);
        setFeedbackText(null);
        setFeedbackTone(null);
        setLocked(false);
        setMascotMood('speaking');
        await onSpeakClip(nextTarget.promptAudioId, nextTarget.spokenPrompt, 'speaking');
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
      const nextMiss = missCount + 1;
      setMissCount(nextMiss);
      setWrongHotspotId(hotspotId);
      setFeedbackTone('retry');
      setFeedbackText(currentTarget.hintEs);
      setMascotMood('retry');
      audioPlayer.playChime('retry');
      if (nextMiss >= 2) {
        setShowHint(true);
      }
      await onSpeakClip(currentTarget.promptAudioId, currentTarget.spokenPrompt, 'speaking');
      if (mountedRef.current) {
        setWrongHotspotId(null);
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
              onClick={handleListenTarget}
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
              <p className="text-[11px] font-bold text-[#663399] inline-flex items-center gap-1.5">
                <Search className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{lessonTitle} · Find It! · ¡Encuéntralo en la escena!</span>
              </p>
              <h1 className="font-display text-xl sm:text-2xl font-extrabold text-[#2A1442] text-balance">
                {config.title}
              </h1>
              <p className="text-xs sm:text-sm text-[#594372]">{config.subtitleEs}</p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <div className="flex items-center gap-1" aria-label={`Encontrados: ${foundHotspotIds.size} de ${totalTargets}`}>
              {config.targets.map((t) => {
                const isFound = foundHotspotIds.has(t.hotspotId);
                return (
                  <Star
                    key={t.id}
                    className={`w-5 h-5 transition-transform ${
                      isFound ? 'text-[#FFD600] fill-[#FFD600] scale-110' : 'text-[#663399]/20'
                    }`}
                    aria-hidden="true"
                  />
                );
              })}
            </div>
            <span className="text-xs font-bold text-[#594372] tabular-nums">
              {foundHotspotIds.size}/{totalTargets}
            </span>
          </div>
        </div>

        {/* Active Prompt Bar above Scene */}
        {!finished && currentTarget && (
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 rounded-2xl bg-[#FAF5FF] border border-[#663399]/16 px-4 py-3">
            <div className="text-center sm:text-left space-y-0.5">
              <p className="text-xs font-bold text-[#663399]">
                Busca {targetIndex + 1} de {totalTargets} · Toca el dibujo correcto en la imagen
              </p>
              <p className="font-display text-lg sm:text-2xl font-extrabold text-[#2A1442]">
                “{currentTarget.spokenPrompt}”
              </p>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={handleListenTarget}
                className="min-h-[48px] pl-2.5 pr-4 py-1.5 rounded-2xl bg-[#FFD600] hover:bg-[#F2CA00] border border-[#E6BE00] border-b-4 border-b-[#D4AC00] active:translate-y-0.5 active:border-b-2 text-[#2A1442] font-display text-sm font-extrabold inline-flex items-center gap-2 transition-all whitespace-nowrap"
              >
                <ActionIllustration kind="listen" size="xs" animated={isSpeaking} />
                <span>Listen · Escuchar</span>
              </button>

              <button
                type="button"
                onClick={() => setShowHint(true)}
                className="min-h-[48px] px-3.5 py-2 rounded-2xl bg-white hover:bg-[#FFF7CC] border border-[#663399]/18 text-[#663399] font-display text-xs sm:text-sm font-extrabold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap"
              >
                <Lightbulb className="w-4 h-4 text-[#D9A700]" aria-hidden="true" />
                <span>Pista</span>
              </button>
            </div>
          </div>
        )}

        {/* Live Feedback Banner */}
        {feedbackText && (
          <div className="flex justify-center">
            <p
              role="status"
              aria-live="polite"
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
          </div>
        )}

        {/* Dominant Focal Anchor: The Interactive Illustrated Picture Scene */}
        <SpotItSceneArt
          sceneId={config.sceneId}
          foundHotspotIds={foundHotspotIds}
          hintHotspotId={showHint && currentTarget ? currentTarget.hotspotId : null}
          wrongHotspotId={wrongHotspotId}
          justFoundHotspotId={justFoundHotspotId}
          locked={locked || finished}
          onTapHotspot={(hotspotId) => {
            void handleTapHotspot(hotspotId);
          }}
        />

        {/* Completed Celebration Footer */}
        {finished && (
          <div className="pt-2 flex flex-col items-center text-center gap-4 border-t border-[#663399]/10">
            <div className="space-y-1 max-w-md">
              <p className="text-xs font-extrabold text-[#663399]">
                +2 ★ · ¡Encontraste todo en la escena!
              </p>
              <h2 className="font-display text-2xl font-extrabold text-[#2A1442]">
                {config.doneText}
              </h2>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-3">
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

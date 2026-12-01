import { useCallback, useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Check,
  Home,
  Loader2,
  Music,
  Play,
  Smartphone,
  Volume2,
} from 'lucide-react';
import { audioPlayer } from '../services/audioPlayer';
import { resolveVideoEmbed } from '../services/videoEmbed';
import type { LessonMediaItem } from '../types/curriculum';
import { HoneyBotMascot } from './HoneyBotMascot';

interface LessonMediaStageProps {
  lessonTitle: string;
  items: LessonMediaItem[];
  isSpeaking: boolean;
  nextActivityLabel: string;
  onSpeakInstruction: (
    enText: string,
    esText: string,
    enAudioId?: string,
    esAudioId?: string,
  ) => Promise<unknown>;
  onStopSpeaking?: () => void;
  onGoHome: () => void;
  onContinueToActivities: () => void;
}

/**
 * Full-screen, distraction-free "Modo Cine" intro stage (Canción 1 → Canción 2 → Mini-historia → Games).
 * Opens directly in theater mode so 4–7 yr olds focus purely on watching & singing without extra menus,
 * and speaks a warm English + Spanish instruction automatically on every video slide.
 */
export function LessonMediaStage({
  lessonTitle,
  items,
  isSpeaking,
  nextActivityLabel,
  onSpeakInstruction,
  onStopSpeaking,
  onGoHome,
  onContinueToActivities,
}: LessonMediaStageProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [watchedSlots, setWatchedSlots] = useState<Record<string, boolean>>({});
  const [isPlayingVideo, setIsPlayingVideo] = useState(false);
  const [iframeLoaded, setIframeLoaded] = useState(false);
  const [thumbFailed, setThumbFailed] = useState(false);

  // Keep latest speech callbacks in refs so parent re-renders (e.g. isSpeaking toggling)
  // NEVER re-trigger the slide-change effect or reset an open video player.
  const onSpeakInstructionRef = useRef(onSpeakInstruction);
  onSpeakInstructionRef.current = onSpeakInstruction;
  const onStopSpeakingRef = useRef(onStopSpeaking);
  onStopSpeakingRef.current = onStopSpeaking;

  const stopSpeechCleanly = useCallback(() => {
    if (onStopSpeakingRef.current) {
      onStopSpeakingRef.current();
    } else {
      audioPlayer.stop();
    }
  }, []);

  const itemsKey = items.map((i) => `${i.slot}:${i.url}`).join('|');

  useEffect(() => {
    setCurrentIndex(0);
    setWatchedSlots({});
    setIsPlayingVideo(false);
    setIframeLoaded(false);
    setThumbFailed(false);
  }, [itemsKey]);

  // Silence any spoken instruction if the user navigates away from the video theater
  useEffect(() => {
    return () => {
      stopSpeechCleanly();
    };
  }, [stopSpeechCleanly]);

  const safeIndex = items.length > 0 ? Math.min(currentIndex, items.length - 1) : 0;
  const currentItem = items[safeIndex] ?? null;
  const nextItem = safeIndex + 1 < items.length ? items[safeIndex + 1] : null;
  const isSong = currentItem ? currentItem.slot === 'song1' || currentItem.slot === 'song2' : true;
  const hasWatchedCurrent = currentItem ? Boolean(watchedSlots[currentItem.slot]) : false;

  const getSpokenInstruction = useCallback(
    (index: number, item: LessonMediaItem | null) => {
      if (!item) return { en: '', es: '', enAudioId: undefined, esAudioId: undefined };
      if (item.slot === 'story') {
        return {
          en: 'Story time! Watch the mini-story, then tap Next to play.',
          es: '¡Hora de la mini-historia! Mírala con atención y al terminar toca Siguiente para jugar.',
          enAudioId: 'media_story',
          esAudioId: 'media_story_es',
        };
      }
      if (index === 0) {
        return {
          en: 'Watch and sing the song! When it finishes, tap Next.',
          es: '¡Mira y canta esta canción! Cuando termine, toca Siguiente.',
          enAudioId: 'media_song1',
          esAudioId: 'media_song1_es',
        };
      }
      return {
        en: 'Here comes the next song! Watch and sing along.',
        es: '¡Aquí viene la siguiente canción! Mira y canta.',
        enAudioId: 'media_song2',
        esAudioId: 'media_song2_es',
      };
    },
    [],
  );

  // Reset player state & speak bilingual intro instruction ONLY when the actual slide changes
  const currentSlot = currentItem?.slot ?? null;
  const currentUrl = currentItem?.url ?? null;

  useEffect(() => {
    if (!currentSlot || !currentUrl) return;
    setIsPlayingVideo(false);
    setIframeLoaded(false);
    setThumbFailed(false);

    const { en, es, enAudioId, esAudioId } = getSpokenInstruction(safeIndex, {
      slot: currentSlot,
      url: currentUrl,
      title: '',
      badgeLabel: '',
    });
    void onSpeakInstructionRef.current(en, es, enAudioId, esAudioId);
  }, [safeIndex, currentSlot, currentUrl, getSpokenInstruction]);

  if (!currentItem) return null;

  const resolved = resolveVideoEmbed(currentItem.url);
  const isGdrive = resolved?.kind === 'gdrive';

  const ctaLabel = isSong ? 'Watch & Sing · Ver canción' : 'Watch Story · Ver mini-historia';
  const helperLineEn = isSong
    ? 'Watch and sing along! Tap Next when done.'
    : 'Watch the mini-story! Tap Next to play.';
  const helperLineEs = isSong
    ? 'Mira y canta. Cuando termine, toca Siguiente.'
    : 'Mira la mini-historia. Al terminar, ¡a jugar!';

  const handleStartPlayback = () => {
    // Immediately silence Benny's spoken intro so it never overlaps the song/video audio
    stopSpeechCleanly();
    setIframeLoaded(false);
    setIsPlayingVideo(true);
    setWatchedSlots((prev) => ({ ...prev, [currentItem.slot]: true }));
  };

  const handleReplayInstruction = () => {
    audioPlayer.unlock();
    const { en, es, enAudioId, esAudioId } = getSpokenInstruction(safeIndex, currentItem);
    void onSpeakInstructionRef.current(en, es, enAudioId, esAudioId);
  };

  const handleNext = () => {
    audioPlayer.unlock();
    stopSpeechCleanly();
    setWatchedSlots((prev) => ({ ...prev, [currentItem.slot]: true }));
    if (nextItem) {
      setCurrentIndex(safeIndex + 1);
    } else {
      onContinueToActivities();
    }
  };

  const handlePrev = () => {
    audioPlayer.unlock();
    stopSpeechCleanly();
    if (safeIndex > 0) {
      setCurrentIndex(safeIndex - 1);
    }
  };

  const handleExitToHome = () => {
    stopSpeechCleanly();
    onGoHome();
  };

  const renderPlayer = () => {
    if (!resolved) return null;

    if (resolved.kind === 'mp4') {
      return (
        <video
          src={resolved.embedUrl}
          controls
          autoPlay
          playsInline
          preload="metadata"
          className="w-full h-full object-contain bg-[#140A21]"
        />
      );
    }

    return (
      <div className="relative w-full h-full bg-[#140A21]">
        {!iframeLoaded && (
          <div className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-2.5 bg-gradient-to-br from-[#2B1547] via-[#1E0E33] to-[#140A21] text-white pointer-events-none">
            <span className="w-12 h-12 rounded-2xl bg-[#FFD600] text-[#2A1442] flex items-center justify-center shadow-md">
              <Loader2 className="w-6 h-6 animate-spin" aria-hidden="true" />
            </span>
            <p className="font-display text-sm sm:text-base font-extrabold">
              Loading video… · Cargando video…
            </p>
          </div>
        )}

        <iframe
          key={resolved.embedUrl}
          src={resolved.embedUrl}
          title={currentItem.title}
          allow="autoplay; fullscreen; picture-in-picture; encrypted-media"
          referrerPolicy="strict-origin-when-cross-origin"
          allowFullScreen
          onLoad={() => setIframeLoaded(true)}
          className={`w-full h-full border-0 transition-opacity duration-200 ${
            iframeLoaded ? 'opacity-100' : 'opacity-0'
          }`}
        />

        {/* Child-safe corner guard over Google Drive's top-right external pop-out arrow */}
        {isGdrive && iframeLoaded && (
          <div
            aria-hidden="true"
            className="absolute top-0 right-0 w-14 h-14 z-20 bg-transparent"
          />
        )}
      </div>
    );
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-[#140A21] text-white flex flex-col justify-between p-3 sm:p-5 gap-3 [@media(max-height:500px)]:p-0 [@media(max-height:500px)]:gap-0"
      role="dialog"
      aria-modal="true"
      aria-label={`${currentItem.badgeLabel}: ${currentItem.title}`}
    >
      {/* Floating minimal controls ONLY visible in rotated landscape mobile */}
      <button
        type="button"
        onClick={handleExitToHome}
        className="hidden [@media(max-height:500px)]:inline-flex fixed top-2.5 left-2.5 z-30 min-h-[40px] px-3 py-1.5 rounded-xl bg-[#2A1442]/85 hover:bg-[#3A1C5C] border border-white/15 text-white font-display text-xs font-bold items-center gap-1.5 shadow-lg backdrop-blur-sm"
      >
        <Home className="w-3.5 h-3.5 text-[#FFD600]" aria-hidden="true" />
        <span>Inicio</span>
      </button>

      <button
        type="button"
        onClick={handleNext}
        className="hidden [@media(max-height:500px)]:inline-flex fixed bottom-4 right-4 z-30 min-h-[42px] px-4 py-1.5 rounded-xl bg-[#FFD600] hover:bg-[#F2CA00] text-[#2A1442] font-display text-xs font-extrabold items-center gap-1.5 shadow-lg"
      >
        <span>{nextItem ? 'Siguiente' : '¡A jugar!'}</span>
        <ArrowRight className="w-4 h-4 stroke-[2.6]" aria-hidden="true" />
      </button>

      {/* Clean Top Bar (hidden in short landscape mobile so video fills 100%) */}
      <div className="flex items-center justify-between gap-3 shrink-0 [@media(max-height:500px)]:hidden">
        <div className="flex items-center gap-2.5 min-w-0">
          <button
            type="button"
            onClick={handleExitToHome}
            aria-label="Home · Volver al inicio"
            className="min-h-[42px] px-3 py-2 rounded-xl bg-white/10 hover:bg-white/18 text-white/90 text-xs font-bold inline-flex items-center gap-1.5 shrink-0 transition-colors"
          >
            <Home className="w-4 h-4 text-[#FFD600]" aria-hidden="true" />
            <span className="hidden sm:inline">Inicio</span>
          </button>

          <div className="min-w-0">
            <p className="text-[11px] font-bold text-[#FFD600] truncate">
              {lessonTitle} · {currentItem.badgeLabel} ({safeIndex + 1}/{items.length})
            </p>
            <h1 className="font-display text-base sm:text-xl font-extrabold text-white truncate">
              {currentItem.title}
            </h1>
          </div>
        </div>

        {/* Non-clickable Visual Step Progress */}
        <div
          className="flex items-center gap-1.5 shrink-0"
          aria-label={`Video ${safeIndex + 1} de ${items.length}`}
        >
          {items.map((item, idx) => {
            const isDone = idx < safeIndex || Boolean(watchedSlots[item.slot]);
            const isCurrent = idx === safeIndex;
            return (
              <div
                key={item.slot}
                aria-hidden="true"
                className={`w-8 h-8 rounded-xl flex items-center justify-center ${
                  isCurrent
                    ? 'bg-[#FFD600] text-[#2A1442] shadow-sm'
                    : isDone
                      ? 'bg-[#663399] text-[#FFD600]'
                      : 'bg-white/10 text-white/45'
                }`}
              >
                {isDone && !isCurrent ? (
                  <Check className="w-4 h-4 stroke-[3]" />
                ) : item.slot === 'story' ? (
                  <BookOpen className="w-4 h-4" />
                ) : (
                  <Music className="w-4 h-4" />
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Rotation hint placed prominently right above the video */}
      <p className="text-center text-xs sm:text-sm font-semibold text-white/90 bg-white/10 border border-white/15 rounded-2xl px-3.5 py-2 inline-flex items-center justify-center gap-2 shrink-0 leading-snug [@media(max-height:500px)]:hidden">
        <Smartphone className="w-4 h-4 text-[#FFD600] rotate-90 shrink-0" aria-hidden="true" />
        <span>
          Gira tu celular de lado para verlo en pantalla completa. Al finalizar, vuelve a girar para continuar.
        </span>
      </p>

      {/* Center Full-Size Theater Stage */}
      <div className="flex-1 min-h-0 w-full flex items-center justify-center">
        <div
          className={`relative w-full sm:max-w-5xl aspect-video rounded-2xl overflow-hidden bg-black border border-white/15 shadow-2xl [@media(max-height:500px)]:max-w-none [@media(max-height:500px)]:h-full [@media(max-height:500px)]:aspect-auto [@media(max-height:500px)]:rounded-none [@media(max-height:500px)]:border-0 ${
            isGdrive && isPlayingVideo
              ? 'min-h-[260px] max-h-full [@media(max-height:500px)]:min-h-0'
              : 'max-h-full'
          }`}
        >
          {!isPlayingVideo ? (
            <button
              type="button"
              onClick={handleStartPlayback}
              aria-label={`Play · Reproducir: ${currentItem.title}`}
              className="group relative w-full h-full bg-gradient-to-br from-[#341A55] via-[#221039] to-[#140A21] flex flex-col items-center justify-center text-center p-4 transition-transform active:scale-[0.99] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FFD600]"
            >
              {resolved?.thumbnailUrl && !thumbFailed && (
                <>
                  <img
                    src={resolved.thumbnailUrl}
                    alt={currentItem.title}
                    referrerPolicy="no-referrer"
                    onError={() => setThumbFailed(true)}
                    className="absolute inset-0 w-full h-full object-cover"
                  />
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 bg-gradient-to-t from-[#140A21]/80 via-[#140A21]/30 to-[#140A21]/20"
                  />
                </>
              )}

              <div className="relative z-10 flex flex-col items-center gap-3">
                <span className="w-20 h-20 sm:w-24 sm:h-24 rounded-full bg-[#663399] group-hover:bg-[#552882] text-white shadow-2xl ring-8 ring-[#FFD600]/95 flex items-center justify-center transition-transform group-hover:scale-105">
                  <Play className="w-10 h-10 sm:w-12 sm:h-12 fill-current ml-1" aria-hidden="true" />
                </span>

                <span className="px-5 py-2 rounded-2xl bg-[#FFD600] text-[#2A1442] font-display text-sm sm:text-base font-extrabold shadow-lg">
                  {ctaLabel}
                </span>
              </div>
            </button>
          ) : (
            renderPlayer()
          )}
        </div>
      </div>

      {/* Bottom Companion & Navigation Bar (hidden in short landscape mobile) */}
      <div className="shrink-0 space-y-2.5 kid-safe-bottom [@media(max-height:500px)]:hidden">
        <div className="max-w-5xl mx-auto flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 bg-white/8 border border-white/12 rounded-2xl px-3.5 py-2.5 sm:px-5 sm:py-3">
          {/* Benny companion + Bilingual Instruction (tap Benny to replay instruction) */}
          <button
            type="button"
            onClick={handleReplayInstruction}
            aria-label="Listen instruction again · Volver a escuchar la instrucción"
            className="flex items-center gap-3 text-left group min-w-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FFD600] rounded-xl"
          >
            <div className="shrink-0">
              <HoneyBotMascot
                mood={
                  isSpeaking
                    ? 'speaking'
                    : isSong
                      ? 'singing'
                      : hasWatchedCurrent
                        ? 'listening'
                        : 'greeting'
                }
                size="sm"
              />
            </div>
            <div className="min-w-0 space-y-0.5">
              <p className="text-xs sm:text-sm font-extrabold text-white leading-snug inline-flex items-center gap-1.5">
                <Volume2
                  className={`w-3.5 h-3.5 text-[#FFD600] shrink-0 ${isSpeaking ? 'animate-pulse' : ''}`}
                  aria-hidden="true"
                />
                <span className="truncate">{helperLineEn}</span>
              </p>
              <p className="text-[11px] sm:text-xs text-white/80 leading-snug">
                {helperLineEs}
              </p>
            </div>
          </button>

          {/* Navigation Controls: Subtle Back (when >0) + Dominant Golden Next CTA */}
          <div className="flex items-center gap-2 shrink-0">
            {safeIndex > 0 && (
              <button
                type="button"
                onClick={handlePrev}
                className="min-h-[52px] px-4 py-2.5 rounded-2xl bg-white/12 hover:bg-white/20 text-white font-display text-sm font-bold inline-flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap"
              >
                <ArrowLeft className="w-4 h-4" aria-hidden="true" />
                <span>Back</span>
              </button>
            )}

            <button
              type="button"
              onClick={handleNext}
              className="flex-1 sm:flex-initial min-h-[54px] px-6 sm:px-8 py-3 rounded-2xl bg-[#FFD600] hover:bg-[#F2CA00] active:scale-[0.98] text-[#2A1442] font-display text-base sm:text-lg font-extrabold shadow-lg shadow-[#FFD600]/20 inline-flex items-center justify-center gap-2 transition-all whitespace-nowrap"
            >
              <span>
                {nextItem ? `Next · Siguiente (${nextItem.badgeLabel})` : nextActivityLabel}
              </span>
              <ArrowRight className="w-5 h-5 stroke-[2.6] shrink-0" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

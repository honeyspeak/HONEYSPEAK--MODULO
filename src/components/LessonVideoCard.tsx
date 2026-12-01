import { useEffect, useMemo, useState } from 'react';
import {
  BookOpen,
  Check,
  Loader2,
  Maximize2,
  Music,
  Play,
  PlayCircle,
  Smartphone,
  X,
} from 'lucide-react';
import type { LessonMediaSlot, LessonVideoSettings } from '../types/curriculum';
import { getLessonMediaItems } from '../services/lessonSettingsService';
import { resolveVideoEmbed } from '../services/videoEmbed';

interface LessonVideoCardProps {
  videoUrl: string;
  videoTitle?: string;
  subtitle?: string;
  ctaLabel?: string;
  slot?: LessonMediaSlot;
  compact?: boolean;
  embedded?: boolean;
  onStartPlayback?: () => void;
}

export function LessonVideoCard({
  videoUrl,
  videoTitle = 'Watch Miss!',
  subtitle = 'Video de clase · Happy English',
  ctaLabel = 'Ver video de la clase',
  slot = 'story',
  compact = false,
  embedded = false,
  onStartPlayback,
}: LessonVideoCardProps) {
  const [isPlayingInline, setIsPlayingInline] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [iframeLoaded, setIframeLoaded] = useState(false);
  const [thumbFailed, setThumbFailed] = useState(false);

  const resolved = resolveVideoEmbed(videoUrl);

  useEffect(() => {
    setIsPlayingInline(false);
    setExpanded(false);
    setIframeLoaded(false);
    setThumbFailed(false);
  }, [videoUrl]);

  if (!resolved) return null;

  const isGdrive = resolved.kind === 'gdrive';
  const isSong = slot === 'song1' || slot === 'song2';

  const handleStartInline = () => {
    setIframeLoaded(false);
    setIsPlayingInline(true);
    onStartPlayback?.();
  };

  const renderPlayer = () => {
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
        {/* Warm loading screen so the child never stares at a blank black rectangle */}
        {!iframeLoaded && (
          <div className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-2.5 bg-gradient-to-br from-[#FAF5FF] via-[#FFFDF2] to-[#FFF7CC] text-[#2A1442] pointer-events-none">
            <span className="w-12 h-12 rounded-2xl bg-[#663399] text-white flex items-center justify-center shadow-md">
              <Loader2 className="w-6 h-6 animate-spin" aria-hidden="true" />
            </span>
            <p className="font-display text-sm sm:text-base font-extrabold">
              Cargando video…
            </p>
          </div>
        )}

        <iframe
          key={resolved.embedUrl}
          src={resolved.embedUrl}
          title={videoTitle || 'Teacher lesson video'}
          allow="autoplay; fullscreen; picture-in-picture; encrypted-media"
          referrerPolicy="strict-origin-when-cross-origin"
          allowFullScreen
          onLoad={() => setIframeLoaded(true)}
          className={`w-full h-full border-0 transition-opacity duration-200 ${
            iframeLoaded ? 'opacity-100' : 'opacity-0'
          }`}
        />

        {/* Child-safe corner guard over Google Drive's top-right external pop-out arrow
            so 4–7 year olds cannot accidentally tap out of HoneySpeak into Google Drive */}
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
    <>
      <div
        className={
          embedded
            ? 'w-full space-y-2.5'
            : `w-full bg-white rounded-3xl border border-[#663399]/16 shadow-sm ${
                compact ? 'p-2.5 sm:p-4 space-y-2.5' : 'p-2.5 sm:p-5 space-y-3'
              }`
        }
      >
        {/* Clean, distraction-free header */}
        <div className="flex items-center justify-between gap-2.5 px-1">
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="w-9 h-9 rounded-xl bg-[#FFD600] text-[#2A1442] flex items-center justify-center shrink-0">
              {isSong ? (
                <Music className="w-5 h-5" aria-hidden="true" />
              ) : slot === 'story' ? (
                <BookOpen className="w-5 h-5" aria-hidden="true" />
              ) : (
                <PlayCircle className="w-5 h-5" aria-hidden="true" />
              )}
            </span>
            <div className="min-w-0">
              <h2 className="font-display text-base sm:text-lg font-extrabold text-[#2A1442] truncate">
                {videoTitle || 'Watch Miss!'}
              </h2>
              <p className="text-xs text-[#594372]">{subtitle}</p>
            </div>
          </div>

          {isPlayingInline && (
            <button
              type="button"
              onClick={() => {
                setIsPlayingInline(false);
                setIframeLoaded(false);
                setExpanded(true);
              }}
              className="min-h-[40px] px-3 py-1.5 rounded-xl bg-[#FAF5FF] hover:bg-[#EFE4FA] text-[#663399] text-xs font-bold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors"
            >
              <Maximize2 className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Ver grande</span>
            </button>
          )}
        </div>

        {/* Before tapping Play: bright poster/thumbnail — NEVER a black box! */}
        {!isPlayingInline ? (
          <button
            type="button"
            onClick={handleStartInline}
            aria-label={`Reproducir video: ${videoTitle || 'Watch Miss!'}`}
            className="group relative w-full aspect-video rounded-2xl overflow-hidden bg-gradient-to-br from-[#FAF5FF] via-[#FFFDF2] to-[#FFF7CC] border-2 border-[#FFD600]/80 flex flex-col items-center justify-center text-center p-4 transition-transform active:scale-[0.99] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#663399]"
          >
            {resolved.thumbnailUrl && !thumbFailed && (
              <>
                <img
                  src={resolved.thumbnailUrl}
                  alt={videoTitle || 'Vista previa del video de clase'}
                  referrerPolicy="no-referrer"
                  onError={() => setThumbFailed(true)}
                  className="absolute inset-0 w-full h-full object-cover"
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-t from-[#2A1442]/70 via-[#2A1442]/25 to-[#2A1442]/10"
                />
              </>
            )}

            <div className="relative z-10 flex flex-col items-center gap-2.5">
              <span className="w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-[#663399] group-hover:bg-[#552882] text-white shadow-xl shadow-[#2A1442]/25 ring-6 ring-[#FFD600]/90 flex items-center justify-center transition-transform group-hover:scale-105">
                <Play className="w-8 h-8 sm:w-10 sm:h-10 fill-current ml-1" aria-hidden="true" />
              </span>

              <span
                className={`px-4 py-1.5 rounded-2xl font-display text-sm sm:text-base font-extrabold shadow-sm ${
                  resolved.thumbnailUrl && !thumbFailed
                    ? 'bg-white/95 text-[#2A1442]'
                    : 'bg-[#FFD600] text-[#2A1442]'
                }`}
              >
                {ctaLabel}
              </span>
            </div>
          </button>
        ) : (
          <div className="space-y-2">
            <p className="flex sm:hidden items-center justify-center gap-1.5 text-center text-xs font-semibold text-[#594372] bg-[#FAF5FF] border border-[#663399]/14 rounded-xl px-3 py-2 leading-snug">
              <Smartphone className="w-4 h-4 text-[#663399] rotate-90 shrink-0" aria-hidden="true" />
              <span>
                Gira tu celular de lado para verlo en pantalla completa. Al finalizar, vuelve a girar para continuar.
              </span>
            </p>
            {/* For Google Drive on phones, enforce min-h-[250px] so Drive's center Play button
               and bottom toolbar never get sliced off at the bottom edge */}
            <div
              className={`relative w-full aspect-video rounded-2xl overflow-hidden bg-[#140A21] border border-[#663399]/14 ${
                isGdrive ? 'min-h-[250px] sm:min-h-0' : ''
              }`}
            >
              {renderPlayer()}
            </div>
          </div>
        )}
      </div>

      {/* Full-Screen In-App Lightbox */}
      {expanded && (
        <div
          className="fixed inset-0 z-50 bg-[#140A21] flex flex-col justify-between p-3 sm:p-5 gap-3 [@media(max-height:500px)]:p-0 [@media(max-height:500px)]:gap-0"
          role="dialog"
          aria-modal="true"
          aria-label={videoTitle || 'Video en pantalla completa'}
        >
          {/* Floating Close button ONLY shown in rotated landscape mobile */}
          <button
            type="button"
            onClick={() => setExpanded(false)}
            className="hidden [@media(max-height:500px)]:inline-flex fixed top-2.5 left-2.5 z-30 min-h-[40px] px-3.5 py-1.5 rounded-xl bg-[#FFD600] hover:bg-[#F2CA00] text-[#2A1442] font-display text-xs font-extrabold items-center gap-1.5 shadow-lg"
          >
            <X className="w-4 h-4 stroke-[2.8]" aria-hidden="true" />
            <span>Volver a jugar</span>
          </button>

          {/* Standard top bar */}
          <div className="flex items-center justify-between gap-3 shrink-0 [@media(max-height:500px)]:hidden">
            <div className="min-w-0">
              <p className="font-display text-base sm:text-lg font-extrabold text-white truncate">
                {videoTitle || 'Watch Miss!'}
              </p>
              <p className="text-xs text-white/75">{subtitle}</p>
            </div>

            <button
              type="button"
              onClick={() => setExpanded(false)}
              className="min-h-[46px] px-4 py-2 rounded-2xl bg-[#FFD600] hover:bg-[#F2CA00] text-[#2A1442] font-display text-sm sm:text-base font-extrabold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 shadow-lg"
            >
              <X className="w-5 h-5 stroke-[2.8]" aria-hidden="true" />
              <span>Volver a jugar</span>
            </button>
          </div>

          {/* Rotation hint placed prominently right above the video */}
          <p className="text-center text-xs sm:text-sm font-semibold text-white/90 bg-white/10 border border-white/15 rounded-2xl px-3.5 py-2 inline-flex items-center justify-center gap-2 shrink-0 leading-snug [@media(max-height:500px)]:hidden">
            <Smartphone className="w-4 h-4 text-[#FFD600] rotate-90 shrink-0" aria-hidden="true" />
            <span>
              Gira tu celular de lado para verlo en pantalla completa. Al finalizar, vuelve a girar para continuar.
            </span>
          </p>

          {/* Video container */}
          <div className="flex-1 min-h-0 w-full flex items-center justify-center">
            <div
              className={`w-full h-full sm:h-auto sm:max-w-5xl sm:aspect-video rounded-2xl overflow-hidden bg-black border border-white/15 shadow-2xl [@media(max-height:500px)]:max-w-none [@media(max-height:500px)]:h-full [@media(max-height:500px)]:aspect-auto [@media(max-height:500px)]:rounded-none [@media(max-height:500px)]:border-0 ${
                isGdrive
                  ? 'max-h-[300px] min-h-[260px] sm:max-h-full [@media(max-height:500px)]:max-h-none [@media(max-height:500px)]:min-h-0'
                  : 'max-h-full aspect-video'
              }`}
            >
              {renderPlayer()}
            </div>
          </div>
        </div>
      )}
    </>
  );
}

interface LessonMediaHubProps {
  lessonVideo: LessonVideoSettings | null;
  fallbackVideoUrl?: string;
  fallbackVideoTitle?: string;
  compact?: boolean;
}

/**
 * Displays all videos attached to a lesson (up to 2 songs + 1 mini-story).
 * - When only 1 video is set, renders a clean single LessonVideoCard.
 * - When 2–3 videos are set, renders big child-friendly tabs above the active player.
 */
export function LessonMediaHub({
  lessonVideo,
  fallbackVideoUrl,
  fallbackVideoTitle,
  compact = false,
}: LessonMediaHubProps) {
  const items = useMemo(
    () => getLessonMediaItems(lessonVideo, fallbackVideoUrl, fallbackVideoTitle),
    [lessonVideo, fallbackVideoUrl, fallbackVideoTitle],
  );

  const [activeSlot, setActiveSlot] = useState<LessonMediaSlot | null>(null);
  const [playedSlots, setPlayedSlots] = useState<Record<string, boolean>>({});

  useEffect(() => {
    if (items.length === 0) {
      setActiveSlot(null);
      return;
    }
    if (!activeSlot || !items.some((item) => item.slot === activeSlot)) {
      setActiveSlot(items[0].slot);
    }
  }, [items, activeSlot]);

  if (items.length === 0) return null;

  const activeItem = items.find((item) => item.slot === activeSlot) ?? items[0];

  const getSubtitle = (slot: LessonMediaSlot) =>
    slot === 'story'
      ? 'Mini-historia · Happy English'
      : 'Canción de la clase · Happy English';

  const getCtaLabel = (slot: LessonMediaSlot) =>
    slot === 'story' ? 'Ver mini-historia' : 'Escuchar y cantar';

  if (items.length === 1) {
    return (
      <LessonVideoCard
        videoUrl={activeItem.url}
        videoTitle={activeItem.title}
        subtitle={getSubtitle(activeItem.slot)}
        ctaLabel={getCtaLabel(activeItem.slot)}
        slot={activeItem.slot}
        compact={compact}
      />
    );
  }

  return (
    <div
      className={`w-full bg-white rounded-3xl border border-[#663399]/16 shadow-sm ${
        compact ? 'p-3 sm:p-4 space-y-3' : 'p-3.5 sm:p-5 space-y-3.5'
      }`}
    >
      {/* Header + Kid-Friendly Video Tabs */}
      <div className="space-y-2.5">
        <div className="flex items-center justify-between gap-2 px-1">
          <p className="font-display text-sm sm:text-base font-extrabold text-[#2A1442]">
            Canciones y Mini-historia
          </p>
          <span className="text-xs font-bold text-[#663399] tabular-nums">
            {items.length} videos
          </span>
        </div>

        <div
          className={`grid gap-2 ${
            items.length === 2 ? 'grid-cols-2' : 'grid-cols-1 sm:grid-cols-3'
          }`}
          role="tablist"
          aria-label="Videos de la clase"
        >
          {items.map((item) => {
            const isActive = item.slot === activeItem.slot;
            const isSong = item.slot === 'song1' || item.slot === 'song2';
            const isPlayed = Boolean(playedSlots[item.slot]);

            return (
              <button
                key={item.slot}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setActiveSlot(item.slot)}
                className={`min-h-[54px] px-3 py-2 rounded-2xl border text-left flex items-center gap-2.5 transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#663399] ${
                  isActive
                    ? 'bg-[#663399] border-[#663399] text-white shadow-sm'
                    : 'bg-[#FAF5FF] hover:bg-[#F2E7FC] border-[#663399]/14 text-[#2A1442]'
                }`}
              >
                <span
                  className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                    isActive
                      ? 'bg-[#FFD600] text-[#2A1442]'
                      : isSong
                        ? 'bg-[#FFF4B8] text-[#663399]'
                        : 'bg-[#EFE4FA] text-[#663399]'
                  }`}
                >
                  {isSong ? (
                    <Music className="w-4 h-4" aria-hidden="true" />
                  ) : (
                    <BookOpen className="w-4 h-4" aria-hidden="true" />
                  )}
                </span>

                <div className="min-w-0 flex-1">
                  <p
                    className={`text-[11px] font-bold leading-tight ${
                      isActive ? 'text-[#FFD600]' : 'text-[#663399]'
                    }`}
                  >
                    {item.badgeLabel}
                  </p>
                  <p className="font-display text-xs sm:text-sm font-extrabold truncate leading-snug">
                    {item.title}
                  </p>
                </div>

                {isPlayed && (
                  <span
                    title="Visto"
                    className={`w-5 h-5 rounded-full flex items-center justify-center shrink-0 ${
                      isActive
                        ? 'bg-emerald-400 text-[#140A21]'
                        : 'bg-emerald-100 text-emerald-700'
                    }`}
                  >
                    <Check className="w-3 h-3 stroke-[3]" aria-hidden="true" />
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Active Player */}
      <LessonVideoCard
        key={activeItem.slot}
        videoUrl={activeItem.url}
        videoTitle={activeItem.title}
        subtitle={getSubtitle(activeItem.slot)}
        ctaLabel={getCtaLabel(activeItem.slot)}
        slot={activeItem.slot}
        compact={compact}
        embedded
        onStartPlayback={() =>
          setPlayedSlots((prev) => ({ ...prev, [activeItem.slot]: true }))
        }
      />
    </div>
  );
}

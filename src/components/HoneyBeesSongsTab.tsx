import { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Check,
  Loader2,
  Lock,
  Music,
  Play,
  Smartphone,
  X,
} from 'lucide-react';
import { HONEYBEES_ACTIVITY_ART } from '../data/honeybeesActivityArt';
import type { Lesson, LessonMediaSlot, LessonVideoSettings } from '../types/curriculum';
import {
  getLessonMediaItems,
  subscribeLessonVideoSettings,
} from '../services/lessonSettingsService';
import {
  HONEYBEES_FEELINGS_LIVE_ID,
  subscribeLiveClassMedia,
  type LiveClassMediaDoc,
} from '../services/liveClassMediaService';
import { resolveVideoEmbed } from '../services/videoEmbed';
import { HoneyBotMascot } from './HoneyBotMascot';

interface HoneyBeesSongsTabProps {
  lesson: Lesson | null;
  lessonVideo: LessonVideoSettings | null;
  isTrial: boolean;
  isTeacherPreview?: boolean;
  isTeacherUser?: boolean;
  onGoToGames: () => void;
}

interface SongTrack {
  id: string;
  url: string;
  title: string;
  badgeLabel: string;
  slot: LessonMediaSlot;
}

interface UpcomingSongTopic {
  number: string;
  title: string;
  subtitleEs: string;
}

const UPCOMING_SONG_TOPICS: UpcomingSongTopic[] = [
  { number: '02', title: 'Morning Routines', subtitleEs: 'Rutina de la mañana' },
  { number: '03', title: 'I Am Wearing', subtitleEs: 'Ropa y colores' },
  { number: '04', title: 'Yummy Food & Drinks', subtitleEs: 'Comida y bebidas' },
  { number: '05', title: 'Colors & Numbers', subtitleEs: 'Colores y números' },
  { number: '06', title: 'My Family', subtitleEs: 'Mi familia' },
  { number: '07', title: 'Animal Friends', subtitleEs: 'Amigos animales' },
  { number: '08', title: 'I Can Jump!', subtitleEs: 'Acciones y movimiento' },
  { number: '09', title: 'My School Bag', subtitleEs: 'Mi mochila escolar' },
  { number: '10', title: 'My Toys & Play', subtitleEs: 'Mis juguetes' },
  { number: '11', title: 'Weather & Seasons', subtitleEs: 'El clima y las estaciones' },
];

const FEELINGS_LESSON_ID = 'honeybees-i-am-feelings';

/**
 * Dedicated HoneyBees Songs · Canciones hub:
 * - Features this week's unlocked topic ("Feelings") with 1-tap full-screen theater playback
 *   (Next / Back between songs + prominent phone-rotation banner above the video).
 * - Showcases 10 upcoming course themes cleanly marked as "Próximamente".
 */
export function HoneyBeesSongsTab({
  lesson,
  lessonVideo,
  isTrial,
  isTeacherPreview = false,
  isTeacherUser = false,
  onGoToGames,
}: HoneyBeesSongsTabProps) {
  const isCurrentlyFeelingsLesson = lesson?.id === FEELINGS_LESSON_ID;
  const [feelingsSettings, setFeelingsSettings] = useState<LessonVideoSettings | null>(null);
  const [liveMedia, setLiveMedia] = useState<LiveClassMediaDoc | null>(null);
  const [loadingMedia, setLoadingMedia] = useState(true);

  // Full-screen theater player state
  const [playerOpen, setPlayerOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const [watchedIds, setWatchedIds] = useState<Record<string, boolean>>({});
  const [iframeLoaded, setIframeLoaded] = useState(false);

  useEffect(() => {
    setLoadingMedia(true);
    let liveResolved = false;
    let feelingsResolved = isCurrentlyFeelingsLesson;

    const markDoneIfReady = () => {
      if (liveResolved && feelingsResolved) {
        setLoadingMedia(false);
      }
    };

    const unsubLive = subscribeLiveClassMedia(HONEYBEES_FEELINGS_LIVE_ID, (docData) => {
      setLiveMedia(docData);
      liveResolved = true;
      markDoneIfReady();
    });

    let unsubFeelings = () => {};
    if (!isCurrentlyFeelingsLesson) {
      unsubFeelings = subscribeLessonVideoSettings(FEELINGS_LESSON_ID, (settings) => {
        setFeelingsSettings(settings);
        feelingsResolved = true;
        markDoneIfReady();
      });
    } else {
      setFeelingsSettings(null);
    }

    return () => {
      unsubLive();
      unsubFeelings();
    };
  }, [isCurrentlyFeelingsLesson]);

  const songs = useMemo<SongTrack[]>(() => {
    const tracks: SongTrack[] = [];
    const seenKeys = new Set<string>();

    const pushIfValid = (track: SongTrack) => {
      const cleaned = (track.url || '').trim();
      if (!cleaned) return;
      const resolved = resolveVideoEmbed(cleaned);
      if (!resolved) return;
      const dedupeKey = resolved.embedUrl || cleaned;
      if (seenKeys.has(dedupeKey)) return;
      seenKeys.add(dedupeKey);
      tracks.push({ ...track, url: cleaned });
    };

    // 1. Prioritize the Feelings lesson's configured songs (Song 1, Song 2, Story)
    const primarySettings = isCurrentlyFeelingsLesson ? lessonVideo : feelingsSettings;
    const primaryItems = getLessonMediaItems(
      primarySettings,
      isCurrentlyFeelingsLesson ? lesson?.videoUrl : undefined,
      isCurrentlyFeelingsLesson ? lesson?.videoTitle : undefined,
    );

    for (const item of primaryItems) {
      pushIfValid({
        id: `feelings-${item.slot}`,
        url: item.url,
        title: item.title,
        badgeLabel: item.badgeLabel,
        slot: item.slot,
      });
    }

    // 2. Fallback to HoneyBees Live Class videos if lesson settings has no songs yet
    if (tracks.length === 0 && liveMedia) {
      if (liveMedia.welcomeUrl) {
        pushIfValid({
          id: 'live-welcome',
          url: liveMedia.welcomeUrl,
          title: liveMedia.welcomeTitle || 'Hello Song · Bienvenida',
          badgeLabel: 'Bienvenida',
          slot: 'song1',
        });
      }
      if (liveMedia.topic1Url) {
        pushIfValid({
          id: 'live-topic-1',
          url: liveMedia.topic1Url,
          title: liveMedia.topic1Title || 'Feelings Song 1',
          badgeLabel: 'Canción 1',
          slot: 'song1',
        });
      }
      if (liveMedia.topic2Url) {
        pushIfValid({
          id: 'live-topic-2',
          url: liveMedia.topic2Url,
          title: liveMedia.topic2Title || 'Feelings Song 2',
          badgeLabel: 'Canción 2',
          slot: 'song2',
        });
      }
      if (liveMedia.goodbyeUrl) {
        pushIfValid({
          id: 'live-goodbye',
          url: liveMedia.goodbyeUrl,
          title: liveMedia.goodbyeTitle || 'Goodbye Song · Despedida',
          badgeLabel: 'Despedida',
          slot: 'song2',
        });
      }
    }

    return tracks;
  }, [
    feelingsSettings,
    isCurrentlyFeelingsLesson,
    lesson?.videoTitle,
    lesson?.videoUrl,
    lessonVideo,
    liveMedia,
  ]);

  const safeIndex = Math.min(activeIndex, Math.max(0, songs.length - 1));
  const currentTrack = songs[safeIndex] ?? null;
  const nextTrack = songs[safeIndex + 1] ?? null;
  const resolved = useMemo(
    () => (currentTrack ? resolveVideoEmbed(currentTrack.url) : null),
    [currentTrack],
  );
  const isGdrive = resolved?.kind === 'gdrive';

  useEffect(() => {
    setIframeLoaded(false);
  }, [currentTrack?.id, playerOpen]);

  useEffect(() => {
    if (!playerOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setPlayerOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [playerOpen]);

  const openFeelingsPlayer = (startIndex = 0) => {
    if (songs.length === 0) return;
    const clamped = Math.max(0, Math.min(startIndex, songs.length - 1));
    setActiveIndex(clamped);
    setIframeLoaded(false);
    setWatchedIds((prev) => ({ ...prev, [songs[clamped].id]: true }));
    setPlayerOpen(true);
  };

  const handleSelectTrack = (index: number) => {
    if (!songs[index]) return;
    setActiveIndex(index);
    setIframeLoaded(false);
    setWatchedIds((prev) => ({ ...prev, [songs[index].id]: true }));
  };

  const handleNextTrack = () => {
    if (safeIndex + 1 < songs.length) {
      handleSelectTrack(safeIndex + 1);
    } else {
      setPlayerOpen(false);
    }
  };

  const handlePrevTrack = () => {
    if (safeIndex > 0) {
      handleSelectTrack(safeIndex - 1);
    }
  };

  const showTeacherHint = isTeacherPreview || isTeacherUser;
  const songCountLabel =
    songs.length === 1 ? '1 canción lista' : `${songs.length} canciones listas`;

  return (
    <>
      <div className="space-y-5">
        {/* Clean Singing Header */}
        <div className="bg-white rounded-3xl border border-[#663399]/14 p-5 sm:p-6 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex flex-col sm:flex-row items-center text-center sm:text-left gap-3.5 sm:gap-4">
            <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-full bg-gradient-to-b from-[#FFF7CC] to-[#FFFDF2] border-2 border-[#FFD600]/65 flex items-center justify-center p-1.5 shrink-0">
              <HoneyBotMascot mood="singing" size="sm" />
            </div>

            <div className="space-y-1">
              <div className="inline-flex items-center gap-1.5 text-xs font-bold text-[#663399]">
                <Music className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>HoneyBees · Cancionero</span>
              </div>
              <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#2A1442] tracking-tight">
                Songs · Canciones
              </h1>
              <p className="text-sm font-semibold text-[#594372]">
                Canta y baila en casa con las canciones de cada tema.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onGoToGames}
            className="w-full sm:w-auto min-h-[48px] px-5 py-2.5 rounded-2xl bg-[#FAF5FF] hover:bg-[#EFE4FA] border border-[#663399]/18 text-[#663399] font-display text-sm font-extrabold inline-flex items-center justify-center gap-2 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#663399]"
          >
            <Play className="w-4 h-4 fill-current shrink-0" aria-hidden="true" />
            <span>{isTrial ? 'Ir a Mission 01' : 'Ir a los juegos'}</span>
          </button>
        </div>

        {/* Featured Unlocked Topic of This Week: 01 Feelings */}
        <section aria-label="Canciones de esta semana" className="space-y-2.5">
          <div className="flex items-center justify-between px-1">
            <h2 className="font-display text-base sm:text-lg font-extrabold text-[#2A1442]">
              Esta semana · Disponible ahora
            </h2>
            <span className="text-xs font-bold text-[#663399]">Tema 01</span>
          </div>

          <div className="bg-gradient-to-br from-[#FAF5FF] via-white to-[#FFFDF2] rounded-3xl border-2 border-[#663399] p-4 sm:p-6 shadow-sm">
            <div className="flex flex-col md:flex-row items-center gap-4 sm:gap-6">
              {/* Storybook Illustration Thumbnail */}
              <button
                type="button"
                disabled={songs.length === 0}
                onClick={() => openFeelingsPlayer(0)}
                aria-label="Abrir reproductor grande de Feelings"
                className="group relative w-full md:w-56 aspect-[16/10] md:aspect-[4/3] rounded-2xl overflow-hidden border-2 border-[#FFD600]/80 bg-[#FFFDF2] shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#663399] disabled:opacity-90 disabled:cursor-default"
              >
                <img
                  src={HONEYBEES_ACTIVITY_ART.kidHappy}
                  alt="Ilustración de Feelings — niña feliz"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                />
                {songs.length > 0 && (
                  <div className="absolute inset-0 bg-gradient-to-t from-[#2A1442]/45 via-transparent to-transparent flex items-center justify-center">
                    <span className="w-14 h-14 rounded-full bg-[#663399]/95 group-hover:bg-[#552882] text-white ring-4 ring-[#FFD600] shadow-lg flex items-center justify-center transition-transform group-hover:scale-105">
                      <Play className="w-7 h-7 fill-current ml-0.5" aria-hidden="true" />
                    </span>
                  </div>
                )}
              </button>

              {/* Topic Info + Primary Launch Button */}
              <div className="flex-1 min-w-0 w-full text-center md:text-left space-y-3">
                <div className="space-y-1">
                  <div className="inline-flex items-center gap-2 text-xs font-extrabold text-[#663399]">
                    <span className="px-2.5 py-0.5 rounded-lg bg-[#FFD600] text-[#2A1442]">
                      Esta semana
                    </span>
                    {!loadingMedia && songs.length > 0 && (
                      <span>{songCountLabel}</span>
                    )}
                  </div>

                  <h3 className="font-display text-2xl sm:text-3xl font-extrabold text-[#2A1442] tracking-tight">
                    Feelings
                  </h3>

                  <p className="text-sm font-semibold text-[#594372] leading-relaxed">
                    {loadingMedia && songs.length === 0
                      ? 'Cargando las canciones de esta semana…'
                      : songs.length > 0
                        ? 'Toca para abrir el reproductor en grande y escuchar las canciones de emociones con botón Siguiente.'
                        : showTeacherHint
                          ? 'Aún no hay videos guardados. Adjunta las canciones en Videos de la lección (Feelings) o en Clase en Vivo.'
                          : 'Muy pronto tu maestra agregará las canciones de Feelings aquí.'}
                  </p>
                </div>

                {/* Primary CTA */}
                <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-center md:justify-start gap-2.5 pt-1">
                  {loadingMedia && songs.length === 0 ? (
                    <div className="inline-flex items-center justify-center gap-2 text-sm font-bold text-[#663399] py-2">
                      <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                      <span>Cargando…</span>
                    </div>
                  ) : songs.length > 0 ? (
                    <button
                      type="button"
                      onClick={() => openFeelingsPlayer(0)}
                      className="min-h-[56px] px-7 py-3 rounded-2xl bg-[#663399] hover:bg-[#552882] border-b-4 border-[#4A1F75] active:translate-y-0.5 active:border-b-2 text-white font-display text-base sm:text-lg font-extrabold shadow-lg shadow-[#663399]/20 inline-flex items-center justify-center gap-3 transition-all whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#663399]"
                    >
                      <span className="w-8 h-8 rounded-full bg-[#FFD600] text-[#2A1442] flex items-center justify-center shrink-0">
                        <Play className="w-4 h-4 fill-current ml-0.5" aria-hidden="true" />
                      </span>
                      <span>Escuchar Feelings</span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={onGoToGames}
                      className="min-h-[50px] px-6 py-2.5 rounded-2xl bg-[#663399] hover:bg-[#552882] text-white font-display text-sm font-extrabold inline-flex items-center justify-center gap-2 transition-colors whitespace-nowrap"
                    >
                      <Play className="w-4 h-4 fill-current" aria-hidden="true" />
                      <span>{isTrial ? 'Ir a Mission 01' : 'Ir a los juegos'}</span>
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 10 Upcoming Themes — Próximamente */}
        <section aria-label="Próximos temas de canciones" className="space-y-3">
          <div className="flex items-center justify-between px-1">
            <h2 className="font-display text-base sm:text-lg font-extrabold text-[#2A1442]">
              Próximos temas
            </h2>
            <span className="text-xs font-bold text-[#7E6B94] tabular-nums">
              {UPCOMING_SONG_TOPICS.length} temas · Próximamente
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {UPCOMING_SONG_TOPICS.map((topic) => (
              <div
                key={topic.number}
                aria-disabled="true"
                className="bg-white/90 rounded-2xl border border-[#663399]/12 px-4 py-3.5 flex items-center justify-between gap-3"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span className="w-10 h-10 rounded-xl bg-[#F3E8FF] text-[#663399] font-display text-sm font-extrabold tabular-nums flex items-center justify-center shrink-0">
                    {topic.number}
                  </span>
                  <div className="min-w-0">
                    <p className="font-display text-sm sm:text-base font-extrabold text-[#2A1442] truncate">
                      {topic.title}
                    </p>
                    <p className="text-xs font-medium text-[#594372] truncate">
                      {topic.subtitleEs}
                    </p>
                  </div>
                </div>

                <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#7E6B94] shrink-0 whitespace-nowrap">
                  <Lock className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>Próximamente</span>
                </span>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* BIG Full-Screen Theater Player for Feelings Songs */}
      {playerOpen && currentTrack && resolved && (
        <div
          className="fixed inset-0 z-50 bg-[#140A21] text-white flex flex-col justify-between p-3 sm:p-5 gap-3 [@media(max-height:500px)]:p-0 [@media(max-height:500px)]:gap-0"
          role="dialog"
          aria-modal="true"
          aria-label={`Feelings — ${currentTrack.title}`}
        >
          {/* Floating minimal controls ONLY visible when rotated horizontally on mobile */}
          <button
            type="button"
            onClick={() => setPlayerOpen(false)}
            className="hidden [@media(max-height:500px)]:inline-flex fixed top-2.5 left-2.5 z-30 min-h-[40px] px-3 py-1.5 rounded-xl bg-[#2A1442]/85 hover:bg-[#3A1C5C] border border-white/15 text-white font-display text-xs font-bold items-center gap-1.5 shadow-lg backdrop-blur-sm"
          >
            <X className="w-4 h-4 text-[#FFD600]" aria-hidden="true" />
            <span>Salir</span>
          </button>

          <button
            type="button"
            onClick={handleNextTrack}
            className="hidden [@media(max-height:500px)]:inline-flex fixed bottom-4 right-4 z-30 min-h-[42px] px-4 py-1.5 rounded-xl bg-[#FFD600] hover:bg-[#F2CA00] text-[#2A1442] font-display text-xs font-extrabold items-center gap-1.5 shadow-lg"
          >
            <span>{nextTrack ? 'Siguiente' : 'Listo'}</span>
            {nextTrack ? (
              <ArrowRight className="w-4 h-4 stroke-[2.6]" aria-hidden="true" />
            ) : (
              <Check className="w-4 h-4 stroke-[2.8]" aria-hidden="true" />
            )}
          </button>

          {/* Clean Top Bar (hidden in landscape so video fills 100%) */}
          <div className="flex items-center justify-between gap-3 shrink-0 [@media(max-height:500px)]:hidden">
            <div className="flex items-center gap-2.5 min-w-0">
              <button
                type="button"
                onClick={() => setPlayerOpen(false)}
                aria-label="Volver a Songs"
                className="min-h-[42px] px-3 py-2 rounded-xl bg-white/10 hover:bg-white/18 text-white/95 text-xs font-bold inline-flex items-center gap-1.5 shrink-0 transition-colors whitespace-nowrap"
              >
                <ArrowLeft className="w-4 h-4 text-[#FFD600]" aria-hidden="true" />
                <span>Songs</span>
              </button>

              <div className="min-w-0">
                <p className="text-[11px] font-bold text-[#FFD600] truncate">
                  Feelings · {currentTrack.badgeLabel} ({safeIndex + 1}/{songs.length})
                </p>
                <h2 className="font-display text-base sm:text-xl font-extrabold text-white truncate">
                  {currentTrack.title}
                </h2>
              </div>
            </div>

            {/* Track Switcher Dots / Icons */}
            {songs.length > 1 && (
              <div
                className="flex items-center gap-1.5 shrink-0"
                aria-label={`Canción ${safeIndex + 1} de ${songs.length}`}
              >
                {songs.map((track, idx) => {
                  const isCurrent = idx === safeIndex;
                  const isWatched = Boolean(watchedIds[track.id]);
                  return (
                    <button
                      key={track.id}
                      type="button"
                      onClick={() => handleSelectTrack(idx)}
                      aria-label={`Ir a ${track.title}`}
                      className={`w-9 h-9 rounded-xl flex items-center justify-center transition-colors ${
                        isCurrent
                          ? 'bg-[#FFD600] text-[#2A1442] shadow-sm'
                          : isWatched
                            ? 'bg-[#663399] text-[#FFD600] hover:bg-[#7A42B3]'
                            : 'bg-white/12 text-white/70 hover:bg-white/20'
                      }`}
                    >
                      {track.slot === 'story' ? (
                        <BookOpen className="w-4 h-4" aria-hidden="true" />
                      ) : (
                        <Music className="w-4 h-4" aria-hidden="true" />
                      )}
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Prominent Phone Rotation Hint RIGHT ABOVE the Video */}
          <p className="text-center text-xs sm:text-sm font-semibold text-white/95 bg-white/10 border border-white/15 rounded-2xl px-3.5 py-2 inline-flex items-center justify-center gap-2 shrink-0 leading-snug [@media(max-height:500px)]:hidden">
            <Smartphone className="w-4 h-4 text-[#FFD600] rotate-90 shrink-0" aria-hidden="true" />
            <span>
              Gira tu celular de lado para verlo en pantalla completa. Al finalizar, vuelve a girar para continuar.
            </span>
          </p>

          {/* Center Full-Size Theater Video Player */}
          <div className="flex-1 min-h-0 w-full flex items-center justify-center">
            <div
              className={`relative w-full sm:max-w-5xl aspect-video rounded-2xl overflow-hidden bg-black border border-white/15 shadow-2xl [@media(max-height:500px)]:max-w-none [@media(max-height:500px)]:h-full [@media(max-height:500px)]:aspect-auto [@media(max-height:500px)]:rounded-none [@media(max-height:500px)]:border-0 ${
                isGdrive
                  ? 'min-h-[260px] max-h-full [@media(max-height:500px)]:min-h-0'
                  : 'max-h-full'
              }`}
            >
              {resolved.kind === 'mp4' ? (
                <video
                  key={resolved.embedUrl}
                  src={resolved.embedUrl}
                  controls
                  autoPlay
                  playsInline
                  preload="metadata"
                  className="w-full h-full object-contain bg-[#140A21]"
                />
              ) : (
                <div className="relative w-full h-full bg-[#140A21]">
                  {!iframeLoaded && (
                    <div className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-2.5 bg-gradient-to-br from-[#2B1547] via-[#1E0E33] to-[#140A21] text-white pointer-events-none">
                      <span className="w-12 h-12 rounded-2xl bg-[#FFD600] text-[#2A1442] flex items-center justify-center shadow-md">
                        <Loader2 className="w-6 h-6 animate-spin" aria-hidden="true" />
                      </span>
                      <p className="font-display text-sm sm:text-base font-extrabold">
                        Cargando canción…
                      </p>
                    </div>
                  )}

                  <iframe
                    key={resolved.embedUrl}
                    src={resolved.embedUrl}
                    title={currentTrack.title}
                    allow="autoplay; fullscreen; picture-in-picture; encrypted-media"
                    referrerPolicy="strict-origin-when-cross-origin"
                    allowFullScreen
                    onLoad={() => setIframeLoaded(true)}
                    className={`w-full h-full border-0 transition-opacity duration-200 ${
                      iframeLoaded ? 'opacity-100' : 'opacity-0'
                    }`}
                  />

                  {/* Child-safe corner guard over Google Drive external pop-out arrow */}
                  {isGdrive && iframeLoaded && (
                    <div
                      aria-hidden="true"
                      className="absolute top-0 right-0 w-14 h-14 z-20 bg-transparent"
                    />
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Bottom Bar: Singing Benny + Back / Next Controls */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 shrink-0 [@media(max-height:500px)]:hidden">
            <div className="flex items-center gap-3 min-w-0 bg-white/8 border border-white/12 rounded-2xl px-3 py-2">
              <div className="shrink-0">
                <HoneyBotMascot mood="singing" size="sm" />
              </div>
              <div className="min-w-0">
                <p className="text-xs sm:text-sm font-extrabold text-white leading-snug truncate">
                  Sing along! · ¡A cantar!
                </p>
                <p className="text-[11px] sm:text-xs text-white/80 leading-snug">
                  {nextTrack
                    ? 'Al terminar esta canción, toca Siguiente para escuchar la otra.'
                    : '¡Excelente! Ya puedes volver a Songs o ir a jugar.'}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              {safeIndex > 0 && (
                <button
                  type="button"
                  onClick={handlePrevTrack}
                  className="min-h-[52px] px-4 py-2.5 rounded-2xl bg-white/12 hover:bg-white/20 text-white font-display text-sm font-bold inline-flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap"
                >
                  <ArrowLeft className="w-4 h-4" aria-hidden="true" />
                  <span>Anterior</span>
                </button>
              )}

              <button
                type="button"
                onClick={handleNextTrack}
                className="flex-1 sm:flex-initial min-h-[54px] px-6 sm:px-8 py-3 rounded-2xl bg-[#FFD600] hover:bg-[#F2CA00] active:scale-[0.98] text-[#2A1442] font-display text-base sm:text-lg font-extrabold shadow-lg shadow-[#FFD600]/20 inline-flex items-center justify-center gap-2 transition-all whitespace-nowrap"
              >
                <span>
                  {nextTrack
                    ? `Next · Siguiente (${nextTrack.badgeLabel})`
                    : 'Listo · Volver a Songs'}
                </span>
                {nextTrack ? (
                  <ArrowRight className="w-5 h-5 stroke-[2.6] shrink-0" aria-hidden="true" />
                ) : (
                  <Check className="w-5 h-5 stroke-[2.8] shrink-0" aria-hidden="true" />
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

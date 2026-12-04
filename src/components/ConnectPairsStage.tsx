import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { ArrowRight, Check, Link2, RotateCcw, Star, Volume2 } from 'lucide-react';
import { audioPlayer } from '../services/audioPlayer';
import type { ConnectPairItem, ConnectPairsGameConfig, MascotMood } from '../types/curriculum';
import { HoneyBotMascot } from './HoneyBotMascot';
import { QuestionVisualCard } from './QuestionVisualCard';
import { VolumeInlineNotice } from './VolumeCheckButton';

interface ConnectPairsStageProps {
  lessonTitle: string;
  config: ConnectPairsGameConfig;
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

const LINE_COLORS = ['#663399', '#10B981', '#F59E0B', '#0EA5E9', '#EC4899'];

function shuffleNotIdentical<T extends { id: string }>(items: T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  // Ensure at least one item moved if length > 1 so lines actually cross playfully
  if (copy.length > 1 && copy.every((item, idx) => item.id === items[idx].id)) {
    [copy[0], copy[1]] = [copy[1], copy[0]];
  }
  return copy;
}

interface LineCoords {
  pairId: string;
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  color: string;
}

/**
 * Interactive "Listen & Connect with Lines!" (¡Escucha y une con línea!) activity for 4-7 year olds.
 * Tap a picture/audio card on the left to hear Benny, then tap its matching partner on the right
 * to draw a colorful curved connecting line!
 */
export function ConnectPairsStage({
  lessonTitle,
  config,
  isSpeaking,
  nextStepLabel,
  onSpeakClip,
  onSpeakBilingualInstruction,
  onTestSound,
  onContinue,
}: ConnectPairsStageProps) {
  const [rightOrder, setRightOrder] = useState<ConnectPairItem[]>(() =>
    shuffleNotIdentical(config.pairs),
  );
  const [selectedLeftId, setSelectedLeftId] = useState<string | null>(null);
  const [selectedRightId, setSelectedRightId] = useState<string | null>(null);
  const [matchedIds, setMatchedIds] = useState<string[]>([]);
  const [wrongPairKey, setWrongPairKey] = useState<string | null>(null);
  const [feedbackText, setFeedbackText] = useState<string | null>(null);
  const [feedbackTone, setFeedbackTone] = useState<'success' | 'retry' | null>(null);
  const [mascotMood, setMascotMood] = useState<MascotMood>('idle');
  const [lines, setLines] = useState<LineCoords[]>([]);

  const boardRef = useRef<HTMLDivElement | null>(null);
  const leftAnchorRefs = useRef<Record<string, HTMLSpanElement | null>>({});
  const rightAnchorRefs = useRef<Record<string, HTMLSpanElement | null>>({});
  const mountedRef = useRef(true);

  const totalPairs = config.pairs.length;
  const finished = matchedIds.length >= totalPairs && totalPairs > 0;

  const pairColorMap = useMemo(() => {
    const map: Record<string, string> = {};
    config.pairs.forEach((p, idx) => {
      map[p.id] = LINE_COLORS[idx % LINE_COLORS.length];
    });
    return map;
  }, [config.pairs]);

  const recomputeLines = useCallback(() => {
    const boardEl = boardRef.current;
    if (!boardEl) return;
    const boardRect = boardEl.getBoundingClientRect();
    const nextLines: LineCoords[] = [];
    for (const pairId of matchedIds) {
      const leftDot = leftAnchorRefs.current[pairId];
      const rightDot = rightAnchorRefs.current[pairId];
      if (!leftDot || !rightDot) continue;
      const lr = leftDot.getBoundingClientRect();
      const rr = rightDot.getBoundingClientRect();
      nextLines.push({
        pairId,
        x1: lr.left - boardRect.left + lr.width / 2,
        y1: lr.top - boardRect.top + lr.height / 2,
        x2: rr.left - boardRect.left + rr.width / 2,
        y2: rr.top - boardRect.top + rr.height / 2,
        color: pairColorMap[pairId] || '#663399',
      });
    }
    setLines(nextLines);
  }, [matchedIds, pairColorMap]);

  useLayoutEffect(() => {
    recomputeLines();
    const boardEl = boardRef.current;
    if (!boardEl || typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver(() => recomputeLines());
    observer.observe(boardEl);
    window.addEventListener('resize', recomputeLines);
    return () => {
      observer.disconnect();
      window.removeEventListener('resize', recomputeLines);
    };
  }, [recomputeLines, rightOrder]);

  useEffect(() => {
    mountedRef.current = true;
    setRightOrder(shuffleNotIdentical(config.pairs));
    setSelectedLeftId(null);
    setSelectedRightId(null);
    setMatchedIds([]);
    setWrongPairKey(null);
    setFeedbackText(null);
    setFeedbackTone(null);

    void (async () => {
      setMascotMood('speaking');
      const intro = await onSpeakBilingualInstruction(
        config.promptText,
        config.subtitleEs || '¡Toca un dibujo de la izquierda, escucha a Benny y únelo con su pareja!',
        'speaking',
        config.promptAudioId,
      );
      if (mountedRef.current && !intro.cancelled) {
        setMascotMood('idle');
      }
    })();

    return () => {
      mountedRef.current = false;
    };
  }, [config, onSpeakBilingualInstruction]);

  const tryConnect = useCallback(
    async (leftId: string, rightId: string) => {
      const leftPair = config.pairs.find((p) => p.id === leftId);
      if (!leftPair) return;

      if (leftId === rightId) {
        const nextMatched = matchedIds.includes(leftId) ? matchedIds : [...matchedIds, leftId];
        setMatchedIds(nextMatched);
        setSelectedLeftId(null);
        setSelectedRightId(null);
        setWrongPairKey(null);
        setFeedbackTone('success');
        setFeedbackText(leftPair.successText);
        setMascotMood('happy');
        audioPlayer.playChime('success');

        await onSpeakClip(leftPair.successAudioId, leftPair.successText, 'happy');
        if (!mountedRef.current) return;

        if (nextMatched.length >= totalPairs) {
          setFeedbackText(config.doneText);
          setMascotMood('celebrating');
          audioPlayer.playChime('celebrate');
          await onSpeakClip(config.doneAudioId, config.doneText, 'celebrating');
        } else {
          setMascotMood('idle');
        }
      } else {
        setWrongPairKey(`${leftId}:${rightId}`);
        setFeedbackTone('retry');
        setFeedbackText('Almost! Listen again and try another partner!');
        setMascotMood('retry');
        audioPlayer.playChime('retry');
        await onSpeakClip(leftPair.leftAudioId, leftPair.leftSpokenText, 'speaking');
        if (mountedRef.current) {
          setWrongPairKey(null);
          setSelectedRightId(null);
          setMascotMood('idle');
        }
      }
    },
    [config.doneAudioId, config.doneText, config.pairs, matchedIds, onSpeakClip, totalPairs],
  );

  const handleTapLeft = (pair: ConnectPairItem) => {
    audioPlayer.unlock();
    if (matchedIds.includes(pair.id)) {
      void onSpeakClip(pair.successAudioId, pair.successText, 'happy');
      return;
    }
    setSelectedLeftId(pair.id);
    setWrongPairKey(null);
    setFeedbackText(`“${pair.leftSpokenText}”`);
    setFeedbackTone(null);
    void onSpeakClip(pair.leftAudioId, pair.leftSpokenText, 'speaking');

    if (selectedRightId) {
      void tryConnect(pair.id, selectedRightId);
    }
  };

  const handleTapRight = (pair: ConnectPairItem) => {
    audioPlayer.unlock();
    if (matchedIds.includes(pair.id)) {
      void onSpeakClip(pair.successAudioId, pair.successText, 'happy');
      return;
    }
    setSelectedRightId(pair.id);
    setWrongPairKey(null);

    if (selectedLeftId) {
      void tryConnect(selectedLeftId, pair.id);
    } else {
      setFeedbackText('¡Ahora toca su pareja de la izquierda para unirlos!');
      setFeedbackTone(null);
    }
  };

  const handleRestart = () => {
    audioPlayer.unlock();
    audioPlayer.stop();
    setRightOrder(shuffleNotIdentical(config.pairs));
    setSelectedLeftId(null);
    setSelectedRightId(null);
    setMatchedIds([]);
    setWrongPairKey(null);
    setFeedbackText(null);
    setFeedbackTone(null);
    setMascotMood('idle');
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
              onClick={() => {
                audioPlayer.unlock();
                void onSpeakClip(config.promptAudioId, config.promptText, 'speaking');
              }}
              aria-label="Listen to Benny — Toca a Benny para escuchar"
              className="shrink-0 rounded-full p-0.5 transition-transform active:scale-95"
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
                <Link2 className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{lessonTitle} · Listen &amp; Connect · ¡Escucha y une con línea!</span>
              </p>
              <h1 className="font-display text-xl sm:text-2xl font-extrabold text-[#2A1442] text-balance">
                {config.title}
              </h1>
              <p className="text-xs sm:text-sm text-[#594372]">{config.subtitleEs}</p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <div className="flex items-center gap-1" aria-label={`Parejas unidas: ${matchedIds.length} de ${totalPairs}`}>
              {config.pairs.map((p) => {
                const isDone = matchedIds.includes(p.id);
                return (
                  <Star
                    key={p.id}
                    className={`w-5 h-5 transition-transform ${
                      isDone ? 'text-[#FFD600] fill-[#FFD600] scale-110' : 'text-[#663399]/20'
                    }`}
                    aria-hidden="true"
                  />
                );
              })}
            </div>
            <span className="text-xs font-bold text-[#594372] tabular-nums">
              {matchedIds.length}/{totalPairs}
            </span>
          </div>
        </div>

        {/* Live Feedback Strip */}
        {feedbackText && (
          <div className="flex justify-center">
            <p
              role="status"
              aria-live="polite"
              className={`text-sm sm:text-base font-display font-extrabold px-4 py-2 rounded-2xl inline-flex items-center gap-2 ${
                feedbackTone === 'success'
                  ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                  : feedbackTone === 'retry'
                    ? 'bg-[#FFF7CC] text-[#2A1442] border border-[#FFD600]'
                    : 'bg-[#FAF5FF] text-[#4B2273] border border-[#663399]/18'
              }`}
            >
              {feedbackTone === 'success' && (
                <Check className="w-4 h-4 text-emerald-600 stroke-[3]" aria-hidden="true" />
              )}
              <span>{feedbackText}</span>
            </p>
          </div>
        )}

        {/* Two-Column Connecting-Line Board */}
        <div ref={boardRef} className="relative w-full py-1">
          {/* Animated SVG Curved Connecting Lines Overlay */}
          <svg
            className="pointer-events-none absolute inset-0 w-full h-full z-10 overflow-visible"
            aria-hidden="true"
          >
            {lines.map((line) => {
              const midX = (line.x1 + line.x2) / 2;
              const pathD = `M ${line.x1} ${line.y1} C ${midX} ${line.y1}, ${midX} ${line.y2}, ${line.x2} ${line.y2}`;
              return (
                <g key={line.pairId}>
                  <path
                    d={pathD}
                    fill="none"
                    stroke="#FFFFFF"
                    strokeWidth="10"
                    strokeLinecap="round"
                    strokeOpacity="0.85"
                  />
                  <path
                    d={pathD}
                    fill="none"
                    stroke={line.color}
                    strokeWidth="6"
                    strokeLinecap="round"
                  />
                  <circle cx={line.x1} cy={line.y1} r="6" fill={line.color} stroke="#FFFFFF" strokeWidth="2" />
                  <circle cx={line.x2} cy={line.y2} r="6" fill={line.color} stroke="#FFFFFF" strokeWidth="2" />
                </g>
              );
            })}
          </svg>

          <div className="grid grid-cols-2 gap-10 sm:gap-24 items-stretch relative z-20">
            {/* LEFT COLUMN: Audio Clues */}
            <div className="flex flex-col gap-3">
              <p className="text-xs font-extrabold text-[#663399] text-center">
                {config.leftColumnTitleEs || '1. Escucha'}
              </p>
              {config.pairs.map((pair) => {
                const isMatched = matchedIds.includes(pair.id);
                const isSelected = selectedLeftId === pair.id;
                const isWrong = wrongPairKey?.startsWith(`${pair.id}:`);
                const accent = pairColorMap[pair.id] || '#663399';

                return (
                  <button
                    key={pair.id}
                    type="button"
                    onClick={() => handleTapLeft(pair)}
                    className={`relative min-h-[82px] sm:min-h-[96px] p-2.5 sm:p-3.5 pr-5 rounded-2xl border-2 border-b-4 flex items-center gap-2.5 sm:gap-3 text-left transition-all active:translate-y-0.5 active:border-b-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#663399] ${
                      isMatched
                        ? 'bg-emerald-50/85 border-emerald-500 border-b-emerald-700'
                        : isSelected
                          ? 'bg-[#FFF7CC] border-[#663399] border-b-[#4A1F75] ring-4 ring-[#FFD600]/65 scale-[1.02]'
                          : isWrong
                            ? 'bg-rose-50 border-rose-400 border-b-rose-600'
                            : 'bg-white hover:bg-[#FAF5FF] border-[#663399]/20 border-b-[#663399]/35'
                    }`}
                  >
                    <div className="w-12 h-12 sm:w-14 sm:h-14 shrink-0">
                      <QuestionVisualCard
                        visualType={pair.leftVisualType}
                        label={pair.leftLabel}
                        size="sm"
                      />
                    </div>
                    <div className="min-w-0 flex-1 space-y-0.5">
                      <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[#663399]">
                        <Volume2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                        <span>Escuchar</span>
                      </span>
                      <p className="font-display text-xs sm:text-base font-extrabold text-[#2A1442] leading-tight">
                        {pair.leftLabel}
                      </p>
                    </div>

                    {/* Right-edge anchor dot for SVG line */}
                    <span
                      ref={(el) => {
                        leftAnchorRefs.current[pair.id] = el;
                      }}
                      aria-hidden="true"
                      style={{
                        backgroundColor: isMatched ? accent : isSelected ? '#663399' : '#FFD600',
                      }}
                      className="absolute -right-2.5 top-1/2 -translate-y-1/2 w-5 h-5 rounded-full border-3 border-white shadow"
                    />
                  </button>
                );
              })}
            </div>

            {/* RIGHT COLUMN: Matching Pictures */}
            <div className="flex flex-col gap-3">
              <p className="text-xs font-extrabold text-[#663399] text-center">
                {config.rightColumnTitleEs || '2. Une con el dibujo'}
              </p>
              {rightOrder.map((pair) => {
                const isMatched = matchedIds.includes(pair.id);
                const isSelected = selectedRightId === pair.id;
                const isWrong = wrongPairKey?.endsWith(`:${pair.id}`);
                const accent = pairColorMap[pair.id] || '#663399';

                return (
                  <button
                    key={pair.id}
                    type="button"
                    onClick={() => handleTapRight(pair)}
                    className={`relative min-h-[82px] sm:min-h-[96px] p-2.5 sm:p-3.5 pl-5 rounded-2xl border-2 border-b-4 flex items-center justify-between gap-2.5 sm:gap-3 text-left transition-all active:translate-y-0.5 active:border-b-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#663399] ${
                      isMatched
                        ? 'bg-emerald-50/85 border-emerald-500 border-b-emerald-700'
                        : isSelected
                          ? 'bg-[#FFF7CC] border-[#663399] border-b-[#4A1F75] ring-4 ring-[#FFD600]/65 scale-[1.02]'
                          : isWrong
                            ? 'bg-rose-50 border-rose-400 border-b-rose-600'
                            : 'bg-white hover:bg-[#FAF5FF] border-[#663399]/20 border-b-[#663399]/35'
                    }`}
                  >
                    {/* Left-edge anchor dot for SVG line */}
                    <span
                      ref={(el) => {
                        rightAnchorRefs.current[pair.id] = el;
                      }}
                      aria-hidden="true"
                      style={{
                        backgroundColor: isMatched ? accent : isSelected ? '#663399' : '#FFD600',
                      }}
                      className="absolute -left-2.5 top-1/2 -translate-y-1/2 w-5 h-5 rounded-full border-3 border-white shadow"
                    />

                    <div className="w-12 h-12 sm:w-14 sm:h-14 shrink-0">
                      <QuestionVisualCard
                        visualType={pair.rightVisualType}
                        label={pair.rightLabel}
                        size="sm"
                      />
                    </div>

                    <div className="min-w-0 flex-1 flex items-center justify-between gap-2">
                      <p className="font-display text-xs sm:text-base font-extrabold text-[#2A1442] leading-tight">
                        {pair.rightLabel}
                      </p>
                      {isMatched && (
                        <span className="w-6 h-6 rounded-full bg-emerald-600 text-white flex items-center justify-center shrink-0">
                          <Check className="w-3.5 h-3.5 stroke-[3]" aria-hidden="true" />
                        </span>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Completed Celebration Footer */}
        {finished && (
          <div className="pt-3 flex flex-col items-center text-center gap-4 border-t border-[#663399]/10">
            <div className="space-y-1 max-w-md">
              <p className="text-xs font-extrabold text-[#663399]">
                +2 ★ · ¡Uniste todas las parejas con línea!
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

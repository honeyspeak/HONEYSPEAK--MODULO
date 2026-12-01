import { useEffect, useRef, useState } from 'react';
import { ArrowRight, Check, RotateCcw, Star, Volume2 } from 'lucide-react';
import { audioPlayer } from '../services/audioPlayer';
import type {
  LessonVideoSettings,
  MascotMood,
  MemoryGameConfig,
  MemoryPairItem,
} from '../types/curriculum';
import {
  getHoneyBeesKidFeelingArt,
  HONEYBEES_ACTIVITY_ART,
} from '../data/honeybeesActivityArt';
import { ActionIllustration } from './ActionIllustration';
import { HoneyBotMascot } from './HoneyBotMascot';
import { QuestionVisualCard } from './QuestionVisualCard';
import { VolumeInlineNotice } from './VolumeCheckButton';

interface MemoryDeckCard {
  uid: string;
  pairId: string;
  item: MemoryPairItem;
}

function buildShuffledDeck(pairs: MemoryPairItem[]): MemoryDeckCard[] {
  const deck: MemoryDeckCard[] = [];
  for (const item of pairs) {
    deck.push({ uid: `${item.id}_a`, pairId: item.id, item });
    deck.push({ uid: `${item.id}_b`, pairId: item.id, item });
  }
  for (let i = deck.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  return deck;
}

interface MemoryMatchStageProps {
  lessonTitle: string;
  config: MemoryGameConfig;
  lessonVideo: LessonVideoSettings | null;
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
 * Spoken Memory Match ("Memorama Hablado") pre-speaking activity for HoneyBees (4–7 yrs).
 * Every card flip speaks the English phrase aloud so kids hear each sentence 8–10 times naturally
 * while finding matching storybook illustration pairs.
 */
export function MemoryMatchStage({
  lessonTitle,
  config,
  isSpeaking,
  nextStepLabel,
  onSpeakClip,
  onSpeakBilingualInstruction,
  onTestSound,
  onContinue,
}: MemoryMatchStageProps) {
  const [deck, setDeck] = useState<MemoryDeckCard[]>(() => buildShuffledDeck(config.pairs));
  const [flippedUids, setFlippedUids] = useState<string[]>([]);
  const [matchedPairIds, setMatchedPairIds] = useState<Set<string>>(new Set());
  const [locked, setLocked] = useState(false);
  const [mascotMood, setMascotMood] = useState<MascotMood>('idle');
  const [spokenBanner, setSpokenBanner] = useState<string | null>(null);
  const flipTimerRef = useRef<number | null>(null);
  const mountedRef = useRef(true);

  const totalPairs = config.pairs.length;
  const allMatched = matchedPairIds.size >= totalPairs;

  useEffect(() => {
    mountedRef.current = true;
    setDeck(buildShuffledDeck(config.pairs));
    setFlippedUids([]);
    setMatchedPairIds(new Set());
    setLocked(false);
    setSpokenBanner(null);

    setMascotMood('speaking');
    void onSpeakBilingualInstruction(
      config.promptText,
      config.subtitleEs || '¡Encuentra las parejas iguales!',
      'speaking',
      config.promptAudioId,
    ).then(() => {
      if (mountedRef.current) setMascotMood('idle');
    });

    return () => {
      mountedRef.current = false;
      if (flipTimerRef.current) {
        window.clearTimeout(flipTimerRef.current);
        flipTimerRef.current = null;
      }
    };
  }, [config, onSpeakBilingualInstruction]);

  const handleRestart = () => {
    audioPlayer.unlock();
    audioPlayer.stop();
    if (flipTimerRef.current) {
      window.clearTimeout(flipTimerRef.current);
      flipTimerRef.current = null;
    }
    setDeck(buildShuffledDeck(config.pairs));
    setFlippedUids([]);
    setMatchedPairIds(new Set());
    setLocked(false);
    setSpokenBanner(null);
    setMascotMood('speaking');
    void onSpeakBilingualInstruction(
      config.promptText,
      config.subtitleEs || '¡Encuentra las parejas iguales!',
      'speaking',
      config.promptAudioId,
    ).then(() => {
      if (mountedRef.current) setMascotMood('idle');
    });
  };

  const handleFlipCard = (card: MemoryDeckCard) => {
    audioPlayer.unlock();

    // Tapping an already matched card simply replays its English phrase!
    if (matchedPairIds.has(card.pairId)) {
      setSpokenBanner(card.item.spokenSentence);
      setMascotMood('speaking');
      void onSpeakClip(card.item.audioId, card.item.spokenSentence, 'speaking').then(() => {
        if (mountedRef.current) setMascotMood(allMatched ? 'celebrating' : 'idle');
      });
      return;
    }

    if (locked || flippedUids.includes(card.uid)) return;

    const nextFlipped = [...flippedUids, card.uid];
    setFlippedUids(nextFlipped);
    setSpokenBanner(card.item.spokenSentence);
    setMascotMood('speaking');

    if (nextFlipped.length === 1) {
      void onSpeakClip(card.item.audioId, card.item.spokenSentence, 'speaking').then(() => {
        if (mountedRef.current) setMascotMood('idle');
      });
      return;
    }

    // Second card flipped: evaluate pair!
    setLocked(true);
    const firstCard = deck.find((c) => c.uid === nextFlipped[0]);
    if (!firstCard) {
      setFlippedUids([]);
      setLocked(false);
      return;
    }

    if (firstCard.pairId === card.pairId) {
      const nextMatched = new Set(matchedPairIds);
      nextMatched.add(card.pairId);
      setMatchedPairIds(nextMatched);
      setFlippedUids([]);
      setMascotMood('happy');
      audioPlayer.playChime('success');

      const completedNow = nextMatched.size >= totalPairs;
      void (async () => {
        await onSpeakClip(card.item.audioId, card.item.spokenSentence, 'happy');
        if (!mountedRef.current) return;
        if (completedNow) {
          setMascotMood('celebrating');
          setSpokenBanner(config.doneText);
          audioPlayer.playChime('celebrate');
          await onSpeakClip(config.doneAudioId, config.doneText, 'celebrating');
        } else {
          setMascotMood('idle');
        }
        if (mountedRef.current) setLocked(false);
      })();
    } else {
      setMascotMood('retry');
      void onSpeakClip(card.item.audioId, card.item.spokenSentence, 'retry');
      flipTimerRef.current = window.setTimeout(() => {
        if (!mountedRef.current) return;
        setFlippedUids([]);
        setLocked(false);
        setMascotMood('idle');
      }, 1150);
    }
  };

  return (
    <section className="w-full max-w-4xl mx-auto px-4 sm:px-6 py-4 sm:py-6 space-y-4">
      <div className="bg-white rounded-3xl border border-[#663399]/14 p-4 sm:p-7 shadow-sm space-y-4 sm:space-y-5">
        <div className="flex justify-center sm:justify-start">
          <VolumeInlineNotice isSpeaking={isSpeaking} onTestSound={onTestSound} />
        </div>

        {/* Header Row: Mascot + Bilingual Instruction + Yellow Listen & Stars */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pb-4 border-b border-[#663399]/10">
          <div className="flex items-center gap-3 text-left">
            <button
              type="button"
              onClick={() => {
                audioPlayer.unlock();
                void onSpeakBilingualInstruction(
                  config.promptText,
                  config.subtitleEs || '¡Encuentra las parejas iguales!',
                  'speaking',
                  config.promptAudioId,
                );
              }}
              aria-label="Listen to HoneyBot — Toca a HoneyBot para escuchar instrucciones"
              className="shrink-0 rounded-full p-0.5 transition-transform active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#663399]"
            >
              <HoneyBotMascot
                mood={
                  allMatched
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
                {lessonTitle} · Game 3 · Juego 3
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

          <div className="flex flex-wrap items-center justify-center sm:justify-end gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => {
                audioPlayer.unlock();
                void onSpeakBilingualInstruction(
                  config.promptText,
                  config.subtitleEs || '¡Encuentra las parejas iguales!',
                  'speaking',
                  config.promptAudioId,
                );
              }}
              className="min-h-[54px] pl-2.5 pr-4 py-1.5 rounded-2xl bg-[#FFD600] hover:bg-[#F2CA00] border border-[#E6BE00] border-b-4 border-b-[#D4AC00] active:translate-y-0.5 active:border-b-2 text-[#2A1442] font-display text-xs sm:text-sm font-extrabold shadow-xs inline-flex items-center gap-2 whitespace-nowrap transition-all"
            >
              <ActionIllustration kind="listen" size="xs" animated={isSpeaking} />
              <span>{isSpeaking ? 'Listening… · Escuchando…' : 'Listen · Escuchar'}</span>
            </button>

            <div className="flex items-center gap-1.5">
              <div className="flex items-center gap-1" aria-label={`Parejas encontradas: ${matchedPairIds.size} de ${totalPairs}`}>
                {config.pairs.map((p) => {
                  const found = matchedPairIds.has(p.id);
                  return (
                    <Star
                      key={p.id}
                      className={`w-5 h-5 ${
                        found ? 'text-[#FFD600] fill-[#FFD600]' : 'text-[#663399]/20'
                      }`}
                      aria-hidden="true"
                    />
                  );
                })}
              </div>
              <span className="text-xs font-bold text-[#594372] tabular-nums">
                {matchedPairIds.size}/{totalPairs}
              </span>
            </div>
          </div>
        </div>

        {/* Spoken Phrase Echo Strip */}
        <div className="min-h-[44px] flex items-center justify-center text-center">
          {spokenBanner ? (
            <p className="font-display text-lg sm:text-xl font-extrabold text-[#663399] inline-flex items-center gap-2">
              <Volume2 className="w-5 h-5 text-[#663399] shrink-0" aria-hidden="true" />
              <span>“{spokenBanner}”</span>
            </p>
          ) : (
            <p className="text-sm font-semibold text-[#594372]">
              <span className="font-bold text-[#2A1442]">Tap 2 cards to find a match!</span> · Toca 2 cartas iguales para escuchar el inglés.
            </p>
          )}
        </div>

        {/* 8-Card Tactile Spoken Memory Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
          {deck.map((card, index) => {
            const isMatched = matchedPairIds.has(card.pairId);
            const isFlipped = isMatched || flippedUids.includes(card.uid);
            const kidArt = getHoneyBeesKidFeelingArt(card.item.visualType);

            return (
              <button
                key={card.uid}
                type="button"
                onClick={() => handleFlipCard(card)}
                aria-label={
                  isFlipped
                    ? `${card.item.label} — escuchar frase`
                    : `Voltear carta ${index + 1}`
                }
                className={`relative rounded-3xl overflow-hidden text-center flex flex-col items-center justify-center transition-all active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#663399] ${
                  isMatched
                    ? 'p-2.5 sm:p-3 gap-1.5 bg-[#FFF7CC] border-2 border-[#663399] shadow-sm'
                    : isFlipped
                      ? 'p-2.5 sm:p-3 gap-1.5 bg-white border-2 border-[#FFD600] shadow-sm'
                      : 'p-0 bg-[#4E237A] border-2 border-[#663399] hover:brightness-105 shadow-sm'
                }`}
              >
                {isFlipped ? (
                  <>
                    {isMatched && (
                      <span
                        className="absolute top-2 right-2 w-6 h-6 rounded-full bg-[#663399] text-white flex items-center justify-center shadow-xs z-10"
                        aria-hidden="true"
                      >
                        <Check className="w-3.5 h-3.5 stroke-[3]" />
                      </span>
                    )}
                    {kidArt ? (
                      <div className="w-full aspect-[4/3] rounded-2xl overflow-hidden border border-[#663399]/12 bg-[#FFFDF2]">
                        <img
                          src={kidArt.src}
                          alt={kidArt.alt}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover"
                        />
                      </div>
                    ) : (
                      <QuestionVisualCard
                        visualType={card.item.visualType}
                        label={card.item.label}
                        size="md"
                      />
                    )}
                    <span className="font-display text-sm sm:text-base font-extrabold text-[#2A1442] leading-tight">
                      {card.item.label}
                    </span>
                  </>
                ) : (
                  <div className="w-full aspect-[4/3] relative overflow-hidden">
                    <img
                      src={HONEYBEES_ACTIVITY_ART.memoryCardBack}
                      alt={`Carta boca abajo ${index + 1}`}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  </div>
                )}
              </button>
            );
          })}
        </div>

        {/* Footer CTA — Appears ONLY when all pairs are matched (zero mid-game reset/skip clutter!) */}
        {allMatched && (
          <div className="pt-2 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={onContinue}
              className="w-full sm:w-auto min-h-[60px] px-8 py-3.5 rounded-2xl bg-[#663399] hover:bg-[#552882] border-b-4 border-[#4A1F75] active:translate-y-0.5 active:border-b-2 text-white font-display text-lg font-extrabold shadow-lg shadow-[#663399]/25 inline-flex items-center justify-center gap-2.5 transition-all whitespace-nowrap"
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
        )}
      </div>
    </section>
  );
}

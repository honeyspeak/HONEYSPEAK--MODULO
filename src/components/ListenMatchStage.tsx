import { ArrowRight, Check, RotateCcw, Star, Volume2 } from 'lucide-react';
import { getHoneyBeesKidFeelingArt } from '../data/honeybeesActivityArt';
import type {
  LessonVideoSettings,
  ListenMatchConfig,
  ListenMatchItem,
  MascotMood,
} from '../types/curriculum';
import { ActionIllustration } from './ActionIllustration';
import { HoneyBotMascot } from './HoneyBotMascot';
import { QuestionVisualCard } from './QuestionVisualCard';
import { VolumeInlineNotice } from './VolumeCheckButton';

interface ListenMatchStageProps {
  lessonTitle: string;
  config: ListenMatchConfig;
  lessonVideo: LessonVideoSettings | null;
  isHoneyBees?: boolean;
  activeTarget: ListenMatchItem | null;
  matchedIds: Set<string>;
  mascotMood: MascotMood;
  isSpeaking: boolean;
  feedbackText: string | null;
  feedbackTone: 'success' | 'retry' | null;
  wrongCardId: string | null;
  hasNextBuildStep: boolean;
  nextStepLabel?: string;
  onPlayTargetAudio: () => void;
  onTestSound: () => void;
  onSelectCard: (item: ListenMatchItem) => void;
  onRestartMatch: () => void;
  onContinue: () => void;
}

export function ListenMatchStage({
  lessonTitle,
  config,
  isHoneyBees = false,
  activeTarget,
  matchedIds,
  mascotMood,
  isSpeaking,
  feedbackText,
  feedbackTone,
  wrongCardId,
  hasNextBuildStep,
  nextStepLabel,
  onPlayTargetAudio,
  onTestSound,
  onSelectCard,
  onRestartMatch,
  onContinue,
}: ListenMatchStageProps) {
  const totalItems = config.items.length;
  const matchedCount = matchedIds.size;
  const allMatched = matchedCount >= totalItems;

  return (
    <section className="w-full max-w-4xl mx-auto px-4 sm:px-6 py-4 sm:py-6 space-y-4">
      {/* Main Interactive Listen & Match Card — Clean, Compact & Zero-Scroll on Mobile */}
      <div className="bg-white rounded-3xl border border-[#663399]/14 p-4 sm:p-7 shadow-sm space-y-4 sm:space-y-5">
        <div className="flex justify-center sm:justify-start">
          <VolumeInlineNotice isSpeaking={isSpeaking} onTestSound={onTestSound} />
        </div>

        {/* Top Row: Mascot + Bilingual Instruction + Signature Yellow Speaker Button */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pb-4 border-b border-[#663399]/10">
          <div className="flex items-center gap-3 text-left">
            <button
              type="button"
              onClick={onPlayTargetAudio}
              aria-label="Listen to HoneyBot — Toca a HoneyBot para escuchar"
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
                {lessonTitle} · Game 1 · Juego 1
              </p>
              <h2 className="font-display text-xl sm:text-2xl font-extrabold text-[#2A1442] leading-tight">
                {config.title}
              </h2>
              <div className="space-y-0.5">
                <p className="text-xs sm:text-sm font-bold text-[#2A1442]">{config.promptText}</p>
                <p className="text-xs text-[#594372]">{config.subtitleEs}</p>
              </div>
            </div>
          </div>

          {!allMatched && activeTarget ? (
            <button
              type="button"
              onClick={onPlayTargetAudio}
              className="w-full sm:w-auto min-h-[60px] pl-3 pr-5 py-2 rounded-2xl bg-[#FFD600] hover:bg-[#F2CA00] border border-[#E6BE00] border-b-4 border-b-[#D4AC00] active:translate-y-0.5 active:border-b-2 text-[#2A1442] font-display text-base font-extrabold shadow-md shadow-[#FFD600]/25 inline-flex items-center justify-center gap-3 transition-all whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#663399]"
            >
              <ActionIllustration kind="listen" size="sm" animated={isSpeaking} />
              <span>{isSpeaking ? 'Listening… · Escuchando…' : 'Listen · Escuchar'}</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={onRestartMatch}
              className="min-h-[44px] px-4 py-2 rounded-xl bg-[#FAF5FF] hover:bg-[#EFE4FA] text-[#663399] text-xs font-bold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0"
            >
              <RotateCcw className="w-4 h-4" aria-hidden="true" />
              Play again · Otra vez
            </button>
          )}
        </div>

        {/* Compact Star Progress + Live Feedback */}
        <div className="flex flex-wrap items-center justify-between gap-2 px-3.5 py-2.5 rounded-2xl bg-[#FAF5FF] border border-[#663399]/10">
          <div className="flex items-center gap-1.5" aria-label={`${matchedCount} de ${totalItems} tarjetas encontradas`}>
            {Array.from({ length: totalItems }).map((_, idx) => {
              const earned = idx < matchedCount;
              return (
                <Star
                  key={idx}
                  className={`w-5 h-5 sm:w-6 sm:h-6 transition-transform ${
                    earned
                      ? 'text-[#FFD600] fill-[#FFD600] scale-110'
                      : 'text-[#663399]/20 fill-[#663399]/8'
                  }`}
                  aria-hidden="true"
                />
              );
            })}
            <span className="ml-1 font-display text-xs sm:text-sm font-extrabold text-[#2A1442] tabular-nums">
              {matchedCount}/{totalItems}
            </span>
          </div>

          {feedbackText && (
            <p
              role="status"
              aria-live="polite"
              className={`text-xs sm:text-sm font-display font-bold inline-flex items-center gap-1.5 ${
                feedbackTone === 'success' ? 'text-[#2A1442]' : 'text-[#663399]'
              }`}
            >
              {feedbackTone === 'success' && (
                <span className="w-5 h-5 rounded-full bg-[#FFD600] text-[#2A1442] inline-flex items-center justify-center shrink-0">
                  <Check className="w-3.5 h-3.5 stroke-[3]" aria-hidden="true" />
                </span>
              )}
              <span>{feedbackText}</span>
            </p>
          )}
        </div>

        {/* Big Tactile Picture Cards to Tap */}
        <div
          className={`grid gap-3 sm:gap-4 ${
            totalItems === 4 ? 'grid-cols-2 max-w-xl mx-auto' : 'grid-cols-2 sm:grid-cols-3'
          }`}
        >
          {config.items.map((item) => {
            const isMatched = matchedIds.has(item.id);
            const isWrong = wrongCardId === item.id;

            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectCard(item)}
                aria-label={isMatched ? `Listen again: ${item.label}` : `Tap ${item.label}`}
                className={`relative rounded-3xl p-3 sm:p-4 text-center flex flex-col items-center gap-1.5 transition-all active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#663399] ${
                  isMatched
                    ? 'bg-[#FFF7CC] border-2 border-[#663399] shadow-sm'
                    : isWrong
                      ? 'bg-[#FAF5FF] border-2 border-[#663399]/60'
                      : 'bg-white border-2 border-[#663399]/14 hover:border-[#663399]/50 hover:bg-[#FDFBF7]'
                }`}
              >
                {isMatched && (
                  <span
                    className="absolute top-2 right-2 w-7 h-7 rounded-xl bg-[#663399] text-white flex items-center justify-center shadow-xs"
                    aria-hidden="true"
                  >
                    <Check className="w-4 h-4 stroke-[3]" />
                  </span>
                )}

                {(() => {
                  const kidArt = isHoneyBees ? getHoneyBeesKidFeelingArt(item.visualType) : null;
                  if (kidArt) {
                    return (
                      <div className="w-full aspect-[4/3] rounded-2xl bg-[#FFFDF2] border-2 border-[#FFD600]/65 overflow-hidden">
                        <img
                          src={kidArt.src}
                          alt={kidArt.alt}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover"
                        />
                      </div>
                    );
                  }
                  return (
                    <QuestionVisualCard
                      visualType={item.visualType}
                      label={item.label}
                      size="md"
                    />
                  );
                })()}

                <div className="flex items-center justify-center gap-1.5">
                  <p className="font-display text-base font-extrabold text-[#2A1442]">
                    {item.label}
                  </p>
                  {isMatched && (
                    <Volume2 className="w-4 h-4 text-[#663399] shrink-0" aria-hidden="true" />
                  )}
                </div>
              </button>
            );
          })}
        </div>

        {/* Bottom Action: Single Giant Purple Next button ONLY when finished (zero skip distractions!) */}
        {allMatched && (
          <div className="pt-1 flex justify-center">
            <button
              type="button"
              onClick={onContinue}
              className="w-full sm:w-auto min-h-[60px] px-8 py-3.5 rounded-2xl bg-[#663399] hover:bg-[#552882] border-b-4 border-[#4A1F75] active:translate-y-0.5 active:border-b-2 text-white font-display text-lg font-extrabold shadow-lg shadow-[#663399]/25 inline-flex items-center justify-center gap-2.5 transition-all"
            >
              <span>
                {nextStepLabel ||
                  (hasNextBuildStep ? 'Next: Build · Siguiente' : 'Get Badge! · ¡Mi insignia!')}
              </span>
              <ArrowRight className="w-5 h-5" aria-hidden="true" />
            </button>
          </div>
        )}
      </div>
    </section>
  );
}

import { ArrowRight, RotateCcw } from 'lucide-react';
import type { MascotMood, RoutineBuilderConfig, RoutineCard } from '../types/curriculum';
import { ActionIllustration } from './ActionIllustration';
import { HoneyBotMascot } from './HoneyBotMascot';
import { QuestionVisualCard } from './QuestionVisualCard';
import { VolumeInlineNotice } from './VolumeCheckButton';

interface RoutineBuilderStageProps {
  lessonTitle: string;
  config: RoutineBuilderConfig;
  orderedCards: RoutineCard[];
  mascotMood: MascotMood;
  isSpeaking: boolean;
  onToggleCard: (card: RoutineCard) => void;
  onResetOrder: () => void;
  onPlayRoutineSequence: () => void;
  onPlayInstructions: () => void;
  onTestSound: () => void;
  onContinueToSpeaking: () => void;
}

export function RoutineBuilderStage({
  lessonTitle,
  config,
  orderedCards,
  mascotMood,
  isSpeaking,
  onToggleCard,
  onResetOrder,
  onPlayRoutineSequence,
  onPlayInstructions,
  onTestSound,
  onContinueToSpeaking,
}: RoutineBuilderStageProps) {
  const readyToSpeak = orderedCards.length >= config.minSteps;
  const stepLabel = config.stepLabel || 'Paso 2';
  const stripTitle = config.stripTitle || 'Mi orden';
  const slotColsClass =
    config.maxSteps === 3 ? 'grid-cols-3' : 'grid-cols-2 sm:grid-cols-4';

  return (
    <section className="w-full max-w-4xl mx-auto px-4 sm:px-6 py-4 sm:py-6 space-y-5">
      <div className="bg-white rounded-3xl border border-[#663399]/14 p-4 sm:p-7 shadow-sm space-y-4 sm:space-y-5">
        <div className="flex justify-center sm:justify-start">
          <VolumeInlineNotice isSpeaking={isSpeaking} onTestSound={onTestSound} />
        </div>

        {/* Clean Header: Tappable HoneyBot + Bilingual Instruction + Yellow Listen Button */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3.5 text-left">
          <div className="flex items-center gap-3.5">
            <button
              type="button"
              onClick={onPlayInstructions}
              aria-label="Listen to HoneyBot — Toca a HoneyBot para escuchar instrucciones"
              className="shrink-0 rounded-full p-0.5 active:scale-95 transition-transform focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#663399]"
            >
              <HoneyBotMascot mood={isSpeaking ? 'speaking' : mascotMood} size="sm" />
            </button>

            <div className="flex-1 space-y-1">
              <p className="text-[11px] font-bold text-[#663399]">
                {lessonTitle} · {stepLabel}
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

          <button
            type="button"
            onClick={onPlayInstructions}
            className="w-full sm:w-auto min-h-[46px] pl-2.5 pr-4 py-2 rounded-2xl bg-[#FFD600] hover:bg-[#F2CA00] border border-[#E6BE00] text-[#2A1442] font-display text-xs sm:text-sm font-extrabold inline-flex items-center justify-center gap-2 whitespace-nowrap shrink-0 active:scale-95 transition-transform"
          >
            <ActionIllustration kind="listen" size="xs" animated={isSpeaking} />
            <span>{isSpeaking ? 'Listening… · Escuchando…' : 'Listen · Escuchar'}</span>
          </button>
        </div>

        {/* Ordered Strip with ONE crisp yellow "Listen all" button */}
        <div className="rounded-2xl bg-[#FAF5FF] border border-[#663399]/12 p-3.5 sm:p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="font-display text-sm font-bold text-[#2A1442] tabular-nums">
              {stripTitle} ({orderedCards.length}/{config.maxSteps})
            </p>
            {orderedCards.length > 0 && (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={onPlayRoutineSequence}
                  disabled={isSpeaking}
                  className="min-h-[42px] pl-2 pr-3.5 py-1.5 rounded-xl bg-[#FFD600] hover:bg-[#F2CA00] disabled:opacity-60 text-[#2A1442] text-xs font-extrabold inline-flex items-center gap-2 whitespace-nowrap transition-colors"
                >
                  <ActionIllustration kind="listen" size="xs" animated={isSpeaking} />
                  <span>Listen all · Escuchar todo</span>
                </button>
                <button
                  type="button"
                  onClick={onResetOrder}
                  aria-label="Clear — Borrar selección"
                  className="min-h-[42px] px-3 py-1.5 rounded-xl bg-white border border-[#663399]/18 hover:bg-red-50 text-[#594372] text-xs font-semibold inline-flex items-center gap-1 whitespace-nowrap"
                >
                  <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                  Clear · Borrar
                </button>
              </div>
            )}
          </div>

          <div className={`grid ${slotColsClass} gap-2`}>
            {Array.from({ length: config.maxSteps }).map((_, slotIdx) => {
              const card = orderedCards[slotIdx];
              return (
                <div
                  key={slotIdx}
                  className={`min-h-[84px] rounded-2xl p-2 flex flex-col items-center justify-center text-center gap-1 transition-all ${
                    card
                      ? 'bg-white border-2 border-[#FFD600] shadow-xs'
                      : 'bg-white/60 border-2 border-dashed border-[#663399]/20'
                  }`}
                >
                  {card ? (
                    <button
                      type="button"
                      onClick={() => onToggleCard(card)}
                      aria-label={`Remove ${card.label}`}
                      className="w-full flex flex-col items-center gap-1"
                    >
                      <QuestionVisualCard
                        visualType={card.visualType}
                        label={card.label}
                        size="sm"
                      />
                      <span className="font-display text-[11px] font-bold text-[#2A1442] leading-tight">
                        {slotIdx + 1}. {card.label}
                      </span>
                    </button>
                  ) : (
                    <span className="w-7 h-7 rounded-xl bg-[#EDE4F7] text-[#663399] font-display font-bold text-xs flex items-center justify-center tabular-nums">
                      {slotIdx + 1}
                    </span>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Clean Tappable Illustrated Cards */}
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 sm:gap-4">
          {config.cards.map((card) => {
            const orderPosition = orderedCards.findIndex((c) => c.id === card.id);
            const isSelected = orderPosition !== -1;
            const atLimit = !isSelected && orderedCards.length >= config.maxSteps;

            return (
              <button
                key={card.id}
                type="button"
                disabled={atLimit}
                onClick={() => onToggleCard(card)}
                className={`relative rounded-3xl p-3 sm:p-4 text-center flex flex-col items-center gap-1.5 transition-all active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#663399] ${
                  isSelected
                    ? 'bg-[#FFF7CC] border-2 border-[#663399] shadow-md shadow-[#663399]/12'
                    : atLimit
                      ? 'bg-white border border-[#663399]/10 opacity-45 cursor-not-allowed'
                      : 'bg-white border-2 border-[#663399]/14 hover:border-[#663399]/45 hover:bg-[#FDFBF7]'
                }`}
              >
                {isSelected && (
                  <span className="absolute top-2 right-2 w-7 h-7 rounded-xl bg-[#663399] text-white font-display text-sm font-extrabold flex items-center justify-center tabular-nums shadow-sm">
                    {orderPosition + 1}
                  </span>
                )}

                <QuestionVisualCard
                  visualType={card.visualType}
                  label={card.label}
                  size="md"
                />

                <span className="font-display text-sm sm:text-base font-extrabold text-[#2A1442]">
                  {card.label}
                </span>
              </button>
            );
          })}
        </div>

        {/* Continue to Games Badge CTA */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-1">
          <p className="text-xs text-[#594372]">
            {readyToSpeak ? (
              <>
                <span className="font-bold text-[#2A1442]">Ready!</span> · ¡Listo! Toca el botón morado para continuar.
              </>
            ) : (
              <>
                <span className="font-bold text-[#2A1442]">Pick {config.minSteps} pictures!</span> · Elige {config.minSteps} dibujos para continuar.
              </>
            )}
          </p>

          <button
            type="button"
            disabled={!readyToSpeak}
            onClick={onContinueToSpeaking}
            className="w-full sm:w-auto min-h-[60px] px-7 py-3 rounded-2xl bg-[#663399] hover:bg-[#552882] disabled:bg-[#663399]/35 disabled:cursor-not-allowed active:scale-[0.98] text-white font-display text-lg font-extrabold shadow-lg shadow-[#663399]/20 inline-flex items-center justify-center gap-2.5 transition-all whitespace-nowrap"
          >
            <span>Get Badge! · ¡Mi insignia!</span>
            <ArrowRight className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>
      </div>
    </section>
  );
}

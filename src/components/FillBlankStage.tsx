import { useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  Check,
  PenLine,
  RotateCcw,
  Sparkles,
  Star,
  Volume2,
} from 'lucide-react';
import { audioPlayer } from '../services/audioPlayer';
import type {
  FillBlankGameConfig,
  FillBlankItem,
  MascotMood,
} from '../types/curriculum';
import { ActionIllustration } from './ActionIllustration';
import { HoneyBotMascot } from './HoneyBotMascot';
import { QuestionVisualCard } from './QuestionVisualCard';
import { VolumeInlineNotice } from './VolumeCheckButton';

interface FillBlankStageProps {
  lessonTitle: string;
  config: FillBlankGameConfig;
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

function normalizeBlankInput(raw: string): string {
  return raw
    .trim()
    .toLowerCase()
    .replace(/[’`]/g, "'")
    .replace(/[.,!?]/g, '')
    .replace(/\s+/g, ' ');
}

const NUMBER_WORD_MAP: Record<string, string> = {
  '8': 'eight',
  '9': 'nine',
  '10': 'ten',
  '11': 'eleven',
  '12': 'twelve',
  '13': 'thirteen',
};

function getWordChipAudioId(word: string): string {
  const cleaned = normalizeBlankInput(word);
  const mapped = NUMBER_WORD_MAP[cleaned] || cleaned;
  return `fb_word_${mapped.replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '')}`;
}

const COMPLETED_SENTENCE_AUDIO_MAP: Record<string, string> = {
  'i am happy': 'roy_trial_item_happy',
  'i am sleepy': 'roy_trial_item_sleepy',
  'i am angry': 'roy_trial_item_angry',
  'i am sad': 'fb_sent_i_am_sad',
  'i am good': 'fb_sent_i_am_good',
  'i am great': 'fb_sent_i_am_great',
  'i am 8 years old': 'fb_sent_age_8',
  'i am eight years old': 'fb_sent_age_8',
  'i am 9 years old': 'fb_sent_age_9',
  'i am nine years old': 'fb_sent_age_9',
  'i am 10 years old': 'fb_sent_age_10',
  'i am ten years old': 'fb_sent_age_10',
  'i am 11 years old': 'fb_sent_age_11',
  'i am eleven years old': 'fb_sent_age_11',
  'i am 12 years old': 'fb_sent_age_12',
  'i am twelve years old': 'fb_sent_age_12',
  'i am 13 years old': 'fb_sent_age_13',
  'i am thirteen years old': 'fb_sent_age_13',
  'my favorite food is pizza': 'roy_trial_item_fav_pizza',
  'my favorite food is tacos': 'fb_sent_food_tacos',
  'my favorite food is pasta': 'fb_sent_food_pasta',
  'my favorite food is ice cream': 'fb_sent_food_ice_cream',
  'my favorite food is chicken': 'fb_sent_food_chicken',
  'my favorite food is sushi': 'fb_sent_food_sushi',
  'my favorite animal is a dog': 'roy_trial_item_fav_dog',
  'my favorite animal is a cat': 'roy_trial_item_fav_cat',
  'my favorite animal is a lion': 'fb_sent_animal_lion',
  'my favorite animal is a dolphin': 'fb_sent_animal_dolphin',
  'my favorite animal is a horse': 'fb_sent_animal_horse',
  'my favorite animal is a panda': 'fb_sent_animal_panda',
  'i like pizza': 'fb_sent_i_like_pizza',
  "i don't like pizza": 'fb_sent_i_dont_like_pizza',
  'i dont like pizza': 'fb_sent_i_dont_like_pizza',
  'i do not like pizza': 'fb_sent_i_dont_like_pizza',
  'i love pizza': 'fb_sent_i_love_pizza',
};

function getCompletedSentenceAudioId(item: FillBlankItem, fullSentence: string): string {
  const normalized = normalizeBlankInput(fullSentence);
  return COMPLETED_SENTENCE_AUDIO_MAP[normalized] || item.fullSentenceAudioId;
}

function buildFullSentence(item: FillBlankItem, answer: string): string {
  const before = item.sentenceBefore.trim();
  const after = item.sentenceAfter;
  const clean = answer.trim();
  const joined = `${before} ${clean}${after.startsWith(' ') || after === '' || /^[.,!?]/.test(after) ? '' : ' '}${after}`;
  return joined.replace(/\s+([.,!?])/g, '$1').trim();
}

/**
 * Interactive "Fill in the Blanks · Completa los espacios" activity for Royals (8–13 yrs).
 * Students can either TYPE their answer OR TAP a word from the word bank — making
 * English-from-zero writing simple, confident, and rewarding for both kids and parents.
 */
export function FillBlankStage({
  lessonTitle,
  config,
  isSpeaking,
  nextStepLabel,
  onSpeakClip,
  onSpeakBilingualInstruction,
  onTestSound,
  onContinue,
}: FillBlankStageProps) {
  const [itemIndex, setItemIndex] = useState(0);
  const [inputValue, setInputValue] = useState('');
  const [isItemSolved, setIsItemSolved] = useState(false);
  const [solvedSentence, setSolvedSentence] = useState('');
  const [feedbackText, setFeedbackText] = useState<string | null>(null);
  const [feedbackTone, setFeedbackTone] = useState<'success' | 'retry' | null>(null);
  const [finished, setFinished] = useState(false);
  const [mascotMood, setMascotMood] = useState<MascotMood>('idle');
  const [completedSentences, setCompletedSentences] = useState<string[]>([]);
  const mountedRef = useRef(true);
  const inputRef = useRef<HTMLInputElement | null>(null);

  const totalItems = config.items.length;
  const currentItem = config.items[itemIndex] ?? null;

  useEffect(() => {
    mountedRef.current = true;
    setItemIndex(0);
    setInputValue('');
    setIsItemSolved(false);
    setSolvedSentence('');
    setFeedbackText(null);
    setFeedbackTone(null);
    setFinished(false);
    setCompletedSentences([]);

    const first = config.items[0];
    if (first) {
      void (async () => {
        setMascotMood('speaking');
        const intro = await onSpeakBilingualInstruction(
          config.promptText,
          config.subtitleEs || 'Escribe o toca una palabra para completar cada frase.',
          'speaking',
          config.promptAudioId,
        );
        if (!mountedRef.current || intro.cancelled) return;
        await new Promise((resolve) => window.setTimeout(resolve, 260));
        if (!mountedRef.current) return;
        await onSpeakClip(first.questionAudioId, first.questionEn, 'speaking');
        if (mountedRef.current) setMascotMood('idle');
      })();
    }

    return () => {
      mountedRef.current = false;
    };
  }, [config, onSpeakClip, onSpeakBilingualInstruction]);

  const handlePlayQuestion = () => {
    audioPlayer.unlock();
    if (finished) {
      void onSpeakClip(config.doneAudioId, config.doneText, 'celebrating');
      return;
    }
    if (!currentItem) return;
    setMascotMood('speaking');
    void onSpeakClip(currentItem.questionAudioId, currentItem.questionEn, 'speaking').then(() => {
      if (mountedRef.current) setMascotMood('idle');
    });
  };

  const handleTapWordChip = (word: string) => {
    if (isItemSolved || !currentItem) return;
    audioPlayer.unlock();
    setInputValue(word);
    setFeedbackText(null);
    setFeedbackTone(null);
    void onSpeakClip(getWordChipAudioId(word), word, 'speaking');
  };

  const handleCheckAnswer = async () => {
    if (!currentItem || isItemSolved) return;
    audioPlayer.unlock();
    const cleaned = normalizeBlankInput(inputValue);

    if (!cleaned) {
      setFeedbackTone('retry');
      setFeedbackText('Escribe una palabra o toca una opción del banco de palabras.');
      setMascotMood('retry');
      audioPlayer.playChime('retry');
      inputRef.current?.focus();
      return;
    }

    const acceptedSet = currentItem.acceptedAnswers.map(normalizeBlankInput);
    const matchesBank = currentItem.wordBank.map(normalizeBlankInput).includes(cleaned);
    const isValid = currentItem.allowAnyWord
      ? cleaned.length >= 1 && cleaned.length <= 32
      : acceptedSet.includes(cleaned) || matchesBank;

    if (isValid) {
      const fullSentence = buildFullSentence(currentItem, inputValue.trim());
      setIsItemSolved(true);
      setSolvedSentence(fullSentence);
      setCompletedSentences((prev) => {
        const copy = [...prev];
        copy[itemIndex] = fullSentence;
        return copy;
      });
      setFeedbackTone('success');
      setFeedbackText(`Awesome! “${fullSentence}”`);
      setMascotMood('happy');
      audioPlayer.playChime('success');
      await onSpeakClip(
        getCompletedSentenceAudioId(currentItem, fullSentence),
        fullSentence,
        'happy',
      );
      if (mountedRef.current) {
        setMascotMood('happy');
      }
    } else {
      setFeedbackTone('retry');
      setFeedbackText(
        `¡Casi! Prueba tocando una palabra de abajo (ejemplo: "${currentItem.exampleAnswer}").`,
      );
      setMascotMood('retry');
      audioPlayer.playChime('retry');
      await onSpeakClip('fb_try_again', 'Almost! Try one of the words below!', 'retry');
      if (mountedRef.current) {
        setMascotMood('idle');
      }
    }
  };

  const handleNextItem = async () => {
    audioPlayer.unlock();
    audioPlayer.stop();
    const nextIdx = itemIndex + 1;
    if (nextIdx < totalItems) {
      const nextItem = config.items[nextIdx];
      setItemIndex(nextIdx);
      setInputValue('');
      setIsItemSolved(false);
      setSolvedSentence('');
      setFeedbackText(null);
      setFeedbackTone(null);
      setMascotMood('speaking');
      await onSpeakClip(nextItem.questionAudioId, nextItem.questionEn, 'speaking');
      if (mountedRef.current) {
        setMascotMood('idle');
      }
    } else {
      setFinished(true);
      setMascotMood('celebrating');
      audioPlayer.playChime('celebrate');
      await onSpeakClip(config.doneAudioId, config.doneText, 'celebrating');
    }
  };

  const handleRestart = () => {
    audioPlayer.unlock();
    audioPlayer.stop();
    setItemIndex(0);
    setInputValue('');
    setIsItemSolved(false);
    setSolvedSentence('');
    setFeedbackText(null);
    setFeedbackTone(null);
    setFinished(false);
    setCompletedSentences([]);
    const first = config.items[0];
    if (first) {
      setMascotMood('speaking');
      void onSpeakClip(first.questionAudioId, first.questionEn, 'speaking').then(() => {
        if (mountedRef.current) setMascotMood('idle');
      });
    }
  };

  return (
    <section className="w-full max-w-4xl mx-auto px-4 sm:px-6 py-4 sm:py-6 space-y-4">
      <div className="bg-white rounded-3xl border border-[#663399]/14 p-5 sm:p-7 shadow-sm space-y-5">
        <div className="flex justify-center sm:justify-start">
          <VolumeInlineNotice isSpeaking={isSpeaking} onTestSound={onTestSound} />
        </div>

        {/* Header Row: Mascot + Instruction + Progress Stars */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pb-4 border-b border-[#663399]/10">
          <div className="flex items-center gap-3 text-left">
            <button
              type="button"
              onClick={handlePlayQuestion}
              aria-label="Listen to HoneyBot — Escuchar pregunta"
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
              <p className="text-[11px] font-bold text-[#663399] inline-flex items-center gap-1">
                <PenLine className="w-3.5 h-3.5" aria-hidden="true" />
                {lessonTitle} · Fill in the Blanks · Completa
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
              aria-label={`Progreso: ${finished ? totalItems : itemIndex} de ${totalItems}`}
            >
              {config.items.map((it, idx) => {
                const isDone = finished || idx < itemIndex || (idx === itemIndex && isItemSolved);
                return (
                  <Star
                    key={it.id}
                    className={`w-5 h-5 ${
                      isDone ? 'text-[#FFD600] fill-[#FFD600]' : 'text-[#663399]/20'
                    }`}
                    aria-hidden="true"
                  />
                );
              })}
            </div>
            <span className="text-xs font-bold text-[#594372] tabular-nums">
              {finished ? totalItems : itemIndex + 1}/{totalItems}
            </span>
          </div>
        </div>

        {!finished && currentItem ? (
          <div className="grid grid-cols-1 md:grid-cols-12 gap-5 sm:gap-6 items-center">
            {/* Left: Visual Card */}
            <div className="md:col-span-5 flex flex-col items-center gap-3">
              <QuestionVisualCard
                visualType={currentItem.visualType}
                label={currentItem.visualLabel}
                size="lg"
              />
              <button
                type="button"
                onClick={handlePlayQuestion}
                className="min-h-[52px] pl-3 pr-5 py-2 rounded-2xl bg-[#FFD600] hover:bg-[#F2CA00] border border-[#E6BE00] border-b-4 border-b-[#D4AC00] active:translate-y-0.5 active:border-b-2 text-[#2A1442] font-display text-sm sm:text-base font-extrabold shadow-sm inline-flex items-center gap-2.5 transition-all whitespace-nowrap"
              >
                <ActionIllustration kind="listen" size="xs" animated={isSpeaking} />
                <span>{isSpeaking ? 'Listening… · Escuchando…' : 'Listen · Escuchar'}</span>
              </button>
            </div>

            {/* Right: Question + Fillable Sentence + Word Bank */}
            <div className="md:col-span-7 space-y-4">
              {/* Question Banner */}
              <div className="rounded-2xl bg-[#FAF5FF] border border-[#663399]/16 p-4 space-y-1">
                <p className="text-[11px] font-bold uppercase tracking-wide text-[#663399]">
                  Question · Pregunta {itemIndex + 1} de {totalItems}
                </p>
                <p className="font-display text-xl sm:text-2xl font-extrabold text-[#2A1442]">
                  “{currentItem.questionEn}”
                </p>
                <p className="text-xs font-semibold text-[#594372]">{currentItem.questionEs}</p>
              </div>

              {/* Interactive Sentence Frame with Editable Blank */}
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (isItemSolved) {
                    void handleNextItem();
                  } else {
                    void handleCheckAnswer();
                  }
                }}
                className="space-y-3.5"
              >
                <div className="rounded-2xl bg-[#FFFDF2] border-2 border-[#FFD600]/80 p-4 sm:p-5">
                  <p className="text-[11px] font-bold text-[#663399] mb-2">
                    Your answer · Tu respuesta (escribe o toca una palabra):
                  </p>
                  <div className="flex flex-wrap items-center gap-2 font-display text-xl sm:text-2xl font-extrabold text-[#2A1442] leading-relaxed">
                    {currentItem.sentenceBefore && <span>{currentItem.sentenceBefore}</span>}
                    <input
                      ref={inputRef}
                      type="text"
                      value={inputValue}
                      disabled={isItemSolved}
                      maxLength={32}
                      autoComplete="off"
                      spellCheck={false}
                      onChange={(e) => {
                        setInputValue(e.target.value);
                        if (feedbackTone === 'retry') {
                          setFeedbackText(null);
                          setFeedbackTone(null);
                        }
                      }}
                      placeholder="______"
                      aria-label="Completa el espacio en inglés"
                      className={`w-40 sm:w-44 min-h-[46px] px-3 py-1.5 rounded-xl border-2 text-center font-display text-xl font-extrabold transition-colors focus:outline-none ${
                        isItemSolved
                          ? 'bg-emerald-50 border-emerald-500 text-emerald-800'
                          : 'bg-white border-[#663399]/35 focus:border-[#663399] text-[#663399]'
                      }`}
                    />
                    {currentItem.sentenceAfter && <span>{currentItem.sentenceAfter}</span>}
                  </div>
                </div>

                {/* Word Bank Chips (Tap to fill + hear pronunciation) */}
                {!isItemSolved && (
                  <div className="space-y-1.5">
                    <p className="text-xs font-bold text-[#594372]">
                      Word Bank · Banco de palabras{' '}
                      {currentItem.allowAnyWord
                        ? '(toca una opción o escribe la tuya propia):'
                        : '(toca una opción o escríbela):'}
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {currentItem.wordBank.map((word) => {
                        const isPicked =
                          normalizeBlankInput(inputValue) === normalizeBlankInput(word);
                        return (
                          <button
                            key={word}
                            type="button"
                            onClick={() => handleTapWordChip(word)}
                            className={`min-h-[42px] px-3.5 py-1.5 rounded-xl font-display text-sm font-extrabold border-2 transition-all active:scale-95 ${
                              isPicked
                                ? 'bg-[#663399] border-[#663399] text-white shadow-xs'
                                : 'bg-white border-[#663399]/20 hover:border-[#663399] text-[#2A1442]'
                            }`}
                          >
                            {word}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Feedback Banner */}
                {feedbackText && (
                  <div
                    className={`rounded-2xl px-4 py-2.5 text-sm font-display font-extrabold flex items-center justify-between gap-2 ${
                      feedbackTone === 'success'
                        ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                        : 'bg-[#FFF7CC] text-[#2A1442] border border-[#FFD600]'
                    }`}
                  >
                    <span className="inline-flex items-center gap-2">
                      {feedbackTone === 'success' && (
                        <Check
                          className="w-4 h-4 text-emerald-600 stroke-[3] shrink-0"
                          aria-hidden="true"
                        />
                      )}
                      {feedbackText}
                    </span>
                    {isItemSolved && solvedSentence && (
                      <button
                        type="button"
                        onClick={() =>
                          void onSpeakClip(
                            getCompletedSentenceAudioId(currentItem, solvedSentence),
                            solvedSentence,
                            'speaking',
                          )
                        }
                        className="shrink-0 min-h-[36px] px-3 py-1 rounded-xl bg-white text-emerald-800 border border-emerald-200 text-xs font-bold inline-flex items-center gap-1"
                      >
                        <Volume2 className="w-3.5 h-3.5" aria-hidden="true" />
                        Oír
                      </button>
                    )}
                  </div>
                )}

                {/* Primary Action Button */}
                <div className="pt-1">
                  {!isItemSolved ? (
                    <button
                      type="submit"
                      className="w-full sm:w-auto min-h-[56px] px-7 py-3 rounded-2xl bg-[#663399] hover:bg-[#552882] border-b-4 border-[#4A1F75] active:translate-y-0.5 active:border-b-2 text-white font-display text-base sm:text-lg font-extrabold shadow-md shadow-[#663399]/20 inline-flex items-center justify-center gap-2 transition-all whitespace-nowrap"
                    >
                      <Check className="w-5 h-5 stroke-[3]" aria-hidden="true" />
                      <span>Check · Comprobar</span>
                    </button>
                  ) : (
                    <button
                      type="submit"
                      className="w-full sm:w-auto min-h-[56px] px-7 py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-700 border-b-4 border-emerald-800 active:translate-y-0.5 active:border-b-2 text-white font-display text-base sm:text-lg font-extrabold shadow-md shadow-emerald-600/20 inline-flex items-center justify-center gap-2 transition-all whitespace-nowrap"
                    >
                      <span>
                        {itemIndex + 1 < totalItems
                          ? 'Next · Siguiente'
                          : 'Finish! · ¡Terminar!'}
                      </span>
                      <ArrowRight className="w-5 h-5" aria-hidden="true" />
                    </button>
                  )}
                </div>
              </form>
            </div>
          </div>
        ) : (
          /* Completed Celebration State with Student's Written Sentences Summary */
          <div className="py-3 flex flex-col items-center text-center gap-4">
            <div className="w-28 h-28 rounded-full bg-[#FFF7CC] flex items-center justify-center">
              <HoneyBotMascot mood="celebrating" size="md" />
            </div>

            <div className="space-y-1 max-w-md">
              <p className="text-xs font-bold text-[#663399] inline-flex items-center gap-1">
                <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
                Writing Challenge Complete! · ¡Reto completado!
              </p>
              <h2 className="font-display text-2xl font-extrabold text-[#2A1442]">
                {config.doneText}
              </h2>
            </div>

            {completedSentences.length > 0 && (
              <div className="w-full max-w-md rounded-2xl bg-[#FAF5FF] border border-[#663399]/16 p-4 text-left space-y-2">
                <p className="text-xs font-bold text-[#663399]">
                  Your English Profile · Tus frases escritas:
                </p>
                <ul className="space-y-1.5">
                  {completedSentences.map((line, i) => (
                    <li
                      key={`${i}-${line}`}
                      className="text-sm font-display font-bold text-[#2A1442] flex items-center gap-2"
                    >
                      <Check
                        className="w-4 h-4 text-emerald-600 stroke-[3] shrink-0"
                        aria-hidden="true"
                      />
                      <span>{line}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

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

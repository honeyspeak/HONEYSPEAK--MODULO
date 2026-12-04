import { CalendarDays, CheckCircle2, PartyPopper, Sparkles } from 'lucide-react';
import {
  detectHolidayActivityVisual,
  getMissionCoverArt,
  ROYALS_CHAT_AVATARS,
} from '../data/week5VisualAssets';
import type { Lesson, QuestionVisualType, RoutineCard } from '../types/curriculum';
import type { SessionAnswerCapture } from '../types/submissions';
import type { AgreedMissionPlan } from './AskBennyStage';
import { QuestionVisualCard } from './QuestionVisualCard';

interface MissionFinaleShowcaseProps {
  lesson: Lesson;
  orderedRoutineCards?: RoutineCard[];
  agreedPlan?: AgreedMissionPlan | null;
  sessionCaptures: Record<string, SessionAnswerCapture>;
}

const DEFAULT_EXPLORERS_PARTY_CARDS: Array<{
  id: string;
  label: string;
  visualType: QuestionVisualType;
}> = [
  { id: 'cookies', label: 'Make Christmas cookies', visualType: 'xmas_cookies' },
  { id: 'tree', label: 'Decorate the tree', visualType: 'xmas_tree' },
  { id: 'cocoa', label: 'Drink hot chocolate', visualType: 'xmas_hot_chocolate' },
];

export function MissionFinaleShowcase({
  lesson,
  orderedRoutineCards = [],
  agreedPlan = null,
  sessionCaptures,
}: MissionFinaleShowcaseProps) {
  const coverArt = getMissionCoverArt(lesson.id);

  // ── 1. HONEYBEES W5: Benny's Mystery Toy Workshop Discovery Showcase ──
  if (lesson.id === 'presencial-honeybees-m2-w05') {
    const discoveredToys: Array<{ id: string; label: string; visualType: QuestionVisualType }> = [
      { id: 'robot', label: "It's a robot!", visualType: 'toy_robot' },
      { id: 'train', label: "It's a train!", visualType: 'toy_train' },
      { id: 'teddy', label: "It's a teddy bear!", visualType: 'toy_teddy_bear' },
    ];

    return (
      <div className="w-full rounded-3xl bg-white border-2 border-[#FFD600]/80 shadow-sm overflow-hidden text-left">
        {coverArt && (
          <div className="relative w-full aspect-[16/7] overflow-hidden bg-[#2A1442]">
            <img
              src={coverArt.src}
              alt={coverArt.alt}
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover object-center"
            />
            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#2A1442]/90 via-[#2A1442]/45 to-transparent px-4 py-3">
              <p className="font-display text-sm sm:text-base font-extrabold text-white flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-[#FFD600]" aria-hidden="true" />
                <span>¡Descubriste los juguetes del taller de Benny!</span>
              </p>
            </div>
          </div>
        )}
        <div className="p-4 grid grid-cols-3 gap-2.5 bg-[#FFFDF2]">
          {discoveredToys.map((toy) => (
            <div
              key={toy.id}
              className="rounded-2xl bg-white border border-[#663399]/15 p-2 flex flex-col items-center gap-1.5 text-center"
            >
              <QuestionVisualCard visualType={toy.visualType} label={toy.label} size="md" />
              <span className="font-display text-xs font-extrabold text-[#2A1442] leading-tight">
                {toy.label}
              </span>
            </div>
          ))}
        </div>
      </div>
    );
  }

  // ── 2. EXPLORERS W5: Dynamic Custom Christmas Party Built From Student's Exact Choices ──
  if (lesson.id === 'presencial-explorers-m2-w05') {
    const agreedFromAskBenny = agreedPlan?.activities ?? [];
    const chosenCards: Array<{ id: string; label: string; visualType: QuestionVisualType }> =
      agreedFromAskBenny.length > 0
        ? agreedFromAskBenny
        : orderedRoutineCards.length > 0
          ? orderedRoutineCards.map((c) => ({
              id: c.id,
              label: c.label,
              visualType: c.visualType,
            }))
          : DEFAULT_EXPLORERS_PARTY_CARDS;

    const spokenActivities = Object.values(sessionCaptures)
      .filter((c) => c.matched && c.transcript)
      .map((c) => detectHolidayActivityVisual(c.transcript, 'xmas_tree'));

    // Merge unique spoken activities if student skipped RoutineBuilder & Ask Benny contextual picks
    const finalPartyCards = [...chosenCards];
    if (agreedFromAskBenny.length === 0 && orderedRoutineCards.length === 0 && spokenActivities.length > 0) {
      for (const act of spokenActivities) {
        if (!finalPartyCards.some((c) => c.visualType === act.visualType)) {
          finalPartyCards.push({
            id: `spoken-${act.visualType}`,
            label: act.label,
            visualType: act.visualType,
          });
        }
      }
    }

    return (
      <div className="w-full rounded-3xl bg-white border-2 border-[#663399]/20 shadow-sm overflow-hidden text-left">
        {coverArt && (
          <div className="relative w-full aspect-[16/7] overflow-hidden bg-[#2A1442]">
            <img
              src={coverArt.src}
              alt={coverArt.alt}
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover object-center"
            />
            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#2A1442]/92 via-[#2A1442]/50 to-transparent px-4 py-3">
              <p className="font-display text-sm sm:text-base font-extrabold text-white flex items-center gap-1.5">
                <PartyPopper className="w-4 h-4 text-[#FFD600]" aria-hidden="true" />
                <span>Our Christmas Party · ¡Tu fiesta navideña personalizada!</span>
              </p>
            </div>
          </div>
        )}

        <div className="p-4 sm:p-5 bg-[#FAF5FF] space-y-3">
          <p className="text-xs font-extrabold text-[#663399] uppercase tracking-wide">
            {orderedRoutineCards.length > 0
              ? `Elegiste ${finalPartyCards.length} estaciones para la fiesta con Benny:`
              : 'Estaciones de tu fiesta navideña con Benny:'}
          </p>
          <div
            className={`grid gap-2.5 ${
              finalPartyCards.length >= 4
                ? 'grid-cols-2 sm:grid-cols-4'
                : 'grid-cols-1 sm:grid-cols-3'
            }`}
          >
            {finalPartyCards.slice(0, 4).map((card, idx) => (
              <div
                key={card.id}
                className="rounded-2xl bg-white border border-[#663399]/18 p-2.5 flex flex-col items-center gap-1.5 text-center shadow-2xs"
              >
                <span className="self-start text-[10px] font-extrabold text-[#663399] bg-[#F5EEFF] px-2 py-0.5 rounded-md">
                  Station {idx + 1}
                </span>
                <QuestionVisualCard visualType={card.visualType} label={card.label} size="md" />
                <span className="font-display text-xs font-extrabold text-[#2A1442] leading-tight">
                  {card.label}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  // ── 3. ROYALS W5: Dynamic Agreed Hangout Plan Built From Conversation Captures ──
  if (lesson.id === 'presencial-royals-m2-w05') {
    const allTranscripts = Object.values(sessionCaptures)
      .map((c) => c.transcript || '')
      .join(' ');
    const agreedDay =
      agreedPlan?.day ||
      (/sunday/i.test(allTranscripts)
        ? 'Sunday'
        : /friday/i.test(allTranscripts)
          ? 'Friday'
          : /saturday/i.test(allTranscripts)
            ? 'Saturday'
            : 'Sunday');

    // Collect every distinct activity from Ask Benny agreed plan + spoken captures
    const activityMap = new Map<QuestionVisualType, { visualType: QuestionVisualType; label: string }>();
    for (const act of agreedPlan?.activities ?? []) {
      activityMap.set(act.visualType, { visualType: act.visualType, label: act.label });
    }
    for (const capture of Object.values(sessionCaptures)) {
      if (!capture.transcript) continue;
      const detected = detectHolidayActivityVisual(capture.transcript, 'generic');
      if (detected.visualType !== 'generic') {
        activityMap.set(detected.visualType, detected);
      }
    }
    if (activityMap.size === 0) {
      activityMap.set('xmas_movie', { visualType: 'xmas_movie', label: 'Watch a Christmas movie' });
      activityMap.set('xmas_hot_chocolate', {
        visualType: 'xmas_hot_chocolate',
        label: 'Drink hot chocolate',
      });
    }
    const agreedActivities = Array.from(activityMap.values()).slice(0, 3);

    return (
      <div className="w-full rounded-3xl bg-white border-2 border-[#663399]/22 shadow-sm overflow-hidden text-left">
        {coverArt && (
          <div className="relative w-full aspect-[16/7] overflow-hidden bg-[#2A1442]">
            <img
              src={coverArt.src}
              alt={coverArt.alt}
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover object-center"
            />
            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#2A1442]/92 via-[#2A1442]/50 to-transparent px-4 py-3 flex items-center justify-between gap-2 flex-wrap">
              <p className="font-display text-sm sm:text-base font-extrabold text-white flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-[#FFD600]" aria-hidden="true" />
                <span>Hangout Plan Confirmed! · ¡Plan acordado!</span>
              </p>
              <span className="inline-flex items-center gap-1.5 text-xs font-extrabold bg-[#FFD600] text-[#2A1442] px-3 py-1 rounded-xl">
                <CalendarDays className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{agreedDay}</span>
              </span>
            </div>
          </div>
        )}

        <div className="p-4 sm:p-5 bg-[#FAF7FF] space-y-3.5">
          {/* Attending squad avatars */}
          <div className="flex items-center justify-between gap-3 flex-wrap">
            <div className="flex items-center gap-2">
              <div className="flex -space-x-2">
                <img
                  src={ROYALS_CHAT_AVATARS.emma.src}
                  alt="Emma"
                  referrerPolicy="no-referrer"
                  className="w-9 h-9 rounded-full object-cover border-2 border-white bg-white shadow-2xs"
                />
                <img
                  src={ROYALS_CHAT_AVATARS.leo.src}
                  alt="Leo"
                  referrerPolicy="no-referrer"
                  className="w-9 h-9 rounded-full object-cover border-2 border-white bg-white shadow-2xs"
                />
                <img
                  src={ROYALS_CHAT_AVATARS.sofia.src}
                  alt="Sofia"
                  referrerPolicy="no-referrer"
                  className="w-9 h-9 rounded-full object-cover border-2 border-white bg-white shadow-2xs"
                />
                <img
                  src={ROYALS_CHAT_AVATARS.mateo.src}
                  alt="Mateo"
                  referrerPolicy="no-referrer"
                  className="w-9 h-9 rounded-full object-cover border-2 border-white bg-white shadow-2xs"
                />
                <img
                  src={ROYALS_CHAT_AVATARS.benny.src}
                  alt="Royal Benny"
                  referrerPolicy="no-referrer"
                  className="w-9 h-9 rounded-full object-cover border-2 border-white bg-white shadow-2xs"
                />
              </div>
              <p className="text-xs font-bold text-[#2A1442]">
                Emma, Leo, Sofia, Mateo &amp; Benny · <span className="text-[#663399]">See you on {agreedDay}!</span>
              </p>
            </div>
          </div>

          {/* Exact agreed activities */}
          <div
            className={`grid gap-2.5 ${
              agreedActivities.length === 1
                ? 'grid-cols-1 max-w-xs mx-auto'
                : agreedActivities.length === 2
                  ? 'grid-cols-2'
                  : 'grid-cols-1 sm:grid-cols-3'
            }`}
          >
            {agreedActivities.map((act) => (
              <div
                key={act.visualType}
                className="rounded-2xl bg-white border border-[#663399]/18 p-2.5 flex flex-col items-center gap-1.5 text-center shadow-2xs"
              >
                <QuestionVisualCard visualType={act.visualType} label={act.label} size="md" />
                <span className="font-display text-xs font-extrabold text-[#2A1442] leading-tight">
                  {act.label}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return null;
}

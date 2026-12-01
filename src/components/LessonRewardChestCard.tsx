import { useState } from 'react';
import { Award, Check, Gift, Sparkles, Star, Trophy } from 'lucide-react';
import {
  getRewardLevelForStars,
  getSessionRewardSticker,
  type BennyAccessoryId,
  type EvaluatedAccessory,
  type EquippedAccessoryValue,
} from '../data/lessonRewards';
import { AccessoryArtSvg } from './BennyAccessoryOverlay';

interface LessonRewardChestCardProps {
  sessionNumber: number;
  lessonTitle: string;
  scorePercent: number;
  chestAlreadyClaimed: boolean;
  perfectBonusAvailable: boolean;
  totalStarsBeforeClaim: number;
  totalStarsCurrent: number;
  newlyUnlockedAccessory: EvaluatedAccessory | null;
  equippedAccessory: EquippedAccessoryValue;
  onClaimChest: () => void;
  onEquipAccessory: (accessoryId: BennyAccessoryId) => void;
  onGoToRewards: () => void;
}

function TreasureChestIllustration({ opened }: { opened: boolean }) {
  return (
    <svg viewBox="0 0 112 96" className="w-24 h-20 sm:w-28 sm:h-24 shrink-0" fill="none" aria-hidden="true">
      {opened ? (
        <>
          {/* Warm glow behind open chest */}
          <circle cx="56" cy="40" r="34" fill="#FFD600" fillOpacity="0.28" />
          {/* Floating stars */}
          <path d="M24 22 L26.5 27.5 L32 28.2 L28 32 L29 37.5 L24 34.8 L19 37.5 L20 32 L16 28.2 L21.5 27.5 Z" fill="#FFD600" stroke="#663399" strokeWidth="1.5" />
          <path d="M88 18 L90.2 22.8 L95 23.4 L91.5 26.8 L92.4 31.5 L88 29.2 L83.6 31.5 L84.5 26.8 L81 23.4 L85.8 22.8 Z" fill="#FFD600" stroke="#663399" strokeWidth="1.5" />
          <path d="M56 10 L59 17 L66 18 L61 23 L62.3 30 L56 26.6 L49.7 30 L51 23 L46 18 L53 17 Z" fill="#FFD600" stroke="#2A1442" strokeWidth="1.8" />
          {/* Open lid tilted back */}
          <path d="M20 44 L26 24 C28 19 84 19 86 24 L92 44 Z" fill="#4B2273" stroke="#2A1442" strokeWidth="3" strokeLinejoin="round" />
          <path d="M24 35 H88" stroke="#FFD600" strokeWidth="4" />
          {/* Golden coins / light inside */}
          <ellipse cx="56" cy="48" rx="30" ry="8" fill="#FFD600" />
          <circle cx="42" cy="46" r="6" fill="#FFF7CC" stroke="#D9A700" strokeWidth="2" />
          <circle cx="56" cy="44" r="7" fill="#FFF7CC" stroke="#D9A700" strokeWidth="2" />
          <circle cx="70" cy="46" r="6" fill="#FFF7CC" stroke="#D9A700" strokeWidth="2" />
          {/* Chest base */}
          <rect x="18" y="48" width="76" height="36" rx="8" fill="#663399" stroke="#2A1442" strokeWidth="3" />
          <rect x="18" y="48" width="76" height="9" rx="2" fill="#FFD600" stroke="#2A1442" strokeWidth="2.5" />
          <rect x="49" y="52" width="14" height="15" rx="4" fill="#FFD600" stroke="#2A1442" strokeWidth="2.5" />
          <circle cx="56" cy="59.5" r="2.6" fill="#2A1442" />
        </>
      ) : (
        <>
          <circle cx="56" cy="50" r="36" fill="#FFF7CC" />
          {/* Closed lid */}
          <path d="M18 46 C18 28 32 22 56 22 C80 22 94 28 94 46 Z" fill="#7D43B8" stroke="#2A1442" strokeWidth="3" />
          <path d="M34 24 V46 M78 24 V46" stroke="#FFD600" strokeWidth="5" />
          {/* Chest base */}
          <rect x="18" y="46" width="76" height="38" rx="8" fill="#663399" stroke="#2A1442" strokeWidth="3" />
          <path d="M34 46 V84 M78 46 V84" stroke="#FFD600" strokeWidth="5" />
          <rect x="18" y="43" width="76" height="8" fill="#FFD600" stroke="#2A1442" strokeWidth="2.5" />
          {/* Lock emblem */}
          <rect x="48" y="42" width="16" height="18" rx="5" fill="#FFD600" stroke="#2A1442" strokeWidth="2.8" />
          <circle cx="56" cy="51" r="3" fill="#2A1442" />
          {/* Gentle sparkle */}
          <path d="M90 18 L92 23 L97 25 L92 27 L90 32 L88 27 L83 25 L88 23 Z" fill="#FFD600" />
        </>
      )}
    </svg>
  );
}

/**
 * Interactive Lesson Reward Chest shown on CompletionScreen exclusively for normal lessons.
 * Awards honest, one-time-per-session chest stars (+5 ★) plus an optional Perfect Voice bonus (+5 ★)
 * and celebrates level-ups or newly unlocked Benny accessories.
 */
export function LessonRewardChestCard({
  sessionNumber,
  lessonTitle,
  scorePercent,
  chestAlreadyClaimed,
  perfectBonusAvailable,
  totalStarsBeforeClaim,
  totalStarsCurrent,
  newlyUnlockedAccessory,
  equippedAccessory,
  onClaimChest,
  onEquipAccessory,
  onGoToRewards,
}: LessonRewardChestCardProps) {
  const [justOpened, setJustOpened] = useState(false);

  const isOpened = chestAlreadyClaimed || justOpened;
  const sticker = getSessionRewardSticker(sessionNumber);
  const chestBonusStars = 5 + (perfectBonusAvailable ? 5 : 0);

  const levelBefore = getRewardLevelForStars(totalStarsBeforeClaim).levelInfo;
  const { levelInfo, levelProgressPercent, starsToNextLevel } =
    getRewardLevelForStars(totalStarsCurrent);
  const leveledUp = justOpened && levelInfo.level > levelBefore.level;

  const handleOpen = () => {
    if (isOpened) return;
    setJustOpened(true);
    onClaimChest();
  };

  return (
    <div className="bg-white rounded-3xl border-2 border-[#FFD600] p-5 sm:p-7 shadow-sm space-y-5">
      <div className="flex flex-col sm:flex-row items-center gap-4 sm:gap-6 text-center sm:text-left">
        <div className={justOpened ? 'animate-mission-pop' : ''}>
          <TreasureChestIllustration opened={isOpened} />
        </div>

        <div className="flex-1 min-w-0 space-y-1.5">
          <p className="text-xs font-extrabold text-[#663399]">
            Recompensa de la Sesión {sessionNumber} · {lessonTitle}
          </p>

          {!isOpened ? (
            <>
              <h3 className="font-display text-2xl sm:text-3xl font-extrabold text-[#2A1442] text-balance">
                ¡Tienes un cofre listo para abrir!
              </h3>
              <p className="text-sm text-[#594372] leading-relaxed">
                Toca el botón para reclamar{' '}
                <strong className="text-[#2A1442] tabular-nums">+{chestBonusStars} estrellas extra</strong>{' '}
                y tu sello coleccionable <strong className="text-[#663399]">{sticker.titleEs}</strong>.
              </p>
            </>
          ) : (
            <>
              <h3 className="font-display text-2xl sm:text-3xl font-extrabold text-[#2A1442] text-balance">
                {justOpened ? '¡Cofre abierto! · Reward Unlocked!' : '¡Recompensa de esta sesión reclamada!'}
              </h3>
              <p className="text-sm text-[#594372] leading-relaxed">
                Ganaste el sello{' '}
                <strong className="text-[#2A1442]">
                  {sticker.titleEn} · {sticker.titleEs}
                </strong>{' '}
                y sumaste estrellas a tu nivel en HoneySpeak.
              </p>
            </>
          )}
        </div>

        {!isOpened && (
          <button
            type="button"
            onClick={handleOpen}
            className="w-full sm:w-auto min-h-[58px] px-7 py-3.5 rounded-2xl bg-[#FFD600] hover:bg-[#F2CA00] border border-[#E6BE00] border-b-4 border-b-[#D4AC00] active:translate-y-0.5 active:border-b-2 text-[#2A1442] font-display text-base sm:text-lg font-extrabold shadow-md inline-flex items-center justify-center gap-2.5 transition-all whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#663399]"
          >
            <Gift className="w-5 h-5 text-[#663399] shrink-0" aria-hidden="true" />
            <span>¡Abrir cofre!</span>
          </button>
        )}
      </div>

      {isOpened && (
        <div className="space-y-4 pt-4 border-t border-[#663399]/12 animate-mission-pop">
          {/* Earned Stars Breakdown + Session Collectible Sticker */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            <div className="rounded-2xl bg-[#FFFDF2] border border-[#FFD600]/80 px-4 py-3 flex items-center gap-3">
              <span className="w-10 h-10 rounded-xl bg-[#FFD600] text-[#2A1442] flex items-center justify-center shrink-0">
                <Star className="w-5 h-5 fill-current" aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <p className="font-display text-base font-extrabold text-[#2A1442] tabular-nums leading-tight">
                  +10 ★ Sesión
                </p>
                <p className="text-xs text-[#594372]">+5 ★ Cofre abierto</p>
              </div>
            </div>

            <div className="rounded-2xl bg-[#FAF5FF] border border-[#663399]/16 px-4 py-3 flex items-center gap-3">
              <span className="w-10 h-10 rounded-xl bg-[#663399] text-[#FFD600] flex items-center justify-center shrink-0">
                <Award className="w-5 h-5" aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <p className="font-display text-sm font-extrabold text-[#2A1442] leading-tight truncate">
                  {sticker.titleEn}
                </p>
                <p className="text-xs text-[#594372] truncate">Sello · {sticker.titleEs}</p>
              </div>
            </div>

            <div
              className={`rounded-2xl border px-4 py-3 flex items-center gap-3 ${
                scorePercent >= 100
                  ? 'bg-emerald-50 border-emerald-200'
                  : 'bg-[#FDFBF7] border-[#663399]/14'
              }`}
            >
              <span
                className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                  scorePercent >= 100
                    ? 'bg-emerald-600 text-white'
                    : 'bg-[#EFE7F7] text-[#663399]'
                }`}
              >
                <Trophy className="w-5 h-5" aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <p className="font-display text-sm font-extrabold text-[#2A1442] tabular-nums leading-tight">
                  {scorePercent >= 100 ? '+5 ★ Voz 100%' : `Voz ${scorePercent}%`}
                </p>
                <p className="text-xs text-[#594372] truncate">
                  {scorePercent >= 100 ? '¡Bonus perfecto!' : 'Total: ' + totalStarsCurrent + ' ★'}
                </p>
              </div>
            </div>
          </div>

          {/* Level Up Celebration Banner */}
          {leveledUp && (
            <div className="rounded-2xl bg-[#663399] text-white px-4 py-3 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 min-w-0">
                <Sparkles className="w-5 h-5 text-[#FFD600] shrink-0" aria-hidden="true" />
                <p className="font-display text-sm sm:text-base font-extrabold leading-snug">
                  ¡Subiste a Nivel {levelInfo.level}: {levelInfo.nameEs}!
                </p>
              </div>
              <span className="font-display text-xs font-extrabold text-[#FFD600] tabular-nums shrink-0">
                {totalStarsCurrent} ★
              </span>
            </div>
          )}

          {/* Newly Unlocked Benny Accessory Spotlight */}
          {newlyUnlockedAccessory && (
            <div className="rounded-2xl bg-[#FFFDF2] border border-[#FFD600] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <span className="w-14 h-14 rounded-2xl bg-white border border-[#663399]/16 flex items-center justify-center shrink-0">
                  <AccessoryArtSvg id={newlyUnlockedAccessory.id} className="w-11 h-11" />
                </span>
                <div className="min-w-0">
                  <p className="text-xs font-extrabold text-[#663399]">
                    ¡Nuevo accesorio para Benny!
                  </p>
                  <p className="font-display text-base font-extrabold text-[#2A1442]">
                    {newlyUnlockedAccessory.nameEs} · {newlyUnlockedAccessory.nameEn}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => onEquipAccessory(newlyUnlockedAccessory.id)}
                disabled={equippedAccessory === newlyUnlockedAccessory.id}
                className={`min-h-[44px] px-4 py-2 rounded-xl font-display text-xs sm:text-sm font-extrabold inline-flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0 transition-colors ${
                  equippedAccessory === newlyUnlockedAccessory.id
                    ? 'bg-emerald-100 text-emerald-900 border border-emerald-300'
                    : 'bg-[#663399] hover:bg-[#552882] text-white'
                }`}
              >
                {equippedAccessory === newlyUnlockedAccessory.id ? (
                  <>
                    <Check className="w-4 h-4 stroke-[3]" aria-hidden="true" />
                    <span>¡Puesto en Benny!</span>
                  </>
                ) : (
                  <span>Ponerle a Benny</span>
                )}
              </button>
            </div>
          )}

          {/* Level Progress Bar + Direct Button to Full Rewards Album */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
            <div className="flex-1 space-y-1.5">
              <div className="flex items-center justify-between text-xs font-bold text-[#594372]">
                <span>
                  Nivel {levelInfo.level}: <strong className="text-[#2A1442]">{levelInfo.nameEs}</strong>
                </span>
                <span className="tabular-nums text-[#663399]">
                  {starsToNextLevel > 0
                    ? `Faltan ${starsToNextLevel} ★ para Nivel ${levelInfo.level + 1}`
                    : '¡Nivel máximo alcanzado!'}
                </span>
              </div>
              <div className="w-full h-2.5 rounded-full bg-[#EFE7F7] overflow-hidden">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-[#663399] to-[#FFD600] transition-[width] duration-500"
                  style={{ width: `${Math.max(8, levelProgressPercent)}%` }}
                />
              </div>
            </div>

            <button
              type="button"
              onClick={onGoToRewards}
              className="min-h-[44px] px-4 py-2 rounded-xl bg-[#FAF5FF] hover:bg-[#EFE4FA] border border-[#663399]/18 text-[#663399] font-display text-xs sm:text-sm font-extrabold inline-flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0 transition-colors"
            >
              <Trophy className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Ver mis premios</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

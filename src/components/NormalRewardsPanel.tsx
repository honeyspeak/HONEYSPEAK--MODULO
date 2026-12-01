import { Award, Check, Crown, Gift, Lock, Mic, Sparkles, Star, Trophy } from 'lucide-react';
import {
  type BennyAccessoryId,
  type EquippedAccessoryValue,
  type MilestoneMedal,
  type StudentRewardsSummary,
} from '../data/lessonRewards';
import { AccessoryArtSvg } from './BennyAccessoryOverlay';
import { HoneyBotMascot } from './HoneyBotMascot';

interface NormalRewardsPanelProps {
  rewards: StudentRewardsSummary;
  equippedAccessory: EquippedAccessoryValue;
  onEquipAccessory: (accessoryId: EquippedAccessoryValue) => void;
}

function MedalIcon({ kind, unlocked }: { kind: MilestoneMedal['iconKind']; unlocked: boolean }) {
  const cls = `w-5 h-5 shrink-0 ${unlocked ? 'text-[#663399]' : 'text-[#8B7AA0]'}`;
  switch (kind) {
    case 'first_session':
      return <Star className={`${cls} ${unlocked ? 'fill-[#FFD600] text-[#D9A700]' : ''}`} aria-hidden="true" />;
    case 'games_star':
      return <Award className={cls} aria-hidden="true" />;
    case 'chest_hunter':
      return <Gift className={cls} aria-hidden="true" />;
    case 'voice_perfect':
      return <Mic className={cls} aria-hidden="true" />;
    case 'half_module':
      return <Crown className={cls} aria-hidden="true" />;
    case 'module_master':
      return <Trophy className={cls} aria-hidden="true" />;
  }
}

/**
 * Normal-lesson Rewards Showcase inside Mi Progreso:
 * 1. Student Level & Star Ladder with live Benny preview
 * 2. Benny's Unlockable Wardrobe (8 real milestone-unlocked accessories kids can equip!)
 * 3. Module Milestone Medals (6 honest achievement trophies)
 */
export function NormalRewardsPanel({
  rewards,
  equippedAccessory,
  onEquipAccessory,
}: NormalRewardsPanelProps) {
  const {
    totalStars,
    levelInfo,
    levelProgressPercent,
    starsToNextLevel,
    accessories,
    unlockedAccessories,
    nextLockedAccessory,
    medals,
    unlockedMedalsCount,
  } = rewards;

  const equippedSpec = accessories.find((a) => a.id === equippedAccessory && a.unlocked) ?? null;

  return (
    <div className="space-y-4 sm:space-y-5">
      {/* 1. Level Ladder & Live Benny Dress-Up Preview */}
      <section className="bg-white rounded-3xl border border-[#663399]/14 p-5 sm:p-6 shadow-sm space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4 min-w-0">
            <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-full bg-[#FFF7CC]/85 border-2 border-[#FFD600]/80 flex items-center justify-center p-2 shrink-0">
              <HoneyBotMascot
                mood={equippedSpec ? 'celebrating' : 'happy'}
                size="sm"
                accessory={equippedSpec ? equippedSpec.id : ''}
              />
            </div>

            <div className="min-w-0 space-y-1">
              <p className="text-xs font-extrabold text-[#663399]">
                Sistema de Recompensas · Nivel {levelInfo.level}
              </p>
              <h2 className="font-display text-xl sm:text-2xl font-extrabold text-[#2A1442] leading-tight">
                {levelInfo.nameEs}{' '}
                <span className="text-sm sm:text-base font-bold text-[#594372]">
                  · {levelInfo.nameEn}
                </span>
              </h2>
              <p className="text-xs sm:text-sm text-[#594372]">
                {equippedSpec ? (
                  <>
                    Benny trae puesto:{' '}
                    <strong className="text-[#2A1442]">{equippedSpec.nameEs}</strong>
                  </>
                ) : unlockedAccessories.length > 0 ? (
                  'Toca un accesorio desbloqueado abajo para vestir a Benny.'
                ) : (
                  'Completa juegos y sesiones para desbloquear accesorios para Benny.'
                )}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <div className="rounded-2xl bg-[#FFFDF2] border border-[#FFD600]/80 px-4 py-2.5 text-center">
              <p className="font-display text-xl font-extrabold text-[#2A1442] tabular-nums leading-none inline-flex items-center gap-1">
                <Star className="w-4 h-4 text-[#D9A700] fill-[#FFD600]" aria-hidden="true" />
                {totalStars}
              </p>
              <p className="text-[11px] font-bold text-[#594372] mt-1">Estrellas</p>
            </div>
            <div className="rounded-2xl bg-[#FAF5FF] border border-[#663399]/16 px-4 py-2.5 text-center">
              <p className="font-display text-xl font-extrabold text-[#2A1442] tabular-nums leading-none">
                {unlockedAccessories.length}/{accessories.length}
              </p>
              <p className="text-[11px] font-bold text-[#594372] mt-1">Accesorios</p>
            </div>
          </div>
        </div>

        {/* Next Level Progress Bar */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-xs font-bold text-[#594372]">
            <span>Camino al siguiente nivel</span>
            <span className="text-[#663399] tabular-nums">
              {starsToNextLevel > 0
                ? `Faltan ${starsToNextLevel} ★ para Nivel ${levelInfo.level + 1}`
                : '¡Nivel máximo de Happy English!'}
            </span>
          </div>
          <div className="w-full h-3 rounded-full bg-[#EFE7F7] overflow-hidden">
            <div
              className="h-full rounded-full bg-gradient-to-r from-[#663399] via-[#8C52CC] to-[#FFD600] transition-[width] duration-500"
              style={{ width: `${Math.max(totalStars > 0 ? 8 : 0, levelProgressPercent)}%` }}
            />
          </div>
          {nextLockedAccessory && (
            <p className="text-xs text-[#594372]">
              Próximo premio:{' '}
              <strong className="text-[#2A1442]">{nextLockedAccessory.nameEs}</strong> ({nextLockedAccessory.unlockHintEs}).
            </p>
          )}
        </div>

        {/* 2. Interactive Benny Wardrobe Grid */}
        <div className="pt-4 border-t border-[#663399]/10 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="font-display text-base sm:text-lg font-extrabold text-[#2A1442] inline-flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-[#663399] shrink-0" aria-hidden="true" />
              Accesorios de Benny
            </h3>
            {equippedSpec && (
              <button
                type="button"
                onClick={() => onEquipAccessory('')}
                className="min-h-[36px] px-3 py-1 rounded-xl text-xs font-bold text-[#594372] hover:text-[#2A1442] hover:bg-[#FAF5FF] transition-colors"
              >
                Quitar accesorio
              </button>
            )}
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 sm:gap-3">
            {accessories.map((item) => {
              const isEquipped = item.unlocked && equippedAccessory === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  disabled={!item.unlocked}
                  onClick={() => {
                    if (!item.unlocked) return;
                    const nextValue: EquippedAccessoryValue = isEquipped ? '' : (item.id as BennyAccessoryId);
                    onEquipAccessory(nextValue);
                  }}
                  aria-pressed={isEquipped}
                  className={`rounded-2xl border p-3 text-center flex flex-col items-center justify-between gap-2 transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#663399] ${
                    isEquipped
                      ? 'bg-[#FFFDF2] border-2 border-[#663399] shadow-xs'
                      : item.unlocked
                        ? 'bg-[#FDFBF7] hover:bg-[#FFFDF2] border-[#FFD600] active:scale-[0.98]'
                        : 'bg-[#FAF9FC] border-[#663399]/10 opacity-75 cursor-not-allowed'
                  }`}
                >
                  <div className="relative w-14 h-14 rounded-2xl bg-white border border-[#663399]/10 flex items-center justify-center">
                    <div className={item.unlocked ? '' : 'grayscale opacity-45'}>
                      <AccessoryArtSvg id={item.id} className="w-11 h-11" />
                    </div>
                    {!item.unlocked && (
                      <span className="absolute -bottom-1 -right-1 w-6 h-6 rounded-full bg-[#EFE7F7] text-[#663399] border border-white flex items-center justify-center">
                        <Lock className="w-3 h-3" aria-hidden="true" />
                      </span>
                    )}
                    {isEquipped && (
                      <span className="absolute -top-1.5 -right-1.5 w-6 h-6 rounded-full bg-[#663399] text-[#FFD600] border-2 border-white flex items-center justify-center">
                        <Check className="w-3.5 h-3.5 stroke-[3]" aria-hidden="true" />
                      </span>
                    )}
                  </div>

                  <div className="space-y-0.5">
                    <p className="font-display text-xs sm:text-sm font-extrabold text-[#2A1442] leading-tight">
                      {item.nameEs}
                    </p>
                    <p className="text-[11px] font-semibold text-[#594372] leading-tight">
                      {item.unlocked
                        ? isEquipped
                          ? 'Puesto en Benny'
                          : 'Toca para poner'
                        : item.unlockHintEs}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* 3. Milestone Trophy Cabinet */}
      <section className="bg-white rounded-3xl border border-[#663399]/14 p-5 sm:p-6 shadow-sm space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="font-display text-lg font-extrabold text-[#2A1442] inline-flex items-center gap-2">
            <Trophy className="w-5 h-5 text-[#663399] shrink-0" aria-hidden="true" />
            Medallas y Logros
          </h3>
          <span className="text-xs font-bold text-[#663399] tabular-nums">
            {unlockedMedalsCount} de {medals.length} logradas
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 sm:gap-3">
          {medals.map((medal) => (
            <article
              key={medal.id}
              className={`rounded-2xl border p-3.5 flex items-start gap-3 ${
                medal.unlocked
                  ? 'bg-[#FFFDF2] border-[#FFD600]'
                  : 'bg-[#FAF9FC] border-[#663399]/10'
              }`}
            >
              <span
                className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                  medal.unlocked ? 'bg-[#FFF7CC] border border-[#FFD600]' : 'bg-[#EFEBF5]'
                }`}
              >
                <MedalIcon kind={medal.iconKind} unlocked={medal.unlocked} />
              </span>

              <div className="min-w-0 flex-1 space-y-0.5">
                <div className="flex items-center justify-between gap-2">
                  <h4 className="font-display text-sm font-extrabold text-[#2A1442] leading-snug truncate">
                    {medal.nameEs}
                  </h4>
                  <span
                    className={`text-[11px] font-bold tabular-nums shrink-0 ${
                      medal.unlocked ? 'text-emerald-700' : 'text-[#7E6B94]'
                    }`}
                  >
                    {medal.progressLabel}
                  </span>
                </div>
                <p className="text-xs text-[#594372] leading-relaxed">
                  {medal.descriptionEs}
                </p>
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}

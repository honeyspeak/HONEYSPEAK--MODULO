import type { AcademyProgram } from '../types/groups';

export type BennyAccessoryId =
  | 'party_hat'
  | 'star_shades'
  | 'headphones'
  | 'golden_crown'
  | 'flower_crown'
  | 'super_mask'
  | 'wizard_hat'
  | 'grad_cap';

export type EquippedAccessoryValue = '' | BennyAccessoryId;

export const ALLOWED_ACCESSORY_IDS: readonly BennyAccessoryId[] = [
  'party_hat',
  'star_shades',
  'headphones',
  'golden_crown',
  'flower_crown',
  'super_mask',
  'wizard_hat',
  'grad_cap',
] as const;

export function isValidBennyAccessoryId(value: string): value is BennyAccessoryId {
  return (ALLOWED_ACCESSORY_IDS as readonly string[]).includes(value);
}

export function sanitizeEquippedAccessory(value: unknown): EquippedAccessoryValue {
  if (typeof value !== 'string') return '';
  return isValidBennyAccessoryId(value) ? value : '';
}

export interface RewardLevel {
  level: number;
  nameEs: string;
  nameEn: string;
  minStars: number;
  nextMinStars: number | null;
}

export const REWARD_LEVELS: readonly RewardLevel[] = [
  { level: 1, nameEs: 'Abejita Curiosa', nameEn: 'Curious Bee', minStars: 0, nextMinStars: 15 },
  { level: 2, nameEs: 'Abejita Activa', nameEn: 'Busy Bee', minStars: 15, nextMinStars: 35 },
  { level: 3, nameEs: 'Estrella del Inglés', nameEn: 'English Star', minStars: 35, nextMinStars: 60 },
  { level: 4, nameEs: 'Súper Hablante', nameEn: 'Super Speaker', minStars: 60, nextMinStars: 95 },
  { level: 5, nameEs: 'Campeón de Miel', nameEn: 'Honey Champion', minStars: 95, nextMinStars: 140 },
  { level: 6, nameEs: 'Leyenda Happy English', nameEn: 'Happy English Legend', minStars: 140, nextMinStars: null },
] as const;

export interface UnlockableAccessorySpec {
  id: BennyAccessoryId;
  nameEs: string;
  nameEn: string;
  unlockHintEs: string;
  minStars: number;
  minSessions?: number;
  minBadges?: number;
}

export const BENNY_ACCESSORY_CATALOG: readonly UnlockableAccessorySpec[] = [
  {
    id: 'party_hat',
    nameEs: 'Gorro de Fiesta',
    nameEn: 'Party Hat',
    unlockHintEs: 'Completa juegos o alcanza 10 ★',
    minStars: 10,
    minBadges: 1,
  },
  {
    id: 'star_shades',
    nameEs: 'Lentes Estrella',
    nameEn: 'Star Shades',
    unlockHintEs: 'Completa 1 sesión o alcanza 15 ★',
    minStars: 15,
    minSessions: 1,
  },
  {
    id: 'headphones',
    nameEs: 'Audífonos Pro',
    nameEn: 'Music Headphones',
    unlockHintEs: 'Gana 2 insignias o alcanza 25 ★',
    minStars: 25,
    minBadges: 2,
  },
  {
    id: 'golden_crown',
    nameEs: 'Corona de Miel',
    nameEn: 'Honey Crown',
    unlockHintEs: 'Completa 2 sesiones o alcanza 35 ★',
    minStars: 35,
    minSessions: 2,
  },
  {
    id: 'flower_crown',
    nameEs: 'Corona de Flores',
    nameEn: 'Flower Halo',
    unlockHintEs: 'Completa 3 sesiones o alcanza 50 ★',
    minStars: 50,
    minSessions: 3,
  },
  {
    id: 'super_mask',
    nameEs: 'Antifaz Súper Voz',
    nameEn: 'Super Speaker Mask',
    unlockHintEs: 'Completa 5 sesiones o alcanza 75 ★',
    minStars: 75,
    minSessions: 5,
  },
  {
    id: 'wizard_hat',
    nameEs: 'Sombrero Mágico',
    nameEn: 'Magic Hat',
    unlockHintEs: 'Completa 7 sesiones o alcanza 105 ★',
    minStars: 105,
    minSessions: 7,
  },
  {
    id: 'grad_cap',
    nameEs: 'Birrete Campeón',
    nameEn: 'Champion Cap',
    unlockHintEs: 'Completa 10 sesiones o alcanza 140 ★',
    minStars: 140,
    minSessions: 10,
  },
] as const;

export interface SessionRewardSticker {
  sessionNumber: number;
  titleEn: string;
  titleEs: string;
  accentBg: string;
  accentText: string;
}

const SESSION_STICKERS: Record<number, SessionRewardSticker> = {
  1: { sessionNumber: 1, titleEn: 'First Spark', titleEs: 'Primera Chispa', accentBg: 'bg-[#FFF7CC]', accentText: 'text-[#7A5E00]' },
  2: { sessionNumber: 2, titleEn: 'Routine Hero', titleEs: 'Héroe de Rutina', accentBg: 'bg-[#EDE4F7]', accentText: 'text-[#552882]' },
  3: { sessionNumber: 3, titleEn: 'Style Star', titleEs: 'Estrella de Estilo', accentBg: 'bg-emerald-100', accentText: 'text-emerald-900' },
  4: { sessionNumber: 4, titleEn: 'Weather Watcher', titleEs: 'Explorador del Clima', accentBg: 'bg-sky-100', accentText: 'text-sky-900' },
  5: { sessionNumber: 5, titleEn: 'Family Heart', titleEs: 'Corazón de Familia', accentBg: 'bg-rose-100', accentText: 'text-rose-900' },
  6: { sessionNumber: 6, titleEn: 'House Explorer', titleEs: 'Explorador de Casa', accentBg: 'bg-[#FFF7CC]', accentText: 'text-[#7A5E00]' },
  7: { sessionNumber: 7, titleEn: 'Starry Night', titleEs: 'Estrella Nocturna', accentBg: 'bg-[#EDE4F7]', accentText: 'text-[#552882]' },
  8: { sessionNumber: 8, titleEn: 'Wish Maker', titleEs: 'Creador de Deseos', accentBg: 'bg-amber-100', accentText: 'text-amber-900' },
  9: { sessionNumber: 9, titleEn: 'Gift Giver', titleEs: 'Corazón Generoso', accentBg: 'bg-pink-100', accentText: 'text-pink-900' },
  10: { sessionNumber: 10, titleEn: 'Action Hero', titleEs: 'Héroe en Acción', accentBg: 'bg-teal-100', accentText: 'text-teal-900' },
  11: { sessionNumber: 11, titleEn: 'Future Planner', titleEs: 'Planificador Estrella', accentBg: 'bg-indigo-100', accentText: 'text-indigo-900' },
  12: { sessionNumber: 12, titleEn: 'My Little World Champion', titleEs: 'Campeón de Mi Pequeño Mundo', accentBg: 'bg-[#FFD600]', accentText: 'text-[#2A1442]' },
};

export function getSessionRewardSticker(sessionNumber: number): SessionRewardSticker {
  return (
    SESSION_STICKERS[sessionNumber] ?? {
      sessionNumber,
      titleEn: `Session ${sessionNumber} Star`,
      titleEs: `Estrella Sesión ${sessionNumber}`,
      accentBg: 'bg-[#FFF7CC]',
      accentText: 'text-[#7A5E00]',
    }
  );
}

export function buildSessionChestRewardId(
  program: AcademyProgram,
  moduleNumber: number,
  sessionNumber: number,
): string {
  return `chest_${program}_m${moduleNumber}_s${sessionNumber}`;
}

export function buildPerfectVoiceRewardId(lessonId: string): string {
  const safe = lessonId.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 60);
  return `perfect_${safe}`;
}

export interface EvaluatedAccessory extends UnlockableAccessorySpec {
  unlocked: boolean;
}

export interface MilestoneMedal {
  id: string;
  nameEs: string;
  nameEn: string;
  descriptionEs: string;
  iconKind: 'first_session' | 'games_star' | 'voice_perfect' | 'chest_hunter' | 'half_module' | 'module_master';
  unlocked: boolean;
  progressLabel: string;
}

export interface StudentRewardsSummary {
  totalStars: number;
  levelInfo: RewardLevel;
  levelProgressPercent: number;
  starsToNextLevel: number;
  normalSessionsCompleted: number;
  gamesBadgesCount: number;
  claimedChestsCount: number;
  perfectVoicesCount: number;
  accessories: EvaluatedAccessory[];
  unlockedAccessories: EvaluatedAccessory[];
  nextLockedAccessory: EvaluatedAccessory | null;
  medals: MilestoneMedal[];
  unlockedMedalsCount: number;
}

export function getRewardLevelForStars(totalStars: number): {
  levelInfo: RewardLevel;
  levelProgressPercent: number;
  starsToNextLevel: number;
} {
  let current = REWARD_LEVELS[0];
  for (const lvl of REWARD_LEVELS) {
    if (totalStars >= lvl.minStars) {
      current = lvl;
    }
  }
  if (current.nextMinStars === null) {
    return {
      levelInfo: current,
      levelProgressPercent: 100,
      starsToNextLevel: 0,
    };
  }
  const span = Math.max(1, current.nextMinStars - current.minStars);
  const gainedInLevel = Math.max(0, totalStars - current.minStars);
  const levelProgressPercent = Math.min(100, Math.round((gainedInLevel / span) * 100));
  const starsToNextLevel = Math.max(0, current.nextMinStars - totalStars);
  return {
    levelInfo: current,
    levelProgressPercent,
    starsToNextLevel,
  };
}

export function computeStudentRewardsSummary(params: {
  completedSessionKeys: string[];
  gamesBadges: string[];
  claimedRewardIds: string[];
  totalStars: number;
  hasPerfectSubmission?: boolean;
}): StudentRewardsSummary {
  const { completedSessionKeys, gamesBadges, claimedRewardIds, totalStars, hasPerfectSubmission = false } = params;

  // Count normal-module sessions (m1..m6; m0 is trial)
  const normalSessionsCompleted = completedSessionKeys.filter((k) => /-m[1-9]\d*-s\d+$/.test(k)).length;
  const totalSessionsCompleted = completedSessionKeys.length;
  const effectiveSessions = Math.max(normalSessionsCompleted, totalSessionsCompleted);
  const gamesBadgesCount = gamesBadges.length;
  const claimedChestsCount = claimedRewardIds.filter((id) => id.startsWith('chest_')).length;
  const perfectVoicesCount = claimedRewardIds.filter((id) => id.startsWith('perfect_')).length;

  const { levelInfo, levelProgressPercent, starsToNextLevel } = getRewardLevelForStars(totalStars);

  const accessories: EvaluatedAccessory[] = BENNY_ACCESSORY_CATALOG.map((spec) => {
    const unlockedByStars = totalStars >= spec.minStars;
    const unlockedBySessions =
      typeof spec.minSessions === 'number' && effectiveSessions >= spec.minSessions;
    const unlockedByBadges =
      typeof spec.minBadges === 'number' && gamesBadgesCount >= spec.minBadges;
    return {
      ...spec,
      unlocked: unlockedByStars || unlockedBySessions || unlockedByBadges,
    };
  });

  const unlockedAccessories = accessories.filter((a) => a.unlocked);
  const nextLockedAccessory = accessories.find((a) => !a.unlocked) ?? null;

  const hasPerfectVoice = perfectVoicesCount > 0 || hasPerfectSubmission;

  const medals: MilestoneMedal[] = [
    {
      id: 'first_session',
      nameEs: 'Primera Sesión',
      nameEn: 'First Lesson',
      descriptionEs: 'Completaste tu primera lección normal en HoneySpeak.',
      iconKind: 'first_session',
      unlocked: effectiveSessions >= 1,
      progressLabel: `${Math.min(1, effectiveSessions)}/1 sesión`,
    },
    {
      id: 'games_star',
      nameEs: 'Jugador Estrella',
      nameEn: 'Game Star',
      descriptionEs: 'Ganaste 2 insignias completando los juegos de tus clases.',
      iconKind: 'games_star',
      unlocked: gamesBadgesCount >= 2,
      progressLabel: `${Math.min(2, gamesBadgesCount)}/2 insignias`,
    },
    {
      id: 'chest_hunter',
      nameEs: 'Cazador de Cofres',
      nameEn: 'Chest Explorer',
      descriptionEs: 'Abriste 3 cofres de recompensa al terminar tus sesiones.',
      iconKind: 'chest_hunter',
      unlocked: claimedChestsCount >= 3,
      progressLabel: `${Math.min(3, claimedChestsCount)}/3 cofres`,
    },
    {
      id: 'voice_perfect',
      nameEs: 'Voz Brillante 100%',
      nameEn: 'Perfect Voice',
      descriptionEs: 'Lograste el 100% en todas las frases del reto de hablar.',
      iconKind: 'voice_perfect',
      unlocked: hasPerfectVoice,
      progressLabel: hasPerfectVoice ? '¡Lograda!' : '0/1 perfecto',
    },
    {
      id: 'half_module',
      nameEs: 'Mitad del Módulo',
      nameEn: 'Halfway Hero',
      descriptionEs: 'Completaste 6 misiones del módulo.',
      iconKind: 'half_module',
      unlocked: effectiveSessions >= 6,
      progressLabel: `${Math.min(6, effectiveSessions)}/6 sesiones`,
    },
    {
      id: 'module_master',
      nameEs: 'Campeón del Módulo',
      nameEn: 'Module Master',
      descriptionEs: 'Completaste las 12 misiones completas de tu módulo.',
      iconKind: 'module_master',
      unlocked: effectiveSessions >= 12,
      progressLabel: `${Math.min(12, effectiveSessions)}/12 sesiones`,
    },
  ];

  return {
    totalStars,
    levelInfo,
    levelProgressPercent,
    starsToNextLevel,
    normalSessionsCompleted: effectiveSessions,
    gamesBadgesCount,
    claimedChestsCount,
    perfectVoicesCount,
    accessories,
    unlockedAccessories,
    nextLockedAccessory,
    medals,
    unlockedMedalsCount: medals.filter((m) => m.unlocked).length,
  };
}

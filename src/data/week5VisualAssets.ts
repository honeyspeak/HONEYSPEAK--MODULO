import expW5PartyCover from '../assets/images/exp_w5_party_cover_1796410904549.jpg';
import hbW5MysteryBox from '../assets/images/hb_w5_mystery_box_1796410907827.jpg';
import hbW5WorkshopCover from '../assets/images/hb_w5_workshop_cover_1796410903757.jpg';
import royAvatarLeo from '../assets/images/roy_avatar_leo_1796410907158.jpg';
import royAvatarMia from '../assets/images/roy_avatar_mia_1796410907296.jpg';
import royW5HangoutCover from '../assets/images/roy_w5_hangout_cover_1796410905523.jpg';
import royalBennyAvatar from '../assets/images/royal_benny_1795547910922.jpg';
import type { QuestionVisualType } from '../types/curriculum';

export interface MissionCoverArt {
  src: string;
  alt: string;
  taglineEs: string;
  aspectClass?: string;
}

export const WEEK5_MISSION_COVERS: Record<string, MissionCoverArt> = {
  'presencial-honeybees-m2-w05': {
    src: hbW5WorkshopCover,
    alt: "Benny's Mystery Toy Workshop",
    taglineEs: 'Taller navideño de juguetes misteriosos con Benny',
  },
  'presencial-explorers-m2-w01': {
    src: './illustrations/covers/exp_w01_wearing.svg',
    alt: 'Explorers Outfit Detective characters',
    taglineEs: 'Describe ropa y colores como todo un Outfit Detective',
  },
  'presencial-explorers-m2-w02': {
    src: './illustrations/covers/exp_w02_dream_jobs.svg',
    alt: 'Explorers Dream Jobs challenge',
    taglineEs: 'Descubre profesiones y comparte qué quieres ser de grande',
  },
  'presencial-explorers-m2-w03': {
    src: './illustrations/covers/exp_w03_help_home.svg',
    alt: 'Explorers Home Helper challenge',
    taglineEs: 'Cuenta cómo ayudas en casa con Benny',
  },
  'presencial-explorers-m2-w04': {
    src: './illustrations/covers/exp_w04_wishes.svg',
    alt: 'Explorers My Christmas Wishes',
    taglineEs: 'Comparte tus regalos y actividades navideñas favoritas',
  },
  'presencial-explorers-m2-w05': {
    src: expW5PartyCover,
    alt: 'Benny preparing Our Christmas Party',
    taglineEs: '¡Prepara las estaciones de nuestra fiesta navideña con Benny!',
  },
  'presencial-royals-m2-w01': {
    src: './illustrations/covers/roy_w01_wearing.svg',
    alt: 'Royals Outfit Challenge preteens',
    taglineEs: 'Describe outfits y combinaciones reales con tus amigos',
  },
  'presencial-royals-m2-w02': {
    src: './illustrations/covers/roy_w02_chores.svg',
    alt: 'Royals Daily Chores scenes',
    taglineEs: 'Habla de tus actividades y responsabilidades en casa',
  },
  'presencial-royals-m2-w03': {
    src: './illustrations/covers/roy_w03_plans.svg',
    alt: 'Royals Weekend Planner dual calendars',
    taglineEs: 'Compara calendarios, encuentra un día libre y arma un plan',
  },
  'presencial-royals-m2-w04': {
    src: './illustrations/covers/roy_w04_wishes.svg',
    alt: 'Royals Christmas Wishlist scene',
    taglineEs: 'Expresa lo que quieres y lo que quieres hacer estas fiestas',
  },
  'presencial-royals-m2-w05': {
    src: royW5HangoutCover,
    alt: 'Friends and Royal Benny planning a Christmas hangout',
    taglineEs: 'Planea el Christmas Hangout con tus amigos y Royal Benny',
  },
};

export function getMissionCoverArt(lessonId?: string | null): MissionCoverArt | null {
  if (!lessonId) return null;
  return WEEK5_MISSION_COVERS[lessonId] ?? null;
}

export const HONEYBEES_MYSTERY_BOX_IMG = hbW5MysteryBox;

export const ROYALS_CHAT_AVATARS = {
  mia: {
    name: 'Mia',
    src: royAvatarMia,
    accentClass: 'ring-[#663399]/35',
  },
  emma: {
    name: 'Emma',
    src: './illustrations/avatars/roy_avatar_emma.svg',
    accentClass: 'ring-[#663399]/40',
  },
  leo: {
    name: 'Leo',
    src: royAvatarLeo,
    accentClass: 'ring-[#FFD600]/70',
  },
  sofia: {
    name: 'Sofia',
    src: './illustrations/avatars/roy_avatar_sofia.svg',
    accentClass: 'ring-emerald-400/70',
  },
  mateo: {
    name: 'Mateo',
    src: './illustrations/avatars/roy_avatar_mateo.svg',
    accentClass: 'ring-sky-400/70',
  },
  benny: {
    name: 'Royal Benny',
    src: royalBennyAvatar,
    accentClass: 'ring-[#663399]/40',
  },
} as const;

/**
 * Dynamically maps a student's spoken/selected text (e.g., "Would you like to play video games?")
 * to the exact corresponding holiday/hangout visual card so visuals NEVER contradict the student's choice.
 */
export function detectHolidayActivityVisual(
  text: string | undefined | null,
  fallback: QuestionVisualType,
): { visualType: QuestionVisualType; label: string } {
  const normalized = (text || '').toLowerCase();
  if (/video\s*game|games|gaming|play/.test(normalized) && !/music|guitar/.test(normalized)) {
    return { visualType: 'royals_games', label: 'Play video games' };
  }
  if (/pizza/.test(normalized)) {
    return { visualType: 'royals_pizza', label: 'Eat pizza' };
  }
  if (/music|song|playlist/.test(normalized)) {
    return { visualType: 'royals_music', label: 'Listen to music' };
  }
  if (/guitar/.test(normalized)) {
    return { visualType: 'gift_guitar', label: 'Guitar' };
  }
  if (/cookie|bake/.test(normalized)) {
    return { visualType: 'xmas_cookies', label: 'Make Christmas cookies' };
  }
  if (/tree|decorate/.test(normalized)) {
    return { visualType: 'xmas_tree', label: 'Decorate the tree' };
  }
  if (/wrap/.test(normalized)) {
    return { visualType: 'xmas_wrap_presents', label: 'Wrap presents' };
  }
  if (/exchange|gift/.test(normalized)) {
    return { visualType: 'xmas_exchange_gifts', label: 'Exchange gifts' };
  }
  if (/chocolate|cocoa/.test(normalized)) {
    return { visualType: 'xmas_hot_chocolate', label: 'Drink hot chocolate' };
  }
  if (/movie|film|watch/.test(normalized)) {
    return { visualType: 'xmas_movie', label: 'Watch a Christmas movie' };
  }
  return { visualType: fallback, label: 'Holiday plan' };
}

/**
 * Detects a toy mentioned by a HoneyBees student (e.g., "Is it a robot?") to react dynamically in Ask Benny.
 */
export function detectToyVisual(
  text: string | undefined | null,
): { visualType: QuestionVisualType; label: string } | null {
  const normalized = (text || '').toLowerCase();
  if (/robot/.test(normalized)) return { visualType: 'toy_robot', label: 'Robot' };
  if (/train/.test(normalized)) return { visualType: 'toy_train', label: 'Train' };
  if (/teddy|bear/.test(normalized)) return { visualType: 'toy_teddy_bear', label: 'Teddy bear' };
  if (/ball/.test(normalized)) return { visualType: 'toy_ball', label: 'Ball' };
  if (/car/.test(normalized)) return { visualType: 'toy_car', label: 'Toy car' };
  if (/doll/.test(normalized)) return { visualType: 'toy_doll', label: 'Doll' };
  return null;
}

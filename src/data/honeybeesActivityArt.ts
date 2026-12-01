import type { QuestionVisualType } from '../types/curriculum';

/**
 * Curated storybook watercolor illustrations used strictly inside HoneyBees
 * activities (Live Class + At-Home Review), while preserving HoneyBotMascot
 * as the primary HoneySpeak mascot.
 */
export const HONEYBEES_ACTIVITY_ART = {
  kidHappy: '/assets/aistudio/Imagen_de_ChatGPT_24_nov_2026__15_40_23-7_c3813cb7.png',
  kidSad: '/assets/aistudio/Imagen_de_ChatGPT_24_nov_2026__15_40_24-8_8837f993.png',
  kidAngry: '/assets/aistudio/Imagen_de_ChatGPT_24_nov_2026__15_40_24-9_101f2a44.png',
  kidSleepy: '/assets/aistudio/Imagen_de_ChatGPT_24_nov_2026__15_40_25-10_9a7b679e.png',
  peekabooBox: '/assets/aistudio/Imagen_de_ChatGPT_24_nov_2026__15_40_22-3_40268b6a.png',
  memoryCardBack: '/assets/aistudio/Imagen_de_ChatGPT_24_nov_2026__15_40_22-4_8973b31d.png',
  sillyJoke: '/assets/aistudio/Imagen_de_ChatGPT_24_nov_2026__15_40_21-2_71cf5a2d.png',
  starMedalBadge: '/assets/aistudio/Imagen_de_ChatGPT_24_nov_2026__15_40_23-5_0f67dc0a.png',
  celebrationGoodbye: '/assets/aistudio/Imagen_de_ChatGPT_24_nov_2026__15_40_23-6_031dbf0f.png',
  welcomeWave: '/assets/aistudio/Repaso_de_ropa__I_m_wearing_e7071c6b.png',
} as const;

export interface HoneyBeesKidFeelingArt {
  src: string;
  alt: string;
}

export function getHoneyBeesKidFeelingArt(
  visualType: QuestionVisualType,
): HoneyBeesKidFeelingArt | null {
  switch (visualType) {
    case 'feeling_happy':
      return {
        src: HONEYBEES_ACTIVITY_ART.kidHappy,
        alt: 'Niña sonriendo feliz con los brazos arriba — I am happy',
      };
    case 'feeling_sad':
      return {
        src: HONEYBEES_ACTIVITY_ART.kidSad,
        alt: 'Niña con carita triste y una nubecita azul — I am sad',
      };
    case 'feeling_angry':
      return {
        src: HONEYBEES_ACTIVITY_ART.kidAngry,
        alt: 'Niña cruzando los brazos con cara chistosa de enojo — I am angry',
      };
    case 'feeling_sleepy':
      return {
        src: HONEYBEES_ACTIVITY_ART.kidSleepy,
        alt: 'Niña bostezando con manitas de almohada y una luna — I am sleepy',
      };
    default:
      return null;
  }
}

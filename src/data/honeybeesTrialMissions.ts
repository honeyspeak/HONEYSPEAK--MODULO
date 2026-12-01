import type { QuestionVisualType } from '../types/curriculum';

export interface HoneyBeesPracticedEmotionCard {
  id: 'happy' | 'sad' | 'angry' | 'sleepy';
  labelEn: string;
  labelEs: string;
  phrase: string;
  audioId: string;
  fallbackText: string;
  visualType: QuestionVisualType;
}

export interface HoneyBeesFeaturedUpcomingMission {
  number: string;
  title: string;
  questionEs: string;
  detailEs: string;
  exampleEn: string;
  highlight?: boolean;
}

export interface HoneyBeesRoadmapMission {
  number: string;
  title: string;
  summaryEs: string;
  isTrialMission?: boolean;
}

/**
 * Editable data source for HoneyBees · Clase Muestra ("Mission 01 — I Am (Feelings)")
 * and the 13-mission HoneyBees module preview (ages 4–7).
 */
export const HONEYBEES_TRIAL_TOTAL_MISSIONS = 13;

export const HONEYBEES_MISSION1_PRACTICED_CARDS: HoneyBeesPracticedEmotionCard[] = [
  {
    id: 'happy',
    labelEn: 'Happy',
    labelEs: 'Feliz',
    phrase: 'I am happy.',
    audioId: 'feel_item_happy',
    fallbackText: 'I am happy!',
    visualType: 'feeling_happy',
  },
  {
    id: 'sad',
    labelEn: 'Sad',
    labelEs: 'Triste',
    phrase: 'I am sad.',
    audioId: 'feel_item_sad',
    fallbackText: 'I am sad.',
    visualType: 'feeling_sad',
  },
  {
    id: 'angry',
    labelEn: 'Angry',
    labelEs: 'Enojado',
    phrase: 'I am angry.',
    audioId: 'feel_item_angry',
    fallbackText: 'I am angry!',
    visualType: 'feeling_angry',
  },
  {
    id: 'sleepy',
    labelEn: 'Sleepy',
    labelEs: 'Con sueño',
    phrase: 'I am sleepy.',
    audioId: 'feel_item_sleepy',
    fallbackText: 'I am sleepy.',
    visualType: 'feeling_sleepy',
  },
];

export const HONEYBEES_FEATURED_UPCOMING_MISSIONS: HoneyBeesFeaturedUpcomingMission[] = [
  {
    number: '02',
    title: 'Morning Routines',
    questionEs: '¿Podrá contar qué hace en la mañana en inglés?',
    detailEs: 'Aprenderá a ordenar y decir sus hábitos diarios jugando.',
    exampleEn: 'I brush my teeth!',
    highlight: true,
  },
  {
    number: '03',
    title: 'I Am Wearing',
    questionEs: '¿Podrá describir la ropa y colores que usa hoy?',
    detailEs: 'Aprenderá prendas y colores con juegos de vestir y voz.',
    exampleEn: 'I am wearing a t-shirt!',
  },
  {
    number: '04',
    title: 'Yummy Food & Drinks',
    questionEs: '¿Podrá decir qué comida y bebidas le gustan?',
    detailEs: 'Aprenderá a expresar gustos y pedir agua o snacks.',
    exampleEn: 'I like pizza!',
  },
];

export const HONEYBEES_13_MISSIONS: HoneyBeesRoadmapMission[] = [
  {
    number: '01',
    title: 'I Am (Feelings)',
    summaryEs: 'Expresar cómo se siente hoy (happy, sad, angry, sleepy).',
    isTrialMission: true,
  },
  {
    number: '02',
    title: 'Morning Routines',
    summaryEs: 'Contar su rutina de la mañana en orden.',
  },
  {
    number: '03',
    title: 'I Am Wearing',
    summaryEs: 'Describir ropa y colores.',
  },
  {
    number: '04',
    title: 'Yummy Food & Drinks',
    summaryEs: 'Expresar gustos de comida y bebidas.',
  },
  {
    number: '05',
    title: 'Colors & Numbers',
    summaryEs: 'Contar y describir objetos con colores.',
  },
  {
    number: '06',
    title: 'My Family',
    summaryEs: 'Presentar a mamá, papá y familia.',
  },
  {
    number: '07',
    title: 'Animal Friends',
    summaryEs: 'Nombrar animales y hablar de sus favoritos.',
  },
  {
    number: '08',
    title: 'I Can Jump!',
    summaryEs: 'Decir acciones y cosas que puede hacer.',
  },
  {
    number: '09',
    title: 'My School Bag',
    summaryEs: 'Hablar de útiles y cosas que tiene.',
  },
  {
    number: '10',
    title: 'My Toys & Play',
    summaryEs: 'Compartir sus juguetes y juegos favoritos.',
  },
  {
    number: '11',
    title: 'Weather & Seasons',
    summaryEs: 'Decir cómo está el clima hoy.',
  },
  {
    number: '12',
    title: "Let's Talk!",
    summaryEs: 'Responder preguntas cotidianas con confianza.',
  },
  {
    number: '13',
    title: 'Little Star Showcase',
    summaryEs: 'Celebrar todo lo practicado en un reto final divertido.',
  },
];

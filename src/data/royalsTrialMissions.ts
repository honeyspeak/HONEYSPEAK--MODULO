export interface RoyalsPracticedPhrase {
  text: string;
  audioId: string;
  fallbackText: string;
}

export interface RoyalsPracticedCard {
  id: 'emotions' | 'age' | 'favorites' | 'likes';
  title: string;
  subtitleEs: string;
  phrases: RoyalsPracticedPhrase[];
}

export interface RoyalsFeaturedUpcomingMission {
  number: string;
  title: string;
  questionEs: string;
  detailEs: string;
  exampleEn: string;
  highlight?: boolean;
}

export interface RoyalsRoadmapMission {
  number: string;
  title: string;
  summaryEs: string;
  isTrialMission?: boolean;
}

/**
 * Editable data source for Royals · Clase Muestra ("Mission 01 — This Is Me!")
 * and the 13-mission Royals module preview.
 * Future missions are preview-only and can be edited here at any time.
 */
export const ROYALS_TRIAL_TOTAL_MISSIONS = 13;

export const ROYALS_MISSION1_PRACTICED_CARDS: RoyalsPracticedCard[] = [
  {
    id: 'emotions',
    title: 'My Emotions',
    subtitleEs: 'Expresar emociones.',
    phrases: [
      {
        text: 'I am happy.',
        audioId: 'roy_trial_item_happy',
        fallbackText: 'I am happy!',
      },
    ],
  },
  {
    id: 'age',
    title: 'My Age',
    subtitleEs: 'Decir su edad.',
    phrases: [
      {
        text: 'I am ... years old.',
        audioId: 'fb_sent_age_11',
        fallbackText: 'I am eleven years old.',
      },
    ],
  },
  {
    id: 'favorites',
    title: 'My Favorites',
    subtitleEs: 'Hablar de su comida y animal favoritos.',
    phrases: [
      {
        text: 'My favorite food is...',
        audioId: 'roy_trial_item_fav_pizza',
        fallbackText: 'My favorite food is pizza!',
      },
      {
        text: 'My favorite animal is...',
        audioId: 'roy_trial_item_fav_dog',
        fallbackText: 'My favorite animal is a dog!',
      },
    ],
  },
  {
    id: 'likes',
    title: 'My Likes',
    subtitleEs: 'Expresar gustos y preferencias.',
    phrases: [
      {
        text: 'I like...',
        audioId: 'fb_sent_i_like_pizza',
        fallbackText: 'I like pizza!',
      },
      {
        text: "I don't like...",
        audioId: 'fb_sent_i_dont_like_pizza',
        fallbackText: "I don't like pizza!",
      },
    ],
  },
];

export const ROYALS_FEATURED_UPCOMING_MISSIONS: RoyalsFeaturedUpcomingMission[] = [
  {
    number: '02',
    title: 'My Daily Life',
    questionEs: '¿Podrías contar cómo es tu día en inglés?',
    detailEs: 'Aprenderás a hablar de tus rutinas y horarios.',
    exampleEn: 'I wake up at seven.',
    highlight: true,
  },
  {
    number: '03',
    title: 'Food & Favorites',
    questionEs: '¿Podrías pedir tu comida favorita en inglés?',
    detailEs: 'Aprenderás a expresar preferencias y pedir alimentos.',
    exampleEn: 'Can I have some water, please?',
  },
  {
    number: '04',
    title: 'My Free Time',
    questionEs: '¿Podrías hablar de tus pasatiempos en inglés?',
    detailEs: 'Aprenderás a expresar tus actividades favoritas.',
    exampleEn: 'I like playing soccer.',
  },
];

export const ROYALS_13_MISSIONS: RoyalsRoadmapMission[] = [
  {
    number: '01',
    title: 'This Is Me!',
    summaryEs: 'Presentarse y expresar gustos.',
    isTrialMission: true,
  },
  {
    number: '02',
    title: 'My Daily Life',
    summaryEs: 'Hablar de rutinas y horarios.',
  },
  {
    number: '03',
    title: 'Food & Favorites',
    summaryEs: 'Pedir alimentos y bebidas.',
  },
  {
    number: '04',
    title: 'My Free Time',
    summaryEs: 'Hablar de pasatiempos.',
  },
  {
    number: '05',
    title: 'My Super Skills',
    summaryEs: 'Expresar habilidades.',
  },
  {
    number: '06',
    title: 'My People',
    summaryEs: 'Describir amigos y familiares.',
  },
  {
    number: '07',
    title: 'My World',
    summaryEs: 'Describir lugares y ubicar objetos.',
  },
  {
    number: '08',
    title: "Let's Go!",
    summaryEs: 'Invitar y proponer actividades.',
  },
  {
    number: '09',
    title: 'Shopping Mission',
    summaryEs: 'Realizar compras sencillas.',
  },
  {
    number: '10',
    title: 'My Dream Job',
    summaryEs: 'Hablar de profesiones y aspiraciones.',
  },
  {
    number: '11',
    title: 'Real Life Mission',
    summaryEs: 'Resolver situaciones cotidianas.',
  },
  {
    number: '12',
    title: "Let's Talk!",
    summaryEs: 'Participar en pequeñas conversaciones.',
  },
  {
    number: '13',
    title: 'Final Speaker Challenge',
    summaryEs: 'Integrar lo aprendido en un reto comunicativo final.',
  },
];

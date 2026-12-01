import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Clock,
  Crown,
  Eye,
  EyeOff,
  Gift,
  HelpCircle,
  Maximize2,
  Minimize2,
  Presentation,
  RotateCcw,
  Shuffle,
  Sparkles,
  Star,
  ThumbsDown,
  ThumbsUp,
  UserCheck,
  Volume2,
} from 'lucide-react';
import { audioPlayer } from '../services/audioPlayer';
import type { QuestionVisualType } from '../types/curriculum';
import type { AcademyProgram } from '../types/groups';
import { HoneyBeesLiveClassStage } from './HoneyBeesLiveClassStage';
import { HoneyBotMascot } from './HoneyBotMascot';
import { QuestionVisualCard } from './QuestionVisualCard';

type LiveActivityId = 'flashcards' | 'mystery' | 'wheel' | 'this_or_that' | 'vip_card';

interface LiveActivityMeta {
  id: LiveActivityId;
  step: number;
  shortTitle: string;
  title: string;
  durationMin: number;
  teacherTipEs: string;
}

const LIVE_ACTIVITIES: LiveActivityMeta[] = [
  {
    id: 'flashcards',
    step: 1,
    shortTitle: '1. Say It & Wave',
    title: 'Say It & Wave! · Preguntas y Respuestas desde 0',
    durationMin: 7,
    teacherTipEs:
      'Modela primero la PREGUNTA y luego la RESPUESTA en coro: “How are you?” → “I am happy!”, “Do you like…?” → “Yes, I like… / No, I don’t like…”.',
  },
  {
    id: 'mystery',
    step: 2,
    shortTitle: '2. Mystery Box',
    title: 'Mystery Box · ¿Qué pregunta sale de la caja?',
    durationMin: 8,
    teacherTipEs:
      'Cada alumno elige un número del 1 al 6 en inglés (“Number three!”). Al abrirla, tú lees la pregunta y el alumno responde con la mímica.',
  },
  {
    id: 'wheel',
    step: 3,
    shortTitle: '3. Spin the Wheel',
    title: 'Spin the Wheel! · Ruleta Pregunta + Respuesta',
    durationMin: 9,
    teacherTipEs:
      'Gira la ruleta por turnos. Toca “Escuchar pregunta” para que identifiquen qué se les pregunta y “Escuchar respuesta” si necesitan apoyo.',
  },
  {
    id: 'this_or_that',
    step: 4,
    shortTitle: '4. This or That?',
    title: 'This or That? · I like / I don’t like en cámara',
    durationMin: 7,
    teacherTipEs:
      'Muestran 1 dedo (opción 1) o 2 dedos (opción 2) y dicen “I like ___!” (y los más animados agregan “I don’t like ___!”).',
  },
  {
    id: 'vip_card',
    step: 5,
    shortTitle: '5. VIP Profile',
    title: 'Royals VIP Card · Escribe lo que les gusta',
    durationMin: 9,
    teacherTipEs:
      'Arma la tarjeta VIP de cada alumno en vivo: ahora puedes escribir libremente lo que SÍ les gusta, lo que NO les gusta y su animal favorito.',
  },
];

// ============================================================================
// Activity 1 Data: Interactive Q&A Presentation Slides (5 slides)
// ============================================================================
const AGE_OPTIONS = [
  { num: 8, word: 'eight' },
  { num: 9, word: 'nine' },
  { num: 10, word: 'ten' },
  { num: 11, word: 'eleven' },
  { num: 12, word: 'twelve' },
  { num: 13, word: 'thirteen' },
];

const MOOD_CARDS: Array<{
  id: string;
  label: string;
  sentence: string;
  visualType: QuestionVisualType;
}> = [
  { id: 'happy', label: 'Happy', sentence: 'I am happy!', visualType: 'feeling_happy' },
  { id: 'sad', label: 'Sad', sentence: 'I am sad.', visualType: 'feeling_sad' },
  { id: 'angry', label: 'Angry', sentence: 'I am angry!', visualType: 'feeling_angry' },
  { id: 'sleepy', label: 'Sleepy', sentence: 'I am sleepy.', visualType: 'feeling_sleepy' },
];

const DO_YOU_LIKE_ITEMS: Array<{
  id: string;
  label: string;
  noun: string;
  question: string;
  yesSentence: string;
  noSentence: string;
  visualType: QuestionVisualType;
}> = [
  {
    id: 'pizza',
    label: 'Pizza',
    noun: 'pizza',
    question: 'Do you like pizza?',
    yesSentence: 'Yes, I like pizza!',
    noSentence: "No, I don't like pizza.",
    visualType: 'royals_pizza',
  },
  {
    id: 'music',
    label: 'Music',
    noun: 'music',
    question: 'Do you like music?',
    yesSentence: 'Yes, I like music!',
    noSentence: "No, I don't like music.",
    visualType: 'royals_music',
  },
  {
    id: 'soccer',
    label: 'Soccer',
    noun: 'soccer',
    question: 'Do you like soccer?',
    yesSentence: 'Yes, I like soccer!',
    noSentence: "No, I don't like soccer.",
    visualType: 'royals_soccer',
  },
  {
    id: 'games',
    label: 'Video games',
    noun: 'video games',
    question: 'Do you like video games?',
    yesSentence: 'Yes, I like video games!',
    noSentence: "No, I don't like video games.",
    visualType: 'royals_games',
  },
  {
    id: 'dogs',
    label: 'Dogs',
    noun: 'dogs',
    question: 'Do you like dogs?',
    yesSentence: 'Yes, I like dogs!',
    noSentence: "No, I don't like dogs.",
    visualType: 'royals_dog',
  },
  {
    id: 'cats',
    label: 'Cats',
    noun: 'cats',
    question: 'Do you like cats?',
    yesSentence: 'Yes, I like cats!',
    noSentence: "No, I don't like cats.",
    visualType: 'royals_cat',
  },
];

const FAVORITE_CARDS: Array<{
  id: string;
  question: string;
  label: string;
  sentence: string;
  visualType: QuestionVisualType;
}> = [
  {
    id: 'fav_pizza',
    question: 'What is your favorite food?',
    label: 'Favorite food: Pizza',
    sentence: 'My favorite food is pizza!',
    visualType: 'royals_pizza',
  },
  {
    id: 'fav_fruit',
    question: 'What is your favorite food?',
    label: 'Favorite food: Tacos / Fruit',
    sentence: 'My favorite food is tacos!',
    visualType: 'food',
  },
  {
    id: 'fav_dog',
    question: 'What is your favorite animal?',
    label: 'Favorite animal: Dog',
    sentence: 'My favorite animal is a dog!',
    visualType: 'royals_dog',
  },
  {
    id: 'fav_cat',
    question: 'What is your favorite animal?',
    label: 'Favorite animal: Cat',
    sentence: 'My favorite animal is a cat!',
    visualType: 'royals_cat',
  },
];

// ============================================================================
// Activity 2 Data: Mystery Box (with explicit Q & A)
// ============================================================================
interface MysteryBoxItem {
  id: string;
  title: string;
  questionEn: string;
  sentence: string;
  altSentence?: string;
  actionEs: string;
  visualType: QuestionVisualType;
  bonus?: boolean;
}

const MYSTERY_BASE_ITEMS: MysteryBoxItem[] = [
  {
    id: 'mb_happy',
    title: 'Big Smile!',
    questionEn: 'How are you today?',
    sentence: 'I am happy!',
    actionEs: 'Sonrisa gigante a la cámara y responder “I am happy!”',
    visualType: 'feeling_happy',
    bonus: true,
  },
  {
    id: 'mb_food',
    title: 'Favorite Food!',
    questionEn: 'What is your favorite food?',
    sentence: 'My favorite food is pizza!',
    actionEs: 'Decir su comida favorita con “My favorite food is ___!”',
    visualType: 'royals_pizza',
  },
  {
    id: 'mb_dog',
    title: 'Favorite Animal!',
    questionEn: 'What is your favorite animal?',
    sentence: 'My favorite animal is a dog!',
    actionEs: 'Decir su animal favorito con “My favorite animal is a ___!”',
    visualType: 'royals_dog',
  },
  {
    id: 'mb_cat',
    title: 'Do you like cats?',
    questionEn: 'Do you like cats?',
    sentence: 'Yes, I like cats!',
    altSentence: "No, I don't like cats.",
    actionEs: 'Pulgar arriba (“Yes, I like cats!”) o pulgar abajo (“No, I don’t like cats.”)',
    visualType: 'royals_cat',
  },
  {
    id: 'mb_music',
    title: 'Do you like music?',
    questionEn: 'Do you like music?',
    sentence: 'Yes, I like music!',
    altSentence: "No, I don't like music.",
    actionEs: 'Responder la pregunta en voz alta con “Yes, I like…” o “No, I don’t like…”',
    visualType: 'royals_music',
  },
  {
    id: 'mb_games',
    title: 'Level Up!',
    questionEn: 'Do you like video games?',
    sentence: 'Yes, I like video games!',
    altSentence: "No, I don't like video games.",
    actionEs: 'Mímica de control y responder “Yes, I like…” o “No, I don’t like…”',
    visualType: 'royals_games',
  },
];

function shuffleArray<T>(items: T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

// ============================================================================
// Activity 3 Data: Spin the Wheel (Question + Answer Model)
// ============================================================================
interface WheelSegment {
  id: string;
  shortLabel: string;
  promptEn: string;
  exampleEn: string;
  altExampleEn?: string;
  tipEs: string;
  color: string;
  textColor: string;
  visualType: QuestionVisualType;
}

const WHEEL_SEGMENTS: WheelSegment[] = [
  {
    id: 'w_mood',
    shortLabel: 'How are you?',
    promptEn: 'How are you today?',
    exampleEn: 'I am happy!',
    tipEs: 'Responde cómo se siente hoy: “I am happy / sad / sleepy / good!”.',
    color: '#EC4899',
    textColor: '#FFFFFF',
    visualType: 'feeling_happy',
  },
  {
    id: 'w_age',
    shortLabel: 'How old?',
    promptEn: 'How old are you?',
    exampleEn: 'I am eleven years old.',
    tipEs: 'Muestra su edad con los dedos y dice “I am ___ years old”.',
    color: '#FFD600',
    textColor: '#2A1442',
    visualType: 'royals_greeting',
  },
  {
    id: 'w_food',
    shortLabel: 'Fav food',
    promptEn: 'What is your favorite food?',
    exampleEn: 'My favorite food is pizza!',
    tipEs: 'Responde “My favorite food is ___!” con su comida real.',
    color: '#F59E0B',
    textColor: '#2A1442',
    visualType: 'royals_pizza',
  },
  {
    id: 'w_animal',
    shortLabel: 'Fav animal',
    promptEn: 'What is your favorite animal?',
    exampleEn: 'My favorite animal is a dog!',
    tipEs: 'Responde “My favorite animal is a ___!” (dog, cat, lion, dolphin…).',
    color: '#10B981',
    textColor: '#FFFFFF',
    visualType: 'royals_dog',
  },
  {
    id: 'w_like_pizza',
    shortLabel: 'Like pizza?',
    promptEn: 'Do you like pizza?',
    exampleEn: 'Yes, I like pizza!',
    altExampleEn: "No, I don't like pizza.",
    tipEs: 'Practica identificar la pregunta “Do you like…?” y responder Sí o No.',
    color: '#663399',
    textColor: '#FFFFFF',
    visualType: 'royals_pizza',
  },
  {
    id: 'w_like_cats',
    shortLabel: 'Like cats?',
    promptEn: 'Do you like cats?',
    exampleEn: 'Yes, I like cats!',
    altExampleEn: "No, I don't like cats.",
    tipEs: 'Pulgar arriba (“Yes, I like cats!”) o pulgar abajo (“No, I don’t like cats.”).',
    color: '#0EA5E9',
    textColor: '#FFFFFF',
    visualType: 'royals_cat',
  },
  {
    id: 'w_like_games',
    shortLabel: 'Like games?',
    promptEn: 'Do you like video games?',
    exampleEn: 'Yes, I like video games!',
    altExampleEn: "No, I don't like video games.",
    tipEs: 'Responde “Yes, I like video games!” o “No, I don’t like video games.”',
    color: '#8B5CF6',
    textColor: '#FFFFFF',
    visualType: 'royals_games',
  },
  {
    id: 'w_star',
    shortLabel: '2 Phrases!',
    promptEn: 'SUPERSTAR! Say 2 phrases!',
    exampleEn: 'I am happy! My favorite animal is a dog!',
    tipEs: 'Reto doble: dice cómo está hoy y su comida o animal favorito.',
    color: '#2A1442',
    textColor: '#FFD600',
    visualType: 'feeling_happy',
  },
];

function polarToCartesian(cx: number, cy: number, r: number, angleDeg: number) {
  const rad = ((angleDeg - 90) * Math.PI) / 180;
  return {
    x: cx + r * Math.cos(rad),
    y: cy + r * Math.sin(rad),
  };
}

function describeWedge(cx: number, cy: number, r: number, startAngle: number, endAngle: number) {
  const start = polarToCartesian(cx, cy, r, endAngle);
  const end = polarToCartesian(cx, cy, r, startAngle);
  const largeArc = endAngle - startAngle <= 180 ? '0' : '1';
  return `M ${cx} ${cy} L ${start.x} ${start.y} A ${r} ${r} 0 ${largeArc} 0 ${end.x} ${end.y} Z`;
}

// ============================================================================
// Activity 4 Data: This or That? Live Vote
// ============================================================================
interface ThisOrThatRound {
  id: string;
  questionEn: string;
  left: {
    label: string;
    sentence: string;
    visualType: QuestionVisualType;
  };
  right: {
    label: string;
    sentence: string;
    visualType: QuestionVisualType;
  };
}

const THIS_OR_THAT_ROUNDS: ThisOrThatRound[] = [
  {
    id: 'tot_happy',
    questionEn: 'How are you today? Say: I am...',
    left: { label: 'Happy', sentence: 'I am happy!', visualType: 'feeling_happy' },
    right: { label: 'Sleepy', sentence: 'I am sleepy!', visualType: 'feeling_sleepy' },
  },
  {
    id: 'tot_animals',
    questionEn: 'What is your favorite animal? Dog or Cat?',
    left: {
      label: 'Dogs',
      sentence: "I like dogs! I don't like cats.",
      visualType: 'royals_dog',
    },
    right: {
      label: 'Cats',
      sentence: "I like cats! I don't like dogs.",
      visualType: 'royals_cat',
    },
  },
  {
    id: 'tot_food',
    questionEn: 'What is your favorite food? Pizza or Fruit?',
    left: {
      label: 'Pizza',
      sentence: 'My favorite food is pizza! I like pizza!',
      visualType: 'royals_pizza',
    },
    right: {
      label: 'Apples & Fruit',
      sentence: 'My favorite food is fruit! I like apples!',
      visualType: 'food',
    },
  },
  {
    id: 'tot_hobbies',
    questionEn: 'Do you like music or video games?',
    left: {
      label: 'Music',
      sentence: 'I like music!',
      visualType: 'royals_music',
    },
    right: {
      label: 'Video Games',
      sentence: 'I like video games!',
      visualType: 'royals_games',
    },
  },
  {
    id: 'tot_soccer',
    questionEn: 'Do you like soccer or pizza party?',
    left: { label: 'Soccer', sentence: 'I like soccer!', visualType: 'royals_soccer' },
    right: { label: 'Pizza Party', sentence: 'I like pizza!', visualType: 'royals_pizza' },
  },
];

// ============================================================================
// Activity 5 Data: VIP Profile Card Builder (with custom free-text likes!)
// ============================================================================
const VIP_LIKE_PRESETS: Array<{
  id: string;
  label: string;
  visualType: QuestionVisualType;
}> = [
  { id: 'pizza', label: 'pizza', visualType: 'royals_pizza' },
  { id: 'music', label: 'music', visualType: 'royals_music' },
  { id: 'soccer', label: 'soccer', visualType: 'royals_soccer' },
  { id: 'video games', label: 'video games', visualType: 'royals_games' },
  { id: 'dogs', label: 'dogs', visualType: 'royals_dog' },
  { id: 'cats', label: 'cats', visualType: 'royals_cat' },
];

const VIP_ANIMAL_PRESETS = ['dog', 'cat', 'lion', 'dolphin', 'horse', 'panda'];
const VIP_MOODS = ['happy', 'good', 'great', 'excited', 'sleepy'] as const;

interface TeacherLiveClassTabProps {
  isPrimaryAdmin?: boolean;
  allowedPrograms?: AcademyProgram[];
}

export function TeacherLiveClassTab({
  isPrimaryAdmin = false,
  allowedPrograms,
}: TeacherLiveClassTabProps = {}) {
  const canShowHoneyBees =
    isPrimaryAdmin ||
    !allowedPrograms ||
    allowedPrograms.length === 0 ||
    allowedPrograms.includes('honeybees') ||
    !allowedPrograms.includes('royals');
  const canShowRoyals =
    isPrimaryAdmin ||
    !allowedPrograms ||
    allowedPrograms.length === 0 ||
    allowedPrograms.includes('royals') ||
    !allowedPrograms.includes('honeybees');

  const [selectedProgram, setSelectedProgram] = useState<'honeybees' | 'royals'>(
    canShowHoneyBees ? 'honeybees' : 'royals',
  );
  const [activeActivity, setActiveActivity] = useState<LiveActivityId>('flashcards');
  const [projectionMode, setProjectionMode] = useState(false);
  const [showTeacherTip, setShowTeacherTip] = useState(true);
  const [speakingText, setSpeakingText] = useState<string | null>(null);

  useEffect(() => {
    if (selectedProgram === 'honeybees' && !canShowHoneyBees && canShowRoyals) {
      setSelectedProgram('royals');
    } else if (selectedProgram === 'royals' && !canShowRoyals && canShowHoneyBees) {
      setSelectedProgram('honeybees');
    }
  }, [selectedProgram, canShowHoneyBees, canShowRoyals]);

  // Activity 1: Flashcard state (5 slides: 0..4)
  const [flashSlide, setFlashSlide] = useState(0);
  const [selectedAge, setSelectedAge] = useState(11);
  const [likeToggleMode, setLikeToggleMode] = useState<'like' | 'dont_like'>('like');

  // Activity 2: Mystery Box state
  const [mysteryBoxes, setMysteryBoxes] = useState<MysteryBoxItem[]>(() => MYSTERY_BASE_ITEMS);
  const [openedBoxes, setOpenedBoxes] = useState<Record<string, boolean>>({});
  const [activeMysteryId, setActiveMysteryId] = useState<string | null>(null);

  // Activity 3: Wheel state
  const [wheelRotation, setWheelRotation] = useState(0);
  const [wheelSpinning, setWheelSpinning] = useState(false);
  const [selectedSegment, setSelectedSegment] = useState<WheelSegment | null>(null);
  const wheelTimerRef = useRef<number | null>(null);

  // Activity 4: This or That state
  const [totIndex, setTotIndex] = useState(0);
  const [votesByRound, setVotesByRound] = useState<Record<string, { left: number; right: number }>>(
    {},
  );

  // Activity 5: VIP Card state (customizable free-text!)
  const [vipName, setVipName] = useState('Sofía');
  const [vipAge, setVipAge] = useState(11);
  const [vipMood, setVipMood] = useState<(typeof VIP_MOODS)[number]>('happy');
  const [vipLikeText, setVipLikeText] = useState('pizza');
  const [vipDontLikeText, setVipDontLikeText] = useState('');
  const [vipAnimalText, setVipAnimalText] = useState('dog');
  const [vipCelebrated, setVipCelebrated] = useState(false);

  const currentMeta = useMemo(
    () => LIVE_ACTIVITIES.find((a) => a.id === activeActivity) ?? LIVE_ACTIVITIES[0],
    [activeActivity],
  );

  useEffect(() => {
    return () => {
      audioPlayer.stop();
      if (wheelTimerRef.current) {
        window.clearTimeout(wheelTimerRef.current);
      }
    };
  }, []);

  const speakPhrase = async (text: string) => {
    audioPlayer.unlock();
    setSpeakingText(text);
    await audioPlayer.playClip(`live_${text.toLowerCase().replace(/[^a-z0-9]/g, '_')}`, text);
    setSpeakingText((curr) => (curr === text ? null : curr));
  };

  const handleSelectActivity = (id: LiveActivityId) => {
    audioPlayer.stop();
    setSpeakingText(null);
    setActiveActivity(id);
  };

  // Activity 2 handlers
  const handleOpenMysteryBox = (item: MysteryBoxItem) => {
    audioPlayer.unlock();
    const alreadyOpen = Boolean(openedBoxes[item.id]);
    setOpenedBoxes((prev) => ({ ...prev, [item.id]: true }));
    setActiveMysteryId(item.id);
    if (!alreadyOpen) {
      audioPlayer.playChime(item.bonus ? 'celebrate' : 'success');
    }
    void speakPhrase(item.questionEn);
  };

  const handleShuffleBoxes = () => {
    audioPlayer.stop();
    setMysteryBoxes(shuffleArray(MYSTERY_BASE_ITEMS));
    setOpenedBoxes({});
    setActiveMysteryId(null);
  };

  // Activity 3 handlers
  const handleSpinWheel = () => {
    if (wheelSpinning) return;
    audioPlayer.unlock();
    audioPlayer.stop();
    audioPlayer.playChime('start');

    const segCount = WHEEL_SEGMENTS.length;
    const sliceDeg = 360 / segCount;
    const pickedIndex = Math.floor(Math.random() * segCount);
    const targetSegmentCenter = pickedIndex * sliceDeg + sliceDeg / 2;
    const normalizedCurrent = ((wheelRotation % 360) + 360) % 360;
    const targetMod = (360 - targetSegmentCenter + 360) % 360;
    const delta = (targetMod - normalizedCurrent + 360) % 360;
    const extraSpins = 4 * 360;
    const nextRotation = wheelRotation + extraSpins + delta;

    setWheelSpinning(true);
    setWheelRotation(nextRotation);

    if (wheelTimerRef.current) {
      window.clearTimeout(wheelTimerRef.current);
    }
    wheelTimerRef.current = window.setTimeout(() => {
      const winner = WHEEL_SEGMENTS[pickedIndex];
      setWheelSpinning(false);
      setSelectedSegment(winner);
      audioPlayer.playChime('celebrate');
    }, 3100);
  };

  // Activity 4 handlers
  const currentTot = THIS_OR_THAT_ROUNDS[totIndex] ?? THIS_OR_THAT_ROUNDS[0];
  const currentTotVotes = votesByRound[currentTot.id] ?? { left: 0, right: 0 };
  const totalTotVotes = currentTotVotes.left + currentTotVotes.right;

  const handleVote = (side: 'left' | 'right') => {
    audioPlayer.unlock();
    audioPlayer.playChime('success');
    setVotesByRound((prev) => {
      const curr = prev[currentTot.id] ?? { left: 0, right: 0 };
      return {
        ...prev,
        [currentTot.id]: {
          ...curr,
          [side]: curr[side] + 1,
        },
      };
    });
  };

  const handleResetTotRound = () => {
    setVotesByRound((prev) => ({
      ...prev,
      [currentTot.id]: { left: 0, right: 0 },
    }));
  };

  // Activity 5 helpers
  const matchedVipVisual = useMemo<QuestionVisualType>(() => {
    const cleanLike = vipLikeText.trim().toLowerCase();
    const preset = VIP_LIKE_PRESETS.find((p) => cleanLike.includes(p.id));
    if (preset) return preset.visualType;
    const cleanAnimal = vipAnimalText.trim().toLowerCase();
    if (cleanAnimal.includes('dog')) return 'royals_dog';
    if (cleanAnimal.includes('cat')) return 'royals_cat';
    return 'feeling_happy';
  }, [vipLikeText, vipAnimalText]);

  const displayVipName = vipName.trim() || 'Alex';
  const cleanLike = vipLikeText.trim() || 'pizza';
  const cleanDontLike = vipDontLikeText.trim();
  const cleanAnimal = vipAnimalText.trim();

  const vipSentences = [
    `Hello! My name is ${displayVipName}. I am ${vipAge} years old.`,
    `I am ${vipMood} today!`,
    `I like ${cleanLike}!`,
    ...(cleanDontLike ? [`I don't like ${cleanDontLike}.`] : []),
    ...(cleanAnimal ? [`My favorite animal is a ${cleanAnimal}!`] : []),
  ];

  const handleSpeakVipCard = async () => {
    const fullIntro = vipSentences.join(' ');
    await speakPhrase(fullIntro);
  };

  const handleApplauseVip = () => {
    audioPlayer.unlock();
    audioPlayer.playChime('celebrate');
    setVipCelebrated(true);
    window.setTimeout(() => setVipCelebrated(false), 2400);
  };

  const handleNextStudentVip = () => {
    audioPlayer.stop();
    setVipName('');
    setVipLikeText('');
    setVipDontLikeText('');
    setVipAnimalText('');
    setVipMood('happy');
    setVipCelebrated(false);
  };

  const activeMysteryItem =
    mysteryBoxes.find((item) => item.id === activeMysteryId) ?? null;

  const containerClass = projectionMode
    ? 'fixed inset-0 z-50 bg-[#FDFBF7] overflow-y-auto p-4 sm:p-6'
    : 'space-y-5';

  const toggleProjection = () => {
    setProjectionMode((prev) => {
      const next = !prev;
      if (next) setShowTeacherTip(false);
      return next;
    });
  };

  return (
    <div className={containerClass}>
      <div className={projectionMode ? 'max-w-5xl mx-auto space-y-4' : 'space-y-4'}>
        {/* Live Class Program Switcher (HoneyBees vs Royals) */}
        {!projectionMode && canShowHoneyBees && canShowRoyals && (
          <div className="flex flex-wrap items-center justify-between gap-3 bg-white rounded-2xl border border-[#663399]/14 px-4 py-3 shadow-xs">
            <p className="text-xs font-bold text-[#594372]">
              Elige qué Clase Muestra en Vivo vas a presentar hoy:
            </p>
            <div
              className="inline-flex items-center gap-1.5 p-1 bg-[#F2ECF8] rounded-xl"
              role="tablist"
              aria-label="Programa de clase en vivo"
            >
              <button
                type="button"
                role="tab"
                aria-selected={selectedProgram === 'honeybees'}
                onClick={() => {
                  audioPlayer.stop();
                  setSelectedProgram('honeybees');
                }}
                className={`min-h-[38px] px-4 py-1.5 rounded-lg font-display text-xs sm:text-sm font-extrabold transition-colors whitespace-nowrap ${
                  selectedProgram === 'honeybees'
                    ? 'bg-[#FFD600] text-[#2A1442] shadow-xs'
                    : 'text-[#594372] hover:text-[#2A1442]'
                }`}
              >
                HoneyBees (4–7 años) · My Feelings
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={selectedProgram === 'royals'}
                onClick={() => {
                  audioPlayer.stop();
                  setSelectedProgram('royals');
                }}
                className={`min-h-[38px] px-4 py-1.5 rounded-lg font-display text-xs sm:text-sm font-extrabold transition-colors whitespace-nowrap ${
                  selectedProgram === 'royals'
                    ? 'bg-[#663399] text-white shadow-xs'
                    : 'text-[#594372] hover:text-[#2A1442]'
                }`}
              >
                Royals (8–13 años) · This Is Me!
              </button>
            </div>
          </div>
        )}

        {selectedProgram === 'honeybees' ? (
          <HoneyBeesLiveClassStage
            isPrimaryAdmin={isPrimaryAdmin}
            projectionMode={projectionMode}
            showTeacherTip={showTeacherTip}
            onToggleProjection={toggleProjection}
            onToggleTeacherTip={() => setShowTeacherTip((prev) => !prev)}
          />
        ) : (
          <>
        {/* Top Live-Class Header & Pacing Bar */}
        <div className="bg-white rounded-3xl border border-[#663399]/16 p-4 sm:p-5 shadow-sm space-y-3.5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="space-y-0.5 min-w-0">
              <div className="flex flex-wrap items-center gap-2 text-xs font-bold text-[#663399]">
                <Presentation className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>Clase en Vivo · Royals (8–13 años · desde 0)</span>
                <span aria-hidden="true">·</span>
                <span className="inline-flex items-center gap-1 text-[#594372] tabular-nums">
                  <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                  40 min online
                </span>
              </div>
              <h2 className="font-display text-xl sm:text-2xl font-extrabold text-[#2A1442] text-balance">
                This Is Me! — Emociones, Favoritos & I like / I don&apos;t like
              </h2>
              {!projectionMode && (
                <p className="text-xs text-[#594372]">
                  Actividades en vivo para Zoom/Meet enfocadas en escuchar la pregunta y responder en voz alta.
                </p>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setShowTeacherTip((prev) => !prev)}
                className="min-h-[42px] px-3.5 py-2 rounded-xl bg-[#FAF5FF] hover:bg-[#EFE4FA] text-[#663399] text-xs font-bold inline-flex items-center gap-1.5 whitespace-nowrap transition-colors"
              >
                {showTeacherTip ? (
                  <>
                    <EyeOff className="w-4 h-4" aria-hidden="true" />
                    Ocultar guía
                  </>
                ) : (
                  <>
                    <Eye className="w-4 h-4" aria-hidden="true" />
                    Ver guía
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={() => {
                  setProjectionMode((prev) => {
                    const next = !prev;
                    if (next) setShowTeacherTip(false);
                    return next;
                  });
                }}
                className="min-h-[42px] px-4 py-2 rounded-xl bg-[#663399] hover:bg-[#552882] text-white font-display text-xs sm:text-sm font-bold inline-flex items-center gap-1.5 whitespace-nowrap transition-colors"
              >
                {projectionMode ? (
                  <>
                    <Minimize2 className="w-4 h-4 text-[#FFD600]" aria-hidden="true" />
                    Salir de proyección
                  </>
                ) : (
                  <>
                    <Maximize2 className="w-4 h-4 text-[#FFD600]" aria-hidden="true" />
                    Pantalla completa (Zoom)
                  </>
                )}
              </button>
            </div>
          </div>

          {/* 5 Live Activity Switcher Buttons */}
          <div
            className="grid grid-cols-2 sm:grid-cols-5 gap-2"
            role="tablist"
            aria-label="Actividades en vivo de la clase muestra Royals"
          >
            {LIVE_ACTIVITIES.map((act) => {
              const isSelected = act.id === activeActivity;
              return (
                <button
                  key={act.id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => handleSelectActivity(act.id)}
                  className={`min-h-[48px] px-3 py-2 rounded-2xl text-left transition-all flex flex-col justify-center ${
                    isSelected
                      ? 'bg-[#FFD600] text-[#2A1442] shadow-xs ring-2 ring-[#2A1442]/10'
                      : 'bg-[#F5F0FA] hover:bg-[#EDE4F7] text-[#4A3363]'
                  }`}
                >
                  <span className="font-display text-xs sm:text-sm font-extrabold truncate">
                    {act.shortTitle}
                  </span>
                  <span className="text-[11px] font-semibold opacity-80 tabular-nums">
                    {act.durationMin} min
                  </span>
                </button>
              );
            })}
          </div>

          {/* Optional Teacher Cue (hideable in 1 click for clean Zoom screen-share) */}
          {showTeacherTip && (
            <div className="rounded-2xl bg-[#FFFDF2] border border-[#FFD600]/70 px-4 py-2.5 text-xs text-[#3C2456] flex items-start gap-2.5">
              <Sparkles className="w-4 h-4 text-[#663399] shrink-0 mt-0.5" aria-hidden="true" />
              <p>
                <strong className="text-[#2A1442]">Guía para Miss ({currentMeta.durationMin} min):</strong>{' '}
                {currentMeta.teacherTipEs}
              </p>
            </div>
          )}
        </div>

        {/* ==================================================================== */}
        {/* MAIN INTERACTIVE STAGE                                               */}
        {/* ==================================================================== */}
        <div className="bg-white rounded-3xl border border-[#663399]/16 p-5 sm:p-7 shadow-sm">
          {/* ACTIVITY 1: SAY IT & WAVE (5 Q&A SLIDES) */}
          {activeActivity === 'flashcards' && (
            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="text-xs font-bold text-[#663399] tabular-nums">
                    Paso {flashSlide + 1} de 5 · Question &amp; Answer Warm-up
                  </p>
                  <h3 className="font-display text-2xl sm:text-3xl font-extrabold text-[#2A1442]">
                    {flashSlide === 0 && '1. What is your name?'}
                    {flashSlide === 1 && '2. How are you today? (I am happy!)'}
                    {flashSlide === 2 && '3. How old are you? (Numbers 8–13)'}
                    {flashSlide === 3 && "4. Do you like…? (I like / I don't like)"}
                    {flashSlide === 4 && '5. What is your favorite food & animal?'}
                  </h3>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={flashSlide === 0}
                    onClick={() => setFlashSlide((s) => Math.max(0, s - 1))}
                    className="min-h-[44px] px-3.5 py-2 rounded-xl bg-[#FAF5FF] hover:bg-[#EFE4FA] disabled:opacity-40 text-[#663399] font-bold text-xs inline-flex items-center gap-1 whitespace-nowrap"
                  >
                    <ChevronLeft className="w-4 h-4" aria-hidden="true" />
                    Anterior
                  </button>
                  <button
                    type="button"
                    disabled={flashSlide === 4}
                    onClick={() => setFlashSlide((s) => Math.min(4, s + 1))}
                    className="min-h-[44px] px-4 py-2 rounded-xl bg-[#663399] hover:bg-[#552882] disabled:opacity-40 text-white font-bold text-xs inline-flex items-center gap-1 whitespace-nowrap"
                  >
                    Siguiente
                    <ChevronRight className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>
              </div>

              {/* Slide 0: What is your name? */}
              {flashSlide === 0 && (
                <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
                  <div className="md:col-span-5 flex justify-center">
                    <QuestionVisualCard
                      visualType="royals_greeting"
                      label="Hello! My name is Alex"
                      size="lg"
                    />
                  </div>
                  <div className="md:col-span-7 space-y-4 text-center md:text-left">
                    <div className="rounded-2xl bg-[#FAF5FF] border border-[#663399]/16 p-3.5 inline-flex flex-wrap items-center gap-2">
                      <HelpCircle className="w-4 h-4 text-[#663399]" aria-hidden="true" />
                      <span className="font-display text-lg font-extrabold text-[#663399]">
                        Q: “What is your name?”
                      </span>
                      <button
                        type="button"
                        onClick={() => void speakPhrase('What is your name?')}
                        className="min-h-[36px] px-3 py-1 rounded-xl bg-white border border-[#663399]/20 text-xs font-bold text-[#2A1442] inline-flex items-center gap-1"
                      >
                        <Volume2 className="w-3.5 h-3.5 text-[#663399]" aria-hidden="true" />
                        Oír pregunta
                      </button>
                    </div>
                    <p className="font-display text-3xl sm:text-4xl font-extrabold text-[#2A1442] leading-tight">
                      A: “Hello! My name is{' '}
                      <span className="text-[#663399] underline decoration-[#FFD600] decoration-4">
                        ___
                      </span>
                      .”
                    </p>
                    <p className="text-base sm:text-lg font-semibold text-[#594372]">
                      Or short: <strong className="text-[#2A1442]">“Hi! I am ___.”</strong>
                    </p>
                    <div className="flex flex-wrap items-center justify-center md:justify-start gap-3 pt-1">
                      <button
                        type="button"
                        onClick={() => void speakPhrase('Hello! My name is Alex.')}
                        className="min-h-[52px] px-6 py-2.5 rounded-2xl bg-[#FFD600] hover:bg-[#F2CA00] text-[#2A1442] font-display text-base font-extrabold inline-flex items-center gap-2 shadow-sm transition-transform active:scale-95 whitespace-nowrap"
                      >
                        <Volume2 className="w-5 h-5" aria-hidden="true" />
                        Listen: Hello! My name is...
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* Slide 1: How are you today? (I am happy / sad / angry / sleepy) */}
              {flashSlide === 1 && (
                <div className="space-y-4">
                  <div className="flex flex-wrap items-center justify-center gap-3 rounded-2xl bg-[#FAF5FF] border border-[#663399]/16 p-3.5 text-center">
                    <span className="font-display text-xl sm:text-2xl font-extrabold text-[#2A1442]">
                      Q: <span className="text-[#663399]">“How are you today?”</span> → A: “I am{' '}
                      <span className="underline decoration-[#FFD600] decoration-4">___</span>!”
                    </span>
                    <button
                      type="button"
                      onClick={() => void speakPhrase('How are you today?')}
                      className="min-h-[40px] px-4 py-1.5 rounded-xl bg-[#FFD600] hover:bg-[#F2CA00] text-[#2A1442] font-display text-xs sm:text-sm font-extrabold inline-flex items-center gap-1.5 whitespace-nowrap"
                    >
                      <Volume2 className="w-4 h-4" aria-hidden="true" />
                      Oír pregunta
                    </button>
                  </div>

                  <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                    {MOOD_CARDS.map((card) => {
                      const isPlaying = speakingText === card.sentence;
                      return (
                        <button
                          key={card.id}
                          type="button"
                          onClick={() => void speakPhrase(card.sentence)}
                          className={`rounded-3xl border-2 p-3 text-center space-y-2.5 transition-all active:scale-95 ${
                            isPlaying
                              ? 'bg-[#FFFDF2] border-[#FFD600] shadow-md'
                              : 'bg-white border-[#663399]/16 hover:border-[#663399]'
                          }`}
                        >
                          <QuestionVisualCard
                            visualType={card.visualType}
                            label={card.label}
                            size="md"
                          />
                          <div className="space-y-0.5">
                            <p className="font-display text-lg font-extrabold text-[#2A1442]">
                              {card.sentence}
                            </p>
                            <p className="text-xs font-bold text-[#663399] inline-flex items-center gap-1">
                              <Volume2 className="w-3.5 h-3.5" aria-hidden="true" />
                              Tap to hear
                            </p>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Slide 2: How old are you? */}
              {flashSlide === 2 && (
                <div className="space-y-6 text-center">
                  <div className="inline-flex flex-wrap items-center justify-center gap-3 rounded-2xl bg-[#FAF5FF] border border-[#663399]/16 px-4 py-2.5">
                    <span className="font-display text-xl font-extrabold text-[#663399]">
                      Q: “How old are you?”
                    </span>
                    <button
                      type="button"
                      onClick={() => void speakPhrase('How old are you?')}
                      className="min-h-[38px] px-3.5 py-1 rounded-xl bg-[#FFD600] hover:bg-[#F2CA00] text-[#2A1442] font-display text-xs font-extrabold inline-flex items-center gap-1.5"
                    >
                      <Volume2 className="w-4 h-4" aria-hidden="true" />
                      Oír pregunta
                    </button>
                  </div>

                  <p className="font-display text-3xl sm:text-5xl font-extrabold text-[#2A1442]">
                    A: “I am <span className="text-[#663399]">{selectedAge}</span> years old.”
                  </p>
                  <p className="text-sm font-semibold text-[#594372]">
                    Toca un número para escucharlo en inglés y que el grupo lo muestre con los dedos:
                  </p>
                  <div className="grid grid-cols-3 sm:grid-cols-6 gap-3 max-w-2xl mx-auto">
                    {AGE_OPTIONS.map((opt) => {
                      const active = selectedAge === opt.num;
                      return (
                        <button
                          key={opt.num}
                          type="button"
                          onClick={() => {
                            setSelectedAge(opt.num);
                            void speakPhrase(`I am ${opt.word} years old.`);
                          }}
                          className={`min-h-[78px] rounded-2xl border-2 p-2.5 flex flex-col items-center justify-center transition-all active:scale-95 ${
                            active
                              ? 'bg-[#663399] border-[#663399] text-white shadow-md'
                              : 'bg-[#FDFBF7] border-[#663399]/18 hover:border-[#663399] text-[#2A1442]'
                          }`}
                        >
                          <span className="font-display text-2xl sm:text-3xl font-extrabold tabular-nums">
                            {opt.num}
                          </span>
                          <span
                            className={`text-xs font-bold capitalize ${
                              active ? 'text-[#FFD600]' : 'text-[#594372]'
                            }`}
                          >
                            {opt.word}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Slide 3: Do you like...? -> I like / I don't like! */}
              {flashSlide === 3 && (
                <div className="space-y-5">
                  <div className="flex flex-col sm:flex-row items-center justify-between gap-3 rounded-2xl bg-[#FAF5FF] border border-[#663399]/16 p-4">
                    <div className="text-center sm:text-left">
                      <p className="font-display text-xl sm:text-2xl font-extrabold text-[#2A1442]">
                        Q: <span className="text-[#663399]">“Do you like ___?”</span>
                      </p>
                      <p className="text-xs sm:text-sm font-semibold text-[#594372]">
                        Primero toca la pregunta en cada tarjeta y luego cambia entre <strong>I like</strong> 👍 y{' '}
                        <strong>I don&apos;t like</strong> 👎.
                      </p>
                    </div>

                    {/* Interactive I like / I don't like Mode Toggle */}
                    <div className="inline-flex items-center gap-1.5 p-1 rounded-2xl bg-white border border-[#663399]/18 shrink-0">
                      <button
                        type="button"
                        onClick={() => setLikeToggleMode('like')}
                        className={`min-h-[42px] px-4 py-1.5 rounded-xl font-display text-xs sm:text-sm font-extrabold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap ${
                          likeToggleMode === 'like'
                            ? 'bg-emerald-600 text-white shadow-xs'
                            : 'text-[#594372] hover:bg-[#FAF5FF]'
                        }`}
                      >
                        <ThumbsUp className="w-4 h-4" aria-hidden="true" />
                        Yes, I like…
                      </button>
                      <button
                        type="button"
                        onClick={() => setLikeToggleMode('dont_like')}
                        className={`min-h-[42px] px-4 py-1.5 rounded-xl font-display text-xs sm:text-sm font-extrabold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap ${
                          likeToggleMode === 'dont_like'
                            ? 'bg-[#E14B4B] text-white shadow-xs'
                            : 'text-[#594372] hover:bg-[#FAF5FF]'
                        }`}
                      >
                        <ThumbsDown className="w-4 h-4" aria-hidden="true" />
                        No, I don&apos;t like…
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    {DO_YOU_LIKE_ITEMS.map((item) => {
                      const activeAnswer =
                        likeToggleMode === 'like' ? item.yesSentence : item.noSentence;
                      return (
                        <div
                          key={item.id}
                          className="rounded-3xl border-2 border-[#663399]/16 bg-white p-3.5 space-y-3 flex flex-col justify-between"
                        >
                          <QuestionVisualCard
                            visualType={item.visualType}
                            label={item.label}
                            size="md"
                          />
                          <div className="space-y-2 text-center">
                            <button
                              type="button"
                              onClick={() => void speakPhrase(item.question)}
                              className="w-full min-h-[40px] px-3 py-1.5 rounded-xl bg-[#FAF5FF] hover:bg-[#EFE4FA] text-[#663399] font-display text-sm font-extrabold inline-flex items-center justify-center gap-1.5 transition-colors"
                            >
                              <HelpCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                              <span>{item.question}</span>
                            </button>

                            <button
                              type="button"
                              onClick={() => void speakPhrase(activeAnswer)}
                              className={`w-full min-h-[44px] px-3 py-2 rounded-xl font-display text-sm font-extrabold inline-flex items-center justify-center gap-1.5 transition-transform active:scale-95 ${
                                likeToggleMode === 'like'
                                  ? 'bg-emerald-50 hover:bg-emerald-100 text-emerald-900 border border-emerald-200'
                                  : 'bg-rose-50 hover:bg-rose-100 text-rose-900 border border-rose-200'
                              }`}
                            >
                              <Volume2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                              <span>{activeAnswer}</span>
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Slide 4: What is your favorite food / animal? */}
              {flashSlide === 4 && (
                <div className="space-y-4">
                  <div className="flex flex-wrap items-center justify-center gap-2.5 rounded-2xl bg-[#FAF5FF] border border-[#663399]/16 p-3.5">
                    <button
                      type="button"
                      onClick={() => void speakPhrase('What is your favorite food?')}
                      className="min-h-[42px] px-4 py-2 rounded-xl bg-[#FFD600] hover:bg-[#F2CA00] text-[#2A1442] font-display text-sm font-extrabold inline-flex items-center gap-1.5"
                    >
                      <Volume2 className="w-4 h-4" aria-hidden="true" />
                      Q: What is your favorite food?
                    </button>
                    <button
                      type="button"
                      onClick={() => void speakPhrase('What is your favorite animal?')}
                      className="min-h-[42px] px-4 py-2 rounded-xl bg-[#663399] hover:bg-[#552882] text-white font-display text-sm font-extrabold inline-flex items-center gap-1.5"
                    >
                      <Volume2 className="w-4 h-4 text-[#FFD600]" aria-hidden="true" />
                      Q: What is your favorite animal?
                    </button>
                  </div>

                  <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                    {FAVORITE_CARDS.map((card) => {
                      const isPlaying = speakingText === card.sentence;
                      return (
                        <button
                          key={card.id}
                          type="button"
                          onClick={() => void speakPhrase(card.sentence)}
                          className={`rounded-3xl border-2 p-3 text-center space-y-2.5 transition-all active:scale-95 ${
                            isPlaying
                              ? 'bg-[#FFFDF2] border-[#FFD600] shadow-md'
                              : 'bg-white border-[#663399]/16 hover:border-[#663399]'
                          }`}
                        >
                          <QuestionVisualCard
                            visualType={card.visualType}
                            label={card.label}
                            size="md"
                          />
                          <div className="space-y-0.5">
                            <p className="font-display text-base sm:text-lg font-extrabold text-[#2A1442] leading-snug">
                              {card.sentence}
                            </p>
                            <p className="text-xs font-bold text-[#663399] inline-flex items-center gap-1">
                              <Volume2 className="w-3.5 h-3.5" aria-hidden="true" />
                              Tap to hear
                            </p>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* ACTIVITY 2: MYSTERY BOX */}
          {activeActivity === 'mystery' && (
            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h3 className="font-display text-2xl sm:text-3xl font-extrabold text-[#2A1442]">
                    Mystery Box! Pick a number 1–6
                  </h3>
                  <p className="text-sm text-[#594372]">
                    El alumno dice el número en inglés (“Number one, two, three, four, five, six!”) y responde la pregunta que salga.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={handleShuffleBoxes}
                  className="min-h-[44px] px-4 py-2 rounded-xl bg-[#FAF5FF] hover:bg-[#EFE4FA] text-[#663399] font-display text-xs sm:text-sm font-bold inline-flex items-center gap-1.5 whitespace-nowrap"
                >
                  <Shuffle className="w-4 h-4" aria-hidden="true" />
                  Mezclar y cerrar cajas
                </button>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                {mysteryBoxes.map((item, idx) => {
                  const isOpen = Boolean(openedBoxes[item.id]);
                  const isFocused = activeMysteryId === item.id;
                  const numberWords = ['One', 'Two', 'Three', 'Four', 'Five', 'Six'];

                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => handleOpenMysteryBox(item)}
                      className={`rounded-3xl border-2 p-4 text-center transition-all active:scale-[0.98] flex flex-col items-center justify-center gap-2 min-h-[210px] ${
                        isOpen
                          ? isFocused
                            ? 'bg-[#FFFDF2] border-[#FFD600] shadow-md'
                            : 'bg-white border-[#663399]/20'
                          : 'bg-gradient-to-br from-[#663399] to-[#4A2073] border-[#663399] text-white hover:brightness-105 shadow-sm'
                      }`}
                    >
                      {isOpen ? (
                        <>
                          {item.bonus && (
                            <span className="text-[11px] font-extrabold text-[#663399] inline-flex items-center gap-1">
                              <Star
                                className="w-3.5 h-3.5 text-[#FFD600] fill-[#FFD600]"
                                aria-hidden="true"
                              />
                              Bonus Star!
                            </span>
                          )}
                          <QuestionVisualCard
                            visualType={item.visualType}
                            label={item.title}
                            size="md"
                          />
                          <p className="text-xs font-extrabold text-[#663399]">
                            Q: {item.questionEn}
                          </p>
                          <p className="font-display text-base sm:text-lg font-extrabold text-[#2A1442] leading-snug">
                            “{item.sentence}”
                          </p>
                        </>
                      ) : (
                        <>
                          <span className="w-14 h-14 rounded-2xl bg-[#FFD600] text-[#2A1442] flex items-center justify-center shadow-sm">
                            <Gift className="w-7 h-7" aria-hidden="true" />
                          </span>
                          <span className="font-display text-3xl font-extrabold tabular-nums">
                            {idx + 1}
                          </span>
                          <span className="text-xs font-bold text-[#FFD600]">
                            Number {numberWords[idx]}
                          </span>
                        </>
                      )}
                    </button>
                  );
                })}
              </div>

              {activeMysteryItem && (
                <div className="rounded-2xl bg-[#FAF5FF] border border-[#663399]/18 p-4 flex flex-col sm:flex-row items-center justify-between gap-3">
                  <div className="text-center sm:text-left space-y-0.5">
                    <p className="text-xs font-bold text-[#663399]">
                      Pregunta: “{activeMysteryItem.questionEn}”
                    </p>
                    <p className="font-display text-lg sm:text-xl font-extrabold text-[#2A1442]">
                      Modelo: “{activeMysteryItem.sentence}”
                      {activeMysteryItem.altSentence ? ` / “${activeMysteryItem.altSentence}”` : ''}
                    </p>
                    <p className="text-xs font-semibold text-[#594372]">
                      Reto grupal: {activeMysteryItem.actionEs}
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center justify-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => void speakPhrase(activeMysteryItem.questionEn)}
                      className="min-h-[44px] px-4 py-2 rounded-2xl bg-[#663399] hover:bg-[#552882] text-white font-display text-xs sm:text-sm font-extrabold inline-flex items-center gap-1.5 whitespace-nowrap"
                    >
                      <Volume2 className="w-4 h-4 text-[#FFD600]" aria-hidden="true" />
                      Oír pregunta
                    </button>
                    <button
                      type="button"
                      onClick={() => void speakPhrase(activeMysteryItem.sentence)}
                      className="min-h-[44px] px-4 py-2 rounded-2xl bg-[#FFD600] hover:bg-[#F2CA00] text-[#2A1442] font-display text-xs sm:text-sm font-extrabold inline-flex items-center gap-1.5 whitespace-nowrap"
                    >
                      <Volume2 className="w-4 h-4" aria-hidden="true" />
                      Oír respuesta
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* ACTIVITY 3: SPIN THE WHEEL */}
          {activeActivity === 'wheel' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
              {/* SVG Spinning Wheel */}
              <div className="lg:col-span-6 flex flex-col items-center gap-4">
                <div className="relative w-[290px] h-[290px] sm:w-[340px] sm:h-[340px]">
                  <div
                    aria-hidden="true"
                    className="absolute -top-2.5 left-1/2 -translate-x-1/2 z-20 w-0 h-0 border-l-[14px] border-l-transparent border-r-[14px] border-r-transparent border-t-[24px] border-t-[#2A1442] drop-shadow-sm"
                  />

                  <svg
                    viewBox="0 0 300 300"
                    className="w-full h-full drop-shadow-md"
                    style={{
                      transform: `rotate(${wheelRotation}deg)`,
                      transition: wheelSpinning
                        ? 'transform 3.05s cubic-bezier(0.16, 1, 0.3, 1)'
                        : 'none',
                    }}
                  >
                    {WHEEL_SEGMENTS.map((seg, i) => {
                      const slice = 360 / WHEEL_SEGMENTS.length;
                      const start = i * slice;
                      const end = start + slice;
                      const mid = start + slice / 2;
                      const labelPos = polarToCartesian(150, 150, 102, mid);

                      return (
                        <g key={seg.id}>
                          <path
                            d={describeWedge(150, 150, 144, start, end)}
                            fill={seg.color}
                            stroke="#FFFFFF"
                            strokeWidth="3"
                          />
                          <text
                            x={labelPos.x}
                            y={labelPos.y}
                            fill={seg.textColor}
                            fontSize="11.5"
                            fontWeight="800"
                            textAnchor="middle"
                            dominantBaseline="middle"
                            transform={`rotate(${mid}, ${labelPos.x}, ${labelPos.y})`}
                          >
                            {seg.shortLabel}
                          </text>
                        </g>
                      );
                    })}
                    <circle cx="150" cy="150" r="28" fill="#FFFFFF" stroke="#2A1442" strokeWidth="4" />
                    <circle cx="150" cy="150" r="10" fill="#FFD600" />
                  </svg>
                </div>

                <button
                  type="button"
                  disabled={wheelSpinning}
                  onClick={handleSpinWheel}
                  className="min-h-[56px] px-8 py-3 rounded-2xl bg-[#663399] hover:bg-[#552882] disabled:opacity-60 active:scale-95 text-white font-display text-lg font-extrabold shadow-md inline-flex items-center gap-2 transition-all whitespace-nowrap"
                >
                  <Sparkles className="w-5 h-5 text-[#FFD600]" aria-hidden="true" />
                  {wheelSpinning ? 'Spinning… · Girando…' : 'Spin the Wheel! · Girar'}
                </button>
              </div>

              {/* Result Prompt Card */}
              <div className="lg:col-span-6">
                {selectedSegment ? (
                  <div className="rounded-3xl bg-[#FFFDF2] border-2 border-[#FFD600] p-6 text-center space-y-4">
                    <div className="flex justify-center">
                      <QuestionVisualCard
                        visualType={selectedSegment.visualType}
                        label={selectedSegment.shortLabel}
                        size="md"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <p className="text-xs font-bold uppercase tracking-wide text-[#663399]">
                        Question · Pregunta para el alumno
                      </p>
                      <h3 className="font-display text-2xl sm:text-3xl font-extrabold text-[#2A1442]">
                        {selectedSegment.promptEn}
                      </h3>
                      <p className="font-display text-base sm:text-lg font-bold text-emerald-800">
                        ✓ “{selectedSegment.exampleEn}”
                      </p>
                      {selectedSegment.altExampleEn && (
                        <p className="font-display text-base sm:text-lg font-bold text-rose-700">
                          ✗ “{selectedSegment.altExampleEn}”
                        </p>
                      )}
                      <p className="text-xs sm:text-sm text-[#594372]">{selectedSegment.tipEs}</p>
                    </div>
                    <div className="flex flex-wrap items-center justify-center gap-2.5">
                      <button
                        type="button"
                        onClick={() => void speakPhrase(selectedSegment.promptEn)}
                        className="min-h-[48px] px-5 py-2 rounded-2xl bg-[#663399] hover:bg-[#552882] text-white font-display text-sm font-extrabold inline-flex items-center gap-2 whitespace-nowrap"
                      >
                        <Volume2 className="w-4 h-4 text-[#FFD600]" aria-hidden="true" />
                        Escuchar pregunta
                      </button>
                      <button
                        type="button"
                        onClick={() => void speakPhrase(selectedSegment.exampleEn)}
                        className="min-h-[48px] px-5 py-2 rounded-2xl bg-[#FFD600] hover:bg-[#F2CA00] text-[#2A1442] font-display text-sm font-extrabold inline-flex items-center gap-2 whitespace-nowrap"
                      >
                        <Volume2 className="w-4 h-4" aria-hidden="true" />
                        Escuchar respuesta
                      </button>
                      {selectedSegment.altExampleEn && (
                        <button
                          type="button"
                          onClick={() => void speakPhrase(selectedSegment.altExampleEn!)}
                          className="min-h-[44px] px-4 py-2 rounded-2xl bg-rose-50 hover:bg-rose-100 text-rose-800 border border-rose-200 font-display text-xs font-extrabold inline-flex items-center gap-1.5 whitespace-nowrap"
                        >
                          <Volume2 className="w-4 h-4" aria-hidden="true" />
                          Oír “No, I don&apos;t like…”
                        </button>
                      )}
                    </div>
                  </div>
                ) : (
                  <div className="rounded-3xl bg-[#FAF5FF] border border-[#663399]/16 p-8 text-center space-y-3">
                    <div className="flex justify-center">
                      <HoneyBotMascot mood="greeting" size="md" />
                    </div>
                    <h3 className="font-display text-2xl font-extrabold text-[#2A1442]">
                      Who goes first?
                    </h3>
                    <p className="text-sm text-[#594372] max-w-sm mx-auto">
                      Presiona <strong>Spin the Wheel!</strong> para que salga una pregunta real en inglés y el alumno practique escuchar y responder.
                    </p>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* ACTIVITY 4: THIS OR THAT? LIVE VOTE */}
          {activeActivity === 'this_or_that' && (
            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="text-xs font-bold text-[#663399] tabular-nums">
                    Ronda {totIndex + 1} de {THIS_OR_THAT_ROUNDS.length} · 1 dedo = Opción 1 · 2 dedos = Opción 2
                  </p>
                  <h3 className="font-display text-2xl sm:text-3xl font-extrabold text-[#2A1442]">
                    {currentTot.questionEn}
                  </h3>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleResetTotRound}
                    className="min-h-[42px] px-3 py-2 rounded-xl bg-[#FAF5FF] hover:bg-[#EFE4FA] text-[#663399] text-xs font-bold inline-flex items-center gap-1 whitespace-nowrap"
                  >
                    <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                    Reiniciar votos
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setTotIndex((prev) => (prev + 1) % THIS_OR_THAT_ROUNDS.length)
                    }
                    className="min-h-[42px] px-4 py-2 rounded-xl bg-[#663399] hover:bg-[#552882] text-white text-xs font-bold inline-flex items-center gap-1 whitespace-nowrap"
                  >
                    Siguiente duelo
                    <ChevronRight className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {(['left', 'right'] as const).map((side, idx) => {
                  const option = currentTot[side];
                  const votes = currentTotVotes[side];
                  const pct =
                    totalTotVotes > 0 ? Math.round((votes / totalTotVotes) * 100) : 0;
                  const isWinning =
                    totalTotVotes > 0 &&
                    votes >= currentTotVotes[side === 'left' ? 'right' : 'left'];

                  return (
                    <div
                      key={side}
                      className={`rounded-3xl border-2 p-5 space-y-4 flex flex-col justify-between ${
                        isWinning
                          ? 'bg-[#FFFDF2] border-[#FFD600] shadow-sm'
                          : 'bg-white border-[#663399]/16'
                      }`}
                    >
                      <div className="space-y-3">
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-display text-sm font-extrabold text-[#663399] tabular-nums">
                            Option {idx + 1} ({idx === 0 ? '1 dedo' : '2 dedos'})
                          </span>
                          <span className="font-display text-lg font-extrabold text-[#2A1442] tabular-nums">
                            {votes} {votes === 1 ? 'voto' : 'votos'}
                            {totalTotVotes > 0 ? ` (${pct}%)` : ''}
                          </span>
                        </div>

                        <div className="flex justify-center">
                          <QuestionVisualCard
                            visualType={option.visualType}
                            label={option.label}
                            size="lg"
                          />
                        </div>

                        <div className="text-center space-y-1">
                          <h4 className="font-display text-2xl sm:text-3xl font-extrabold text-[#2A1442]">
                            {option.label}
                          </h4>
                          <p className="font-display text-base font-bold text-[#663399]">
                            “{option.sentence}”
                          </p>
                        </div>

                        <div className="h-3 rounded-full bg-[#EFE8F7] overflow-hidden">
                          <div
                            className="h-full rounded-full bg-[#663399] transition-all duration-300"
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                      </div>

                      <div className="flex items-center gap-2 pt-1">
                        <button
                          type="button"
                          onClick={() => void speakPhrase(option.sentence)}
                          className="min-h-[48px] px-4 py-2 rounded-2xl bg-[#FAF5FF] hover:bg-[#EFE4FA] text-[#663399] font-display text-sm font-bold inline-flex items-center justify-center gap-1.5 whitespace-nowrap"
                        >
                          <Volume2 className="w-4 h-4" aria-hidden="true" />
                          Listen
                        </button>
                        <button
                          type="button"
                          onClick={() => handleVote(side)}
                          className="flex-1 min-h-[48px] px-5 py-2 rounded-2xl bg-[#FFD600] hover:bg-[#F2CA00] active:scale-95 text-[#2A1442] font-display text-base font-extrabold inline-flex items-center justify-center gap-2 transition-transform whitespace-nowrap"
                        >
                          <ThumbsUp className="w-4 h-4" aria-hidden="true" />
                          +1 Voto
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* ACTIVITY 5: ROYALS VIP PROFILE CARD BUILDER (CUSTOM FREE-TEXT LIKES!) */}
          {activeActivity === 'vip_card' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              {/* Left Controls: Teacher Quick Selector + Custom Free-Text Inputs */}
              <div className="lg:col-span-5 space-y-4">
                <div>
                  <h3 className="font-display text-xl sm:text-2xl font-extrabold text-[#2A1442]">
                    Arma la tarjeta del alumno
                  </h3>
                  <p className="text-xs text-[#594372]">
                    Cada alumno puede decir <strong>cualquier cosa que le guste</strong> y tú lo escribes aquí en vivo.
                  </p>
                </div>

                <label className="block space-y-1">
                  <span className="text-xs font-bold text-[#2A1442]">Nombre del alumno</span>
                  <input
                    type="text"
                    maxLength={32}
                    value={vipName}
                    onChange={(e) => setVipName(e.target.value)}
                    placeholder="Ej. Mateo, Sofía, Diego…"
                    className="w-full min-h-[42px] px-3.5 py-2 rounded-xl bg-[#FDFBF7] border border-[#663399]/22 text-sm font-bold text-[#2A1442] focus:outline-none focus:border-[#663399]"
                  />
                </label>

                <div className="space-y-1.5">
                  <span className="text-xs font-bold text-[#2A1442]">Edad (How old are you?)</span>
                  <div className="grid grid-cols-6 gap-1.5">
                    {AGE_OPTIONS.map((a) => (
                      <button
                        key={a.num}
                        type="button"
                        onClick={() => setVipAge(a.num)}
                        className={`min-h-[38px] rounded-xl font-display text-sm font-extrabold tabular-nums transition-colors ${
                          vipAge === a.num
                            ? 'bg-[#663399] text-white'
                            : 'bg-[#FAF5FF] text-[#4A3363] hover:bg-[#EFE4FA]'
                        }`}
                      >
                        {a.num}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-1.5">
                  <span className="text-xs font-bold text-[#2A1442]">
                    Cómo está hoy (I am happy / …)
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {VIP_MOODS.map((m) => (
                      <button
                        key={m}
                        type="button"
                        onClick={() => setVipMood(m)}
                        className={`min-h-[36px] px-3 py-1 rounded-xl text-xs font-bold capitalize transition-colors ${
                          vipMood === m
                            ? 'bg-[#663399] text-white'
                            : 'bg-[#FAF5FF] text-[#4A3363] hover:bg-[#EFE4FA]'
                        }`}
                      >
                        {m}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Custom Free-Text: I like... */}
                <div className="space-y-1.5">
                  <label className="block space-y-1">
                    <span className="text-xs font-bold text-emerald-800">
                      Lo que SÍ le gusta (I like…) — escribe libremente o toca:
                    </span>
                    <input
                      type="text"
                      maxLength={40}
                      value={vipLikeText}
                      onChange={(e) => setVipLikeText(e.target.value)}
                      placeholder="Ej. anime, tacos, Minecraft, basketball…"
                      className="w-full min-h-[42px] px-3.5 py-2 rounded-xl bg-emerald-50/60 border border-emerald-300 text-sm font-bold text-[#2A1442] focus:outline-none focus:border-emerald-600"
                    />
                  </label>
                  <div className="flex flex-wrap gap-1.5">
                    {VIP_LIKE_PRESETS.map((item) => (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => setVipLikeText(item.label)}
                        className={`min-h-[32px] px-2.5 py-1 rounded-lg text-[11px] font-bold capitalize transition-colors ${
                          vipLikeText.trim().toLowerCase() === item.label
                            ? 'bg-[#FFD600] text-[#2A1442]'
                            : 'bg-[#FAF5FF] text-[#4A3363] hover:bg-[#EFE4FA]'
                        }`}
                      >
                        {item.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Optional Custom Free-Text: I don't like... */}
                <label className="block space-y-1">
                  <span className="text-xs font-bold text-rose-800">
                    Opcional · Lo que NO le gusta (I don&apos;t like…)
                  </span>
                  <input
                    type="text"
                    maxLength={40}
                    value={vipDontLikeText}
                    onChange={(e) => setVipDontLikeText(e.target.value)}
                    placeholder="Ej. broccoli, spiders, onions…"
                    className="w-full min-h-[40px] px-3.5 py-1.5 rounded-xl bg-rose-50/50 border border-rose-200 text-sm font-bold text-[#2A1442] focus:outline-none focus:border-rose-500"
                  />
                </label>

                {/* Favorite Animal: Quick chips + Free text */}
                <div className="space-y-1.5">
                  <label className="block space-y-1">
                    <span className="text-xs font-bold text-[#2A1442]">
                      Animal favorito (My favorite animal is a…)
                    </span>
                    <input
                      type="text"
                      maxLength={32}
                      value={vipAnimalText}
                      onChange={(e) => setVipAnimalText(e.target.value)}
                      placeholder="Ej. dog, cat, lion, dolphin, panda…"
                      className="w-full min-h-[40px] px-3.5 py-1.5 rounded-xl bg-[#FDFBF7] border border-[#663399]/22 text-sm font-bold text-[#2A1442] focus:outline-none focus:border-[#663399]"
                    />
                  </label>
                  <div className="flex flex-wrap gap-1.5">
                    {VIP_ANIMAL_PRESETS.map((animal) => (
                      <button
                        key={animal}
                        type="button"
                        onClick={() => setVipAnimalText(animal)}
                        className={`min-h-[30px] px-2.5 py-0.5 rounded-lg text-[11px] font-bold capitalize transition-colors ${
                          vipAnimalText.trim().toLowerCase() === animal
                            ? 'bg-[#663399] text-white'
                            : 'bg-[#FAF5FF] text-[#4A3363] hover:bg-[#EFE4FA]'
                        }`}
                      >
                        {animal}
                      </button>
                    ))}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleNextStudentVip}
                  className="w-full min-h-[44px] px-4 py-2 rounded-xl bg-[#FAF5FF] hover:bg-[#EFE4FA] text-[#663399] text-xs font-bold inline-flex items-center justify-center gap-1.5"
                >
                  <UserCheck className="w-4 h-4" aria-hidden="true" />
                  Limpiar para siguiente alumno
                </button>
              </div>

              {/* Right Stage: Big Live VIP Profile Card */}
              <div className="lg:col-span-7">
                <div className="rounded-3xl bg-gradient-to-br from-[#2A1442] via-[#3E1D63] to-[#663399] text-white p-6 sm:p-8 shadow-lg space-y-6">
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span className="w-11 h-11 rounded-2xl bg-[#FFD600] text-[#2A1442] flex items-center justify-center shrink-0">
                        <Crown className="w-6 h-6" aria-hidden="true" />
                      </span>
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-[#FFD600]">
                          HAPPY ENGLISH · ROYALS VIP
                        </p>
                        <h4 className="font-display text-2xl sm:text-3xl font-extrabold truncate">
                          {displayVipName}
                        </h4>
                      </div>
                    </div>

                    {vipCelebrated && (
                      <span className="px-3 py-1.5 rounded-xl bg-[#FFD600] text-[#2A1442] font-display text-xs font-extrabold inline-flex items-center gap-1 shrink-0">
                        <Check className="w-4 h-4 stroke-[3]" aria-hidden="true" />
                        Awesome!
                      </span>
                    )}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-12 gap-5 items-center">
                    <div className="sm:col-span-5 flex justify-center">
                      <QuestionVisualCard
                        visualType={matchedVipVisual}
                        label={cleanLike}
                        size="md"
                      />
                    </div>
                    <ol className="sm:col-span-7 space-y-2.5">
                      {vipSentences.map((sentence, idx) => (
                        <li
                          key={`${idx}-${sentence}`}
                          className="flex items-start gap-2.5 text-base sm:text-lg font-display font-extrabold leading-snug"
                        >
                          <span className="w-6 h-6 rounded-lg bg-[#FFD600] text-[#2A1442] text-xs font-extrabold flex items-center justify-center shrink-0 mt-0.5 tabular-nums">
                            {idx + 1}
                          </span>
                          <span>{sentence}</span>
                        </li>
                      ))}
                    </ol>
                  </div>

                  <div className="flex flex-wrap items-center gap-3 pt-2 border-t border-white/15">
                    <button
                      type="button"
                      onClick={() => void handleSpeakVipCard()}
                      className="flex-1 sm:flex-initial min-h-[50px] px-6 py-2.5 rounded-2xl bg-[#FFD600] hover:bg-[#F2CA00] active:scale-95 text-[#2A1442] font-display text-sm sm:text-base font-extrabold inline-flex items-center justify-center gap-2 transition-transform whitespace-nowrap"
                    >
                      <Volume2 className="w-5 h-5" aria-hidden="true" />
                      Escuchar presentación
                    </button>
                    <button
                      type="button"
                      onClick={handleApplauseVip}
                      className="flex-1 sm:flex-initial min-h-[50px] px-5 py-2.5 rounded-2xl bg-white/14 hover:bg-white/22 active:scale-95 text-white font-display text-sm sm:text-base font-extrabold inline-flex items-center justify-center gap-2 transition-colors whitespace-nowrap"
                    >
                      <Star className="w-5 h-5 text-[#FFD600] fill-[#FFD600]" aria-hidden="true" />
                      ¡Aplauso!
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
          </>
        )}
      </div>
    </div>
  );
}

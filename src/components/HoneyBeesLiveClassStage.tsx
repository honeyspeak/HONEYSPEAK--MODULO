import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Clock,
  Eye,
  EyeOff,
  Film,
  Hand,
  HelpCircle,
  Loader2,
  Maximize2,
  Minimize2,
  Music,
  PartyPopper,
  Presentation,
  RotateCcw,
  Shuffle,
  Sparkles,
  Star,
  ThumbsDown,
  ThumbsUp,
  Video,
  Volume2,
  X,
} from 'lucide-react';
import {
  getHoneyBeesKidFeelingArt,
  HONEYBEES_ACTIVITY_ART,
} from '../data/honeybeesActivityArt';
import { audioPlayer } from '../services/audioPlayer';
import {
  countConfiguredLiveVideos,
  EMPTY_LIVE_CLASS_MEDIA,
  fetchLiveClassMedia,
  HONEYBEES_FEELINGS_LIVE_ID,
  saveLiveClassMedia,
  type LiveClassMediaDoc,
} from '../services/liveClassMediaService';
import { resolveVideoEmbed } from '../services/videoEmbed';
import type { QuestionVisualType } from '../types/curriculum';
import { HoneyBotMascot } from './HoneyBotMascot';
import { LessonVideoCard } from './LessonVideoCard';
import { QuestionVisualCard } from './QuestionVisualCard';

type HoneyBeesActivityId =
  | 'welcome'
  | 'feelings_tpr'
  | 'topic_videos'
  | 'peekaboo_boxes'
  | 'silly_honeybot'
  | 'feelings_wheel'
  | 'goodbye';

interface ActivityMeta {
  id: HoneyBeesActivityId;
  step: number;
  shortTitle: string;
  durationMin: number;
  teacherTipEs: string;
}

const HB_ACTIVITIES: ActivityMeta[] = [
  {
    id: 'welcome',
    step: 1,
    shortTitle: '1. Bienvenida',
    durationMin: 4,
    teacherTipEs:
      'Rompe el hielo sin presionar a los niños tímidos: pon el video de bienvenida (Hello Song), saluden con la mano en cámara y di "Hello! How are you?" con mucha sonrisa.',
  },
  {
    id: 'feelings_tpr',
    step: 2,
    shortTitle: '2. Caras y Mímica',
    durationMin: 6,
    teacherTipEs:
      'Presenta 1 emoción a la vez en modo enfoque grande. Primero tú preguntas "How are you?" y todos juntos hacen la cara + mímica diciendo "I am happy / sad / angry / sleepy!".',
  },
  {
    id: 'topic_videos',
    step: 3,
    shortTitle: '3. Videos (2)',
    durationMin: 6,
    teacherTipEs:
      'Reproduce los 2 videos del tema sin salir de Zoom. Pausa 2 veces para señalar la pantalla y preguntar: "Stop! Look! How is he? Happy or sad?".',
  },
  {
    id: 'peekaboo_boxes',
    step: 4,
    shortTitle: '4. Cajas 1–4',
    durationMin: 7,
    teacherTipEs:
      'Cada peque elige un número (1–4) o color. Al abrir la caja, HoneyBot pregunta "How are you?" y el alumno hace la cara en cámara y responde "I am ___!". Mezcla para nuevas rondas.',
  },
  {
    id: 'silly_honeybot',
    step: 5,
    shortTitle: '5. HoneyBot Broma',
    durationMin: 6,
    teacherTipEs:
      'Juego de comprensión auditiva (cero lectura): HoneyBot a veces dice la emoción equivocada a propósito. Los niños gritan "NO!" con pulgar abajo y lo corrigen a coro: "I am sleepy!".',
  },
  {
    id: 'feelings_wheel',
    step: 6,
    shortTitle: '6. Ruleta',
    durationMin: 6,
    teacherTipEs:
      'Turnos cortos y dinámicos: gira la ruleta, pregunta "How are you?" y celebra cada intento en inglés sumando estrellas al marcador grupal.',
  },
  {
    id: 'goodbye',
    step: 7,
    shortTitle: '7. Despedida',
    durationMin: 4,
    teacherTipEs:
      'Cierre feliz: pregunta a cada niño "How are you NOW?" para registrar su emoción final, da el aplauso grupal y cierra cantando con el video de despedida.',
  },
];

interface FeelingItem {
  id: 'happy' | 'sad' | 'angry' | 'sleepy';
  wordEn: string;
  sentenceEn: string;
  audioId: string;
  wordAudioId: string;
  visualType: QuestionVisualType;
  tprEs: string;
  boxColor: string;
  boxColorNameEs: string;
  accentBg: string;
}

const FEELING_ITEMS: FeelingItem[] = [
  {
    id: 'happy',
    wordEn: 'Happy',
    sentenceEn: 'I am happy!',
    audioId: 'feel_item_happy',
    wordAudioId: 'fb_word_happy',
    visualType: 'feeling_happy',
    tprEs: 'Sonrisa gigante + brazos arriba',
    boxColor: '#FFD600',
    boxColorNameEs: 'Amarillo',
    accentBg: 'bg-[#FFFDF2] border-[#FFD600]',
  },
  {
    id: 'sad',
    wordEn: 'Sad',
    sentenceEn: 'I am sad.',
    audioId: 'feel_item_sad',
    wordAudioId: 'fb_word_sad',
    visualType: 'feeling_sad',
    tprEs: 'Puchero + deditos como lágrimas',
    boxColor: '#38BDF8',
    boxColorNameEs: 'Azul',
    accentBg: 'bg-sky-50 border-sky-300',
  },
  {
    id: 'angry',
    wordEn: 'Angry',
    sentenceEn: 'I am angry!',
    audioId: 'feel_item_angry',
    wordAudioId: 'fb_word_angry',
    visualType: 'feeling_angry',
    tprEs: 'Brazos cruzados + cara chistosa',
    boxColor: '#FB7185',
    boxColorNameEs: 'Rojo',
    accentBg: 'bg-rose-50 border-rose-300',
  },
  {
    id: 'sleepy',
    wordEn: 'Sleepy',
    sentenceEn: 'I am sleepy.',
    audioId: 'feel_item_sleepy',
    wordAudioId: 'fb_word_sleepy',
    visualType: 'feeling_sleepy',
    tprEs: 'Manitas de almohada + bostezo',
    boxColor: '#8B5CF6',
    boxColorNameEs: 'Morado',
    accentBg: 'bg-[#FAF5FF] border-[#8B5CF6]/50',
  },
];

interface SillyRound {
  id: string;
  visualType: QuestionVisualType;
  actualLabelEn: string;
  actualSentenceEn: string;
  actualAudioId: string;
  spokenSentenceEn: string;
  spokenAudioId: string;
  isTrue: boolean;
  tprEs: string;
}

const SILLY_ROUNDS: SillyRound[] = [
  {
    id: 'silly_1',
    visualType: 'feeling_happy',
    actualLabelEn: 'Happy',
    actualSentenceEn: 'I am happy!',
    actualAudioId: 'feel_item_happy',
    spokenSentenceEn: 'I am happy!',
    spokenAudioId: 'feel_item_happy',
    isTrue: true,
    tprEs: 'Sonrisa grande',
  },
  {
    id: 'silly_2',
    visualType: 'feeling_sleepy',
    actualLabelEn: 'Sleepy',
    actualSentenceEn: 'I am sleepy.',
    actualAudioId: 'feel_item_sleepy',
    spokenSentenceEn: 'I am angry!',
    spokenAudioId: 'feel_item_angry',
    isTrue: false,
    tprEs: 'Manitas de almohada + bostezo',
  },
  {
    id: 'silly_3',
    visualType: 'feeling_sad',
    actualLabelEn: 'Sad',
    actualSentenceEn: 'I am sad.',
    actualAudioId: 'feel_item_sad',
    spokenSentenceEn: 'I am happy!',
    spokenAudioId: 'feel_item_happy',
    isTrue: false,
    tprEs: 'Puchero + lágrimas',
  },
  {
    id: 'silly_4',
    visualType: 'feeling_angry',
    actualLabelEn: 'Angry',
    actualSentenceEn: 'I am angry!',
    actualAudioId: 'feel_item_angry',
    spokenSentenceEn: 'I am angry!',
    spokenAudioId: 'feel_item_angry',
    isTrue: true,
    tprEs: 'Brazos cruzados',
  },
  {
    id: 'silly_5',
    visualType: 'feeling_happy',
    actualLabelEn: 'Happy',
    actualSentenceEn: 'I am happy!',
    actualAudioId: 'feel_item_happy',
    spokenSentenceEn: 'I am sleepy.',
    spokenAudioId: 'feel_item_sleepy',
    isTrue: false,
    tprEs: 'Sonrisa grande + brazos arriba',
  },
  {
    id: 'silly_6',
    visualType: 'feeling_angry',
    actualLabelEn: 'Angry',
    actualSentenceEn: 'I am angry!',
    actualAudioId: 'feel_item_angry',
    spokenSentenceEn: 'I am sad.',
    spokenAudioId: 'feel_item_sad',
    isTrue: false,
    tprEs: 'Brazos cruzados + cara chistosa',
  },
];

interface HbWheelSegment {
  id: string;
  label: string;
  questionEn: string;
  answerEn: string;
  audioId: string;
  tipEs: string;
  color: string;
  textColor: string;
  visualType: QuestionVisualType;
}

const HB_WHEEL_SEGMENTS: HbWheelSegment[] = [
  {
    id: 'w_happy',
    label: 'Happy',
    questionEn: 'How are you?',
    answerEn: 'I am happy!',
    audioId: 'feel_item_happy',
    tipEs: 'Haz una sonrisa gigante y di "I am happy!"',
    color: '#FFD600',
    textColor: '#2A1442',
    visualType: 'feeling_happy',
  },
  {
    id: 'w_sad',
    label: 'Sad',
    questionEn: 'How are you?',
    answerEn: 'I am sad.',
    audioId: 'feel_item_sad',
    tipEs: 'Haz carita triste y di "I am sad."',
    color: '#38BDF8',
    textColor: '#140A21',
    visualType: 'feeling_sad',
  },
  {
    id: 'w_angry',
    label: 'Angry',
    questionEn: 'How are you?',
    answerEn: 'I am angry!',
    audioId: 'feel_item_angry',
    tipEs: 'Cruza los brazos en broma y di "I am angry!"',
    color: '#FB7185',
    textColor: '#FFFFFF',
    visualType: 'feeling_angry',
  },
  {
    id: 'w_sleepy',
    label: 'Sleepy',
    questionEn: 'How are you?',
    answerEn: 'I am sleepy.',
    audioId: 'feel_item_sleepy',
    tipEs: 'Bosteza con manitas de almohada y di "I am sleepy."',
    color: '#8B5CF6',
    textColor: '#FFFFFF',
    visualType: 'feeling_sleepy',
  },
  {
    id: 'w_act',
    label: 'Act It!',
    questionEn: 'How are you? Act your feeling!',
    answerEn: 'I am happy!',
    audioId: 'q1_prompt',
    tipEs: '¡Reto de mímica! El niño elige en secreto una cara y el grupo adivina en inglés.',
    color: '#10B981',
    textColor: '#FFFFFF',
    visualType: 'feelings',
  },
  {
    id: 'w_star',
    label: 'Superstar!',
    questionEn: 'How are you today?',
    answerEn: 'I am happy!',
    audioId: 'feel_item_happy',
    tipEs: '¡Estrella extra para todos! Todo el grupo grita juntos: "I am happy!"',
    color: '#2A1442',
    textColor: '#FFD600',
    visualType: 'feeling_happy',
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

interface HoneyBeesLiveClassStageProps {
  isPrimaryAdmin: boolean;
  projectionMode: boolean;
  showTeacherTip: boolean;
  onToggleProjection: () => void;
  onToggleTeacherTip: () => void;
}

export function HoneyBeesLiveClassStage({
  isPrimaryAdmin,
  projectionMode,
  showTeacherTip,
  onToggleProjection,
  onToggleTeacherTip,
}: HoneyBeesLiveClassStageProps) {
  const [activeActivity, setActiveActivity] = useState<HoneyBeesActivityId>('welcome');
  const [speakingKey, setSpeakingKey] = useState<string | null>(null);
  const [groupStars, setGroupStars] = useState(0);

  // Firestore-backed 4-video config (Bienvenida, Tema 1, Tema 2, Despedida)
  const [media, setMedia] = useState<LiveClassMediaDoc>({
    classId: HONEYBEES_FEELINGS_LIVE_ID,
    ...EMPTY_LIVE_CLASS_MEDIA,
  });
  const [loadingMedia, setLoadingMedia] = useState(true);
  const [showMediaEditor, setShowMediaEditor] = useState(false);
  const [draftMedia, setDraftMedia] = useState<LiveClassMediaDoc>({
    classId: HONEYBEES_FEELINGS_LIVE_ID,
    ...EMPTY_LIVE_CLASS_MEDIA,
  });
  const [savingMedia, setSavingMedia] = useState(false);
  const [mediaError, setMediaError] = useState<string | null>(null);
  const [mediaSavedMsg, setMediaSavedMsg] = useState<string | null>(null);

  // Step 2: Spotlight mode (null = all 4 grid, or index 0..3 for giant single card) + visual toggle
  const [focusedFeelingIndex, setFocusedFeelingIndex] = useState<number | null>(null);
  const [tprArtMode, setTprArtMode] = useState<'kids' | 'faces'>('kids');

  // Step 3: Active topic video switcher (1 or 2)
  const [activeTopicVideo, setActiveTopicVideo] = useState<1 | 2>(1);

  // Step 4: Peek-a-Boo Boxes (1–4)
  const [boxes, setBoxes] = useState<FeelingItem[]>(() => FEELING_ITEMS);
  const [openedBoxes, setOpenedBoxes] = useState<Record<string, boolean>>({});
  const [activeBoxId, setActiveBoxId] = useState<string | null>(null);

  // Step 5: Silly HoneyBot (Yes / No)
  const [sillyIndex, setSillyIndex] = useState(0);
  const [sillyResult, setSillyResult] = useState<'idle' | 'correct' | 'wrong'>('idle');

  // Step 6: Feelings Wheel
  const [wheelRotation, setWheelRotation] = useState(0);
  const [wheelSpinning, setWheelSpinning] = useState(false);
  const [selectedSegment, setSelectedSegment] = useState<HbWheelSegment | null>(null);
  const wheelTimerRef = useRef<number | null>(null);

  // Step 7: Goodbye Check-out
  const [checkoutCounts, setCheckoutCounts] = useState<Record<string, number>>({
    happy: 0,
    sad: 0,
    angry: 0,
    sleepy: 0,
  });
  const [finalCelebrated, setFinalCelebrated] = useState(false);

  useEffect(() => {
    let active = true;
    setLoadingMedia(true);
    fetchLiveClassMedia(HONEYBEES_FEELINGS_LIVE_ID)
      .then((loaded) => {
        if (!active) return;
        setMedia(loaded);
        setDraftMedia(loaded);
        setLoadingMedia(false);
      })
      .catch(() => {
        if (active) setLoadingMedia(false);
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    return () => {
      audioPlayer.stop();
      if (wheelTimerRef.current) {
        window.clearTimeout(wheelTimerRef.current);
      }
    };
  }, []);

  const configuredVideoCount = useMemo(() => countConfiguredLiveVideos(media), [media]);

  const currentMeta = useMemo(
    () => HB_ACTIVITIES.find((a) => a.id === activeActivity) ?? HB_ACTIVITIES[0],
    [activeActivity],
  );

  const playClip = async (clipId: string, fallbackText: string) => {
    audioPlayer.unlock();
    setSpeakingKey(clipId);
    await audioPlayer.playClip(clipId, fallbackText);
    setSpeakingKey((curr) => (curr === clipId ? null : curr));
  };

  const handleSelectActivity = (id: HoneyBeesActivityId) => {
    audioPlayer.stop();
    setSpeakingKey(null);
    setActiveActivity(id);
  };

  const handleAddGroupStar = () => {
    audioPlayer.unlock();
    audioPlayer.playChime('celebrate');
    setGroupStars((prev) => prev + 1);
  };

  const handleSaveVideos = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isPrimaryAdmin) return;
    setSavingMedia(true);
    setMediaError(null);
    setMediaSavedMsg(null);
    try {
      const saved = await saveLiveClassMedia({
        ...draftMedia,
        classId: HONEYBEES_FEELINGS_LIVE_ID,
      });
      setMedia(saved);
      setDraftMedia(saved);
      const count = countConfiguredLiveVideos(saved);
      setMediaSavedMsg(
        count > 0
          ? `¡Listo! Se guardaron ${count} ${count === 1 ? 'video' : 'videos'} para la clase en vivo de HoneyBees.`
          : 'Se limpiaron los videos de esta clase en vivo.',
      );
      window.setTimeout(() => {
        setMediaSavedMsg(null);
        setShowMediaEditor(false);
      }, 1400);
    } catch (err) {
      setMediaError(
        err instanceof Error && !err.message.startsWith('{')
          ? err.message
          : 'No se pudieron guardar los videos. Verifica que los enlaces sean de YouTube o Google Drive.',
      );
    } finally {
      setSavingMedia(false);
    }
  };

  // Step 4 handlers
  const handleOpenBox = (item: FeelingItem) => {
    audioPlayer.unlock();
    const alreadyOpen = Boolean(openedBoxes[item.id]);
    setOpenedBoxes((prev) => ({ ...prev, [item.id]: true }));
    setActiveBoxId(item.id);
    if (!alreadyOpen) {
      audioPlayer.playChime('success');
    }
    void playClip('q1_prompt', 'How are you today?');
  };

  const handleShuffleBoxes = () => {
    audioPlayer.stop();
    setBoxes(shuffleArray(FEELING_ITEMS));
    setOpenedBoxes({});
    setActiveBoxId(null);
  };

  // Step 5 handlers
  const currentSilly = SILLY_ROUNDS[sillyIndex] ?? SILLY_ROUNDS[0];

  const handleAnswerSilly = (choiceYes: boolean) => {
    audioPlayer.unlock();
    const isRight = choiceYes === currentSilly.isTrue;
    if (isRight) {
      setSillyResult('correct');
      audioPlayer.playChime('celebrate');
      setGroupStars((prev) => prev + 1);
      void playClip(currentSilly.actualAudioId, currentSilly.actualSentenceEn);
    } else {
      setSillyResult('wrong');
      audioPlayer.playChime('retry');
      void playClip('retry_try_again', "Let's try again!");
    }
  };

  const handleNextSilly = () => {
    audioPlayer.stop();
    setSillyResult('idle');
    setSillyIndex((prev) => (prev + 1) % SILLY_ROUNDS.length);
  };

  // Step 6 handlers
  const handleSpinWheel = () => {
    if (wheelSpinning) return;
    audioPlayer.unlock();
    audioPlayer.stop();
    audioPlayer.playChime('start');

    const segCount = HB_WHEEL_SEGMENTS.length;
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
      const winner = HB_WHEEL_SEGMENTS[pickedIndex];
      setWheelSpinning(false);
      setSelectedSegment(winner);
      audioPlayer.playChime('celebrate');
      void playClip('q1_prompt', 'How are you today?');
    }, 3000);
  };

  const activeBoxItem = boxes.find((b) => b.id === activeBoxId) ?? null;
  const hasWelcomeVideo = Boolean(media.welcomeUrl && resolveVideoEmbed(media.welcomeUrl));
  const hasTopic1Video = Boolean(media.topic1Url && resolveVideoEmbed(media.topic1Url));
  const hasTopic2Video = Boolean(media.topic2Url && resolveVideoEmbed(media.topic2Url));
  const hasGoodbyeVideo = Boolean(media.goodbyeUrl && resolveVideoEmbed(media.goodbyeUrl));

  return (
    <div className="space-y-4">
      {/* Top HoneyBees Live-Class Header & Pacing Bar */}
      <div className="bg-white rounded-3xl border border-[#663399]/16 p-4 sm:p-5 shadow-sm space-y-3.5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="space-y-0.5 min-w-0">
            <div className="flex flex-wrap items-center gap-2 text-xs font-bold text-[#663399]">
              <Presentation className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Clase en Vivo · HoneyBees (4–7 años · pre-lectores)</span>
              <span aria-hidden="true">·</span>
              <span className="inline-flex items-center gap-1 text-[#594372] tabular-nums">
                <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                39 min online
              </span>
            </div>
            <h2 className="font-display text-xl sm:text-2xl font-extrabold text-[#2A1442] text-balance">
              My Feelings! — How are you? · I am happy, sad, angry &amp; sleepy
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            {/* Group Stars Reward Counter (live motivation for 4–7 yrs) */}
            <button
              type="button"
              onClick={handleAddGroupStar}
              title="Sumar una estrella al grupo"
              className="min-h-[42px] px-3.5 py-2 rounded-xl bg-[#FFFDF2] border border-[#FFD600] hover:bg-[#FFF4B8] text-[#2A1442] font-display text-xs font-extrabold inline-flex items-center gap-1.5 whitespace-nowrap transition-transform active:scale-95 tabular-nums"
            >
              <Star className="w-4 h-4 text-[#D97706] fill-[#FFD600]" aria-hidden="true" />
              <span>{groupStars} Estrellas</span>
            </button>

            {isPrimaryAdmin && (
              <button
                type="button"
                onClick={() => {
                  setDraftMedia(media);
                  setMediaError(null);
                  setMediaSavedMsg(null);
                  setShowMediaEditor((prev) => !prev);
                }}
                className={`min-h-[42px] px-3.5 py-2 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 whitespace-nowrap transition-colors ${
                  showMediaEditor
                    ? 'bg-[#FFD600] text-[#2A1442]'
                    : 'bg-[#FAF5FF] hover:bg-[#EFE4FA] text-[#663399] border border-[#663399]/18'
                }`}
              >
                <Video className="w-4 h-4" aria-hidden="true" />
                <span className="tabular-nums">Videos ({configuredVideoCount}/4)</span>
              </button>
            )}

            <button
              type="button"
              onClick={onToggleTeacherTip}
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
              onClick={onToggleProjection}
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

        {/* Collapsible 4-Video Attachment Panel (Primary Admin Only) */}
        {isPrimaryAdmin && showMediaEditor && (
          <form
            onSubmit={handleSaveVideos}
            className="rounded-2xl bg-[#FAF5FF] border-2 border-[#663399]/20 p-4 sm:p-5 space-y-4"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3 className="font-display text-base font-extrabold text-[#2A1442]">
                  Adjuntar videos de la Clase en Vivo · HoneyBees (My Feelings)
                </h3>
                <p className="text-xs text-[#594372] mt-0.5">
                  Pega enlaces de <strong>YouTube</strong> o <strong>Google Drive</strong> (público: cualquier persona con el enlace). Todas tus maestras autorizadas podrán reproducirlos aquí mismo durante Zoom.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowMediaEditor(false)}
                aria-label="Cerrar panel de videos"
                className="min-w-[34px] min-h-[34px] rounded-lg bg-white hover:bg-[#EFE4FA] text-[#663399] flex items-center justify-center shrink-0"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
              {/* Slot 1: Welcome Video */}
              <div className="rounded-2xl bg-white border border-[#663399]/16 p-3.5 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <p className="font-display text-xs font-extrabold text-[#2A1442] inline-flex items-center gap-1.5">
                    <Music className="w-3.5 h-3.5 text-[#663399]" aria-hidden="true" />
                    1. Video de Bienvenida (Hello Song)
                  </p>
                  {draftMedia.welcomeUrl && (
                    <button
                      type="button"
                      onClick={() =>
                        setDraftMedia((prev) => ({ ...prev, welcomeUrl: '', welcomeTitle: '' }))
                      }
                      className="text-[11px] font-bold text-[#663399] hover:underline"
                    >
                      Quitar
                    </button>
                  )}
                </div>
                <input
                  type="text"
                  maxLength={120}
                  value={draftMedia.welcomeTitle}
                  onChange={(e) =>
                    setDraftMedia((prev) => ({ ...prev, welcomeTitle: e.target.value }))
                  }
                  placeholder="Título (ej. Hello Song — Super Simple)"
                  className="w-full min-h-[38px] px-3 py-1.5 rounded-xl bg-[#FDFBF7] border border-[#663399]/20 text-xs font-semibold text-[#2A1442] focus:outline-none focus:border-[#663399]"
                />
                <input
                  type="url"
                  maxLength={500}
                  value={draftMedia.welcomeUrl}
                  onChange={(e) =>
                    setDraftMedia((prev) => ({ ...prev, welcomeUrl: e.target.value }))
                  }
                  placeholder="https://www.youtube.com/watch?v=... o Google Drive"
                  className="w-full min-h-[38px] px-3 py-1.5 rounded-xl bg-[#FDFBF7] border border-[#663399]/20 text-xs text-[#2A1442] focus:outline-none focus:border-[#663399]"
                />
              </div>

              {/* Slot 2: Topic Video 1 */}
              <div className="rounded-2xl bg-white border border-[#663399]/16 p-3.5 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <p className="font-display text-xs font-extrabold text-[#2A1442] inline-flex items-center gap-1.5">
                    <Film className="w-3.5 h-3.5 text-[#663399]" aria-hidden="true" />
                    2. Video del Tema 1 (My Feelings)
                  </p>
                  {draftMedia.topic1Url && (
                    <button
                      type="button"
                      onClick={() =>
                        setDraftMedia((prev) => ({ ...prev, topic1Url: '', topic1Title: '' }))
                      }
                      className="text-[11px] font-bold text-[#663399] hover:underline"
                    >
                      Quitar
                    </button>
                  )}
                </div>
                <input
                  type="text"
                  maxLength={120}
                  value={draftMedia.topic1Title}
                  onChange={(e) =>
                    setDraftMedia((prev) => ({ ...prev, topic1Title: e.target.value }))
                  }
                  placeholder="Título (ej. If You're Happy and You Know It)"
                  className="w-full min-h-[38px] px-3 py-1.5 rounded-xl bg-[#FDFBF7] border border-[#663399]/20 text-xs font-semibold text-[#2A1442] focus:outline-none focus:border-[#663399]"
                />
                <input
                  type="url"
                  maxLength={500}
                  value={draftMedia.topic1Url}
                  onChange={(e) =>
                    setDraftMedia((prev) => ({ ...prev, topic1Url: e.target.value }))
                  }
                  placeholder="https://www.youtube.com/watch?v=... o Google Drive"
                  className="w-full min-h-[38px] px-3 py-1.5 rounded-xl bg-[#FDFBF7] border border-[#663399]/20 text-xs text-[#2A1442] focus:outline-none focus:border-[#663399]"
                />
              </div>

              {/* Slot 3: Topic Video 2 */}
              <div className="rounded-2xl bg-white border border-[#663399]/16 p-3.5 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <p className="font-display text-xs font-extrabold text-[#2A1442] inline-flex items-center gap-1.5">
                    <Film className="w-3.5 h-3.5 text-[#663399]" aria-hidden="true" />
                    3. Video del Tema 2 (Cuento o Canción 2)
                  </p>
                  {draftMedia.topic2Url && (
                    <button
                      type="button"
                      onClick={() =>
                        setDraftMedia((prev) => ({ ...prev, topic2Url: '', topic2Title: '' }))
                      }
                      className="text-[11px] font-bold text-[#663399] hover:underline"
                    >
                      Quitar
                    </button>
                  )}
                </div>
                <input
                  type="text"
                  maxLength={120}
                  value={draftMedia.topic2Title}
                  onChange={(e) =>
                    setDraftMedia((prev) => ({ ...prev, topic2Title: e.target.value }))
                  }
                  placeholder="Título (ej. How Are You? Feelings Chant)"
                  className="w-full min-h-[38px] px-3 py-1.5 rounded-xl bg-[#FDFBF7] border border-[#663399]/20 text-xs font-semibold text-[#2A1442] focus:outline-none focus:border-[#663399]"
                />
                <input
                  type="url"
                  maxLength={500}
                  value={draftMedia.topic2Url}
                  onChange={(e) =>
                    setDraftMedia((prev) => ({ ...prev, topic2Url: e.target.value }))
                  }
                  placeholder="https://www.youtube.com/watch?v=... o Google Drive"
                  className="w-full min-h-[38px] px-3 py-1.5 rounded-xl bg-[#FDFBF7] border border-[#663399]/20 text-xs text-[#2A1442] focus:outline-none focus:border-[#663399]"
                />
              </div>

              {/* Slot 4: Goodbye Video */}
              <div className="rounded-2xl bg-white border border-[#663399]/16 p-3.5 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <p className="font-display text-xs font-extrabold text-[#2A1442] inline-flex items-center gap-1.5">
                    <Music className="w-3.5 h-3.5 text-[#663399]" aria-hidden="true" />
                    4. Video de Despedida (Goodbye Song)
                  </p>
                  {draftMedia.goodbyeUrl && (
                    <button
                      type="button"
                      onClick={() =>
                        setDraftMedia((prev) => ({ ...prev, goodbyeUrl: '', goodbyeTitle: '' }))
                      }
                      className="text-[11px] font-bold text-[#663399] hover:underline"
                    >
                      Quitar
                    </button>
                  )}
                </div>
                <input
                  type="text"
                  maxLength={120}
                  value={draftMedia.goodbyeTitle}
                  onChange={(e) =>
                    setDraftMedia((prev) => ({ ...prev, goodbyeTitle: e.target.value }))
                  }
                  placeholder="Título (ej. Bye Bye Goodbye Song)"
                  className="w-full min-h-[38px] px-3 py-1.5 rounded-xl bg-[#FDFBF7] border border-[#663399]/20 text-xs font-semibold text-[#2A1442] focus:outline-none focus:border-[#663399]"
                />
                <input
                  type="url"
                  maxLength={500}
                  value={draftMedia.goodbyeUrl}
                  onChange={(e) =>
                    setDraftMedia((prev) => ({ ...prev, goodbyeUrl: e.target.value }))
                  }
                  placeholder="https://www.youtube.com/watch?v=... o Google Drive"
                  className="w-full min-h-[38px] px-3 py-1.5 rounded-xl bg-[#FDFBF7] border border-[#663399]/20 text-xs text-[#2A1442] focus:outline-none focus:border-[#663399]"
                />
              </div>
            </div>

            {mediaError && (
              <p className="text-xs font-semibold text-red-700 bg-red-50 rounded-xl p-2.5">
                {mediaError}
              </p>
            )}
            {mediaSavedMsg && (
              <p className="text-xs font-bold text-emerald-800 bg-emerald-50 rounded-xl p-2.5 inline-flex items-center gap-1.5">
                <Check className="w-4 h-4 shrink-0" aria-hidden="true" />
                {mediaSavedMsg}
              </p>
            )}

            <div className="flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowMediaEditor(false)}
                className="min-h-[42px] px-4 py-2 rounded-xl bg-white border border-[#663399]/18 text-xs font-bold text-[#663399]"
              >
                Cancelar
              </button>
              <button
                type="submit"
                disabled={savingMedia}
                className="min-h-[42px] px-5 py-2 rounded-xl bg-[#663399] hover:bg-[#552882] disabled:opacity-60 text-white font-display text-xs font-extrabold inline-flex items-center gap-1.5"
              >
                {savingMedia ? (
                  <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                ) : (
                  <Check className="w-4 h-4 text-[#FFD600]" aria-hidden="true" />
                )}
                Guardar videos en la nube
              </button>
            </div>
          </form>
        )}

        {/* 7-Step HoneyBees Live Activity Bar */}
        <div
          className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2"
          role="tablist"
          aria-label="Pasos de la clase en vivo HoneyBees My Feelings"
        >
          {HB_ACTIVITIES.map((act) => {
            const isSelected = act.id === activeActivity;
            return (
              <button
                key={act.id}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => handleSelectActivity(act.id)}
                className={`min-h-[48px] px-2.5 py-2 rounded-2xl text-left transition-all flex flex-col justify-center ${
                  isSelected
                    ? 'bg-[#FFD600] text-[#2A1442] shadow-xs ring-2 ring-[#2A1442]/10'
                    : 'bg-[#F5F0FA] hover:bg-[#EDE4F7] text-[#4A3363]'
                }`}
              >
                <span className="font-display text-xs font-extrabold truncate">
                  {act.shortTitle}
                </span>
                <span className="text-[11px] font-semibold opacity-80 tabular-nums">
                  {act.durationMin} min
                </span>
              </button>
            );
          })}
        </div>

        {/* Optional Teacher Tip */}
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
      {/* MAIN HONEYBEES INTERACTIVE STAGE                                     */}
      {/* ==================================================================== */}
      <div className="bg-white rounded-3xl border border-[#663399]/16 p-5 sm:p-7 shadow-sm">
        {/* STEP 1: WELCOME + WELCOME VIDEO */}
        {activeActivity === 'welcome' && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
              <div className="lg:col-span-5 flex flex-col items-center text-center space-y-4">
                <HoneyBotMascot
                  mood={speakingKey ? 'speaking' : 'happy'}
                  size="lg"
                />
                <div className="space-y-1.5">
                  <p className="text-xs font-bold text-[#663399]">
                    HoneyBees · Clase Muestra en Vivo
                  </p>
                  <h3 className="font-display text-3xl sm:text-4xl font-extrabold text-[#2A1442]">
                    Hello, HoneyBees!
                  </h3>
                  <p className="font-display text-lg font-bold text-[#663399]">
                    “How are you today?”
                  </p>
                </div>

                <div className="flex flex-wrap items-center justify-center gap-2.5">
                  <button
                    type="button"
                    onClick={() =>
                      void playClip(
                        'welcome_honeybees',
                        "Hello! I am HoneyBot. Let's speak English together!",
                      )
                    }
                    className="min-h-[48px] px-5 py-2.5 rounded-2xl bg-[#FFD600] hover:bg-[#F2CA00] text-[#2A1442] font-display text-sm font-extrabold inline-flex items-center gap-2 shadow-sm transition-transform active:scale-95 whitespace-nowrap"
                  >
                    <Volume2 className="w-5 h-5" aria-hidden="true" />
                    Hello! (HoneyBot)
                  </button>
                  <button
                    type="button"
                    onClick={() => void playClip('q1_prompt', 'How are you today?')}
                    className="min-h-[48px] px-5 py-2.5 rounded-2xl bg-[#663399] hover:bg-[#552882] text-white font-display text-sm font-extrabold inline-flex items-center gap-2 shadow-sm transition-transform active:scale-95 whitespace-nowrap"
                  >
                    <HelpCircle className="w-5 h-5 text-[#FFD600]" aria-hidden="true" />
                    How are you?
                  </button>
                </div>
              </div>

              <div className="lg:col-span-7 space-y-3">
                {loadingMedia ? (
                  <div className="rounded-3xl bg-[#FAF5FF] border border-[#663399]/14 p-10 text-center space-y-2">
                    <Loader2 className="w-6 h-6 animate-spin text-[#663399] mx-auto" aria-hidden="true" />
                    <p className="text-xs font-semibold text-[#594372]">Cargando video de bienvenida…</p>
                  </div>
                ) : hasWelcomeVideo ? (
                  <>
                    <LessonVideoCard
                      videoUrl={media.welcomeUrl}
                      videoTitle={media.welcomeTitle || 'Hello Song · Bienvenida'}
                      subtitle="Video de Bienvenida · HoneyBees"
                      ctaLabel="Reproducir bienvenida"
                      slot="song1"
                    />
                    <div className="rounded-2xl bg-[#FFFDF2] border border-[#FFD600]/80 p-3 flex items-center gap-3">
                      <img
                        src={HONEYBEES_ACTIVITY_ART.welcomeWave}
                        alt="Abejita saludando en el jardín"
                        referrerPolicy="no-referrer"
                        className="w-16 h-12 rounded-xl object-cover shrink-0 border border-[#FFD600]"
                      />
                      <p className="text-xs font-bold text-[#2A1442] leading-snug">
                        Actividad de saludo: todos mueven la mano en cámara y dicen{' '}
                        <span className="text-[#663399]">“Hello! How are you?”</span>
                      </p>
                    </div>
                  </>
                ) : (
                  <div className="rounded-3xl bg-[#FFFDF2] border-2 border-dashed border-[#FFD600] p-5 sm:p-6 text-center space-y-3.5">
                    <div className="w-full max-w-md mx-auto aspect-[16/10] rounded-2xl overflow-hidden border border-[#FFD600]/80 shadow-xs bg-white">
                      <img
                        src={HONEYBEES_ACTIVITY_ART.welcomeWave}
                        alt="Abejita saludando con la mano — Hello HoneyBees"
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="space-y-1">
                      <p className="font-display text-lg font-extrabold text-[#2A1442]">
                        Espacio para tu Video de Bienvenida
                      </p>
                      <p className="text-xs text-[#594372] max-w-md mx-auto">
                        {isPrimaryAdmin
                          ? 'Adjunta aquí tu canción Hello Song (YouTube o Google Drive) para arrancarla con 1 clic en Zoom.'
                          : 'Pide a la administradora adjuntar el video de bienvenida para reproducirlo aquí.'}
                      </p>
                    </div>
                    {isPrimaryAdmin && (
                      <button
                        type="button"
                        onClick={() => setShowMediaEditor(true)}
                        className="min-h-[44px] px-5 py-2 rounded-2xl bg-[#663399] hover:bg-[#552882] text-white font-display text-xs font-extrabold inline-flex items-center gap-1.5"
                      >
                        <Video className="w-4 h-4 text-[#FFD600]" aria-hidden="true" />
                        Adjuntar Video de Bienvenida
                      </button>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* STEP 2: FEELINGS & TPR (SAY & ACT!) */}
        {activeActivity === 'feelings_tpr' && (
          <div className="space-y-5">
            {/* Core Question Anchor */}
            <div className="flex flex-col sm:flex-row items-center justify-between gap-3 rounded-2xl bg-[#FAF5FF] border border-[#663399]/16 p-4">
              <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2.5">
                <span className="font-display text-2xl sm:text-3xl font-extrabold text-[#2A1442]">
                  Q: <span className="text-[#663399]">“How are you?”</span>
                </span>
                <button
                  type="button"
                  onClick={() => void playClip('q1_prompt', 'How are you today?')}
                  className="min-h-[44px] px-4 py-2 rounded-xl bg-[#FFD600] hover:bg-[#F2CA00] text-[#2A1442] font-display text-sm font-extrabold inline-flex items-center gap-1.5 shadow-xs whitespace-nowrap transition-transform active:scale-95"
                >
                  <Volume2 className="w-4 h-4" aria-hidden="true" />
                  Escuchar pregunta
                </button>
              </div>

              <div className="flex flex-wrap items-center justify-center gap-2">
                <button
                  type="button"
                  onClick={() => setTprArtMode((prev) => (prev === 'kids' ? 'faces' : 'kids'))}
                  className="min-h-[40px] px-3.5 py-1.5 rounded-xl bg-white border border-[#663399]/20 hover:bg-[#EFE4FA] text-[#663399] text-xs font-bold whitespace-nowrap"
                >
                  {tprArtMode === 'kids' ? 'Cambiar a caritas' : 'Ver niños (mímica)'}
                </button>
                <button
                  type="button"
                  onClick={() => setFocusedFeelingIndex((prev) => (prev === null ? 0 : null))}
                  className="min-h-[40px] px-3.5 py-1.5 rounded-xl bg-white border border-[#663399]/20 hover:bg-[#EFE4FA] text-[#663399] text-xs font-bold whitespace-nowrap"
                >
                  {focusedFeelingIndex === null ? 'Ver 1 por 1 en grande' : 'Ver las 4 juntas'}
                </button>
              </div>
            </div>

            {focusedFeelingIndex !== null ? (
              /* Spotlight 1-by-1 mode for 4–7 yr olds */
              (() => {
                const item = FEELING_ITEMS[focusedFeelingIndex];
                const kidArt = tprArtMode === 'kids' ? getHoneyBeesKidFeelingArt(item.visualType) : null;
                return (
                  <div className="space-y-5">
                    <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
                      <div className="md:col-span-6 flex justify-center">
                        {kidArt ? (
                          <div className="w-full max-w-md aspect-[4/3] rounded-3xl overflow-hidden border-2 border-[#663399]/18 bg-[#FFFDF2] shadow-sm">
                            <img
                              src={kidArt.src}
                              alt={kidArt.alt}
                              referrerPolicy="no-referrer"
                              className="w-full h-full object-cover"
                            />
                          </div>
                        ) : (
                          <QuestionVisualCard
                            visualType={item.visualType}
                            label={item.wordEn}
                            size="lg"
                          />
                        )}
                      </div>
                      <div className="md:col-span-6 space-y-4 text-center md:text-left">
                        <p className="text-xs font-bold text-[#663399] tabular-nums">
                          Emoción {focusedFeelingIndex + 1} de 4
                        </p>
                        <p className="font-display text-4xl sm:text-5xl font-extrabold text-[#2A1442]">
                          “{item.sentenceEn}”
                        </p>
                        <div className="rounded-2xl bg-[#FFFDF2] border border-[#FFD600] px-4 py-3 inline-flex items-center gap-2 text-sm font-bold text-[#3C2456]">
                          <Hand className="w-4 h-4 text-[#663399] shrink-0" aria-hidden="true" />
                          <span>Mímica: {item.tprEs}</span>
                        </div>
                        <div className="flex flex-wrap items-center justify-center md:justify-start gap-2.5 pt-1">
                          <button
                            type="button"
                            onClick={() => void playClip(item.audioId, item.sentenceEn)}
                            className="min-h-[54px] px-6 py-3 rounded-2xl bg-[#FFD600] hover:bg-[#F2CA00] text-[#2A1442] font-display text-base font-extrabold inline-flex items-center gap-2 shadow-sm transition-transform active:scale-95 whitespace-nowrap"
                          >
                            <Volume2 className="w-5 h-5" aria-hidden="true" />
                            Escuchar: {item.sentenceEn}
                          </button>
                          <button
                            type="button"
                            onClick={() => void playClip(item.wordAudioId, item.wordEn)}
                            className="min-h-[54px] px-4 py-3 rounded-2xl bg-[#FAF5FF] hover:bg-[#EFE4FA] text-[#663399] font-display text-sm font-extrabold inline-flex items-center gap-1.5 whitespace-nowrap"
                          >
                            <Volume2 className="w-4 h-4" aria-hidden="true" />
                            Solo palabra: {item.wordEn}
                          </button>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center justify-between pt-2 border-t border-[#663399]/10">
                      <button
                        type="button"
                        onClick={() =>
                          setFocusedFeelingIndex((i) =>
                            i === null ? 0 : (i - 1 + FEELING_ITEMS.length) % FEELING_ITEMS.length,
                          )
                        }
                        className="min-h-[44px] px-4 py-2 rounded-xl bg-[#FAF5FF] hover:bg-[#EFE4FA] text-[#663399] font-bold text-xs inline-flex items-center gap-1"
                      >
                        <ChevronLeft className="w-4 h-4" aria-hidden="true" />
                        Anterior
                      </button>

                      <div className="flex items-center gap-2">
                        {FEELING_ITEMS.map((f, idx) => (
                          <button
                            key={f.id}
                            type="button"
                            onClick={() => {
                              setFocusedFeelingIndex(idx);
                              void playClip(f.audioId, f.sentenceEn);
                            }}
                            className={`min-h-[38px] px-3 py-1.5 rounded-xl font-display text-xs font-extrabold transition-colors ${
                              idx === focusedFeelingIndex
                                ? 'bg-[#663399] text-white'
                                : 'bg-[#F5F0FA] text-[#4A3363] hover:bg-[#EFE4FA]'
                            }`}
                          >
                            {f.wordEn}
                          </button>
                        ))}
                      </div>

                      <button
                        type="button"
                        onClick={() =>
                          setFocusedFeelingIndex((i) =>
                            i === null ? 0 : (i + 1) % FEELING_ITEMS.length,
                          )
                        }
                        className="min-h-[44px] px-4 py-2 rounded-xl bg-[#663399] hover:bg-[#552882] text-white font-bold text-xs inline-flex items-center gap-1"
                      >
                        Siguiente
                        <ChevronRight className="w-4 h-4" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                );
              })()
            ) : (
              /* 4-Card Giant Visual Grid */
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {FEELING_ITEMS.map((item, idx) => {
                  const isPlaying = speakingKey === item.audioId;
                  const kidArt = tprArtMode === 'kids' ? getHoneyBeesKidFeelingArt(item.visualType) : null;
                  return (
                    <div
                      key={item.id}
                      className={`rounded-3xl border-2 p-3.5 text-center space-y-3 transition-all flex flex-col justify-between ${
                        isPlaying ? 'bg-[#FFFDF2] border-[#FFD600] shadow-md' : 'bg-white border-[#663399]/16'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => void playClip(item.audioId, item.sentenceEn)}
                        className="w-full space-y-2.5 text-center transition-transform active:scale-95"
                      >
                        {kidArt ? (
                          <div className="w-full aspect-[4/3] rounded-2xl overflow-hidden border border-[#663399]/14 bg-[#FFFDF2]">
                            <img
                              src={kidArt.src}
                              alt={kidArt.alt}
                              referrerPolicy="no-referrer"
                              className="w-full h-full object-cover"
                            />
                          </div>
                        ) : (
                          <QuestionVisualCard
                            visualType={item.visualType}
                            label={item.wordEn}
                            size="md"
                          />
                        )}
                        <p className="font-display text-2xl font-extrabold text-[#2A1442]">
                          {item.sentenceEn}
                        </p>
                        <p className="text-xs font-semibold text-[#594372]">{item.tprEs}</p>
                      </button>

                      <div className="flex items-center gap-1.5 pt-1">
                        <button
                          type="button"
                          onClick={() => void playClip(item.audioId, item.sentenceEn)}
                          className="flex-1 min-h-[42px] px-3 py-1.5 rounded-xl bg-[#FFD600] hover:bg-[#F2CA00] text-[#2A1442] font-display text-xs font-extrabold inline-flex items-center justify-center gap-1"
                        >
                          <Volume2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                          Oír
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setFocusedFeelingIndex(idx);
                            void playClip(item.audioId, item.sentenceEn);
                          }}
                          className="min-h-[42px] px-3 py-1.5 rounded-xl bg-[#FAF5FF] hover:bg-[#EFE4FA] text-[#663399] font-bold text-xs whitespace-nowrap"
                        >
                          Grande
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* STEP 3: 2 TOPIC VIDEOS + QUICK PAUSE-AND-ASK DOCK */}
        {activeActivity === 'topic_videos' && (
          <div className="space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h3 className="font-display text-2xl font-extrabold text-[#2A1442]">
                  Videos del Tema · My Feelings
                </h3>
                <p className="text-xs text-[#594372]">
                  Reproduce tus 2 videos del tema y pausa en cualquier momento para preguntar “How is he/she?”.
                </p>
              </div>

              <div className="inline-flex items-center gap-1.5 p-1 bg-[#F2ECF8] rounded-2xl shrink-0">
                <button
                  type="button"
                  onClick={() => setActiveTopicVideo(1)}
                  className={`min-h-[40px] px-4 py-1.5 rounded-xl font-display text-xs font-extrabold transition-colors whitespace-nowrap ${
                    activeTopicVideo === 1
                      ? 'bg-[#663399] text-white shadow-xs'
                      : 'text-[#594372] hover:text-[#2A1442]'
                  }`}
                >
                  Video 1 {hasTopic1Video ? '✓' : ''}
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTopicVideo(2)}
                  className={`min-h-[40px] px-4 py-1.5 rounded-xl font-display text-xs font-extrabold transition-colors whitespace-nowrap ${
                    activeTopicVideo === 2
                      ? 'bg-[#663399] text-white shadow-xs'
                      : 'text-[#594372] hover:text-[#2A1442]'
                  }`}
                >
                  Video 2 {hasTopic2Video ? '✓' : ''}
                </button>
              </div>
            </div>

            {activeTopicVideo === 1 ? (
              hasTopic1Video ? (
                <LessonVideoCard
                  key="topic1"
                  videoUrl={media.topic1Url}
                  videoTitle={media.topic1Title || 'Feelings · Video 1'}
                  subtitle="Video del Tema 1 · HoneyBees"
                  ctaLabel="Reproducir Video 1"
                  slot="song1"
                />
              ) : (
                <div className="rounded-3xl bg-[#FFFDF2] border-2 border-dashed border-[#FFD600] p-8 text-center space-y-3">
                  <Film className="w-10 h-10 text-[#663399] mx-auto" aria-hidden="true" />
                  <p className="font-display text-lg font-extrabold text-[#2A1442]">
                    Aún no hay enlace en Video del Tema 1
                  </p>
                  <p className="text-xs text-[#594372] max-w-md mx-auto">
                    Ideal para una canción de emociones (ej. If You&apos;re Happy and You Know It o Feelings Song).
                  </p>
                  {isPrimaryAdmin && (
                    <button
                      type="button"
                      onClick={() => setShowMediaEditor(true)}
                      className="min-h-[44px] px-5 py-2 rounded-2xl bg-[#663399] text-white font-display text-xs font-extrabold inline-flex items-center gap-1.5"
                    >
                      <Video className="w-4 h-4 text-[#FFD600]" aria-hidden="true" />
                      Adjuntar Video 1
                    </button>
                  )}
                </div>
              )
            ) : hasTopic2Video ? (
              <LessonVideoCard
                key="topic2"
                videoUrl={media.topic2Url}
                videoTitle={media.topic2Title || 'Feelings · Video 2'}
                subtitle="Video del Tema 2 · HoneyBees"
                ctaLabel="Reproducir Video 2"
                slot="story"
              />
            ) : (
              <div className="rounded-3xl bg-[#FFFDF2] border-2 border-dashed border-[#FFD600] p-8 text-center space-y-3">
                <Film className="w-10 h-10 text-[#663399] mx-auto" aria-hidden="true" />
                <p className="font-display text-lg font-extrabold text-[#2A1442]">
                  Aún no hay enlace en Video del Tema 2
                </p>
                <p className="text-xs text-[#594372] max-w-md mx-auto">
                  Ideal para un cuento cortito, canción interactiva de “How are you?” o video grabado por Miss.
                </p>
                {isPrimaryAdmin && (
                  <button
                    type="button"
                    onClick={() => setShowMediaEditor(true)}
                    className="min-h-[44px] px-5 py-2 rounded-2xl bg-[#663399] text-white font-display text-xs font-extrabold inline-flex items-center gap-1.5"
                  >
                    <Video className="w-4 h-4 text-[#FFD600]" aria-hidden="true" />
                    Adjuntar Video 2
                  </button>
                )}
              </div>
            )}

            {/* Interactive Pause-and-Ask Mini Emotions Bar */}
            <div className="rounded-2xl bg-[#FAF5FF] border border-[#663399]/14 p-3.5 space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-xs font-bold text-[#2A1442]">
                  Apoyo rápido al pausar el video: toca para escuchar en coro
                </p>
                <button
                  type="button"
                  onClick={() => void playClip('q1_prompt', 'How are you today?')}
                  className="min-h-[34px] px-3 py-1 rounded-xl bg-[#FFD600] text-[#2A1442] font-display text-xs font-extrabold inline-flex items-center gap-1"
                >
                  <Volume2 className="w-3.5 h-3.5" aria-hidden="true" />
                  How are you?
                </button>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {FEELING_ITEMS.map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => void playClip(f.audioId, f.sentenceEn)}
                    className="min-h-[44px] px-3 py-2 rounded-xl bg-white border border-[#663399]/16 hover:border-[#663399] text-left flex items-center gap-2 transition-transform active:scale-95"
                  >
                    <QuestionVisualCard visualType={f.visualType} label={f.wordEn} size="sm" />
                    <span className="font-display text-xs sm:text-sm font-extrabold text-[#2A1442] truncate">
                      {f.sentenceEn}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* STEP 4: PEEK-A-BOO BOXES (1–4) */}
        {activeActivity === 'peekaboo_boxes' && (
          <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="font-display text-2xl sm:text-3xl font-extrabold text-[#2A1442]">
                  Peek-a-Boo! · Pick a Number (1–4)
                </h3>
                <p className="text-xs sm:text-sm text-[#594372]">
                  Cada peque dice un número (1, 2, 3, 4) o color. Al abrir la caja, responde “I am ___!” con mímica.
                </p>
              </div>

              <button
                type="button"
                onClick={handleShuffleBoxes}
                className="min-h-[44px] px-4 py-2 rounded-2xl bg-[#FAF5FF] hover:bg-[#EFE4FA] text-[#663399] font-display text-xs sm:text-sm font-extrabold inline-flex items-center gap-1.5 whitespace-nowrap"
              >
                <Shuffle className="w-4 h-4" aria-hidden="true" />
                Mezclar cajas
              </button>
            </div>

            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              {boxes.map((item, idx) => {
                const isOpen = Boolean(openedBoxes[item.id]);
                const isActive = activeBoxId === item.id;
                const boxNum = idx + 1;
                const kidArt = getHoneyBeesKidFeelingArt(item.visualType);
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleOpenBox(item)}
                    className={`min-h-[218px] rounded-3xl border-2 p-3 flex flex-col items-center justify-between text-center gap-2 transition-all active:scale-95 ${
                      isOpen
                        ? isActive
                          ? 'bg-[#FFFDF2] border-[#FFD600] shadow-md'
                          : 'bg-white border-[#663399]/25'
                        : 'bg-[#FAF5FF] border-[#663399]/25 hover:border-[#663399] shadow-sm'
                    }`}
                  >
                    {!isOpen ? (
                      <>
                        <div className="relative w-full aspect-[4/3] rounded-2xl overflow-hidden border border-[#663399]/18 bg-[#2A1442]">
                          <img
                            src={HONEYBEES_ACTIVITY_ART.peekabooBox}
                            alt={`Caja sorpresa ${boxNum}`}
                            referrerPolicy="no-referrer"
                            className="w-full h-full object-cover"
                          />
                          <span
                            className="absolute top-2 left-2 w-11 h-11 rounded-2xl flex items-center justify-center font-display text-2xl font-extrabold text-[#2A1442] border-2 border-white shadow-md tabular-nums"
                            style={{ backgroundColor: item.boxColor }}
                          >
                            {boxNum}
                          </span>
                        </div>
                        <span className="font-display text-sm font-extrabold text-[#2A1442]">
                          Box {boxNum} · {item.boxColorNameEs}
                        </span>
                      </>
                    ) : (
                      <>
                        {kidArt ? (
                          <div className="w-full aspect-[4/3] rounded-2xl overflow-hidden border border-[#663399]/14 bg-[#FFFDF2]">
                            <img
                              src={kidArt.src}
                              alt={kidArt.alt}
                              referrerPolicy="no-referrer"
                              className="w-full h-full object-cover"
                            />
                          </div>
                        ) : (
                          <QuestionVisualCard
                            visualType={item.visualType}
                            label={item.wordEn}
                            size="md"
                          />
                        )}
                        <p className="font-display text-xl font-extrabold text-[#2A1442]">
                          {item.sentenceEn}
                        </p>
                      </>
                    )}
                  </button>
                );
              })}
            </div>

            {activeBoxItem && (
              <div className="rounded-3xl bg-[#FAF5FF] border-2 border-[#FFD600] p-5 flex flex-col sm:flex-row items-center justify-between gap-4">
                <div className="space-y-1 text-center sm:text-left">
                  <p className="text-xs font-bold text-[#663399]">
                    Pregunta para el niño en turno:
                  </p>
                  <p className="font-display text-2xl sm:text-3xl font-extrabold text-[#2A1442]">
                    “How are you?” → <span className="text-[#663399]">“{activeBoxItem.sentenceEn}”</span>
                  </p>
                  <p className="text-xs font-semibold text-[#594372]">
                    Mímica: {activeBoxItem.tprEs}
                  </p>
                </div>

                <div className="flex flex-wrap items-center justify-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => void playClip('q1_prompt', 'How are you today?')}
                    className="min-h-[46px] px-4 py-2 rounded-2xl bg-white border border-[#663399]/20 text-[#663399] font-display text-xs sm:text-sm font-extrabold inline-flex items-center gap-1.5"
                  >
                    <HelpCircle className="w-4 h-4" aria-hidden="true" />
                    Oír pregunta
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      void playClip(activeBoxItem.audioId, activeBoxItem.sentenceEn)
                    }
                    className="min-h-[46px] px-5 py-2 rounded-2xl bg-[#FFD600] hover:bg-[#F2CA00] text-[#2A1442] font-display text-xs sm:text-sm font-extrabold inline-flex items-center gap-1.5 shadow-xs"
                  >
                    <Volume2 className="w-4 h-4" aria-hidden="true" />
                    Oír respuesta
                  </button>
                  <button
                    type="button"
                    onClick={handleAddGroupStar}
                    className="min-h-[46px] px-4 py-2 rounded-2xl bg-[#663399] hover:bg-[#552882] text-white font-display text-xs sm:text-sm font-extrabold inline-flex items-center gap-1.5"
                  >
                    <Star className="w-4 h-4 text-[#FFD600] fill-[#FFD600]" aria-hidden="true" />
                    +1 Estrella
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {/* STEP 5: SILLY HONEYBOT (YES / NO LISTENING GAME) */}
        {activeActivity === 'silly_honeybot' && (
          <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-xs font-bold text-[#663399] tabular-nums">
                  Ronda {sillyIndex + 1} de {SILLY_ROUNDS.length} · Comprensión auditiva
                </p>
                <h3 className="font-display text-2xl sm:text-3xl font-extrabold text-[#2A1442]">
                  Silly HoneyBot! · ¿Tiene razón o es broma?
                </h3>
              </div>

              <button
                type="button"
                onClick={handleNextSilly}
                className="min-h-[44px] px-4 py-2 rounded-2xl bg-[#663399] hover:bg-[#552882] text-white font-display text-xs sm:text-sm font-extrabold inline-flex items-center gap-1.5"
              >
                Siguiente ronda
                <ChevronRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
              <div className="md:col-span-5 flex flex-col items-center gap-3">
                {(() => {
                  const kidArt = getHoneyBeesKidFeelingArt(currentSilly.visualType);
                  if (kidArt) {
                    return (
                      <div className="w-full max-w-sm aspect-[4/3] rounded-3xl overflow-hidden border-2 border-[#663399]/18 bg-[#FFFDF2] shadow-sm">
                        <img
                          src={kidArt.src}
                          alt={kidArt.alt}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover"
                        />
                      </div>
                    );
                  }
                  return (
                    <QuestionVisualCard
                      visualType={currentSilly.visualType}
                      label={currentSilly.actualLabelEn}
                      size="lg"
                    />
                  );
                })()}
                <p className="text-xs font-semibold text-[#594372]">
                  Mira la imagen y escucha lo que dice HoneyBot
                </p>
              </div>

              <div className="md:col-span-7 space-y-4">
                <div className="rounded-3xl bg-[#FAF5FF] border border-[#663399]/16 p-5 flex items-center gap-4">
                  <HoneyBotMascot
                    mood={sillyResult === 'correct' ? 'celebrating' : 'happy'}
                    size="sm"
                  />
                  <div className="space-y-2 flex-1 min-w-0">
                    <p className="text-xs font-bold text-[#663399]">HoneyBot dice:</p>
                    <p className="font-display text-2xl sm:text-3xl font-extrabold text-[#2A1442]">
                      “{currentSilly.spokenSentenceEn}”
                    </p>
                    <button
                      type="button"
                      onClick={() =>
                        void playClip(currentSilly.spokenAudioId, currentSilly.spokenSentenceEn)
                      }
                      className="min-h-[44px] px-5 py-2 rounded-2xl bg-[#FFD600] hover:bg-[#F2CA00] text-[#2A1442] font-display text-sm font-extrabold inline-flex items-center gap-2 shadow-xs transition-transform active:scale-95"
                    >
                      <Volume2 className="w-5 h-5" aria-hidden="true" />
                      Escuchar a HoneyBot
                    </button>
                  </div>
                  <img
                    src={HONEYBEES_ACTIVITY_ART.sillyJoke}
                    alt="Abejita bromista guiñando el ojo"
                    referrerPolicy="no-referrer"
                    className="hidden sm:block w-20 h-20 rounded-2xl object-cover border-2 border-[#FFD600] bg-[#FFFDF2] shadow-xs shrink-0"
                  />
                </div>

                {/* Big YES / NO buttons */}
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => handleAnswerSilly(true)}
                    className="min-h-[68px] px-4 py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-display text-lg sm:text-xl font-extrabold inline-flex items-center justify-center gap-2 shadow-sm transition-transform active:scale-95"
                  >
                    <ThumbsUp className="w-6 h-6" aria-hidden="true" />
                    YES!
                  </button>
                  <button
                    type="button"
                    onClick={() => handleAnswerSilly(false)}
                    className="min-h-[68px] px-4 py-3 rounded-2xl bg-[#E14B4B] hover:bg-[#C93B3B] text-white font-display text-lg sm:text-xl font-extrabold inline-flex items-center justify-center gap-2 shadow-sm transition-transform active:scale-95"
                  >
                    <ThumbsDown className="w-6 h-6" aria-hidden="true" />
                    NO! Silly!
                  </button>
                </div>

                {sillyResult === 'correct' && (
                  <div className="rounded-2xl bg-emerald-50 border-2 border-emerald-300 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="space-y-0.5">
                      <p className="font-display text-base font-extrabold text-emerald-900">
                        {currentSilly.isTrue
                          ? `¡SÍ! ${currentSilly.actualSentenceEn}`
                          : `¡Ja, ja! ¡Atraparon a HoneyBot! Es: "${currentSilly.actualSentenceEn}"`}
                      </p>
                      <p className="text-xs font-semibold text-emerald-800">
                        ¡Todos juntos digan “{currentSilly.actualSentenceEn}”! ({currentSilly.tprEs})
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={handleNextSilly}
                      className="min-h-[42px] px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-display text-xs font-extrabold whitespace-nowrap shrink-0"
                    >
                      Siguiente →
                    </button>
                  </div>
                )}

                {sillyResult === 'wrong' && (
                  <div className="rounded-2xl bg-[#FFFDF2] border border-[#FFD600] p-3.5 text-xs font-bold text-[#3C2456]">
                    ¡Mira bien la carita y vuelve a escuchar a HoneyBot! Intentemos otra vez.
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* STEP 6: FEELINGS WHEEL */}
        {activeActivity === 'feelings_wheel' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
            <div className="lg:col-span-6 flex flex-col items-center space-y-4">
              <div className="relative w-72 h-72 sm:w-80 sm:h-80">
                {/* Pointer Triangle */}
                <div
                  aria-hidden="true"
                  className="absolute -top-3 left-1/2 -translate-x-1/2 z-20 w-0 h-0 border-l-[14px] border-r-[14px] border-t-[24px] border-l-transparent border-r-transparent border-t-[#2A1442] drop-shadow"
                />

                <div
                  className="w-full h-full rounded-full shadow-lg border-4 border-[#2A1442] overflow-hidden"
                  style={{
                    transform: `rotate(${wheelRotation}deg)`,
                    transition: wheelSpinning
                      ? 'transform 3s cubic-bezier(0.16, 1, 0.3, 1)'
                      : 'none',
                  }}
                >
                  <svg viewBox="0 0 240 240" className="w-full h-full">
                    {HB_WHEEL_SEGMENTS.map((seg, index) => {
                      const slice = 360 / HB_WHEEL_SEGMENTS.length;
                      const startAngle = index * slice;
                      const endAngle = startAngle + slice;
                      const midAngle = startAngle + slice / 2;
                      const textPos = polarToCartesian(120, 120, 74, midAngle);
                      return (
                        <g key={seg.id}>
                          <path
                            d={describeWedge(120, 120, 118, startAngle, endAngle)}
                            fill={seg.color}
                            stroke="#FFFFFF"
                            strokeWidth="2.5"
                          />
                          <text
                            x={textPos.x}
                            y={textPos.y}
                            fill={seg.textColor}
                            fontSize="13"
                            fontWeight="800"
                            textAnchor="middle"
                            dominantBaseline="middle"
                            transform={`rotate(${midAngle}, ${textPos.x}, ${textPos.y})`}
                          >
                            {seg.label}
                          </text>
                        </g>
                      );
                    })}
                    <circle
                      cx="120"
                      cy="120"
                      r="22"
                      fill="#FFFFFF"
                      stroke="#2A1442"
                      strokeWidth="4"
                    />
                  </svg>
                </div>
              </div>

              <button
                type="button"
                onClick={handleSpinWheel}
                disabled={wheelSpinning}
                className="min-h-[54px] px-8 py-3 rounded-2xl bg-[#FFD600] hover:bg-[#F2CA00] disabled:opacity-60 text-[#2A1442] font-display text-lg font-extrabold inline-flex items-center gap-2 shadow-md transition-transform active:scale-95"
              >
                <RotateCcw
                  className={`w-5 h-5 ${wheelSpinning ? 'animate-spin' : ''}`}
                  aria-hidden="true"
                />
                {wheelSpinning ? 'Girando…' : '¡Girar Ruleta!'}
              </button>
            </div>

            <div className="lg:col-span-6">
              {selectedSegment ? (
                <div className="rounded-3xl bg-[#FAF5FF] border-2 border-[#FFD600] p-5 sm:p-6 text-center space-y-4">
                  <div className="flex justify-center">
                    {(() => {
                      if (selectedSegment.id === 'w_star') {
                        return (
                          <div className="w-44 h-44 rounded-3xl overflow-hidden border-2 border-[#FFD600] bg-[#FFFDF2] shadow-sm">
                            <img
                              src={HONEYBEES_ACTIVITY_ART.starMedalBadge}
                              alt="Medalla Superstar HoneyBees"
                              referrerPolicy="no-referrer"
                              className="w-full h-full object-cover"
                            />
                          </div>
                        );
                      }
                      const kidArt = getHoneyBeesKidFeelingArt(selectedSegment.visualType);
                      if (kidArt) {
                        return (
                          <div className="w-full max-w-xs aspect-[4/3] rounded-3xl overflow-hidden border-2 border-[#663399]/18 bg-[#FFFDF2] shadow-sm">
                            <img
                              src={kidArt.src}
                              alt={kidArt.alt}
                              referrerPolicy="no-referrer"
                              className="w-full h-full object-cover"
                            />
                          </div>
                        );
                      }
                      return (
                        <QuestionVisualCard
                          visualType={selectedSegment.visualType}
                          label={selectedSegment.label}
                          size="lg"
                        />
                      );
                    })()}
                  </div>
                  <div className="space-y-1">
                    <p className="text-xs font-bold text-[#663399]">
                      Q: “{selectedSegment.questionEn}”
                    </p>
                    <p className="font-display text-3xl font-extrabold text-[#2A1442]">
                      “{selectedSegment.answerEn}”
                    </p>
                    <p className="text-xs font-semibold text-[#594372]">
                      {selectedSegment.tipEs}
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center justify-center gap-2">
                    <button
                      type="button"
                      onClick={() => void playClip('q1_prompt', 'How are you today?')}
                      className="min-h-[44px] px-4 py-2 rounded-xl bg-white border border-[#663399]/20 text-[#663399] font-display text-xs font-extrabold inline-flex items-center gap-1.5"
                    >
                      <HelpCircle className="w-4 h-4" aria-hidden="true" />
                      How are you?
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        void playClip(selectedSegment.audioId, selectedSegment.answerEn)
                      }
                      className="min-h-[44px] px-5 py-2 rounded-xl bg-[#FFD600] hover:bg-[#F2CA00] text-[#2A1442] font-display text-xs font-extrabold inline-flex items-center gap-1.5"
                    >
                      <Volume2 className="w-4 h-4" aria-hidden="true" />
                      Escuchar respuesta
                    </button>
                    <button
                      type="button"
                      onClick={handleAddGroupStar}
                      className="min-h-[44px] px-4 py-2 rounded-xl bg-[#663399] hover:bg-[#552882] text-white font-display text-xs font-extrabold inline-flex items-center gap-1.5"
                    >
                      <Star className="w-4 h-4 text-[#FFD600] fill-[#FFD600]" aria-hidden="true" />
                      +1 Estrella
                    </button>
                  </div>
                </div>
              ) : (
                <div className="rounded-3xl bg-[#FAF5FF] border border-[#663399]/16 p-8 text-center space-y-3">
                  <HoneyBotMascot mood="happy" size="md" />
                  <p className="font-display text-xl font-extrabold text-[#2A1442]">
                    ¡Listos para girar la ruleta!
                  </p>
                  <p className="text-sm text-[#594372]">
                    Toca <strong>¡Girar Ruleta!</strong> y cada niño responde la pregunta{' '}
                    <strong>“How are you?”</strong> con su carita en cámara.
                  </p>
                </div>
              )}
            </div>
          </div>
        )}

        {/* STEP 7: GOODBYE CHECK-OUT + GOODBYE VIDEO */}
        {activeActivity === 'goodbye' && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              {/* Left: Group Final Check-out & Celebration */}
              <div className="lg:col-span-5 rounded-3xl bg-[#FAF5FF] border border-[#663399]/16 p-5 space-y-4">
                <div className="flex items-center gap-3">
                  <HoneyBotMascot
                    mood={finalCelebrated ? 'celebrating' : 'happy'}
                    size="sm"
                  />
                  <div>
                    <p className="text-xs font-bold text-[#663399]">Cierre grupal</p>
                    <h3 className="font-display text-xl font-extrabold text-[#2A1442]">
                      How are you NOW?
                    </h3>
                  </div>
                </div>

                <p className="text-xs text-[#594372]">
                  Toca cada emoción cuando un peque responda cómo se siente al terminar su primera clase:
                </p>

                <div className="grid grid-cols-2 gap-2.5">
                  {FEELING_ITEMS.map((item) => {
                    const count = checkoutCounts[item.id] ?? 0;
                    const kidArt = getHoneyBeesKidFeelingArt(item.visualType);
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => {
                          setCheckoutCounts((prev) => ({
                            ...prev,
                            [item.id]: (prev[item.id] ?? 0) + 1,
                          }));
                          void playClip(item.audioId, item.sentenceEn);
                        }}
                        className="rounded-2xl bg-white border border-[#663399]/16 hover:border-[#663399] p-2.5 text-center space-y-1.5 transition-transform active:scale-95"
                      >
                        {kidArt ? (
                          <div className="w-full aspect-[4/3] rounded-xl overflow-hidden border border-[#663399]/12 bg-[#FFFDF2]">
                            <img
                              src={kidArt.src}
                              alt={kidArt.alt}
                              referrerPolicy="no-referrer"
                              className="w-full h-full object-cover"
                            />
                          </div>
                        ) : (
                          <QuestionVisualCard
                            visualType={item.visualType}
                            label={item.wordEn}
                            size="md"
                          />
                        )}
                        <div className="flex items-center justify-between px-1">
                          <span className="font-display text-sm font-extrabold text-[#2A1442]">
                            {item.wordEn}
                          </span>
                          <span className="text-xs font-extrabold text-[#663399] tabular-nums">
                            {count}
                          </span>
                        </div>
                      </button>
                    );
                  })}
                </div>

                {finalCelebrated && (
                  <div className="rounded-2xl bg-[#FFFDF2] border-2 border-[#FFD600] p-3 flex items-center gap-3">
                    <img
                      src={HONEYBEES_ACTIVITY_ART.starMedalBadge}
                      alt="Medalla estrella de clase completada"
                      referrerPolicy="no-referrer"
                      className="w-12 h-12 rounded-xl object-cover border border-[#FFD600] shrink-0"
                    />
                    <p className="font-display text-sm font-extrabold text-[#2A1442] leading-snug">
                      ¡Great job, HoneyBees! ¡Ganaron +3 estrellas por su primera clase!
                    </p>
                  </div>
                )}

                <div className="flex items-center gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => {
                      audioPlayer.unlock();
                      audioPlayer.playChime('celebrate');
                      setFinalCelebrated(true);
                      setGroupStars((prev) => prev + 3);
                      window.setTimeout(() => setFinalCelebrated(false), 3200);
                    }}
                    className="flex-1 min-h-[48px] px-4 py-2.5 rounded-2xl bg-[#FFD600] hover:bg-[#F2CA00] text-[#2A1442] font-display text-sm font-extrabold inline-flex items-center justify-center gap-2 shadow-sm transition-transform active:scale-95"
                  >
                    <PartyPopper className="w-5 h-5" aria-hidden="true" />
                    ¡Aplauso Final! (+3 ★)
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setCheckoutCounts({ happy: 0, sad: 0, angry: 0, sleepy: 0 })
                    }
                    title="Reiniciar conteo"
                    className="min-h-[48px] px-3.5 py-2 rounded-2xl bg-white border border-[#663399]/18 text-[#663399] text-xs font-bold"
                  >
                    <RotateCcw className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>
              </div>

              {/* Right: Goodbye Song Video + Celebration Goodbye Illustration */}
              <div className="lg:col-span-7 space-y-3">
                {hasGoodbyeVideo ? (
                  <>
                    <LessonVideoCard
                      videoUrl={media.goodbyeUrl}
                      videoTitle={media.goodbyeTitle || 'Goodbye Song · Despedida'}
                      subtitle="Video de Despedida · HoneyBees"
                      ctaLabel="Reproducir canción de despedida"
                      slot="song2"
                    />
                    <div className="rounded-2xl bg-[#FFFDF2] border border-[#FFD600]/80 p-3 flex items-center gap-3">
                      <img
                        src={HONEYBEES_ACTIVITY_ART.celebrationGoodbye}
                        alt="Abejita celebrando y diciendo adiós con confeti"
                        referrerPolicy="no-referrer"
                        className="w-16 h-12 rounded-xl object-cover shrink-0 border border-[#FFD600]"
                      />
                      <p className="text-xs font-bold text-[#2A1442] leading-snug">
                        ¡Despedida feliz! Todos dicen adiós con la mano:{' '}
                        <span className="text-[#663399]">“Bye-bye! Great job, HoneyBees!”</span>
                      </p>
                    </div>
                  </>
                ) : (
                  <div className="rounded-3xl bg-[#FFFDF2] border-2 border-dashed border-[#FFD600] p-5 sm:p-6 text-center space-y-3.5">
                    <div className="w-full max-w-md mx-auto aspect-[16/10] rounded-2xl overflow-hidden border border-[#FFD600]/80 shadow-xs bg-white">
                      <img
                        src={HONEYBEES_ACTIVITY_ART.celebrationGoodbye}
                        alt="Abejita despidiéndose con estrellas y confeti — Bye-bye HoneyBees"
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="space-y-1">
                      <p className="font-display text-lg font-extrabold text-[#2A1442]">
                        Espacio para tu Video de Despedida
                      </p>
                      <p className="text-xs text-[#594372] max-w-md mx-auto">
                        {isPrimaryAdmin
                          ? 'Adjunta tu Goodbye Song (YouTube o Google Drive) para despedir la clase cantando y diciendo "Bye-bye!".'
                          : 'Pide a la administradora adjuntar el video de despedida para reproducirlo aquí.'}
                      </p>
                    </div>
                    {isPrimaryAdmin && (
                      <button
                        type="button"
                        onClick={() => setShowMediaEditor(true)}
                        className="min-h-[44px] px-5 py-2 rounded-2xl bg-[#663399] hover:bg-[#552882] text-white font-display text-xs font-extrabold inline-flex items-center gap-1.5"
                      >
                        <Video className="w-4 h-4 text-[#FFD600]" aria-hidden="true" />
                        Adjuntar Video de Despedida
                      </button>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

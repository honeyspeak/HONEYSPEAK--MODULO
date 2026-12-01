export type QuestionVisualType =
  | 'feelings'
  | 'food'
  | 'drink'
  | 'have_got'
  | 'need'
  | 'jump'
  | 'wearing'
  | 'morning_routine'
  | 'wake_up'
  | 'wash_face'
  | 'brush_teeth'
  | 'eat_breakfast'
  | 'get_dressed'
  | 'go_to_school'
  | 'tshirt'
  | 'pants'
  | 'shoes'
  | 'dress'
  | 'hat'
  | 'jacket'
  | 'video_clothes'
  | 'colors_clothes'
  | 'feet_shoes'
  | 'feeling_happy'
  | 'feeling_sad'
  | 'feeling_angry'
  | 'feeling_sleepy'
  | 'royals_greeting'
  | 'royals_music'
  | 'royals_soccer'
  | 'royals_games'
  | 'royals_pizza'
  | 'royals_dog'
  | 'royals_cat'
  | 'generic';

export interface RoutineCard {
  id: string;
  label: string;
  spokenPhrase: string;
  audioId: string;
  visualType: QuestionVisualType;
}

export interface RoutineBuilderConfig {
  title: string;
  subtitleEs: string;
  promptAudioId: string;
  promptText: string;
  minSteps: number;
  maxSteps: number;
  stepLabel?: string;
  stripTitle?: string;
  hearAllLabel?: string;
  cueStripTitle?: string;
  cards: RoutineCard[];
}

export interface ListenMatchItem {
  id: string;
  label: string;
  spokenSentence: string;
  audioId: string;
  successAudioId: string;
  successText: string;
  visualType: QuestionVisualType;
}

export interface ListenMatchConfig {
  title: string;
  subtitleEs: string;
  promptAudioId: string;
  promptText: string;
  retryAudioId: string;
  retryText: string;
  doneAudioId: string;
  doneText: string;
  items: ListenMatchItem[];
}

export interface QuickChoice {
  label: string;
  spokenValue: string;
  icon: string;
}

export interface AnswerRule {
  id: string;
  keywords: string[];
  patterns?: string[];
  feedbackText: string;
  feedbackAudioId: string;
}

export interface PracticeQuestion {
  id: string;
  order: number;
  visualType: QuestionVisualType;
  promptText: string;
  promptAudioId: string;
  exampleText: string;
  exampleAudioId: string;
  parentTipEs: string;
  quickChoices: QuickChoice[];
  rules: AnswerRule[];
}

export interface YesNoRound {
  id: string;
  visualType: QuestionVisualType;
  visualLabel: string;
  spokenSentence: string;
  audioId: string;
  isTrue: boolean;
  correctFeedbackText: string;
  correctFeedbackAudioId: string;
  wrongFeedbackText: string;
  wrongFeedbackAudioId: string;
}

export interface YesNoGameConfig {
  title: string;
  subtitleEs: string;
  promptAudioId: string;
  promptText: string;
  doneAudioId: string;
  doneText: string;
  rounds: YesNoRound[];
}

export interface MemoryPairItem {
  id: string;
  label: string;
  spokenSentence: string;
  audioId: string;
  visualType: QuestionVisualType;
}

export interface MemoryGameConfig {
  title: string;
  subtitleEs: string;
  promptAudioId: string;
  promptText: string;
  matchAudioId: string;
  matchText: string;
  doneAudioId: string;
  doneText: string;
  pairs: MemoryPairItem[];
}

export interface FillBlankItem {
  id: string;
  questionEn: string;
  questionEs: string;
  questionAudioId: string;
  sentenceBefore: string;
  sentenceAfter: string;
  acceptedAnswers: string[];
  wordBank: string[];
  allowAnyWord?: boolean;
  exampleAnswer: string;
  fullSentenceAudioId: string;
  visualType: QuestionVisualType;
  visualLabel: string;
}

export interface FillBlankGameConfig {
  title: string;
  subtitleEs: string;
  promptAudioId: string;
  promptText: string;
  doneAudioId: string;
  doneText: string;
  items: FillBlankItem[];
}

export interface Lesson {
  id: string;
  moduleId: string;
  week: number;
  title: string;
  subtitle: string;
  welcomeAudioId: string;
  welcomeText: string;
  completionAudioId: string;
  completionText: string;
  retryAudioId: string;
  retryText: string;
  videoUrl?: string;
  videoTitle?: string;
  listenMatch?: ListenMatchConfig;
  fillBlankGame?: FillBlankGameConfig;
  yesNoGame?: YesNoGameConfig;
  memoryGame?: MemoryGameConfig;
  routineBuilder?: RoutineBuilderConfig;
  questions: PracticeQuestion[];
}

export type LessonMediaSlot = 'song1' | 'song2' | 'story';

export interface LessonMediaItem {
  slot: LessonMediaSlot;
  badgeLabel: string;
  title: string;
  url: string;
}

export interface LessonVideoSettings {
  lessonId: string;
  videoUrl: string;
  videoTitle: string;
  song1Url?: string;
  song1Title?: string;
  song2Url?: string;
  song2Title?: string;
}

export interface CurriculumLessonRef {
  id: string;
  week: number;
  title: string;
  shortTitle: string;
  level: string;
  questionCount: number;
  file: string;
  targetStructure?: string;
  vocabulary?: string[];
  canDoEs?: string;
}

export interface CurriculumModule {
  id: string;
  program?: 'honeybees' | 'explorers' | 'royals';
  moduleNumber?: number;
  totalSessions?: number;
  title: string;
  ageRange: string;
  lessons: CurriculumLessonRef[];
}

export interface CurriculumManifest {
  brand: string;
  program: string;
  schemaVersion: string;
  defaultLessonId: string;
  modules: CurriculumModule[];
}

export interface AudioClipEntry {
  src: string;
  fallbackText: string;
  lang: string;
}

export interface AudioManifest {
  version: string;
  description: string;
  clips: Record<string, AudioClipEntry>;
}

export interface MatchResult {
  matched: boolean;
  feedbackText: string;
  feedbackAudioId: string;
  matchedRuleId?: string;
  normalizedText: string;
  rawText: string;
}

export type WhisperBackend = 'webgpu' | 'wasm' | 'none';

export type WhisperLoadState = 'idle' | 'loading' | 'ready' | 'error';

export interface WhisperStatus {
  state: WhisperLoadState;
  backend: WhisperBackend;
  progress: number;
  activeFile: string;
  statusMessage: string;
  errorMessage?: string;
}

export type VoiceMode = 'mp3' | 'offline-tts' | 'visual-only';

export type MascotMood =
  | 'idle'
  | 'greeting'
  | 'speaking'
  | 'listening'
  | 'thinking'
  | 'happy'
  | 'retry'
  | 'celebrating'
  | 'singing';

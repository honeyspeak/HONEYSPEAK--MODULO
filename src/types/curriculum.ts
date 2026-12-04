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
  | 'socks'
  | 'shorts'
  | 'video_clothes'
  | 'colors_clothes'
  | 'feet_shoes'
  | 'weather_sunny'
  | 'weather_rainy'
  | 'weather_cloudy'
  | 'weather_cold'
  | 'umbrella'
  | 'weather_clothes'
  | 'family_group'
  | 'family_mom'
  | 'family_dad'
  | 'family_brother'
  | 'family_sister'
  | 'family_grandma'
  | 'family_grandpa'
  | 'house_overview'
  | 'room_kitchen'
  | 'room_bedroom'
  | 'room_bathroom'
  | 'room_living_room'
  | 'night_routine'
  | 'take_bath'
  | 'put_on_pajamas'
  | 'go_to_bed'
  | 'toy_teddy_bear'
  | 'toy_ball'
  | 'toy_doll'
  | 'toy_robot'
  | 'toy_car'
  | 'toy_blocks'
  | 'wishes_toys'
  | 'gift_box'
  | 'gift_for_family'
  | 'action_play'
  | 'action_dance'
  | 'action_run'
  | 'action_swim'
  | 'action_sing'
  | 'actions_group'
  | 'going_to_plan'
  | 'world_challenge'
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
  | 'toy_train'
  | 'toy_in_box'
  | 'toy_on_box'
  | 'toy_under_box'
  | 'teddy_in_box'
  | 'teddy_on_box'
  | 'teddy_under_box'
  | 'ball_in_box'
  | 'ball_on_box'
  | 'ball_under_box'
  | 'car_in_box'
  | 'car_on_box'
  | 'car_under_box'
  | 'mystery_box_closed'
  | 'christmas_wishlist'
  | 'gift_book'
  | 'job_doctor'
  | 'job_teacher'
  | 'job_chef'
  | 'job_firefighter'
  | 'job_pilot'
  | 'chore_make_bed'
  | 'chore_water_plants'
  | 'chore_put_away_toys'
  | 'chore_feed_pet'
  | 'chore_clean_room'
  | 'chore_wash_dishes'
  | 'chore_take_out_trash'
  | 'xmas_cookies'
  | 'xmas_tree'
  | 'xmas_wrap_presents'
  | 'xmas_exchange_gifts'
  | 'xmas_hot_chocolate'
  | 'xmas_movie'
  | 'calendar_sat_free'
  | 'calendar_sat_busy_sun_free'
  | 'calendar_dual_compare'
  | 'chat_friends_plans'
  | 'outfit_detective'
  | 'exp_outfit_blue_tshirt'
  | 'exp_outfit_black_pants'
  | 'exp_outfit_red_jacket'
  | 'exp_outfit_white_shoes'
  | 'exp_outfit_dress'
  | 'exp_outfit_shorts_hat'
  | 'exp_outfit_lineup'
  | 'roy_outfit_black_hoodie_jeans'
  | 'roy_outfit_white_tshirt_sneakers'
  | 'roy_outfit_red_jacket'
  | 'roy_outfit_lineup'
  | 'roy_chore_make_bed'
  | 'gift_guitar'
  | 'generic';

export type SpeechMatchTier = 'vocabulary' | 'guided_chunk' | 'autonomous_chunk';
export type LessonReviewStatus = 'approved' | 'draft_pending_review';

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
  autonomousChunkPatterns?: string[];
  guidedChunkPatterns?: string[];
  rejectPatterns?: string[];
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

export type SpotItSceneId =
  | 'closet_room'
  | 'weather_window'
  | 'family_picnic'
  | 'dollhouse'
  | 'night_home'
  | 'toy_shop'
  | 'happy_park';

export interface SpotItTarget {
  id: string;
  hotspotId: string;
  label: string;
  spokenPrompt: string;
  promptAudioId: string;
  hintEs: string;
  successText: string;
  successAudioId: string;
}

export interface SpotItGameConfig {
  title: string;
  subtitleEs: string;
  sceneId: SpotItSceneId;
  promptAudioId: string;
  promptText: string;
  doneAudioId: string;
  doneText: string;
  targets: SpotItTarget[];
}

export interface ConnectPairItem {
  id: string;
  leftLabel: string;
  leftVisualType: QuestionVisualType;
  leftSpokenText: string;
  leftAudioId: string;
  rightLabel: string;
  rightVisualType: QuestionVisualType;
  successText: string;
  successAudioId: string;
}

export interface ConnectPairsGameConfig {
  title: string;
  subtitleEs: string;
  leftColumnTitleEs?: string;
  rightColumnTitleEs?: string;
  promptAudioId: string;
  promptText: string;
  doneAudioId: string;
  doneText: string;
  pairs: ConnectPairItem[];
}

export interface HelpBennyChoice {
  id: string;
  label: string;
  visualType: QuestionVisualType;
  isCorrect: boolean;
  spokenOnTap?: string;
  audioId?: string;
}

export interface RoyalsChatMessage {
  id: string;
  sender: 'mia' | 'emma' | 'leo' | 'sofia' | 'mateo' | 'benny' | 'you';
  text: string;
  time?: string;
}

export interface WeekendCalendarState {
  fri?: 'free' | 'busy' | 'agreed';
  sat: 'free' | 'busy' | 'agreed';
  sun: 'free' | 'busy' | 'agreed';
  highlightDay?: 'fri' | 'sat' | 'sun';
  planLabel?: string;
  ownerLabel?: string;
}

export interface DualCalendarCompare {
  leftLabel: string;
  leftState: WeekendCalendarState;
  rightLabel: string;
  rightState: WeekendCalendarState;
}

export interface HelpBennyRound {
  id: string;
  sceneVisualType: QuestionVisualType;
  sceneBadgeEs: string;
  bennyPromptText: string;
  bennyPromptAudioId: string;
  helperTipEs: string;
  chatMessages?: RoyalsChatMessage[];
  calendarState?: WeekendCalendarState;
  dualCalendars?: DualCalendarCompare;
  choices: HelpBennyChoice[];
  successText: string;
  successAudioId: string;
  retryText: string;
  retryAudioId: string;
}

export interface HelpBennyGameConfig {
  title: string;
  subtitleEs: string;
  theme?: 'weather' | 'house' | 'gifts' | 'actions' | 'general';
  promptAudioId: string;
  promptText: string;
  doneAudioId: string;
  doneText: string;
  rounds: HelpBennyRound[];
}

export interface MagicBoxWrongGuessRule {
  keywords: string[];
  replyText: string;
  replyAudioId: string;
}

export interface MagicBoxItem {
  id: string;
  boxLabelEs: string;
  clueText: string;
  clueAudioId: string;
  targetPhrase: string;
  targetAudioId: string;
  revealVisualType: QuestionVisualType;
  revealTitle: string;
  revealFeedbackText: string;
  revealFeedbackAudioId: string;
  isMysteryGuess?: boolean;
  wrongGuessRules?: MagicBoxWrongGuessRule[];
  rules: AnswerRule[];
}

export interface MagicBoxGameConfig {
  title: string;
  subtitleEs: string;
  theme?: 'magic_box' | 'magic_closet' | 'photo_box' | 'night_box' | 'toy_box' | 'plan_box' | 'treasure_chest';
  promptAudioId: string;
  promptText: string;
  doneAudioId: string;
  doneText: string;
  items: MagicBoxItem[];
}

export interface AskBennyReply {
  id: string;
  replyText?: string;
  replyAudioId?: string;
  visualType: QuestionVisualType;
  visualLabel?: string;
  text?: string;
  audioId?: string;
  badgeEs?: string;
  responseTone?: 'accept' | 'decline' | 'alternative';
}

export interface ContextualPreferenceEntry {
  id: string;
  matchTerms: string[];
  label: string;
  accepts: boolean;
  replyText: string;
  replyAudioId: string;
  visualType: QuestionVisualType;
  alternativeText?: string;
  alternativeAudioId?: string;
}

export interface DayActivityPickerConfig {
  days: Array<{ id: 'fri' | 'sat' | 'sun'; label: string; free: boolean }>;
  activities: Array<{
    id: string;
    label: string;
    spokenChunk: string;
    visualType: QuestionVisualType;
  }>;
}

export interface AskBennyConfig {
  title: string;
  subtitleEs: string;
  promptAudioId: string;
  promptText: string;
  targetQuestionText: string;
  targetQuestionAudioId: string;
  parentTipEs: string;
  visualType: QuestionVisualType;
  hideVisualUntilReply?: boolean;
  reactionStyle?: 'mystery_box' | 'party_negotiation' | 'hangout_invite';
  contextualMode?: 'explorers_party' | 'royals_plans' | 'royals_invitation';
  targetAgreements?: number;
  bennyPreferences?: ContextualPreferenceEntry[];
  bennyAvailability?: {
    fri: 'free' | 'busy';
    sat: 'free' | 'busy';
    sun: 'free' | 'busy';
  };
  dayActivityPicker?: DayActivityPickerConfig;
  rules: AnswerRule[];
  bennyReplies: AskBennyReply[];
  doneAudioId: string;
  doneText: string;
}

export interface Lesson {
  id: string;
  moduleId: string;
  week: number;
  title: string;
  subtitle: string;
  reviewStatus?: LessonReviewStatus;
  communicativeObjectiveEs?: string;
  mainChunks?: string[];
  priorKnowledgeRecycled?: string[];
  vocabulary?: string[];
  pedagogicalFlow?: string[];
  validationNoteEs?: string;
  cardVisualType?: QuestionVisualType;
  presencialSequenceHintEs?: string;
  onlineSequenceHintEs?: string;
  estimatedMinutes?: number;
  welcomeAudioId: string;
  welcomeText: string;
  completionAudioId: string;
  completionText: string;
  retryAudioId: string;
  retryText: string;
  videoUrl?: string;
  videoTitle?: string;
  listenMatch?: ListenMatchConfig;
  connectPairsGame?: ConnectPairsGameConfig;
  spotItGame?: SpotItGameConfig;
  helpBennyGame?: HelpBennyGameConfig;
  fillBlankGame?: FillBlankGameConfig;
  yesNoGame?: YesNoGameConfig;
  memoryGame?: MemoryGameConfig;
  routineBuilder?: RoutineBuilderConfig;
  magicBoxGame?: MagicBoxGameConfig;
  questions: PracticeQuestion[];
  askBenny?: AskBennyConfig;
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
  reviewStatus?: LessonReviewStatus;
  targetStructure?: string;
  mainChunks?: string[];
  communicativeObjectiveEs?: string;
  validationNoteEs?: string;
  cardVisualType?: QuestionVisualType;
  vocabulary?: string[];
  canDoEs?: string;
  presencialSequenceHintEs?: string;
  onlineSequenceHintEs?: string;
}

export interface CurriculumModule {
  id: string;
  program?: 'honeybees' | 'explorers' | 'royals';
  modality?: 'online' | 'presencial';
  moduleNumber?: number;
  totalSessions?: number;
  periodLabel?: string;
  title: string;
  subtitleEs?: string;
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
  pendingMp3?: boolean;
  reusedFrom?: string;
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
  matchTier?: SpeechMatchTier;
  tierLabelEs?: string;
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

export type VoiceMode = 'studio-tts' | 'mp3' | 'offline-tts' | 'visual-only';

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

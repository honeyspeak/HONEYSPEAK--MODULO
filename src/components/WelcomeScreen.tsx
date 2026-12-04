import { useState } from 'react';
import { Award, Clock, Mic, Music, Play, TrendingUp } from 'lucide-react';
import type {
  CurriculumLessonRef,
  Lesson,
  LessonVideoSettings,
  WhisperStatus,
} from '../types/curriculum';
import {
  formatModuleLabel,
  isTrialModule,
  MODALITY_META,
  PROGRAM_META,
  type AcademyProgram,
  type ClassGroupDoc,
  type ClassModality,
  type StudentProgressDoc,
} from '../types/groups';
import type { StudentSubmissionDoc } from '../types/submissions';
import type { EquippedAccessoryValue, StudentRewardsSummary } from '../data/lessonRewards';
import { getMissionCoverArt } from '../data/week5VisualAssets';
import { getLessonMediaItems } from '../services/lessonSettingsService';
import { ActionIllustration, type ActionIllustrationKind } from './ActionIllustration';
import { HoneyBotMascot } from './HoneyBotMascot';
import { HoneyBeesSongsTab } from './HoneyBeesSongsTab';
import { HoneyBeesTrialWelcome } from './HoneyBeesTrialWelcome';
import { ModelLoaderBanner } from './ModelLoaderBanner';
import { RewardStatusStrip } from './RewardStarBanner';
import { RoyalsTrialWelcome } from './RoyalsTrialWelcome';
import { SessionMap } from './SessionMap';
import type { StudentEvaluationDoc } from '../types/evaluations';
import { StudentProgressTab } from './StudentProgressTab';
import { VolumeInlineNotice } from './VolumeCheckButton';

interface WelcomeScreenProps {
  lesson: Lesson | null;
  lessonVideo: LessonVideoSettings | null;
  whisperStatus: WhisperStatus;
  isSpeaking: boolean;
  activeGroup: ClassGroupDoc | null;
  studentName: string;
  program: AcademyProgram;
  modality: ClassModality;
  moduleNumber: number;
  moduleTitle?: string;
  totalSessions?: number;
  unlockedSessions: number[];
  completedSessions: number[];
  completedSessionsMap: Record<string, number[]>;
  gamesBadges: string[];
  claimedRewardIds?: string[];
  equippedAccessory?: EquippedAccessoryValue;
  rewardsSummary?: StudentRewardsSummary;
  onEquipAccessory?: (accessoryId: EquippedAccessoryValue) => void;
  activeProgressDoc: StudentProgressDoc | null;
  mySubmissions: StudentSubmissionDoc[];
  myEvaluations?: StudentEvaluationDoc[];
  isCloudConnected: boolean;
  syncingCloud?: boolean;
  onConnectGoogleForProgress?: () => Promise<void>;
  selectedSessionNumber: number;
  lessonsBySession: Record<number, CurriculumLessonRef | undefined>;
  isTeacherPreview: boolean;
  isTeacherUser?: boolean;
  allowedPrograms?: AcademyProgram[];
  onSelectSession: (sessionNumber: number) => void;
  onOpenSwitchGroup: () => void;
  onExitGroupToTeacherPreview?: () => void;
  onTeacherPreviewChange?: (
    program: AcademyProgram,
    moduleNumber: number,
    modality?: ClassModality,
  ) => void;
  onStartVoicePractice: () => void;
  onStartSpeakingDirectly: () => void;
  onStartManualPractice: () => void;
  gamesBadgeEarned: boolean;
  hasStartedMission?: boolean;
  onPlayWelcome: () => void;
  onTestSound: () => void;
  onRetryModelLoad: () => void;
  onOpenParentGuide: () => void;
  activeTab?: 'practice' | 'songs' | 'progress';
  onTabChange?: (tab: 'practice' | 'songs' | 'progress') => void;
}

export function WelcomeScreen({
  lesson,
  lessonVideo,
  whisperStatus,
  isSpeaking,
  activeGroup,
  studentName,
  program,
  modality,
  moduleNumber,
  moduleTitle,
  totalSessions,
  unlockedSessions,
  completedSessions,
  completedSessionsMap,
  gamesBadges,
  claimedRewardIds = [],
  equippedAccessory = '',
  rewardsSummary,
  onEquipAccessory,
  activeProgressDoc,
  mySubmissions,
  myEvaluations = [],
  isCloudConnected,
  syncingCloud = false,
  onConnectGoogleForProgress,
  selectedSessionNumber,
  lessonsBySession,
  isTeacherPreview,
  isTeacherUser,
  allowedPrograms,
  onSelectSession,
  onOpenSwitchGroup,
  onExitGroupToTeacherPreview,
  onTeacherPreviewChange,
  onStartVoicePractice,
  onStartSpeakingDirectly,
  onStartManualPractice,
  gamesBadgeEarned,
  hasStartedMission = false,
  onPlayWelcome,
  onTestSound,
  onRetryModelLoad,
  activeTab,
  onTabChange,
}: WelcomeScreenProps) {
  const [internalHomeTab, setInternalHomeTab] = useState<'practice' | 'songs' | 'progress'>('practice');
  const rawHomeTab = activeTab ?? internalHomeTab;
  const homeTab = rawHomeTab === 'songs' && program !== 'honeybees' ? 'practice' : rawHomeTab;
  const setHomeTab = (next: 'practice' | 'songs' | 'progress') => {
    setInternalHomeTab(next);
    onTabChange?.(next);
  };
  const hasTeacherFeedback = Boolean(
    activeProgressDoc?.teacherComment?.trim() ||
      myEvaluations.length > 0 ||
      mySubmissions.some((s) => s.teacherStatus === 'reviewed' || Boolean(s.teacherNote.trim())),
  );
  const mediaItems = getLessonMediaItems(lessonVideo, lesson?.videoUrl, lesson?.videoTitle);
  const showInlineMediaFlow = mediaItems.length > 0;
  const hasListenMatch = Boolean(lesson?.listenMatch);
  const hasHelpBenny = Boolean(lesson?.helpBennyGame);
  const hasFillBlank = Boolean(lesson?.fillBlankGame);
  const hasYesNo = Boolean(lesson?.yesNoGame);
  const hasMemory = Boolean(lesson?.memoryGame);
  const hasRoutineStep = Boolean(lesson?.routineBuilder);
  const hasMagicBox = Boolean(lesson?.magicBoxGame);
  const hasAskBenny = Boolean(lesson?.askBenny);
  const hasPreSpeakingGames =
    hasListenMatch ||
    hasHelpBenny ||
    hasFillBlank ||
    hasYesNo ||
    hasMemory ||
    hasRoutineStep;
  const progMeta = PROGRAM_META[program];
  const isRoyalsTrial = program === 'royals' && isTrialModule(moduleNumber);
  const isHoneyBeesTrial = program === 'honeybees' && isTrialModule(moduleNumber);
  const isStreamlinedTrial = isRoyalsTrial || isHoneyBeesTrial;
  const showSongsTab = program === 'honeybees';

  const rawSteps: Array<{
    kind: ActionIllustrationKind;
    titleEn: string;
    titleEs: string;
  }> = [];
  if (hasListenMatch) {
    rawSteps.push({ kind: 'match_cards', titleEn: 'Listen & Match', titleEs: 'Escucha y une' });
  }
  if (hasHelpBenny) {
    rawSteps.push({ kind: 'help_benny', titleEn: 'Help Benny!', titleEs: 'Ayuda a Benny' });
  }
  if (hasFillBlank) {
    rawSteps.push({ kind: 'fill_blanks', titleEn: 'Fill Blanks', titleEs: 'Completa' });
  }
  if (hasYesNo) {
    rawSteps.push({ kind: 'yes_no', titleEn: 'Yes or No?', titleEs: '¿Sí o No?' });
  }
  if (hasMemory) {
    rawSteps.push({ kind: 'memory_cards', titleEn: 'Memory', titleEs: 'Memorama' });
  }
  if (hasRoutineStep) {
    rawSteps.push({ kind: 'build_outfit', titleEn: 'Order', titleEs: 'Ordena' });
  }
  if (hasMagicBox) {
    rawSteps.push({ kind: 'magic_box', titleEn: 'Magic Box', titleEs: 'Caja Mágica' });
  }
  if ((lesson?.questions.length ?? 0) > 0) {
    rawSteps.push({ kind: 'speak', titleEn: 'Speak!', titleEs: '¡Habla!' });
  }
  if (hasAskBenny) {
    rawSteps.push({ kind: 'ask_benny', titleEn: 'Ask Benny!', titleEs: 'Pregúntale' });
  }
  if (rawSteps.length < 3) {
    rawSteps.push({ kind: 'send_teacher', titleEn: 'Send', titleEs: 'Envía' });
  }
  const visualSteps = rawSteps.slice(0, 4).map((s, idx) => ({
    ...s,
    step: String(idx + 1),
  }));

  return (
    <section className="w-full max-w-5xl mx-auto px-4 sm:px-6 py-4 sm:py-6 flex flex-col gap-4 sm:gap-5">
      {/* Clean Student Home Switcher: Mission 01/Práctica | (Songs for HoneyBees) | Mi Progreso */}
      <div className="flex items-center justify-center sm:justify-start">
        <div
          role="tablist"
          aria-label="Secciones de HoneySpeak"
          className="inline-flex items-center gap-1.5 p-1.5 bg-[#EFE7F7] rounded-2xl w-full sm:w-auto"
        >
          <button
            type="button"
            role="tab"
            aria-selected={homeTab === 'practice'}
            onClick={() => setHomeTab('practice')}
            className={`flex-1 sm:flex-initial min-h-[44px] px-3.5 sm:px-5 py-2 rounded-xl font-display text-sm font-extrabold inline-flex items-center justify-center gap-2 transition-all whitespace-nowrap ${
              homeTab === 'practice'
                ? 'bg-white text-[#2A1442] shadow-xs'
                : 'text-[#594372] hover:text-[#2A1442]'
            }`}
          >
            <Play className="w-4 h-4 text-[#663399] fill-current shrink-0" aria-hidden="true" />
            <span>{isStreamlinedTrial ? 'Mission 01' : 'Práctica'}</span>
          </button>

          {showSongsTab && (
            <button
              type="button"
              role="tab"
              aria-selected={homeTab === 'songs'}
              onClick={() => setHomeTab('songs')}
              className={`flex-1 sm:flex-initial min-h-[44px] px-3.5 sm:px-5 py-2 rounded-xl font-display text-sm font-extrabold inline-flex items-center justify-center gap-2 transition-all whitespace-nowrap ${
                homeTab === 'songs'
                  ? 'bg-white text-[#2A1442] shadow-xs'
                  : 'text-[#594372] hover:text-[#2A1442]'
              }`}
            >
              <Music className="w-4 h-4 text-[#663399] shrink-0" aria-hidden="true" />
              <span>Songs</span>
            </button>
          )}

          <button
            type="button"
            role="tab"
            aria-selected={homeTab === 'progress'}
            onClick={() => setHomeTab('progress')}
            className={`relative flex-1 sm:flex-initial min-h-[44px] px-3.5 sm:px-5 py-2 rounded-xl font-display text-sm font-extrabold inline-flex items-center justify-center gap-2 transition-all whitespace-nowrap ${
              homeTab === 'progress'
                ? 'bg-white text-[#2A1442] shadow-xs'
                : 'text-[#594372] hover:text-[#2A1442]'
            }`}
          >
            <TrendingUp className="w-4 h-4 text-[#663399] shrink-0" aria-hidden="true" />
            <span>Mi Progreso</span>
            {hasTeacherFeedback && homeTab !== 'progress' && (
              <span
                className="w-2.5 h-2.5 rounded-full bg-[#FFD600] border border-[#663399]/30 shrink-0"
                title="Tienes comentarios de tu maestra"
              />
            )}
          </button>
        </div>
      </div>

      {homeTab === 'songs' && showSongsTab ? (
        <>
          {(isTeacherPreview || isTeacherUser) && (
            <SessionMap
              activeGroup={activeGroup}
              studentName={studentName}
              program={program}
              modality={modality}
              moduleNumber={moduleNumber}
              moduleTitle={moduleTitle}
              totalSessions={totalSessions}
              unlockedSessions={unlockedSessions}
              completedSessions={completedSessions}
              selectedSessionNumber={selectedSessionNumber}
              lessonsBySession={lessonsBySession}
              isTeacherPreview={isTeacherPreview}
              isTeacherUser={isTeacherUser}
              allowedPrograms={allowedPrograms}
              onSelectSession={onSelectSession}
              onOpenSwitchGroup={onOpenSwitchGroup}
              onExitGroupToTeacherPreview={onExitGroupToTeacherPreview}
              onTeacherPreviewChange={onTeacherPreviewChange}
            />
          )}

          <HoneyBeesSongsTab
            lesson={lesson}
            lessonVideo={lessonVideo}
            isTrial={isHoneyBeesTrial}
            isTeacherPreview={isTeacherPreview}
            isTeacherUser={isTeacherUser}
            onGoToGames={() => setHomeTab('practice')}
          />
        </>
      ) : homeTab === 'progress' ? (
        <StudentProgressTab
          studentName={studentName}
          activeGroup={activeGroup}
          program={program}
          moduleNumber={moduleNumber}
          unlockedSessions={unlockedSessions}
          completedSessions={completedSessions}
          completedSessionsMap={completedSessionsMap}
          gamesBadges={gamesBadges}
          claimedRewardIds={claimedRewardIds}
          equippedAccessory={equippedAccessory}
          onEquipAccessory={onEquipAccessory}
          lessonsBySession={lessonsBySession}
          activeProgressDoc={activeProgressDoc}
          mySubmissions={mySubmissions}
          myEvaluations={myEvaluations}
          isCloudConnected={isCloudConnected}
          isTeacherPreview={isTeacherPreview}
          syncingCloud={syncingCloud}
          hasStartedMission={hasStartedMission}
          onConnectGoogleForProgress={onConnectGoogleForProgress}
          onSelectSessionToPractice={(sessionNum) => {
            onSelectSession(sessionNum);
            setHomeTab('practice');
          }}
          onStartMissionFromProgress={
            isStreamlinedTrial
              ? () => {
                  setHomeTab('practice');
                  onStartVoicePractice();
                }
              : undefined
          }
        />
      ) : isStreamlinedTrial && lesson ? (
        <>
          {(isTeacherPreview || isTeacherUser) && (
            <SessionMap
              activeGroup={activeGroup}
              studentName={studentName}
              program={program}
              modality={modality}
              moduleNumber={moduleNumber}
              moduleTitle={moduleTitle}
              totalSessions={totalSessions}
              unlockedSessions={unlockedSessions}
              completedSessions={completedSessions}
              selectedSessionNumber={selectedSessionNumber}
              lessonsBySession={lessonsBySession}
              isTeacherPreview={isTeacherPreview}
              isTeacherUser={isTeacherUser}
              allowedPrograms={allowedPrograms}
              onSelectSession={onSelectSession}
              onOpenSwitchGroup={onOpenSwitchGroup}
              onExitGroupToTeacherPreview={onExitGroupToTeacherPreview}
              onTeacherPreviewChange={onTeacherPreviewChange}
            />
          )}

          {isHoneyBeesTrial ? (
            <HoneyBeesTrialWelcome
              studentName={studentName}
              isSpeaking={isSpeaking}
              hasStartedMission={hasStartedMission}
              whisperStatus={whisperStatus}
              onStartMission={onStartVoicePractice}
              onOpenSongs={() => setHomeTab('songs')}
              onOpenProgress={() => setHomeTab('progress')}
              onPlayWelcome={onPlayWelcome}
              onTestSound={onTestSound}
              onRetryModelLoad={onRetryModelLoad}
              onStartManualPractice={onStartManualPractice}
            />
          ) : (
            <RoyalsTrialWelcome
              studentName={studentName}
              isSpeaking={isSpeaking}
              hasStartedMission={hasStartedMission}
              whisperStatus={whisperStatus}
              onStartMission={onStartVoicePractice}
              onOpenProgress={() => setHomeTab('progress')}
              onPlayWelcome={onPlayWelcome}
              onTestSound={onTestSound}
              onRetryModelLoad={onRetryModelLoad}
              onStartManualPractice={onStartManualPractice}
            />
          )}
        </>
      ) : (
        <>
          {/* 10-Session Visual Map with Real-Time Teacher Locks */}
          <SessionMap
            activeGroup={activeGroup}
            studentName={studentName}
            program={program}
            modality={modality}
            moduleNumber={moduleNumber}
            moduleTitle={moduleTitle}
            totalSessions={totalSessions}
            unlockedSessions={unlockedSessions}
            completedSessions={completedSessions}
            selectedSessionNumber={selectedSessionNumber}
            lessonsBySession={lessonsBySession}
            isTeacherPreview={isTeacherPreview}
            isTeacherUser={isTeacherUser}
            allowedPrograms={allowedPrograms}
            onSelectSession={onSelectSession}
            onOpenSwitchGroup={onOpenSwitchGroup}
            onExitGroupToTeacherPreview={onExitGroupToTeacherPreview}
            onTeacherPreviewChange={onTeacherPreviewChange}
          />

          {/* Compact Normal-Lesson Rewards Strip (Level, Stars & Quick Link to Benny Wardrobe) */}
          {!isTrialModule(moduleNumber) && rewardsSummary && (
            <RewardStatusStrip
              rewards={rewardsSummary}
              onOpenRewards={() => setHomeTab('progress')}
            />
          )}

      {/* Main Welcome Stage — Selected Session OR Friendly "Coming Soon" Card (NEVER substitutes another modality) */}
      {!lesson ? (
        <div className="bg-white rounded-3xl border border-[#663399]/14 p-7 sm:p-10 shadow-sm text-center flex flex-col items-center gap-4">
          <div className="w-32 h-32 rounded-full bg-[#FFF7CC]/85 flex items-center justify-center">
            <HoneyBotMascot mood="idle" size="md" />
          </div>
          <div className="space-y-1.5 max-w-md">
            <p className="text-xs font-bold text-[#663399] inline-flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5" aria-hidden="true" />
              {progMeta.label} · {isTrialModule(moduleNumber) ? 'Clase Muestra' : MODALITY_META[modality].label} ·{' '}
              {formatModuleLabel(moduleNumber)}
              {!isTrialModule(moduleNumber) ? ` · Semana ${selectedSessionNumber}` : ''}
            </p>
            <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#2A1442]">
              {isTrialModule(moduleNumber)
                ? 'Coming soon! · ¡Actividad en preparación!'
                : 'Coming soon! · ¡Misión en desarrollo!'}
            </h1>
            <p className="text-sm text-[#594372] leading-relaxed">
              {isTrialModule(moduleNumber)
                ? 'Tu maestra pronto agregará una actividad de clase muestra para este nivel.'
                : `La Semana ${selectedSessionNumber} de ${progMeta.label} (${MODALITY_META[modality].label} · ${formatModuleLabel(moduleNumber)}) está pendiente de desarrollo. Selecciona una semana disponible en el mapa de arriba para practicar.`}
            </p>
          </div>
        </div>
      ) : (
        <div className="bg-white rounded-3xl border border-[#663399]/14 shadow-sm overflow-hidden">
          {(() => {
            const missionCover = getMissionCoverArt(lesson.id);
            if (!missionCover) return null;
            return (
              <div className="relative w-full aspect-[16/7] sm:aspect-[16/6] bg-[#2A1442] overflow-hidden border-b border-[#663399]/12">
                <img
                  src={missionCover.src}
                  alt={missionCover.alt}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover object-center"
                />
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#2A1442]/88 via-[#2A1442]/35 to-transparent px-5 sm:px-8 py-3 flex items-end justify-between gap-2">
                  <p className="font-display text-xs sm:text-sm font-extrabold text-white drop-shadow-xs">
                    {missionCover.taglineEs}
                  </p>
                </div>
              </div>
            );
          })()}

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-10 items-center p-5 sm:p-9">
          {/* Left: Volume Reminder ABOVE HoneyBot + Signature Yellow Speaker Button */}
          <div className="lg:col-span-5 flex flex-col items-center justify-center text-center gap-3">
            <VolumeInlineNotice isSpeaking={isSpeaking} onTestSound={onTestSound} />

            <button
              type="button"
              onClick={onPlayWelcome}
              aria-label="Listen to HoneyBot — Escuchar saludo"
              className="group relative flex flex-col items-center gap-2.5 rounded-3xl p-2 transition-transform active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#663399]"
            >
              <div className="w-44 h-44 sm:w-52 sm:h-52 rounded-full bg-[#FFF7CC]/80 flex items-center justify-center p-2">
                <HoneyBotMascot mood={isSpeaking ? 'speaking' : 'greeting'} size="lg" />
              </div>
              <span
                className={`min-h-[46px] pl-2.5 pr-4 py-1.5 rounded-2xl font-display font-extrabold text-xs sm:text-sm inline-flex items-center gap-2 border border-[#E6BE00] border-b-4 border-b-[#D4AC00] shadow-xs transition-all group-active:translate-y-0.5 group-active:border-b-2 ${
                  isSpeaking
                    ? 'bg-[#FFD600] text-[#2A1442]'
                    : 'bg-[#FFD600] group-hover:bg-[#F2CA00] text-[#2A1442]'
                }`}
              >
                <ActionIllustration kind="listen" size="xs" animated={isSpeaking} />
                <span>{isSpeaking ? 'Listening… · Escuchando…' : 'Listen · Escuchar'}</span>
              </span>
            </button>
          </div>

          {/* Right: Title + Bilingual Step Preview + ONE Dominant Primary CTA */}
          <div className="lg:col-span-7 flex flex-col items-center lg:items-start text-center lg:text-left gap-4 sm:gap-5">
            <div className="space-y-1.5">
              <p className="text-xs sm:text-sm font-semibold text-[#663399]">
                {progMeta.label} · {isTrialModule(moduleNumber) ? 'Clase Muestra' : MODALITY_META[modality].label} ·{' '}
                {formatModuleLabel(moduleNumber)}
                {!isTrialModule(moduleNumber) ? ` · Semana ${selectedSessionNumber}` : ''}
              </p>
              <h1 className="font-display text-3xl sm:text-4xl lg:text-5xl font-extrabold text-[#2A1442] tracking-tight text-balance">
                {lesson.title}
              </h1>
              <p className="text-sm sm:text-base font-semibold text-[#594372]">
                {showInlineMediaFlow ? (
                  <>
                    <span className="text-[#2A1442] font-bold">Watch, play & speak!</span>{' '}
                    · Mira los videos, juega y practica tu inglés.
                  </>
                ) : hasPreSpeakingGames ? (
                  <>
                    <span className="text-[#2A1442] font-bold">Listen, play & speak!</span>{' '}
                    · Escucha, juega y practica tu inglés.
                  </>
                ) : (
                  <>
                    <span className="text-[#2A1442] font-bold">Listen & speak English!</span>{' '}
                    · Escucha a HoneyBot y practica en voz alta.
                  </>
                )}
              </p>
            </div>

            {/* Compact Bilingual Illustrated Step Cards */}
            <div
              className={`grid gap-2 w-full ${
                visualSteps.length === 4 ? 'grid-cols-2 sm:grid-cols-4 max-w-lg' : 'grid-cols-3 max-w-md'
              }`}
            >
              {visualSteps.map((item) => (
                <div
                  key={item.step}
                  className="rounded-2xl bg-[#FDFBF7] border border-[#663399]/12 p-2.5 flex flex-col items-center text-center gap-1"
                >
                  <ActionIllustration kind={item.kind} size="sm" />
                  <span className="font-display text-xs font-extrabold text-[#2A1442] leading-tight">
                    {item.step}. {item.titleEn}
                  </span>
                  <span className="text-[11px] font-semibold text-[#594372] leading-tight">
                    {item.titleEs}
                  </span>
                </div>
              ))}
            </div>

            {/* Earned Games Badge confirmation when child already completed games */}
            {hasPreSpeakingGames && gamesBadgeEarned && (
              <p className="text-xs sm:text-sm font-bold text-emerald-800 inline-flex items-center gap-1.5">
                <Award className="w-4 h-4 text-[#D9A700] shrink-0" aria-hidden="true" />
                <span>
                  Games Badge earned! · ¡Insignia de juegos ganada! Lista para hablar.
                </span>
              </p>
            )}

            {/* Clean unboxed summary when teacher attached songs / mini-story (non-HoneyBees) */}
            {showInlineMediaFlow && (
              <p className="text-xs sm:text-sm font-semibold text-[#594372]">
                First · Primero:{' '}
                <span className="text-[#663399] font-bold">
                  {mediaItems.map((m) => m.badgeLabel).join(' · ')}
                </span>
              </p>
            )}

            {/* Universal Vertical Stack: Primary Start/Play ALWAYS on top, Speaking ALWAYS below */}
            <div className="flex flex-col items-stretch sm:items-center lg:items-start gap-3 w-full sm:w-auto">
              <button
                type="button"
                onClick={onStartVoicePractice}
                className="w-full sm:w-auto min-h-[66px] px-9 py-4 rounded-2xl bg-[#663399] hover:bg-[#552882] border-b-4 border-[#4A1F75] active:translate-y-0.5 active:border-b-2 text-white font-display text-lg sm:text-xl font-extrabold shadow-lg shadow-[#663399]/25 inline-flex items-center justify-center gap-3 transition-all whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#663399]"
              >
                <span className="w-10 h-10 rounded-full bg-[#FFD600] text-[#2A1442] flex items-center justify-center shrink-0">
                  <Play className="w-5 h-5 fill-current ml-0.5" aria-hidden="true" />
                </span>
                <span>
                  {showInlineMediaFlow
                    ? 'Start! · ¡Empezar clase!'
                    : isTrialModule(moduleNumber)
                      ? 'Start! · ¡Empezar mi repaso!'
                      : hasPreSpeakingGames
                        ? 'Play! · ¡Empezar juegos!'
                        : 'Start! · ¡Empezar!'}
                </span>
              </button>

              {hasPreSpeakingGames &&
                (gamesBadgeEarned ? (
                  <button
                    type="button"
                    onClick={onStartSpeakingDirectly}
                    className="w-full sm:w-auto min-h-[54px] px-6 py-3 rounded-2xl bg-[#FAF5FF] hover:bg-[#EFE4FA] active:scale-[0.98] border border-[#663399]/22 text-[#663399] font-display text-sm sm:text-base font-extrabold inline-flex items-center justify-center gap-2 transition-all whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#663399]"
                  >
                    <Mic className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>
                      {program === 'royals'
                        ? 'Speak! · Reto de hablar'
                        : 'Speak! · Reto de hablar (con Papá/Mamá)'}
                    </span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={onStartSpeakingDirectly}
                    className="text-xs font-semibold text-[#594372] hover:text-[#663399] underline underline-offset-4 min-h-[36px] inline-flex items-center justify-center lg:justify-start gap-1.5"
                  >
                    <Mic className="w-3.5 h-3.5 text-[#663399]" aria-hidden="true" />
                    <span>
                      {program === 'royals'
                        ? 'Ir directo al Reto de Hablar'
                        : 'Papá/Mamá: ir directo al Reto de Hablar'}
                    </span>
                  </button>
                ))}
            </div>
          </div>
          </div>
        </div>
      )}

          {/* Friendly loader banner (hidden when idle or ready) */}
          <ModelLoaderBanner
            status={whisperStatus}
            onRetryLoad={onRetryModelLoad}
            onEnableParentMode={onStartManualPractice}
          />
        </>
      )}
    </section>
  );
}

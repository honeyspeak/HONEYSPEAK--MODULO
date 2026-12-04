import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import { ArrowLeft, GraduationCap, Loader2, MapPin, ShieldUser } from 'lucide-react';
import { AskBennyStage, type AgreedMissionPlan } from './components/AskBennyStage';
import { CompletionScreen } from './components/CompletionScreen';
import { FillBlankStage } from './components/FillBlankStage';
import { GamesCompleteStage } from './components/GamesCompleteStage';
import { GroupJoinModal } from './components/GroupJoinModal';
import { HelpBennyStage } from './components/HelpBennyStage';
import { MascotVariantProvider } from './components/HoneyBotMascot';
import { InstallAppScreen } from './components/InstallAppScreen';
import { LessonMediaStage } from './components/LessonMediaStage';
import { LessonStepRibbon, type LessonStepItem } from './components/LessonStepRibbon';
import { ListenMatchStage } from './components/ListenMatchStage';
import { MagicBoxStage } from './components/MagicBoxStage';
import { MemoryMatchStage } from './components/MemoryMatchStage';
import { OfflineIndicator } from './components/OfflineIndicator';
import { ParentModeDrawer } from './components/ParentModeDrawer';
import { PracticeStage } from './components/PracticeStage';
import { StarEarnedToast } from './components/RewardStarBanner';
import { RoutineBuilderStage } from './components/RoutineBuilderStage';
import { TeacherDashboard } from './components/TeacherDashboard';
import { VolumeReminderToast } from './components/VolumeCheckButton';
import { WelcomeScreen } from './components/WelcomeScreen';
import { YesNoStage } from './components/YesNoStage';
import {
  buildPerfectVoiceRewardId,
  buildSessionChestRewardId,
  computeStudentRewardsSummary,
  sanitizeEquippedAccessory,
  type BennyAccessoryId,
  type EquippedAccessoryValue,
} from './data/lessonRewards';
import { evaluateAnswer, extractWeekendDay } from './engine/conversationEngine';
import { auth, isPrimaryTeacherUser, signInWithGoogle } from './firebase';
import { audioPlayer } from './services/audioPlayer';
import { LocalAudioRecorder } from './services/audioRecorder';
import {
  clearStudentProfile,
  fetchClassGroupByCode,
  formatSubmissionGroupLabel,
  getRequestedGroupCodeFromUrl,
  loadClaimedRewardIds,
  loadCompletedSessionsMap,
  loadEquippedAccessory,
  loadGamesBadgesList,
  loadStudentProfile,
  markGamesBadgeEarnedLocally,
  markRewardsClaimedLocally,
  markSessionCompletedLocally,
  saveClaimedRewardIds,
  saveCompletedSessionsMap,
  saveEquippedAccessory,
  saveGamesBadgesList,
  saveStudentProfile,
  subscribeClassGroupByCode,
} from './services/classGroupsService';
import {
  loadCurriculumManifest,
  loadLessonByFile,
  loadPresencialCurriculumManifest,
} from './services/curriculumLoader';
import {
  getCompletedSessionsForRoute,
  resolveCurriculumRoute,
} from './services/curriculumRouter';
import {
  fetchLessonVideoSettings,
  getLessonMediaItems,
  subscribeLessonVideoSettings,
} from './services/lessonSettingsService';
import {
  buildStudentProgressId,
  completedMapToKeys,
  computeTotalStars,
  fetchMyStudentProfiles,
  keysToCompletedMap,
  mergeUniqueStrings,
  subscribeMyStudentProgressDoc,
  syncStudentProgressUpdate,
  upsertStudentProgressOnJoin,
} from './services/studentProgressService';
import { subscribeMyStudentEvaluations } from './services/evaluationsService';
import { subscribeMySubmissions } from './services/submissionsService';
import {
  claimInvitedTeacherProfile,
  fetchMyTeacherProfile,
} from './services/teachersService';
import { encodeCompactWavDataUrl, trimSilence16kHz } from './services/wavEncoder';
import { whisperClient } from './services/whisperClient';
import type {
  CurriculumLessonRef,
  CurriculumManifest,
  Lesson,
  LessonVideoSettings,
  ListenMatchItem,
  MascotMood,
  MatchResult,
  RoutineCard,
  WhisperStatus,
} from './types/curriculum';
import {
  DEFAULT_TEACHER_NAME,
  isTrialModule,
  type AcademyProgram,
  type ClassGroupDoc,
  type ClassModality,
  type StudentLocalProfile,
  type StudentProgressDoc,
  type TeacherProfileDoc,
} from './types/groups';
import type { StudentEvaluationDoc } from './types/evaluations';
import type {
  AnswerCaptureMode,
  SessionAnswerCapture,
  StudentSubmissionDoc,
} from './types/submissions';

type ScreenState =
  | 'welcome'
  | 'media'
  | 'listen_match'
  | 'help_benny'
  | 'fill_blank'
  | 'yes_no'
  | 'memory'
  | 'routine'
  | 'games_complete'
  | 'magic_box'
  | 'practice'
  | 'ask_benny'
  | 'complete'
  | 'teacher';

export default function App() {
  const [manifest, setManifest] = useState<CurriculumManifest | null>(null);
  const [presencialManifest, setPresencialManifest] = useState<CurriculumManifest | null>(null);
  const [presencialPreview, setPresencialPreview] = useState<{
    program: AcademyProgram;
    moduleTitle: string;
  } | null>(null);
  const [lesson, setLesson] = useState<Lesson | null>(null);
  const [lessonVideo, setLessonVideo] = useState<LessonVideoSettings | null>(null);
  const [curriculumError, setCurriculumError] = useState<string | null>(null);

  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [invitedTeacherProfile, setInvitedTeacherProfile] = useState<TeacherProfileDoc | null>(
    null,
  );
  const [checkingTeacherAccess, setCheckingTeacherAccess] = useState(false);
  const [teacherRouteRequested, setTeacherRouteRequested] = useState(() => {
    if (typeof window === 'undefined') return false;
    const params = new URLSearchParams(window.location.search);
    return (
      params.get('maestra') === '1' ||
      params.get('maestra') === 'true' ||
      params.get('teacher') === '1'
    );
  });
  const [urlGroupCode, setUrlGroupCode] = useState<string | null>(() =>
    getRequestedGroupCodeFromUrl(),
  );
  const [studentProfile, setStudentProfile] = useState<StudentLocalProfile | null>(() =>
    loadStudentProfile(),
  );
  const [activeGroup, setActiveGroup] = useState<ClassGroupDoc | null>(null);
  const [loadingGroup, setLoadingGroup] = useState<boolean>(() => Boolean(loadStudentProfile()));
  const [demoMode, setDemoMode] = useState(false);
  const [joinModalOpen, setJoinModalOpen] = useState<boolean>(() => {
    const req = getRequestedGroupCodeFromUrl();
    const saved = loadStudentProfile();
    return Boolean(req && req !== saved?.groupCode);
  });
  const [teacherPreviewModality, setTeacherPreviewModality] = useState<ClassModality>('online');
  const [teacherPreviewProgram, setTeacherPreviewProgram] = useState<AcademyProgram>('honeybees');
  const [teacherPreviewModule, setTeacherPreviewModule] = useState<number>(1);
  const [selectedSessionNumber, setSelectedSessionNumber] = useState<number>(3);
  const [loadingLessonFile, setLoadingLessonFile] = useState(false);
  const [completedSessionsMap, setCompletedSessionsMap] = useState<Record<string, number[]>>(() =>
    loadCompletedSessionsMap(),
  );
  const [gamesBadges, setGamesBadges] = useState<string[]>(() => loadGamesBadgesList());
  const [claimedRewardIds, setClaimedRewardIds] = useState<string[]>(() =>
    loadClaimedRewardIds(),
  );
  const [equippedAccessory, setEquippedAccessory] = useState<EquippedAccessoryValue>(() =>
    sanitizeEquippedAccessory(loadEquippedAccessory()),
  );
  const [preClaimStarsSnapshot, setPreClaimStarsSnapshot] = useState<number | null>(null);
  const [preClaimUnlockedAccessoryIds, setPreClaimUnlockedAccessoryIds] = useState<
    BennyAccessoryId[]
  >([]);
  const [startedMissionKeys, setStartedMissionKeys] = useState<string[]>(() => {
    try {
      const raw = window.localStorage.getItem('honeyspeak_started_missions_v1');
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed.filter((x): x is string => typeof x === 'string') : [];
    } catch {
      return [];
    }
  });
  const [myStudentProfiles, setMyStudentProfiles] = useState<StudentProgressDoc[]>([]);
  const [activeProgressDoc, setActiveProgressDoc] = useState<StudentProgressDoc | null>(null);
  const [mySubmissions, setMySubmissions] = useState<StudentSubmissionDoc[]>([]);
  const [myEvaluations, setMyEvaluations] = useState<StudentEvaluationDoc[]>([]);
  const [loadingMyProfiles, setLoadingMyProfiles] = useState(false);
  const [syncingCloud, setSyncingCloud] = useState(false);
  const [cloudSyncMessage, setCloudSyncMessage] = useState<string | null>(null);
  const [showInstallLanding, setShowInstallLanding] = useState(() => {
    if (typeof window === 'undefined') return false;
    const params = new URLSearchParams(window.location.search);
    return params.get('install') === '1' || params.get('install') === 'true';
  });

  const [screen, setScreen] = useState<ScreenState>(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      if (
        params.get('maestra') === '1' ||
        params.get('maestra') === 'true' ||
        params.get('teacher') === '1'
      ) {
        return 'teacher';
      }
    }
    return 'welcome';
  });
  const [welcomeTab, setWelcomeTab] = useState<'practice' | 'songs' | 'progress'>('practice');
  const [matchQueue, setMatchQueue] = useState<ListenMatchItem[]>([]);
  const [matchMatchedIds, setMatchMatchedIds] = useState<Set<string>>(new Set());
  const [matchFeedbackText, setMatchFeedbackText] = useState<string | null>(null);
  const [matchFeedbackTone, setMatchFeedbackTone] = useState<'success' | 'retry' | null>(null);
  const [matchWrongId, setMatchWrongId] = useState<string | null>(null);
  const [orderedRoutineCards, setOrderedRoutineCards] = useState<RoutineCard[]>([]);
  const [questionIndex, setQuestionIndex] = useState(0);
  const [completedIds, setCompletedIds] = useState<Set<string>>(new Set());
  const [sessionCaptures, setSessionCaptures] = useState<
    Record<string, SessionAnswerCapture>
  >({});
  const [agreedMissionPlan, setAgreedMissionPlan] = useState<AgreedMissionPlan | null>(null);

  const [whisperStatus, setWhisperStatus] = useState<WhisperStatus>(() =>
    whisperClient.getStatus(),
  );
  const [isRecording, setIsRecording] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [audioLevel, setAudioLevel] = useState(0);
  const [mascotMood, setMascotMood] = useState<MascotMood>('idle');
  const [showExample, setShowExample] = useState(false);
  const [lastResult, setLastResult] = useState<MatchResult | null>(null);
  const [micErrorEs, setMicErrorEs] = useState<string | null>(null);

  const [parentDrawerOpen, setParentDrawerOpen] = useState(false);
  const [parentAssistedMode, setParentAssistedMode] = useState(false);
  const [voiceModeWarning, setVoiceModeWarning] = useState(false);
  const [volumeToast, setVolumeToast] = useState<{ visible: boolean; reason: 'manual' | 'repeat' }>({
    visible: false,
    reason: 'manual',
  });
  const [starToast, setStarToast] = useState<{
    visible: boolean;
    starsLabel: string;
    message: string;
  }>({
    visible: false,
    starsLabel: '',
    message: '',
  });
  const [backGuardVisible, setBackGuardVisible] = useState(false);

  const recorderRef = useRef<LocalAudioRecorder | null>(null);
  const autoStopTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const volumeToastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const starToastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const backGuardTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const lastManualAudioTapRef = useRef<number>(0);
  const autoOpenedTeacherRef = useRef(false);
  const speechSessionRef = useRef(0);

  const isPrimaryAdmin = isPrimaryTeacherUser(user);
  const isTeacherUser = isPrimaryAdmin || Boolean(invitedTeacherProfile?.active);
  const isInActiveLesson =
    screen === 'media' ||
    screen === 'listen_match' ||
    screen === 'help_benny' ||
    screen === 'fill_blank' ||
    screen === 'yes_no' ||
    screen === 'memory' ||
    screen === 'routine' ||
    screen === 'magic_box' ||
    screen === 'practice' ||
    screen === 'ask_benny';

  // Kid-Focus Protection: guard against accidental Android "Back" button taps during active lessons.
  useEffect(() => {
    if (!isInActiveLesson) {
      setBackGuardVisible(false);
      return;
    }

    const pushGuard = () => {
      try {
        window.history.pushState({ honeyspeakKidGuard: true }, '', window.location.href);
      } catch {
        // ignore restricted history environments
      }
    };

    pushGuard();

    const handlePopState = () => {
      pushGuard();
      setBackGuardVisible(true);
      if (backGuardTimerRef.current) {
        clearTimeout(backGuardTimerRef.current);
      }
      backGuardTimerRef.current = setTimeout(() => {
        setBackGuardVisible(false);
      }, 2800);
    };

    window.addEventListener('popstate', handlePopState);
    return () => {
      window.removeEventListener('popstate', handlePopState);
      if (backGuardTimerRef.current) {
        clearTimeout(backGuardTimerRef.current);
      }
    };
  }, [isInActiveLesson]);

  const showVolumeReminder = useCallback((reason: 'manual' | 'repeat') => {
    setVolumeToast({ visible: true, reason });
    if (volumeToastTimerRef.current) {
      clearTimeout(volumeToastTimerRef.current);
    }
    volumeToastTimerRef.current = setTimeout(() => {
      setVolumeToast((prev) => ({ ...prev, visible: false }));
    }, 5500);
  }, []);

  const handleTestSound = useCallback(
    (showToast = true) => {
      audioPlayer.unlock();
      audioPlayer.playChime('success');
      if (showToast) {
        showVolumeReminder('manual');
      }
    },
    [showVolumeReminder],
  );

  const registerReplayTap = useCallback(() => {
    const now = Date.now();
    if (now - lastManualAudioTapRef.current < 6000) {
      showVolumeReminder('repeat');
      lastManualAudioTapRef.current = 0;
    } else {
      lastManualAudioTapRef.current = now;
    }
  }, [showVolumeReminder]);

  useEffect(() => {
    let activeAuthCycle = 0;
    const unsubscribeAuth = onAuthStateChanged(auth, (firebaseUser) => {
      const cycleId = ++activeAuthCycle;
      setUser(firebaseUser);
      setAuthReady(true);

      if (isPrimaryTeacherUser(firebaseUser)) {
        setInvitedTeacherProfile(null);
        setCheckingTeacherAccess(false);
        setParentDrawerOpen(false);
        if (!autoOpenedTeacherRef.current) {
          autoOpenedTeacherRef.current = true;
          // If the teacher opened a direct ?grupo=CODE invite link to test it, stay on the join/app flow!
          if (!getRequestedGroupCodeFromUrl()) {
            setScreen('teacher');
          }
        }
        return;
      }

      if (firebaseUser && firebaseUser.emailVerified && firebaseUser.email) {
        setCheckingTeacherAccess(true);
        void fetchMyTeacherProfile(firebaseUser)
          .then(async (profile) => {
            if (cycleId !== activeAuthCycle) return;
            if (profile && profile.active) {
              try {
                await claimInvitedTeacherProfile(firebaseUser, profile);
              } catch {
                // Non-fatal: teacher profile is still valid for viewing & grading assigned groups
              }
              if (cycleId !== activeAuthCycle) return;
              setInvitedTeacherProfile({ ...profile, uid: firebaseUser.uid });
              setParentDrawerOpen(false);
              if (!autoOpenedTeacherRef.current) {
                autoOpenedTeacherRef.current = true;
                if (!getRequestedGroupCodeFromUrl()) {
                  setScreen('teacher');
                }
              }
            } else {
              setInvitedTeacherProfile(null);
              autoOpenedTeacherRef.current = false;
              setScreen((prev) =>
                prev === 'teacher' && !teacherRouteRequested ? 'welcome' : prev,
              );
            }
          })
          .catch(() => {
            if (cycleId !== activeAuthCycle) return;
            setInvitedTeacherProfile(null);
            autoOpenedTeacherRef.current = false;
          })
          .finally(() => {
            if (cycleId === activeAuthCycle) {
              setCheckingTeacherAccess(false);
            }
          });
        return;
      }

      setInvitedTeacherProfile(null);
      setCheckingTeacherAccess(false);
      autoOpenedTeacherRef.current = false;
      setScreen((prev) => (prev === 'teacher' && !teacherRouteRequested ? 'welcome' : prev));
    });
    return () => {
      activeAuthCycle += 1;
      unsubscribeAuth();
    };
  }, [teacherRouteRequested]);

  // Load saved student profiles for a signed-in parent account & hydrate matching active profile
  useEffect(() => {
    if (!authReady || !user || !user.emailVerified || isTeacherUser) {
      setMyStudentProfiles([]);
      setLoadingMyProfiles(false);
      return;
    }

    let active = true;
    setLoadingMyProfiles(true);
    fetchMyStudentProfiles(user.uid)
      .then((profiles) => {
        if (!active) return;
        setMyStudentProfiles(profiles);
        if (studentProfile?.progressId) {
          const matched = profiles.find((p) => p.progressId === studentProfile.progressId);
          if (matched) {
            setCompletedSessionsMap((prevMap) => {
              const mergedKeys = mergeUniqueStrings(
                matched.completedSessionKeys,
                completedMapToKeys(prevMap),
              );
              const nextMap = keysToCompletedMap(mergedKeys);
              saveCompletedSessionsMap(nextMap);
              return nextMap;
            });
            setGamesBadges((prevBadges) => {
              const mergedBadges = mergeUniqueStrings(matched.gamesBadges, prevBadges);
              saveGamesBadgesList(mergedBadges);
              return mergedBadges;
            });
            setClaimedRewardIds((prevRewards) => {
              const mergedRewards = mergeUniqueStrings(
                matched.claimedRewardIds || [],
                prevRewards,
                40,
              );
              saveClaimedRewardIds(mergedRewards);
              return mergedRewards;
            });
            const cloudAccessory = sanitizeEquippedAccessory(matched.equippedAccessory);
            if (cloudAccessory) {
              saveEquippedAccessory(cloudAccessory);
              setEquippedAccessory(cloudAccessory);
            }
          }
        }
      })
      .catch(() => {
        if (active) setMyStudentProfiles([]);
      })
      .finally(() => {
        if (active) setLoadingMyProfiles(false);
      });

    return () => {
      active = false;
    };
  }, [authReady, user, isTeacherUser, studentProfile?.progressId]);

  // Real-time listener for the active student's cloud progress doc (picks up teacherComment & rewards live!)
  useEffect(() => {
    if (!authReady || !user || !user.emailVerified || isTeacherUser || !studentProfile?.progressId) {
      setActiveProgressDoc(null);
      return;
    }

    const unsubscribe = subscribeMyStudentProgressDoc(
      studentProfile.progressId,
      (docItem) => {
        setActiveProgressDoc(docItem);
        if (docItem?.claimedRewardIds && docItem.claimedRewardIds.length > 0) {
          setClaimedRewardIds((prev) => {
            const merged = mergeUniqueStrings(docItem.claimedRewardIds || [], prev, 40);
            if (merged.length !== prev.length) {
              saveClaimedRewardIds(merged);
            }
            return merged;
          });
        }
      },
      () => {},
    );
    return () => unsubscribe();
  }, [authReady, user, isTeacherUser, studentProfile?.progressId]);

  // Real-time listener for the signed-in family's own submitted lessons & teacher review notes
  useEffect(() => {
    if (!authReady || !user || !user.emailVerified || isTeacherUser) {
      setMySubmissions([]);
      return;
    }

    const unsubscribe = subscribeMySubmissions(
      user.uid,
      (items) => setMySubmissions(items),
      () => {},
    );
    return () => unsubscribe();
  }, [authReady, user, isTeacherUser]);

  // Real-time listener for periodic teacher-graded evaluations sent to this family's student profile(s)
  useEffect(() => {
    if (!authReady || !user || !user.emailVerified || isTeacherUser) {
      setMyEvaluations([]);
      return;
    }

    const unsubscribe = subscribeMyStudentEvaluations(
      user.uid,
      (items) => setMyEvaluations(items),
      () => {},
    );
    return () => unsubscribe();
  }, [authReady, user, isTeacherUser]);

  const refreshLessonVideo = useCallback(async (lessonId: string) => {
    const settings = await fetchLessonVideoSettings(lessonId);
    setLessonVideo(settings);
  }, []);

  // Subscribe in real time to the family's saved ClassGroup so teacher unlocks arrive live!
  useEffect(() => {
    if (!studentProfile?.groupCode) {
      setActiveGroup(null);
      setLoadingGroup(false);
      return;
    }

    setLoadingGroup((prev) => (activeGroup?.code === studentProfile.groupCode ? false : prev || !activeGroup));
    const unsubscribe = subscribeClassGroupByCode(
      studentProfile.groupCode,
      (groupDoc) => {
        setActiveGroup(groupDoc && groupDoc.active ? groupDoc : null);
        setLoadingGroup(false);
      },
      () => {
        setLoadingGroup(false);
      },
    );
    return () => unsubscribe();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [studentProfile?.groupCode]);

  const teacherAllowedPrograms = useMemo<AcademyProgram[] | undefined>(() => {
    if (isPrimaryAdmin) return undefined;
    if (invitedTeacherProfile?.allowedPrograms?.length) {
      return invitedTeacherProfile.allowedPrograms;
    }
    return undefined;
  }, [isPrimaryAdmin, invitedTeacherProfile]);

  useEffect(() => {
    if (
      teacherAllowedPrograms &&
      teacherAllowedPrograms.length > 0 &&
      !teacherAllowedPrograms.includes(teacherPreviewProgram)
    ) {
      setTeacherPreviewProgram(teacherAllowedPrograms[0]);
    }
  }, [teacherAllowedPrograms, teacherPreviewProgram]);

  const activeModality: ClassModality = activeGroup
    ? activeGroup.modality
    : teacherPreviewModality;
  const activeProgram: AcademyProgram = activeGroup
    ? activeGroup.program
    : teacherPreviewProgram;
  const activeModuleNumber: number = activeGroup
    ? activeGroup.activeModule
    : teacherPreviewModule;
  const isTeacherPreview = isTeacherUser && !activeGroup;

  const resolvedRoute = useMemo(
    () =>
      resolveCurriculumRoute(
        manifest,
        presencialManifest,
        activeModality,
        activeProgram,
        activeModuleNumber,
      ),
    [manifest, presencialManifest, activeModality, activeProgram, activeModuleNumber],
  );

  const activeTotalSessions = resolvedRoute.totalSessions;
  const lessonsBySession = resolvedRoute.lessonsBySession;

  const unlockedSessions = useMemo(() => {
    if (activeGroup) return activeGroup.unlockedSessions;
    if (isTeacherPreview) {
      return Array.from({ length: activeTotalSessions }, (_, idx) => idx + 1);
    }
    return [1, 2, 3];
  }, [activeGroup, isTeacherPreview, activeTotalSessions]);

  const completedSessionsForActiveModule = useMemo(
    () =>
      getCompletedSessionsForRoute(
        completedSessionsMap,
        activeModality,
        activeProgram,
        activeModuleNumber,
      ),
    [completedSessionsMap, activeModality, activeProgram, activeModuleNumber],
  );

  const currentMissionStorageKey = lesson
    ? `${activeGroup?.code || 'preview'}:${lesson.id}`
    : '';

  const markMissionStarted = useCallback((missionKey: string) => {
    if (!missionKey) return;
    setStartedMissionKeys((prev) => {
      if (prev.includes(missionKey)) return prev;
      const next = [...prev, missionKey].slice(-40);
      try {
        window.localStorage.setItem('honeyspeak_started_missions_v1', JSON.stringify(next));
      } catch {
        // ignore storage quota errors
      }
      return next;
    });
  }, []);

  const hasStartedCurrentMission = Boolean(
    lesson &&
      (startedMissionKeys.includes(currentMissionStorageKey) ||
        gamesBadges.includes(lesson.id) ||
        completedSessionsForActiveModule.includes(selectedSessionNumber)),
  );

  const effectiveClaimedRewardIds = useMemo(
    () => mergeUniqueStrings(claimedRewardIds, activeProgressDoc?.claimedRewardIds || [], 40),
    [claimedRewardIds, activeProgressDoc?.claimedRewardIds],
  );

  const completedSessionKeys = useMemo(
    () => completedMapToKeys(completedSessionsMap),
    [completedSessionsMap],
  );

  const realTotalStars = useMemo(() => {
    const localStars = computeTotalStars(
      completedSessionKeys,
      gamesBadges,
      effectiveClaimedRewardIds,
    );
    if (activeProgressDoc && typeof activeProgressDoc.totalStars === 'number') {
      return Math.max(activeProgressDoc.totalStars, localStars);
    }
    return localStars;
  }, [activeProgressDoc, completedSessionKeys, gamesBadges, effectiveClaimedRewardIds]);

  const studentRewardsSummary = useMemo(
    () =>
      computeStudentRewardsSummary({
        completedSessionKeys,
        gamesBadges,
        claimedRewardIds: effectiveClaimedRewardIds,
        totalStars: realTotalStars,
        hasPerfectSubmission: mySubmissions.some((s) => s.scorePercent >= 100),
      }),
    [completedSessionKeys, gamesBadges, effectiveClaimedRewardIds, realTotalStars, mySubmissions],
  );

  const activeEquippedAccessory = useMemo<EquippedAccessoryValue>(() => {
    if (!equippedAccessory) return '';
    const isUnlocked = studentRewardsSummary.accessories.some(
      (a) => a.id === equippedAccessory && a.unlocked,
    );
    return isUnlocked ? equippedAccessory : '';
  }, [equippedAccessory, studentRewardsSummary.accessories]);

  const triggerStarToast = useCallback(
    (starsLabel: string, message: string) => {
      if (isTrialModule(activeModuleNumber)) return;
      setStarToast({ visible: true, starsLabel, message });
      if (starToastTimerRef.current) {
        clearTimeout(starToastTimerRef.current);
      }
      starToastTimerRef.current = setTimeout(() => {
        setStarToast((prev) => ({ ...prev, visible: false }));
      }, 2600);
    },
    [activeModuleNumber],
  );

  // Keep selectedSessionNumber valid whenever group unlocks or curriculum route changes
  useEffect(() => {
    const allowed = isTeacherPreview
      ? Array.from({ length: activeTotalSessions }, (_, idx) => idx + 1)
      : unlockedSessions;
    if (allowed.length === 0) return;

    const currentStillAllowed = allowed.includes(selectedSessionNumber);
    const currentHasContent = Boolean(lessonsBySession[selectedSessionNumber]);
    if (currentStillAllowed && currentHasContent) return;

    const unlockedWithContent = allowed.filter((n) => Boolean(lessonsBySession[n]));
    if (unlockedWithContent.length > 0) {
      const latest = unlockedWithContent[unlockedWithContent.length - 1];
      if (latest !== selectedSessionNumber) {
        setSelectedSessionNumber(latest);
      }
      return;
    }

    if (!currentStillAllowed) {
      setSelectedSessionNumber(allowed[0]);
    }
  }, [
    activeModality,
    activeProgram,
    activeModuleNumber,
    activeTotalSessions,
    unlockedSessions,
    isTeacherPreview,
    lessonsBySession,
    selectedSessionNumber,
  ]);

  // Keep Studio TTS voice profile aligned with the student's age level and warm up lesson clips
  useEffect(() => {
    audioPlayer.setVoiceProfile(activeProgram);
    if (lesson) {
      audioPlayer.preloadLesson(lesson, activeProgram);
    }
  }, [activeProgram, lesson]);

  // Load the JSON for the currently selected session slot
  useEffect(() => {
    if (!manifest) return;
    const targetRef = lessonsBySession[selectedSessionNumber];
    if (!targetRef) {
      setLesson(null);
      setLessonVideo(null);
      setLoadingLessonFile(false);
      return;
    }
    if (lesson && lesson.id === targetRef.id) {
      return;
    }

    let active = true;
    setLoadingLessonFile(true);
    loadLessonByFile(targetRef.file)
      .then((loadedLesson) => {
        if (!active) return;
        setLesson(loadedLesson);
        setLessonVideo(null);
        setMatchQueue([]);
        setMatchMatchedIds(new Set());
        setMatchFeedbackText(null);
        setMatchFeedbackTone(null);
        setMatchWrongId(null);
        setOrderedRoutineCards([]);
        setAgreedMissionPlan(null);
        setQuestionIndex(0);
        setCompletedIds(new Set());
        setSessionCaptures({});
        setLastResult(null);
        setShowExample(false);
        setLoadingLessonFile(false);
        if (!presencialPreview && !loadedLesson.id.startsWith('presencial-')) {
          void refreshLessonVideo(loadedLesson.id);
        }
      })
      .catch((err) => {
        if (!active) return;
        setCurriculumError(
          err instanceof Error ? err.message : 'Could not load lesson curriculum.',
        );
        setLoadingLessonFile(false);
      });

    return () => {
      active = false;
    };
  }, [manifest, lessonsBySession, selectedSessionNumber, lesson, presencialPreview, refreshLessonVideo]);

  // Keep active lesson's videos/songs synced in real time for students and teachers
  useEffect(() => {
    if (!lesson?.id || presencialPreview || lesson.id.startsWith('presencial-')) {
      setLessonVideo(null);
      return;
    }
    const unsubscribe = subscribeLessonVideoSettings(lesson.id, (settings) => {
      setLessonVideo(settings);
    });
    return () => unsubscribe();
  }, [lesson?.id, presencialPreview]);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const [loadedManifest, loadedPresencial] = await Promise.all([
          loadCurriculumManifest(),
          loadPresencialCurriculumManifest().catch(() => null),
        ]);
        if (!active) return;
        setManifest(loadedManifest);
        setPresencialManifest(loadedPresencial);
      } catch (err) {
        if (!active) return;
        setCurriculumError(
          err instanceof Error ? err.message : 'Could not load lesson curriculum.',
        );
      }
    })();

    const unsubscribe = whisperClient.subscribe((nextStatus) => {
      setWhisperStatus(nextStatus);
    });
    audioPlayer.loadManifest();
    audioPlayer.initVoiceDetection(() => {});

    return () => {
      active = false;
      unsubscribe();
      audioPlayer.stop();
      recorderRef.current?.cancel();
      if (autoStopTimerRef.current) {
        clearTimeout(autoStopTimerRef.current);
      }
      if (volumeToastTimerRef.current) {
        clearTimeout(volumeToastTimerRef.current);
      }
      if (starToastTimerRef.current) {
        clearTimeout(starToastTimerRef.current);
      }
    };
  }, []);

  const stopSpeaking = useCallback(() => {
    speechSessionRef.current += 1;
    audioPlayer.stop();
    setIsSpeaking(false);
    setMascotMood((current) => (current === 'speaking' ? 'idle' : current));
  }, []);

  const speakClip = useCallback(
    async (audioId: string, fallbackText: string, moodDuringSpeech: MascotMood = 'speaking') => {
      const sessionId = ++speechSessionRef.current;
      setIsSpeaking(true);
      setMascotMood(moodDuringSpeech);
      const report = await audioPlayer.playClip(audioId, fallbackText);
      if (speechSessionRef.current === sessionId) {
        setVoiceModeWarning(report.mode === 'visual-only');
        setIsSpeaking(false);
        setMascotMood((current) => (current === 'speaking' ? 'idle' : current));
      }
      return report;
    },
    [],
  );

  const speakBilingualInstruction = useCallback(
    async (
      enText: string,
      esText: string,
      moodDuringSpeech: MascotMood = 'speaking',
      enAudioId?: string,
      esAudioId?: string,
    ) => {
      const sessionId = ++speechSessionRef.current;
      setIsSpeaking(true);
      setMascotMood(moodDuringSpeech);
      const report = await audioPlayer.playBilingualInstruction({
        enAudioId,
        esAudioId,
        enText,
        esText,
      });
      if (speechSessionRef.current === sessionId) {
        setVoiceModeWarning(report.mode === 'visual-only');
        setIsSpeaking(false);
        setMascotMood((current) => (current === 'speaking' ? 'idle' : current));
      }
      return { played: report.played, cancelled: report.cancelled };
    },
    [],
  );

  const mediaItems = useMemo(
    () => (lesson ? getLessonMediaItems(lessonVideo, lesson.videoUrl, lesson.videoTitle) : []),
    [lesson, lessonVideo],
  );

  const lessonFlowSteps = useMemo<LessonStepItem[]>(() => {
    if (!lesson) return [];
    const steps: LessonStepItem[] = [];
    if (mediaItems.length > 0) {
      steps.push({ id: 'media', labelEs: 'Video' });
    }
    if (lesson.listenMatch) steps.push({ id: 'listen_match', labelEs: 'Escucha y une' });
    if (lesson.helpBennyGame) steps.push({ id: 'help_benny', labelEs: 'Ayuda a Benny' });
    if (lesson.fillBlankGame) steps.push({ id: 'fill_blank', labelEs: 'Completa' });
    if (lesson.yesNoGame) steps.push({ id: 'yes_no', labelEs: '¿Sí o No?' });
    if (lesson.memoryGame) steps.push({ id: 'memory', labelEs: 'Memorama' });
    if (lesson.routineBuilder) steps.push({ id: 'routine', labelEs: 'Ordena' });
    if (lesson.magicBoxGame) steps.push({ id: 'magic_box', labelEs: 'Caja Mágica' });
    if (lesson.questions.length > 0) steps.push({ id: 'practice', labelEs: '¡Habla!' });
    if (lesson.askBenny) steps.push({ id: 'ask_benny', labelEs: 'Pregunta' });
    return steps;
  }, [lesson, mediaItems.length]);

  const handleMediaSpeakInstruction = useCallback(
    (enText: string, esText: string, enAudioId?: string, esAudioId?: string) =>
      speakBilingualInstruction(enText, esText, 'speaking', enAudioId, esAudioId),
    [speakBilingualInstruction],
  );

  const handleMediaGoHome = useCallback(() => {
    stopSpeaking();
    setScreen('welcome');
    setMascotMood('idle');
  }, [stopSpeaking]);

  const currentQuestion = lesson?.questions[questionIndex] ?? null;

  const playQuestionPrompt = useCallback(
    async (qIndex: number, targetLesson?: Lesson | null) => {
      const activeLesson = targetLesson || lesson;
      if (!activeLesson) return;
      const q = activeLesson.questions[qIndex];
      if (!q) return;
      await speakClip(q.promptAudioId, q.promptText, 'speaking');
    },
    [lesson, speakClip],
  );

  const recordSessionCapture = useCallback(
    (
      result: MatchResult,
      mode: AnswerCaptureMode,
      audioDataUrl = '',
      audioDurationSec = 0,
    ) => {
      if (!currentQuestion) return;
      setSessionCaptures((prev) => {
        const existing = prev[currentQuestion.id];
        const keepAudio = audioDataUrl || existing?.audioDataUrl || '';
        const keepDuration = audioDataUrl ? audioDurationSec : (existing?.audioDurationSec || 0);
        return {
          ...prev,
          [currentQuestion.id]: {
            questionId: currentQuestion.id,
            questionOrder: currentQuestion.order,
            promptText: currentQuestion.promptText,
            matched: result.matched || Boolean(existing?.matched),
            mode,
            transcript: result.rawText || existing?.transcript || '',
            feedbackText: result.feedbackText,
            audioDataUrl: keepAudio,
            audioDurationSec: keepDuration,
          },
        };
      });
    },
    [currentQuestion],
  );

  const startListenMatchStage = useCallback(
    async (targetLesson: Lesson) => {
      if (!targetLesson.listenMatch) return;
      const items = [...targetLesson.listenMatch.items];
      // Shuffle lightly so order feels like a fun game every time
      for (let i = items.length - 1; i > 0; i -= 1) {
        const j = Math.floor(Math.random() * (i + 1));
        [items[i], items[j]] = [items[j], items[i]];
      }
      setMatchQueue(items);
      setMatchMatchedIds(new Set());
      setMatchFeedbackText(null);
      setMatchFeedbackTone(null);
      setMatchWrongId(null);
      setScreen('listen_match');

      const intro = await speakBilingualInstruction(
        targetLesson.listenMatch.promptText,
        targetLesson.listenMatch.subtitleEs || '¡Escucha y toca el dibujo correcto!',
        'speaking',
        targetLesson.listenMatch.promptAudioId,
      );
      if (intro.cancelled) return;
      await new Promise((resolve) => window.setTimeout(resolve, 260));
      if (items[0]) {
        await speakClip(items[0].audioId, items[0].spokenSentence, 'speaking');
      }
    },
    [speakBilingualInstruction, speakClip],
  );

  const activeMatchTarget =
    matchQueue.find((item) => !matchMatchedIds.has(item.id)) ?? null;

  const handlePlayMatchTarget = () => {
    if (!lesson?.listenMatch) return;
    audioPlayer.unlock();
    registerReplayTap();
    if (activeMatchTarget) {
      void speakClip(
        activeMatchTarget.audioId,
        activeMatchTarget.spokenSentence,
        'speaking',
      );
    } else {
      void speakClip(
        lesson.listenMatch.doneAudioId,
        lesson.listenMatch.doneText,
        'celebrating',
      );
    }
  };

  const handleSelectMatchCard = async (clickedItem: ListenMatchItem) => {
    if (!lesson?.listenMatch) return;
    audioPlayer.unlock();

    // If card is already matched, let child hear its sentence again!
    if (matchMatchedIds.has(clickedItem.id)) {
      void speakClip(clickedItem.audioId, clickedItem.spokenSentence, 'speaking');
      return;
    }

    if (!activeMatchTarget) return;

    if (clickedItem.id === activeMatchTarget.id) {
      const nextMatched = new Set(matchMatchedIds);
      nextMatched.add(clickedItem.id);
      setMatchMatchedIds(nextMatched);
      setMatchWrongId(null);
      setMatchFeedbackTone('success');
      setMatchFeedbackText(clickedItem.successText);
      setMascotMood('happy');
      audioPlayer.playChime('success');

      await speakClip(clickedItem.successAudioId, clickedItem.successText, 'happy');

      const nextTarget = matchQueue.find((item) => !nextMatched.has(item.id));
      if (nextTarget) {
        await speakClip(nextTarget.audioId, nextTarget.spokenSentence, 'speaking');
      } else {
        setMatchFeedbackText(lesson.listenMatch.doneText);
        setMascotMood('celebrating');
        audioPlayer.playChime('celebrate');
        triggerStarToast('+2 ★', '¡Escucha y une completado!');
        await speakClip(
          lesson.listenMatch.doneAudioId,
          lesson.listenMatch.doneText,
          'celebrating',
        );
      }
    } else {
      setMatchWrongId(clickedItem.id);
      setMatchFeedbackTone('retry');
      setMatchFeedbackText(lesson.listenMatch.retryText);
      setMascotMood('retry');
      audioPlayer.playChime('retry');
      await speakClip(
        lesson.listenMatch.retryAudioId,
        lesson.listenMatch.retryText,
        'retry',
      );
      setMatchWrongId(null);
      await speakClip(
        activeMatchTarget.audioId,
        activeMatchTarget.spokenSentence,
        'speaking',
      );
    }
  };

  const enterPracticeStage = (targetLesson: Lesson) => {
    setScreen('practice');
    setQuestionIndex(0);
    setLastResult(null);
    setShowExample(false);
    void (async () => {
      const intro = await speakBilingualInstruction(
        'Time to speak! Tap the microphone and say it!',
        '¡Hora de hablar! Escucha la pregunta, toca el micrófono y responde fuerte.',
        'speaking',
        'practice_intro',
        'practice_intro_es',
      );
      if (intro.cancelled) return;
      await new Promise((resolve) => window.setTimeout(resolve, 280));
      await playQuestionPrompt(0, targetLesson);
    })();
  };

  const syncCloudProgressIfSignedIn = useCallback(
    (
      nextCompletedMap: Record<string, number[]>,
      nextBadges: string[],
      targetLesson?: Lesson | null,
      nextClaimedRewards?: string[],
      nextEquippedAccessory?: EquippedAccessoryValue,
    ) => {
      if (!user || !user.emailVerified || isTeacherUser || !activeGroup || !studentProfile) {
        return;
      }
      const progressId =
        studentProfile.progressId || buildStudentProgressId(user.uid, studentProfile.studentName);
      if (!studentProfile.progressId) {
        const updatedProfile: StudentLocalProfile = { ...studentProfile, progressId };
        saveStudentProfile(updatedProfile);
        setStudentProfile(updatedProfile);
      }
      void syncStudentProgressUpdate({
        user,
        progressId,
        studentName: studentProfile.studentName,
        group: activeGroup,
        completedMap: nextCompletedMap,
        gamesBadges: nextBadges,
        claimedRewardIds: nextClaimedRewards ?? effectiveClaimedRewardIds,
        equippedAccessory: nextEquippedAccessory ?? equippedAccessory,
        lastLessonId: targetLesson?.id,
        lastLessonTitle: targetLesson?.title,
      }).catch(() => {
        // Offline or transient sync failure: local progress remains intact and syncs next time
      });
    },
    [
      user,
      isTeacherUser,
      activeGroup,
      studentProfile,
      effectiveClaimedRewardIds,
      equippedAccessory,
    ],
  );

  const handleEquipAccessory = useCallback(
    (nextAccessory: EquippedAccessoryValue) => {
      const clean = sanitizeEquippedAccessory(nextAccessory);
      saveEquippedAccessory(clean);
      setEquippedAccessory(clean);
      audioPlayer.unlock();
      audioPlayer.playChime('success');
      syncCloudProgressIfSignedIn(
        completedSessionsMap,
        gamesBadges,
        lesson,
        effectiveClaimedRewardIds,
        clean,
      );
    },
    [
      completedSessionsMap,
      gamesBadges,
      lesson,
      effectiveClaimedRewardIds,
      syncCloudProgressIfSignedIn,
    ],
  );

  const handleClaimSessionChest = useCallback(() => {
    if (!lesson || isTrialModule(activeModuleNumber)) return;
    const chestRewardId = buildSessionChestRewardId(
      activeProgram,
      activeModuleNumber,
      selectedSessionNumber,
    );
    const toClaim: string[] = [chestRewardId];
    const scorePercent = Math.round(
      (completedIds.size / Math.max(1, lesson.questions.length)) * 100,
    );
    if (scorePercent >= 100) {
      toClaim.push(buildPerfectVoiceRewardId(lesson.id));
    }
    const updatedLocal = markRewardsClaimedLocally(toClaim);
    const mergedRewards = mergeUniqueStrings(effectiveClaimedRewardIds, updatedLocal, 40);
    saveClaimedRewardIds(mergedRewards);
    setClaimedRewardIds(mergedRewards);
    audioPlayer.unlock();
    audioPlayer.playChime('celebrate');
    const bonusStars = toClaim.filter((id) => !effectiveClaimedRewardIds.includes(id)).length * 5;
    if (bonusStars > 0) {
      triggerStarToast(`+${bonusStars} ★`, '¡Cofre de recompensa abierto!');
    }
    syncCloudProgressIfSignedIn(
      completedSessionsMap,
      gamesBadges,
      lesson,
      mergedRewards,
      equippedAccessory,
    );
  }, [
    lesson,
    activeProgram,
    activeModuleNumber,
    selectedSessionNumber,
    completedIds.size,
    effectiveClaimedRewardIds,
    completedSessionsMap,
    gamesBadges,
    equippedAccessory,
    triggerStarToast,
    syncCloudProgressIfSignedIn,
  ]);

  const enterGamesCompleteStage = (targetLesson: Lesson) => {
    const updatedBadges = markGamesBadgeEarnedLocally(targetLesson.id);
    setGamesBadges(updatedBadges);
    syncCloudProgressIfSignedIn(completedSessionsMap, updatedBadges, targetLesson);
    setScreen('games_complete');
    setMascotMood('celebrating');
    audioPlayer.playChime('celebrate');
    triggerStarToast('+5 ★', '¡Insignia de juegos ganada!');
    window.scrollTo({ top: 0, behavior: 'smooth' });
    void speakBilingualInstruction(
      'Great job! You finished all the games and won your Games Badge!',
      '¡Lo lograste! Terminaste todos los juegos y ganaste tu insignia. Ahora puedes hacer el reto de hablar con papá o mamá.',
      'celebrating',
      'games_badge_earned',
      'games_badge_earned_es',
    );
  };

  const enterRoutineStage = (targetLesson: Lesson) => {
    if (!targetLesson.routineBuilder) {
      enterGamesCompleteStage(targetLesson);
      return;
    }
    setOrderedRoutineCards([]);
    setScreen('routine');
    void speakBilingualInstruction(
      targetLesson.routineBuilder.promptText,
      targetLesson.routineBuilder.subtitleEs || '¡Toca los dibujos en orden!',
      'speaking',
      targetLesson.routineBuilder.promptAudioId,
    );
  };

  const handleContinueFromListenMatch = () => {
    if (!lesson) return;
    audioPlayer.unlock();
    audioPlayer.stop();
    if (lesson.helpBennyGame) {
      setScreen('help_benny');
    } else if (lesson.fillBlankGame) {
      setScreen('fill_blank');
    } else if (lesson.yesNoGame) {
      setScreen('yes_no');
    } else if (lesson.memoryGame) {
      setScreen('memory');
    } else if (lesson.routineBuilder) {
      enterRoutineStage(lesson);
    } else {
      enterGamesCompleteStage(lesson);
    }
  };

  const handleContinueFromHelpBenny = () => {
    if (!lesson) return;
    audioPlayer.unlock();
    audioPlayer.stop();
    triggerStarToast('+2 ★', '¡Ayudaste a Benny!');
    if (lesson.fillBlankGame) {
      setScreen('fill_blank');
    } else if (lesson.yesNoGame) {
      setScreen('yes_no');
    } else if (lesson.memoryGame) {
      setScreen('memory');
    } else if (lesson.routineBuilder) {
      enterRoutineStage(lesson);
    } else {
      enterGamesCompleteStage(lesson);
    }
  };

  const handleContinueFromFillBlank = () => {
    if (!lesson) return;
    audioPlayer.unlock();
    audioPlayer.stop();
    if (lesson.yesNoGame) {
      triggerStarToast('+2 ★', '¡Completa listo!');
      setScreen('yes_no');
    } else if (lesson.memoryGame) {
      triggerStarToast('+2 ★', '¡Completa listo!');
      setScreen('memory');
    } else if (lesson.routineBuilder) {
      triggerStarToast('+2 ★', '¡Completa listo!');
      enterRoutineStage(lesson);
    } else {
      enterGamesCompleteStage(lesson);
    }
  };

  const handleContinueFromYesNo = () => {
    if (!lesson) return;
    audioPlayer.unlock();
    audioPlayer.stop();
    if (lesson.memoryGame) {
      triggerStarToast('+2 ★', '¡¿Sí o No? completado!');
      setScreen('memory');
    } else if (lesson.routineBuilder) {
      triggerStarToast('+2 ★', '¡¿Sí o No? completado!');
      enterRoutineStage(lesson);
    } else {
      enterGamesCompleteStage(lesson);
    }
  };

  const handleContinueFromMemory = () => {
    if (!lesson) return;
    audioPlayer.unlock();
    audioPlayer.stop();
    if (lesson.routineBuilder) {
      triggerStarToast('+2 ★', '¡Memorama completado!');
      enterRoutineStage(lesson);
    } else {
      enterGamesCompleteStage(lesson);
    }
  };

  const handleContinueFromMagicBox = () => {
    if (!lesson) return;
    audioPlayer.unlock();
    audioPlayer.stop();
    triggerStarToast('+2 ★', '¡Cajas mágicas abiertas!');
    enterPracticeStage(lesson);
  };

  const startActivitiesAfterMedia = (targetLesson: Lesson) => {
    if (targetLesson.listenMatch) {
      void startListenMatchStage(targetLesson);
    } else if (targetLesson.helpBennyGame) {
      setScreen('help_benny');
    } else if (targetLesson.fillBlankGame) {
      setScreen('fill_blank');
    } else if (targetLesson.yesNoGame) {
      setScreen('yes_no');
    } else if (targetLesson.memoryGame) {
      setScreen('memory');
    } else if (targetLesson.routineBuilder) {
      enterRoutineStage(targetLesson);
    } else if (targetLesson.magicBoxGame) {
      setScreen('magic_box');
    } else {
      enterPracticeStage(targetLesson);
    }
  };

  const handleContinueFromMedia = () => {
    if (!lesson) return;
    audioPlayer.unlock();
    audioPlayer.stop();
    startActivitiesAfterMedia(lesson);
  };

  const beginLessonFlow = (manualMode: boolean) => {
    if (!lesson) return;
    markMissionStarted(`${activeGroup?.code || 'preview'}:${lesson.id}`);
    audioPlayer.unlock();
    audioPlayer.stop();
    if (manualMode) {
      setParentAssistedMode(true);
    } else {
      setParentAssistedMode(false);
      whisperClient.load();
    }
    setQuestionIndex(0);
    setCompletedIds(new Set());
    setSessionCaptures({});
    setLastResult(null);
    setShowExample(false);
    setMicErrorEs(null);

    const mediaItems = getLessonMediaItems(lessonVideo, lesson.videoUrl, lesson.videoTitle);
    if (mediaItems.length > 0) {
      setScreen('media');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    startActivitiesAfterMedia(lesson);
  };

  const beginSpeakingDirectly = (manualMode: boolean) => {
    if (!lesson) return;
    markMissionStarted(`${activeGroup?.code || 'preview'}:${lesson.id}`);
    audioPlayer.unlock();
    audioPlayer.stop();
    if (manualMode) {
      setParentAssistedMode(true);
    } else {
      setParentAssistedMode(false);
      whisperClient.load();
    }
    setQuestionIndex(0);
    setCompletedIds(new Set());
    setSessionCaptures({});
    setLastResult(null);
    setShowExample(false);
    setMicErrorEs(null);
    if (lesson.magicBoxGame) {
      setScreen('magic_box');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      enterPracticeStage(lesson);
    }
  };

  const handleToggleRoutineCard = (card: RoutineCard) => {
    if (!lesson?.routineBuilder) return;
    audioPlayer.unlock();
    const exists = orderedRoutineCards.some((c) => c.id === card.id);
    if (exists) {
      setOrderedRoutineCards((prev) => prev.filter((c) => c.id !== card.id));
    } else if (orderedRoutineCards.length < lesson.routineBuilder.maxSteps) {
      setOrderedRoutineCards((prev) => [...prev, card]);
      audioPlayer.playChime('start');
      void speakClip(card.audioId, card.spokenPhrase, 'speaking');
    }
  };

  const handlePlayRoutineSequence = async () => {
    audioPlayer.unlock();
    registerReplayTap();
    for (const card of orderedRoutineCards) {
      await speakClip(card.audioId, card.spokenPhrase, 'speaking');
    }
  };

  const handleContinueFromRoutineToSpeaking = () => {
    if (!lesson) return;
    audioPlayer.unlock();
    audioPlayer.stop();
    enterGamesCompleteStage(lesson);
  };

  const handleSelectSession = (sessionNum: number) => {
    audioPlayer.stop();
    recorderRef.current?.cancel();
    setIsRecording(false);
    setSelectedSessionNumber(sessionNum);
    setScreen('welcome');
  };

  const handleGroupJoined = (profile: StudentLocalProfile, group: ClassGroupDoc) => {
    saveStudentProfile(profile);
    setStudentProfile(profile);
    setActiveGroup(group);
    setSelectedSessionNumber(group.unlockedSessions[0] ?? 1);
    setDemoMode(false);
    setJoinModalOpen(false);
    setUrlGroupCode(null);
    setCloudSyncMessage(null);
    setScreen('welcome');
    if (typeof window !== 'undefined') {
      const url = new URL(window.location.href);
      if (url.searchParams.has('grupo') || url.searchParams.has('group')) {
        url.searchParams.delete('grupo');
        url.searchParams.delete('group');
        window.history.replaceState({}, '', url.toString());
      }
    }
  };

  const handleGroupJoinedWithCloud = async (
    profile: StudentLocalProfile,
    group: ClassGroupDoc,
    signedInUser: User,
  ) => {
    if (!signedInUser.emailVerified || isPrimaryTeacherUser(signedInUser) || isTeacherUser) {
      handleGroupJoined(profile, group);
      return;
    }

    const targetProgressId = buildStudentProgressId(signedInUser.uid, profile.studentName);
    const shouldMergeLocal =
      !studentProfile?.progressId || studentProfile.progressId === targetProgressId;

    const savedDoc = await upsertStudentProgressOnJoin({
      user: signedInUser,
      studentName: profile.studentName,
      group,
      localCompletedMap: shouldMergeLocal ? completedSessionsMap : {},
      localGamesBadges: shouldMergeLocal ? gamesBadges : [],
      localClaimedRewards: shouldMergeLocal ? claimedRewardIds : [],
      localEquippedAccessory: shouldMergeLocal ? equippedAccessory : '',
      existingProgressId: targetProgressId,
    });

    const hydratedMap = keysToCompletedMap(savedDoc.completedSessionKeys);
    saveCompletedSessionsMap(hydratedMap);
    setCompletedSessionsMap(hydratedMap);
    saveGamesBadgesList(savedDoc.gamesBadges);
    setGamesBadges(savedDoc.gamesBadges);
    const hydratedRewards = savedDoc.claimedRewardIds || [];
    saveClaimedRewardIds(hydratedRewards);
    setClaimedRewardIds(hydratedRewards);
    const hydratedAccessory = sanitizeEquippedAccessory(savedDoc.equippedAccessory);
    saveEquippedAccessory(hydratedAccessory);
    setEquippedAccessory(hydratedAccessory);

    handleGroupJoined(
      {
        studentName: savedDoc.studentName,
        groupCode: group.code,
        progressId: savedDoc.progressId,
      },
      group,
    );

    fetchMyStudentProfiles(signedInUser.uid)
      .then((profiles) => setMyStudentProfiles(profiles))
      .catch(() => {});
  };

  const handleSelectSavedProfile = async (progress: StudentProgressDoc) => {
    const group = await fetchClassGroupByCode(progress.groupCode);
    if (!group) {
      throw new Error(
        `No encontramos el grupo "${progress.groupCode}". Pídele el nuevo código a tu maestra.`,
      );
    }
    if (!group.active) {
      throw new Error(
        `El grupo "${progress.groupCode}" está pausado por tu maestra. Agrega tu nuevo código abajo.`,
      );
    }

    const hydratedMap = keysToCompletedMap(progress.completedSessionKeys);
    saveCompletedSessionsMap(hydratedMap);
    setCompletedSessionsMap(hydratedMap);
    saveGamesBadgesList(progress.gamesBadges);
    setGamesBadges(progress.gamesBadges);
    const hydratedRewards = progress.claimedRewardIds || [];
    saveClaimedRewardIds(hydratedRewards);
    setClaimedRewardIds(hydratedRewards);
    const hydratedAccessory = sanitizeEquippedAccessory(progress.equippedAccessory);
    saveEquippedAccessory(hydratedAccessory);
    setEquippedAccessory(hydratedAccessory);

    handleGroupJoined(
      {
        studentName: progress.studentName,
        groupCode: group.code,
        progressId: progress.progressId,
      },
      group,
    );
  };

  const handleConnectGoogleFromDrawer = async () => {
    if (!studentProfile || !activeGroup) return;
    setSyncingCloud(true);
    setCloudSyncMessage(null);
    try {
      const signedInUser = user ?? (await signInWithGoogle());
      if (isPrimaryTeacherUser(signedInUser) || isTeacherUser) {
        setCloudSyncMessage('Iniciaste sesión con una cuenta de maestra.');
        return;
      }
      if (!signedInUser.emailVerified) {
        setCloudSyncMessage('Tu cuenta de Google debe tener correo verificado para guardar avance.');
        return;
      }

      const savedDoc = await upsertStudentProgressOnJoin({
        user: signedInUser,
        studentName: studentProfile.studentName,
        group: activeGroup,
        localCompletedMap: completedSessionsMap,
        localGamesBadges: gamesBadges,
        localClaimedRewards: claimedRewardIds,
        localEquippedAccessory: equippedAccessory,
        existingProgressId: studentProfile.progressId,
      });

      const hydratedMap = keysToCompletedMap(savedDoc.completedSessionKeys);
      saveCompletedSessionsMap(hydratedMap);
      setCompletedSessionsMap(hydratedMap);
      saveGamesBadgesList(savedDoc.gamesBadges);
      setGamesBadges(savedDoc.gamesBadges);
      const hydratedRewards = savedDoc.claimedRewardIds || [];
      saveClaimedRewardIds(hydratedRewards);
      setClaimedRewardIds(hydratedRewards);
      const hydratedAccessory = sanitizeEquippedAccessory(savedDoc.equippedAccessory);
      saveEquippedAccessory(hydratedAccessory);
      setEquippedAccessory(hydratedAccessory);

      const updatedProfile: StudentLocalProfile = {
        studentName: savedDoc.studentName,
        groupCode: activeGroup.code,
        progressId: savedDoc.progressId,
      };
      saveStudentProfile(updatedProfile);
      setStudentProfile(updatedProfile);
      setCloudSyncMessage('¡Listo! Todo tu avance actual ya está respaldado en la nube.');

      fetchMyStudentProfiles(signedInUser.uid)
        .then((profiles) => setMyStudentProfiles(profiles))
        .catch(() => {});
    } catch {
      setCloudSyncMessage('No se pudo conectar con Google. Intenta de nuevo.');
    } finally {
      setSyncingCloud(false);
    }
  };

  const handleExitGroupToTeacherPreview = () => {
    audioPlayer.stop();
    clearStudentProfile();
    setStudentProfile(null);
    setActiveGroup(null);
    setJoinModalOpen(false);
    setScreen('welcome');
  };

  const handlePreviewGroupFromDashboard = (group: ClassGroupDoc) => {
    audioPlayer.stop();
    clearStudentProfile();
    setPresencialPreview(null);
    setStudentProfile(null);
    setActiveGroup(null);
    setTeacherPreviewModality(group.modality);
    setTeacherPreviewProgram(group.program);
    setTeacherPreviewModule(group.activeModule);
    const groupRoute = resolveCurriculumRoute(
      manifest,
      presencialManifest,
      group.modality,
      group.program,
      group.activeModule,
    );
    const unlockedWithContent = group.unlockedSessions.filter((w) =>
      Boolean(groupRoute.lessonsBySession[w]),
    );
    const defaultWeek =
      unlockedWithContent[unlockedWithContent.length - 1] ??
      group.unlockedSessions[0] ??
      1;
    setSelectedSessionNumber(defaultWeek);
    setJoinModalOpen(false);
    setScreen('welcome');
  };

  const applyEvaluationResult = useCallback(
    async (
      result: MatchResult,
      mode: AnswerCaptureMode,
      audioDataUrl = '',
      audioDurationSec = 0,
    ) => {
      if (!currentQuestion) return;
      setLastResult(result);
      recordSessionCapture(result, mode, audioDataUrl, audioDurationSec);

      if (result.matched) {
        setCompletedIds((prev) => {
          const next = new Set(prev);
          next.add(currentQuestion.id);
          return next;
        });
        setMascotMood('happy');
        audioPlayer.playChime('success');
        triggerStarToast('+1 ★', '¡Excelente pronunciación!');
        await speakClip(result.feedbackAudioId, result.feedbackText, 'happy');
        setMascotMood('happy');
      } else {
        setMascotMood('retry');
        audioPlayer.playChime('retry');
        await speakClip(result.feedbackAudioId, result.feedbackText, 'retry');
        setMascotMood('idle');
      }
    },
    [currentQuestion, recordSessionCapture, speakClip, triggerStarToast],
  );

  const stopAndProcessRecording = useCallback(async () => {
    if (!recorderRef.current || !currentQuestion || !lesson) return;

    if (autoStopTimerRef.current) {
      clearTimeout(autoStopTimerRef.current);
      autoStopTimerRef.current = null;
    }

    const activeRecorder = recorderRef.current;
    recorderRef.current = null;

    // Paint the "thinking" state immediately so tapping Stop feels instant on mobile
    setIsRecording(false);
    setAudioLevel(0);
    setIsProcessing(true);
    setMascotMood('thinking');
    audioPlayer.playChime('stop');

    // Yield one frame so the browser paints before resampling & encoding
    await new Promise<void>((resolve) => {
      requestAnimationFrame(() => resolve());
    });

    const recorded = activeRecorder.stop();

    if (recorded.durationSec < 0.25 || recorded.rmsLevel < 0.004) {
      setIsProcessing(false);
      await applyEvaluationResult(
        {
          matched: false,
          feedbackText: lesson.retryText || "Let's try again!",
          feedbackAudioId: lesson.retryAudioId || 'retry_try_again',
          normalizedText: '',
          rawText: '',
        },
        'voice',
      );
      return;
    }

    const trimmedSamples = trimSilence16kHz(recorded.samples16kHz);

    // Kick off Whisper transcription in the background worker FIRST, then encode compact WAV
    // on the next idle tick so both finish cleanly without blocking the UI frame.
    const transcriptionPromise = whisperClient.transcribe(trimmedSamples);

    await new Promise<void>((resolve) => setTimeout(resolve, 0));
    const { dataUrl: compactWavUrl, durationSec: compactDuration } =
      encodeCompactWavDataUrl(trimmedSamples);

    try {
      const { text } = await transcriptionPromise;
      const priorAgreedDay = (() => {
        for (const cap of Object.values(sessionCaptures)) {
          if (!cap.matched || !cap.transcript) continue;
          const day = extractWeekendDay(cap.transcript);
          if (day === 'sunday') return 'sunday' as const;
        }
        return null;
      })();
      const evaluation = evaluateAnswer(
        currentQuestion,
        text,
        lesson.retryText,
        lesson.retryAudioId,
        priorAgreedDay,
      );
      setIsProcessing(false);
      await applyEvaluationResult(evaluation, 'voice', compactWavUrl, compactDuration);
    } catch {
      setIsProcessing(false);
      await applyEvaluationResult(
        {
          matched: false,
          feedbackText: lesson.retryText || "Let's try again!",
          feedbackAudioId: lesson.retryAudioId || 'retry_try_again',
          normalizedText: '',
          rawText: '',
        },
        'voice',
        compactWavUrl,
        compactDuration,
      );
    }
  }, [applyEvaluationResult, currentQuestion, lesson, sessionCaptures]);

  const handleToggleRecord = async () => {
    if (!currentQuestion || !lesson) return;

    if (isRecording) {
      await stopAndProcessRecording();
      return;
    }

    setMicErrorEs(null);
    audioPlayer.unlock();
    audioPlayer.stop();

    if (whisperStatus.state === 'idle') {
      whisperClient.load();
    }

    if (whisperStatus.state === 'error') {
      setParentAssistedMode(true);
      return;
    }

    if (!LocalAudioRecorder.isSecureContextReady()) {
      setMicErrorEs(
        'El micrófono requiere abrir esta aplicación mediante HTTPS. Puedes continuar con el Modo supervisado para padres.',
      );
      setParentAssistedMode(true);
      return;
    }

    if (!LocalAudioRecorder.isSupported()) {
      setMicErrorEs(
        'Este navegador no permite acceso al micrófono. Usa el Modo supervisado para padres para continuar.',
      );
      setParentAssistedMode(true);
      return;
    }

    try {
      const recorder = new LocalAudioRecorder();
      recorderRef.current = recorder;
      await recorder.start(
        (level) => {
          setAudioLevel(level);
        },
        () => {
          void stopAndProcessRecording();
        },
      );
      setIsRecording(true);
      setLastResult(null);
      setMascotMood('listening');
      audioPlayer.playChime('start');

      autoStopTimerRef.current = setTimeout(() => {
        void stopAndProcessRecording();
      }, 8000);
    } catch (err) {
      recorderRef.current = null;
      const errName = err instanceof Error ? err.name : '';
      if (errName === 'NotAllowedError' || errName === 'PermissionDeniedError') {
        setMicErrorEs(
          'Permiso de micrófono desactivado. Actívalo en el navegador o continúa manualmente en Modo Padres.',
        );
      } else {
        setMicErrorEs(
          'No pudimos abrir el micrófono en este dispositivo. Puedes continuar con el Modo supervisado.',
        );
      }
      setParentAssistedMode(true);
    }
  };

  const handleRepeatQuestion = () => {
    if (!currentQuestion) return;
    audioPlayer.unlock();
    registerReplayTap();
    setShowExample(false);
    void speakClip(currentQuestion.promptAudioId, currentQuestion.promptText, 'speaking');
  };

  const handlePlayExample = () => {
    if (!currentQuestion) return;
    audioPlayer.unlock();
    registerReplayTap();
    setShowExample(true);
    void speakClip(
      currentQuestion.exampleAudioId,
      `You can say: ${currentQuestion.exampleText}`,
      'speaking',
    );
  };

  const goToQuestion = (index: number) => {
    if (!lesson) return;
    audioPlayer.stop();
    if (isRecording) {
      recorderRef.current?.cancel();
      recorderRef.current = null;
      setIsRecording(false);
      setAudioLevel(0);
    }
    setQuestionIndex(index);
    setLastResult(null);
    setShowExample(false);
    setMascotMood('idle');
    void playQuestionPrompt(index, lesson);
  };

  const finalizeLessonCompletion = (targetLesson: Lesson) => {
    audioPlayer.stop();
    setPreClaimStarsSnapshot(realTotalStars);
    setPreClaimUnlockedAccessoryIds(
      studentRewardsSummary.unlockedAccessories.map((a) => a.id),
    );
    const nextCompletedMap = markSessionCompletedLocally(
      activeProgram,
      activeModuleNumber,
      selectedSessionNumber,
      activeModality,
    );
    setCompletedSessionsMap(nextCompletedMap);
    syncCloudProgressIfSignedIn(nextCompletedMap, gamesBadges, targetLesson);
    setScreen('complete');
    setMascotMood('celebrating');
    audioPlayer.playChime('celebrate');
    void speakBilingualInstruction(
      targetLesson.completionText,
      '¡Excelente trabajo! Terminaste toda tu práctica de hoy.',
      'celebrating',
      targetLesson.completionAudioId,
      'complete_outro_es',
    );
  };

  const handleNextQuestion = () => {
    if (!lesson) return;
    if (questionIndex + 1 < lesson.questions.length) {
      goToQuestion(questionIndex + 1);
    } else if (lesson.askBenny) {
      audioPlayer.stop();
      setScreen('ask_benny');
      setMascotMood('idle');
      triggerStarToast('+1 ★', '¡Ahora tú le preguntas a Benny!');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      finalizeLessonCompletion(lesson);
    }
  };

  const handleManualChoice = (spokenValue: string) => {
    if (!currentQuestion || !lesson) return;
    audioPlayer.unlock();
    const priorAgreedDay = (() => {
      for (const cap of Object.values(sessionCaptures)) {
        if (!cap.matched || !cap.transcript) continue;
        const day = extractWeekendDay(cap.transcript);
        if (day === 'sunday') return 'sunday' as const;
      }
      return null;
    })();
    const evaluation = evaluateAnswer(
      currentQuestion,
      spokenValue,
      lesson.retryText,
      lesson.retryAudioId,
      priorAgreedDay,
    );
    void applyEvaluationResult(evaluation, 'parent_assisted');
  };

  const handleManualSuccess = () => {
    if (!currentQuestion) return;
    audioPlayer.unlock();
    const firstRule = currentQuestion.rules[0];
    void applyEvaluationResult(
      {
        matched: true,
        feedbackText: firstRule?.feedbackText || 'Great job!',
        feedbackAudioId: firstRule?.feedbackAudioId || 'fb_q1_positive',
        matchedRuleId: firstRule?.id || 'parent_confirmed',
        normalizedText: 'parent confirmed',
        rawText: 'Confirmed by parent',
      },
      'parent_assisted',
    );
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FDFBF7] text-[#2A1442]">
      {/* Compact, uncluttered Top Bar */}
      <header className="sticky top-0 z-30 bg-white/92 backdrop-blur-md border-b border-[#663399]/12">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-14 sm:h-16 flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={() => {
              audioPlayer.stop();
              recorderRef.current?.cancel();
              setIsRecording(false);
              setScreen('welcome');
              setMascotMood('idle');
            }}
            className="flex items-center gap-2.5 text-left whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#663399] rounded-xl py-1"
          >
            <span className="w-9 h-9 rounded-xl bg-[#663399] flex items-center justify-center shrink-0">
              <svg viewBox="0 0 36 36" className="w-6 h-6" fill="none" aria-hidden="true">
                <ellipse cx="14" cy="11" rx="4.5" ry="3.2" fill="#FFFFFF" fillOpacity="0.9" />
                <ellipse cx="22" cy="11" rx="4.5" ry="3.2" fill="#FFFFFF" fillOpacity="0.9" />
                <ellipse cx="18" cy="21" rx="10" ry="8" fill="#FFD600" />
                <path d="M14 14v14M20 13.5v15" stroke="#2A1442" strokeWidth="2.5" strokeLinecap="round" />
                <circle cx="24" cy="19.5" r="1.4" fill="#2A1442" />
              </svg>
            </span>
            <span className="font-display text-lg font-extrabold tracking-tight text-[#2A1442]">
              HoneySpeak
            </span>
          </button>

          <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
            {/* Hidden from students & parents: ONLY rendered for the signed-in teacher account */}
            {isTeacherUser && (
              <button
                type="button"
                onClick={() => {
                  audioPlayer.stop();
                  recorderRef.current?.cancel();
                  setIsRecording(false);
                  setJoinModalOpen(false);
                  setScreen(screen === 'teacher' ? 'welcome' : 'teacher');
                }}
                className={`min-h-[44px] px-2.5 sm:px-4 py-2 rounded-xl font-semibold text-xs sm:text-sm inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#663399] ${
                  screen === 'teacher'
                    ? 'bg-[#663399] text-white'
                    : 'text-[#663399] hover:bg-[#FAF5FF]'
                }`}
              >
                <GraduationCap className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>Maestra</span>
              </button>
            )}

            {!showInstallLanding && (activeGroup || demoMode || isTeacherUser) && (
              <button
                type="button"
                onClick={() => setParentDrawerOpen(true)}
                className="min-h-[44px] px-3 sm:px-4 py-2 rounded-xl bg-[#FAF5FF] hover:bg-[#EFE4FA] text-[#663399] font-semibold text-xs sm:text-sm inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#663399]"
              >
                <ShieldUser className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>Padres</span>
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Non-blocking Volume Reminder Toast */}
      <VolumeReminderToast
        visible={volumeToast.visible}
        reason={volumeToast.reason}
        onTestSound={() => handleTestSound(true)}
        onDismiss={() => setVolumeToast((prev) => ({ ...prev, visible: false }))}
      />

      {/* Non-blocking Normal-Lesson Star Reward Toast */}
      <StarEarnedToast
        visible={starToast.visible}
        starsLabel={starToast.starsLabel}
        message={starToast.message}
      />

      {/* Main Content */}
      <main className="flex-1 flex flex-col justify-center">
        {showInstallLanding ? (
          <InstallAppScreen
            onContinueToApp={() => {
              setShowInstallLanding(false);
              if (typeof window !== 'undefined') {
                const url = new URL(window.location.href);
                url.searchParams.delete('install');
                window.history.replaceState({}, '', url.toString());
              }
            }}
          />
        ) : !authReady || checkingTeacherAccess || loadingGroup ? (
          <div className="max-w-lg mx-auto my-16 text-center space-y-3">
            <Loader2 className="w-8 h-8 animate-spin text-[#663399] mx-auto" aria-hidden="true" />
            <p className="text-sm font-medium text-[#594372]">Cargando HoneySpeak…</p>
          </div>
        ) : screen === 'teacher' && (isTeacherUser || teacherRouteRequested) ? (
          <TeacherDashboard
            user={user}
            authReady={authReady}
            isPrimaryAdmin={isPrimaryAdmin}
            invitedTeacherProfile={invitedTeacherProfile}
            manifest={manifest}
            presencialManifest={presencialManifest}
            onBackToApp={() => {
              setTeacherRouteRequested(false);
              setPresencialPreview(null);
              if (typeof window !== 'undefined') {
                const url = new URL(window.location.href);
                if (url.searchParams.has('maestra') || url.searchParams.has('teacher')) {
                  url.searchParams.delete('maestra');
                  url.searchParams.delete('teacher');
                  window.history.replaceState({}, '', url.toString());
                }
              }
              setScreen('welcome');
            }}
            onPreviewGroup={handlePreviewGroupFromDashboard}
            onPreviewLesson={(prog, modNum, week, modality = 'online') => {
              audioPlayer.stop();
              recorderRef.current?.cancel();
              setIsRecording(false);
              clearStudentProfile();
              setPresencialPreview(null);
              setStudentProfile(null);
              setActiveGroup(null);
              setDemoMode(false);
              setJoinModalOpen(false);
              setTeacherPreviewModality(modality);
              setTeacherPreviewProgram(prog);
              setTeacherPreviewModule(modNum);
              setSelectedSessionNumber(week);
              setWelcomeTab('practice');
              setScreen('welcome');
            }}
            onPreviewPresencialLesson={(prog, lessonRef, moduleTitle, moduleNumber = 2) => {
              audioPlayer.stop();
              recorderRef.current?.cancel();
              setIsRecording(false);
              clearStudentProfile();
              setStudentProfile(null);
              setActiveGroup(null);
              setDemoMode(false);
              setJoinModalOpen(false);
              setTeacherPreviewModality('presencial');
              setTeacherPreviewProgram(prog);
              setTeacherPreviewModule(moduleNumber);
              setPresencialPreview({ program: prog, moduleTitle });
              setSelectedSessionNumber(lessonRef.week);
              setWelcomeTab('practice');
              setScreen('welcome');
            }}
            onLessonVideoUpdated={(updatedLessonId) => {
              if (lesson && lesson.id === updatedLessonId) {
                void refreshLessonVideo(updatedLessonId);
              }
            }}
          />
        ) : joinModalOpen || (!activeGroup && !demoMode && !isTeacherUser) ? (
          <GroupJoinModal
            initialCode={urlGroupCode || studentProfile?.groupCode || ''}
            initialStudentName={studentProfile?.studentName || ''}
            canDismiss={Boolean(activeGroup || demoMode || isTeacherUser)}
            user={user}
            isSignedIn={Boolean(user)}
            savedProfiles={myStudentProfiles}
            loadingSavedProfiles={loadingMyProfiles}
            onDismiss={() => setJoinModalOpen(false)}
            onJoined={handleGroupJoined}
            onJoinedWithCloud={handleGroupJoinedWithCloud}
            onSelectSavedProfile={handleSelectSavedProfile}
          />
        ) : (
          <MascotVariantProvider
            variant={activeProgram === 'royals' ? 'royal' : 'default'}
            accessory={!isTrialModule(activeModuleNumber) ? activeEquippedAccessory : ''}
          >
            {presencialPreview && (
              <div className="max-w-4xl mx-auto mb-4 px-4 py-3 rounded-2xl bg-[#FAF5FF] border-2 border-[#663399]/22 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2.5 min-w-0">
                  <MapPin className="w-4 h-4 text-[#663399] shrink-0" aria-hidden="true" />
                  <p className="text-xs sm:text-sm font-bold text-[#2A1442]">
                    Vista previa local Presencial · {presencialPreview.moduleTitle} ·{' '}
                    <span className="text-amber-700">Borrador pendiente de revisión</span>
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    audioPlayer.stop();
                    recorderRef.current?.cancel();
                    setIsRecording(false);
                    setPresencialPreview(null);
                    setScreen('teacher');
                  }}
                  className="min-h-[40px] px-3.5 py-2 rounded-xl bg-[#663399] hover:bg-[#552882] text-white font-display text-xs font-extrabold inline-flex items-center gap-1.5 whitespace-nowrap transition-colors"
                >
                  <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
                  Volver al Catálogo Presencial
                </button>
              </div>
            )}

            {lesson &&
              (screen === 'media' ||
                screen === 'listen_match' ||
                screen === 'help_benny' ||
                screen === 'fill_blank' ||
                screen === 'yes_no' ||
                screen === 'memory' ||
                screen === 'routine' ||
                screen === 'magic_box' ||
                screen === 'practice' ||
                screen === 'ask_benny') && (
                <LessonStepRibbon steps={lessonFlowSteps} currentStepId={screen} />
              )}

            {curriculumError && (
              <div className="max-w-lg mx-auto my-12 p-6 rounded-3xl bg-white border border-[#663399]/18 text-center space-y-3">
                <p className="font-display text-lg font-bold text-[#2A1442]">
                  Could not load lesson
                </p>
                <p className="text-sm text-[#594372]">{curriculumError}</p>
              </div>
            )}

            {!curriculumError && (!manifest || loadingLessonFile) && (
              <div className="max-w-lg mx-auto my-16 text-center space-y-2 text-sm font-medium text-[#594372]">
                <Loader2 className="w-6 h-6 animate-spin text-[#663399] mx-auto" aria-hidden="true" />
                <p>Cargando sesión…</p>
              </div>
            )}

            {manifest && !loadingLessonFile && screen === 'welcome' && (
              <WelcomeScreen
                lesson={lesson}
                lessonVideo={lessonVideo}
                whisperStatus={whisperStatus}
                isSpeaking={isSpeaking}
                activeGroup={activeGroup}
                studentName={studentProfile?.studentName || ''}
                program={activeProgram}
                modality={activeModality}
                moduleNumber={activeModuleNumber}
                moduleTitle={resolvedRoute.module?.title}
                totalSessions={activeTotalSessions}
                unlockedSessions={unlockedSessions}
                completedSessions={completedSessionsForActiveModule}
                completedSessionsMap={completedSessionsMap}
                gamesBadges={gamesBadges}
                claimedRewardIds={effectiveClaimedRewardIds}
                equippedAccessory={activeEquippedAccessory}
                rewardsSummary={studentRewardsSummary}
                onEquipAccessory={handleEquipAccessory}
                activeProgressDoc={activeProgressDoc}
                mySubmissions={mySubmissions}
                myEvaluations={myEvaluations}
                isCloudConnected={Boolean(
                  user && user.emailVerified && !isTeacherUser && studentProfile?.progressId,
                )}
                syncingCloud={syncingCloud}
                onConnectGoogleForProgress={handleConnectGoogleFromDrawer}
                selectedSessionNumber={selectedSessionNumber}
                lessonsBySession={lessonsBySession}
                isTeacherPreview={isTeacherPreview}
                isTeacherUser={isTeacherUser}
                allowedPrograms={teacherAllowedPrograms}
                onSelectSession={handleSelectSession}
                onOpenSwitchGroup={() => setJoinModalOpen(true)}
                onExitGroupToTeacherPreview={handleExitGroupToTeacherPreview}
                onTeacherPreviewChange={(prog, mod, nextModality) => {
                  const targetModality = nextModality ?? teacherPreviewModality;
                  setPresencialPreview(null);
                  setTeacherPreviewModality(targetModality);
                  setTeacherPreviewProgram(prog);
                  setTeacherPreviewModule(mod);
                  if (prog !== 'honeybees' && welcomeTab === 'songs') {
                    setWelcomeTab('practice');
                  }
                  const targetRoute = resolveCurriculumRoute(
                    manifest,
                    presencialManifest,
                    targetModality,
                    prog,
                    mod,
                  );
                  const loadedLessons = targetRoute.module?.lessons ?? [];
                  const defaultWeek = loadedLessons[loadedLessons.length - 1]?.week ?? 1;
                  setSelectedSessionNumber(defaultWeek);
                }}
                onStartVoicePractice={() => {
                  const isRoyalsTrial =
                    activeProgram === 'royals' && isTrialModule(activeModuleNumber);
                  const missionCompleted =
                    completedSessionsForActiveModule.includes(selectedSessionNumber);
                  if (
                    isRoyalsTrial &&
                    lesson &&
                    gamesBadges.includes(lesson.id) &&
                    !missionCompleted
                  ) {
                    beginSpeakingDirectly(false);
                  } else {
                    beginLessonFlow(false);
                  }
                }}
                onStartSpeakingDirectly={() => beginSpeakingDirectly(false)}
                onStartManualPractice={() => beginSpeakingDirectly(true)}
                gamesBadgeEarned={Boolean(lesson && gamesBadges.includes(lesson.id))}
                hasStartedMission={hasStartedCurrentMission}
                onPlayWelcome={() => {
                  if (!lesson) return;
                  audioPlayer.unlock();
                  registerReplayTap();
                  void speakClip(lesson.welcomeAudioId, lesson.welcomeText, 'speaking');
                }}
                onTestSound={() => handleTestSound(true)}
                onRetryModelLoad={() => whisperClient.retryLoad()}
                onOpenParentGuide={() => setParentDrawerOpen(true)}
                activeTab={welcomeTab}
                onTabChange={setWelcomeTab}
              />
            )}

            {lesson && screen === 'media' && (
              <LessonMediaStage
                lessonTitle={lesson.title}
                items={mediaItems}
                isSpeaking={isSpeaking}
                nextActivityLabel={
                  lesson.listenMatch ||
                  lesson.helpBennyGame ||
                  lesson.fillBlankGame ||
                  lesson.yesNoGame ||
                  lesson.memoryGame ||
                  lesson.routineBuilder
                    ? 'Play Games! · ¡A jugar!'
                    : 'Speak! · ¡A hablar!'
                }
                onSpeakInstruction={handleMediaSpeakInstruction}
                onStopSpeaking={stopSpeaking}
                onGoHome={handleMediaGoHome}
                onContinueToActivities={handleContinueFromMedia}
              />
            )}

            {lesson && screen === 'listen_match' && lesson.listenMatch && (
              <ListenMatchStage
                lessonTitle={lesson.title}
                config={lesson.listenMatch}
                lessonVideo={lessonVideo}
                isHoneyBees={activeProgram === 'honeybees'}
                activeTarget={activeMatchTarget}
                matchedIds={matchMatchedIds}
                mascotMood={mascotMood}
                isSpeaking={isSpeaking}
                feedbackText={matchFeedbackText}
                feedbackTone={matchFeedbackTone}
                wrongCardId={matchWrongId}
                hasNextBuildStep={Boolean(lesson.routineBuilder)}
                nextStepLabel={
                  lesson.helpBennyGame
                    ? 'Next: Help Benny! · ¡Ayuda a Benny!'
                    : lesson.fillBlankGame
                      ? 'Next: Fill the Blanks · Completa'
                      : lesson.yesNoGame
                        ? 'Next Game: Yes or No · Siguiente'
                        : lesson.memoryGame
                          ? 'Next Game: Memory · Siguiente'
                          : lesson.routineBuilder
                            ? 'Next: Order · Siguiente'
                            : 'Get Badge! · ¡Mi insignia!'
                }
                onPlayTargetAudio={handlePlayMatchTarget}
                onTestSound={() => handleTestSound(true)}
                onSelectCard={(item) => {
                  void handleSelectMatchCard(item);
                }}
                onRestartMatch={() => {
                  void startListenMatchStage(lesson);
                }}
                onContinue={handleContinueFromListenMatch}
              />
            )}

            {lesson && screen === 'help_benny' && lesson.helpBennyGame && (
              <HelpBennyStage
                lessonTitle={lesson.title}
                config={lesson.helpBennyGame}
                isSpeaking={isSpeaking}
                nextStepLabel={
                  lesson.fillBlankGame
                    ? 'Next: Fill the Blanks · Completa'
                    : lesson.yesNoGame
                      ? 'Next Game: Yes or No · Siguiente'
                      : lesson.memoryGame
                        ? 'Next Game: Memory · Siguiente'
                        : lesson.routineBuilder
                          ? 'Next: Order · Siguiente'
                          : 'Get Badge! · ¡Mi insignia!'
                }
                onSpeakClip={speakClip}
                onSpeakBilingualInstruction={speakBilingualInstruction}
                onTestSound={() => handleTestSound(true)}
                onContinue={handleContinueFromHelpBenny}
              />
            )}

            {lesson && screen === 'fill_blank' && lesson.fillBlankGame && (
              <FillBlankStage
                lessonTitle={lesson.title}
                config={lesson.fillBlankGame}
                isSpeaking={isSpeaking}
                nextStepLabel={
                  lesson.yesNoGame
                    ? 'Next Game: Yes or No · Siguiente'
                    : lesson.memoryGame
                      ? 'Next Game: Memory · Siguiente'
                      : lesson.routineBuilder
                        ? 'Next: Order · Siguiente'
                        : 'Get Badge! · ¡Mi insignia!'
                }
                onSpeakClip={speakClip}
                onSpeakBilingualInstruction={speakBilingualInstruction}
                onTestSound={() => handleTestSound(true)}
                onContinue={handleContinueFromFillBlank}
              />
            )}

            {lesson && screen === 'yes_no' && lesson.yesNoGame && (
              <YesNoStage
                lessonTitle={lesson.title}
                config={lesson.yesNoGame}
                lessonVideo={lessonVideo}
                isSpeaking={isSpeaking}
                isRoyals={activeProgram === 'royals'}
                nextStepLabel={
                  lesson.memoryGame
                    ? 'Next Game: Memory · Siguiente'
                    : lesson.routineBuilder
                      ? 'Next: Order · Siguiente'
                      : 'Get Badge! · ¡Mi insignia!'
                }
                onSpeakClip={speakClip}
                onSpeakBilingualInstruction={speakBilingualInstruction}
                onTestSound={() => handleTestSound(true)}
                onContinue={handleContinueFromYesNo}
              />
            )}

            {lesson && screen === 'memory' && lesson.memoryGame && (
              <MemoryMatchStage
                lessonTitle={lesson.title}
                config={lesson.memoryGame}
                lessonVideo={lessonVideo}
                isSpeaking={isSpeaking}
                nextStepLabel={
                  lesson.routineBuilder ? 'Next: Order · Siguiente' : 'Get Badge! · ¡Mi insignia!'
                }
                onSpeakClip={speakClip}
                onSpeakBilingualInstruction={speakBilingualInstruction}
                onTestSound={() => handleTestSound(true)}
                onContinue={handleContinueFromMemory}
              />
            )}

            {lesson && screen === 'games_complete' && (
              <GamesCompleteStage
                lessonTitle={lesson.title}
                studentName={studentProfile?.studentName || ''}
                program={activeProgram}
                isTrial={isTrialModule(activeModuleNumber)}
                completedGamesLabels={[
                  ...(lesson.listenMatch ? ['Listen & Match · Escucha y une'] : []),
                  ...(lesson.helpBennyGame ? ['Help Benny! · ¡Ayuda a Benny!'] : []),
                  ...(lesson.fillBlankGame ? ['Fill the Blanks · Completa los espacios'] : []),
                  ...(lesson.yesNoGame ? ['Yes or No · ¿Sí o No?'] : []),
                  ...(lesson.memoryGame ? ['Memory · Memorama'] : []),
                  ...(lesson.routineBuilder ? ['Order · Ordenar'] : []),
                ]}
                questionCount={lesson.questions.length}
                onStartSpeakingVoice={() => beginSpeakingDirectly(false)}
                onStartSpeakingManual={() => beginSpeakingDirectly(true)}
                onSaveForLater={() => {
                  audioPlayer.stop();
                  setScreen('welcome');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                onReplayGames={() => {
                  audioPlayer.unlock();
                  audioPlayer.stop();
                  startActivitiesAfterMedia(lesson);
                }}
              />
            )}

            {lesson && screen === 'routine' && lesson.routineBuilder && (
              <RoutineBuilderStage
                lessonTitle={lesson.title}
                config={lesson.routineBuilder}
                orderedCards={orderedRoutineCards}
                mascotMood={mascotMood}
                isSpeaking={isSpeaking}
                onToggleCard={handleToggleRoutineCard}
                onResetOrder={() => setOrderedRoutineCards([])}
                onPlayRoutineSequence={() => {
                  void handlePlayRoutineSequence();
                }}
                onPlayInstructions={() => {
                  audioPlayer.unlock();
                  registerReplayTap();
                  void speakBilingualInstruction(
                    lesson.routineBuilder!.promptText,
                    lesson.routineBuilder!.subtitleEs || '¡Toca los dibujos en orden!',
                    'speaking',
                    lesson.routineBuilder!.promptAudioId,
                  );
                }}
                onTestSound={() => handleTestSound(true)}
                onContinueToSpeaking={handleContinueFromRoutineToSpeaking}
              />
            )}

            {lesson && screen === 'magic_box' && lesson.magicBoxGame && (
              <MagicBoxStage
                lessonTitle={lesson.title}
                config={lesson.magicBoxGame}
                isSpeaking={isSpeaking}
                whisperStatus={whisperStatus}
                parentAssistedMode={parentAssistedMode}
                nextStepLabel="Start Questions! · ¡A responder!"
                onSpeakClip={speakClip}
                onSpeakBilingualInstruction={speakBilingualInstruction}
                onTestSound={() => handleTestSound(true)}
                onRetryModelLoad={() => whisperClient.retryLoad()}
                onEnableParentMode={() => setParentAssistedMode(true)}
                onContinue={handleContinueFromMagicBox}
              />
            )}

            {lesson && screen === 'practice' && currentQuestion && (
              <PracticeStage
                lessonTitle={lesson.title}
                lessonVideo={lessonVideo}
                isRoyals={activeProgram === 'royals'}
                isHoneyBees={activeProgram === 'honeybees'}
                cueStripTitle={lesson.routineBuilder?.cueStripTitle}
                question={currentQuestion}
                questionIndex={questionIndex}
                totalQuestions={lesson.questions.length}
                questionIds={lesson.questions.map((q) => q.id)}
                completedIds={completedIds}
                currentCapture={sessionCaptures[currentQuestion.id]}
                orderedRoutineCards={orderedRoutineCards}
                mascotMood={mascotMood}
                isRecording={isRecording}
                isProcessing={isProcessing}
                isSpeaking={isSpeaking}
                audioLevel={audioLevel}
                showExample={showExample}
                lastResult={lastResult}
                micErrorEs={micErrorEs}
                voiceModeWarning={voiceModeWarning}
                whisperStatus={whisperStatus}
                parentAssistedMode={parentAssistedMode}
                onPlayRoutineCard={(card) => {
                  audioPlayer.unlock();
                  void speakClip(card.audioId, card.spokenPhrase, 'speaking');
                }}
                onEditRoutineOrder={
                  lesson.routineBuilder
                    ? () => {
                        audioPlayer.stop();
                        setScreen('routine');
                      }
                    : undefined
                }
                onToggleRecord={() => {
                  void handleToggleRecord();
                }}
                onRepeatQuestion={handleRepeatQuestion}
                onPlayExample={handlePlayExample}
                onNextQuestion={handleNextQuestion}
                onSelectQuestion={goToQuestion}
                onManualChoice={handleManualChoice}
                onManualSuccess={handleManualSuccess}
                onRetryModelLoad={() => whisperClient.retryLoad()}
                onEnableParentMode={() => setParentAssistedMode(true)}
                onOpenParentDrawer={() => setParentDrawerOpen(true)}
                onTestSound={() => handleTestSound(true)}
              />
            )}

            {lesson && screen === 'ask_benny' && lesson.askBenny && (
              <AskBennyStage
                lessonTitle={lesson.title}
                config={lesson.askBenny}
                isSpeaking={isSpeaking}
                whisperStatus={whisperStatus}
                parentAssistedMode={parentAssistedMode}
                onSpeakClip={speakClip}
                onSpeakBilingualInstruction={speakBilingualInstruction}
                onTestSound={() => handleTestSound(true)}
                onRetryModelLoad={() => whisperClient.retryLoad()}
                onEnableParentMode={() => setParentAssistedMode(true)}
                onCapturedAsk={(result, mode, audioDataUrl = '', audioDurationSec = 0) => {
                  const askPrompt = `Ask Benny: ${lesson.askBenny!.targetQuestionText}`;
                  setSessionCaptures((prev) => {
                    const existing = prev['ask_benny'];
                    const keepAudio = audioDataUrl || existing?.audioDataUrl || '';
                    const keepDuration = audioDataUrl
                      ? audioDurationSec
                      : existing?.audioDurationSec || 0;
                    return {
                      ...prev,
                      ask_benny: {
                        questionId: 'ask_benny',
                        questionOrder: lesson.questions.length + 1,
                        promptText: askPrompt,
                        matched: result.matched || Boolean(existing?.matched),
                        mode,
                        transcript: result.rawText || existing?.transcript || '',
                        feedbackText: result.feedbackText,
                        audioDataUrl: keepAudio,
                        audioDurationSec: keepDuration,
                      },
                    };
                  });
                }}
                onAgreedPlanChange={setAgreedMissionPlan}
                onComplete={() => finalizeLessonCompletion(lesson)}
              />
            )}

            {lesson && screen === 'complete' && (
              <CompletionScreen
                lesson={lesson}
                program={activeProgram}
                isTrial={isTrialModule(activeModuleNumber)}
                sessionNumber={selectedSessionNumber}
                teacherName={activeGroup?.teacherName?.trim() || DEFAULT_TEACHER_NAME}
                completedCount={completedIds.size}
                totalStars={realTotalStars}
                totalStarsBeforeClaim={preClaimStarsSnapshot ?? realTotalStars}
                chestAlreadyClaimed={effectiveClaimedRewardIds.includes(
                  buildSessionChestRewardId(
                    activeProgram,
                    activeModuleNumber,
                    selectedSessionNumber,
                  ),
                )}
                perfectBonusAvailable={
                  Math.round((completedIds.size / Math.max(1, lesson.questions.length)) * 100) >=
                    100 &&
                  !effectiveClaimedRewardIds.includes(buildPerfectVoiceRewardId(lesson.id))
                }
                newlyUnlockedAccessory={
                  studentRewardsSummary.unlockedAccessories.find(
                    (a) => !preClaimUnlockedAccessoryIds.includes(a.id),
                  ) ?? null
                }
                equippedAccessory={activeEquippedAccessory}
                onClaimChest={handleClaimSessionChest}
                onEquipAccessory={handleEquipAccessory}
                orderedRoutineCards={orderedRoutineCards}
                agreedPlan={agreedMissionPlan}
                sessionCaptures={sessionCaptures}
                user={user}
                defaultStudentName={studentProfile?.studentName || ''}
                defaultGroupName={activeGroup ? formatSubmissionGroupLabel(activeGroup) : ''}
                groupCode={activeGroup?.code || ''}
                assignedTeacherUids={activeGroup?.assignedTeacherUids || []}
                onPlayAgain={() => {
                  setCompletedIds(new Set());
                  setSessionCaptures({});
                  setOrderedRoutineCards([]);
                  setAgreedMissionPlan(null);
                  startActivitiesAfterMedia(lesson);
                }}
                onPlayCelebration={() => {
                  audioPlayer.unlock();
                  audioPlayer.playChime('celebrate');
                  void speakClip(lesson.completionAudioId, lesson.completionText, 'celebrating');
                }}
                onGoHome={() => {
                  audioPlayer.stop();
                  setWelcomeTab('practice');
                  setScreen('welcome');
                  setMascotMood('idle');
                }}
                onGoToProgress={() => {
                  audioPlayer.stop();
                  setWelcomeTab('progress');
                  setScreen('welcome');
                  setMascotMood('idle');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
              />
            )}
          </MascotVariantProvider>
        )}
      </main>

      {/* Gentle Android Back-Button Guard Notice (keeps child inside active lesson) */}
      {backGuardVisible && (
        <div
          role="status"
          aria-live="polite"
          className="fixed top-4 left-1/2 -translate-x-1/2 z-[60] max-w-[90vw] px-4 py-2.5 rounded-2xl bg-[#2A1442] text-white border border-[#FFD600]/60 shadow-xl text-xs sm:text-sm font-bold text-center"
        >
          Botón Atrás protegido · Usa el botón <span className="text-[#FFD600]">Inicio</span> arriba para salir
        </div>
      )}

      {/* Quiet Footer with safe-area bottom clearance above Android 3-button nav bar */}
      <footer className="pt-4 px-4 kid-safe-bottom text-center text-xs text-[#663399]/65">
        Happy English · HoneySpeak · Reconocimiento local en navegador
      </footer>

      {/* Non-intrusive PWA Offline Connectivity Banner */}
      <OfflineIndicator />

      {/* Parent Mode Slide-Over Drawer */}
      <ParentModeDrawer
        open={parentDrawerOpen}
        onClose={() => {
          setParentDrawerOpen(false);
          setCloudSyncMessage(null);
        }}
        user={user}
        isTeacherUser={isTeacherUser}
        studentProfile={studentProfile}
        activeGroup={activeGroup}
        syncingCloud={syncingCloud}
        cloudSyncMessage={cloudSyncMessage}
        onConnectGoogleForProgress={handleConnectGoogleFromDrawer}
        onOpenTeacherPanel={() => {
          audioPlayer.stop();
          recorderRef.current?.cancel();
          setIsRecording(false);
          setJoinModalOpen(false);
          setScreen('teacher');
        }}
        onOpenSwitchGroup={() => {
          audioPlayer.stop();
          recorderRef.current?.cancel();
          setIsRecording(false);
          setJoinModalOpen(true);
        }}
        parentAssistedMode={parentAssistedMode}
        onToggleParentAssistedMode={setParentAssistedMode}
      />
    </div>
  );
}

import { useEffect, useMemo, useState } from 'react';
import type { User } from 'firebase/auth';
import {
  ArrowLeft,
  BookOpen,
  Check,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  Copy,
  Download,
  ExternalLink,
  Link2,
  Loader2,
  LogIn,
  LogOut,
  Mic,
  Music,
  Pencil,
  Presentation,
  Search,
  ShieldCheck,
  Trash2,
  TrendingUp,
  UserPlus,
  Users,
  Video,
  Volume2,
  X,
} from 'lucide-react';
import {
  buildInstallUrl,
  copyTextSafely,
  getPWAInstallSnapshot,
} from '../services/pwaInstallStore';
import {
  PRIMARY_TEACHER_EMAIL,
  signInWithGoogle,
  signOutUser,
} from '../firebase';
import {
  fetchAllLessonVideoSettings,
  fetchLessonVideoSettings,
  getLessonMediaItems,
  saveLessonVideoSettings,
} from '../services/lessonSettingsService';
import {
  deleteSubmissionWithAnswers,
  exportSubmissionsToCsv,
  fetchSubmissionAnswers,
  subscribeAssignedSubmissions,
  subscribeSubmissions,
  updateSubmissionReview,
} from '../services/submissionsService';
import {
  subscribeAllClassGroups,
  subscribeAssignedClassGroups,
  updateClassGroup,
} from '../services/classGroupsService';
import {
  subscribeAllStudentEvaluations,
  subscribeAssignedStudentEvaluations,
} from '../services/evaluationsService';
import {
  subscribeAllStudentProgress,
  subscribeAssignedStudentProgress,
} from '../services/studentProgressService';
import {
  fetchAdminDisplayName,
  saveAdminDisplayName,
  subscribeAllTeachers,
  syncAssignedTeacherUidsForAcademy,
} from '../services/teachersService';
import type {
  CurriculumLessonRef,
  CurriculumManifest,
  LessonVideoSettings,
} from '../types/curriculum';
import {
  DEFAULT_TEACHER_NAME,
  formatModuleShortLabel,
  isTrialModule,
  PROGRAM_META,
  type AcademyProgram,
  type ClassGroupDoc,
  type ClassModality,
  type StudentProgressDoc,
  type TeacherProfileDoc,
} from '../types/groups';
import type {
  StudentSubmissionDoc,
  SubmissionAnswerDoc,
  TeacherReviewStatus,
} from '../types/submissions';
import type { StudentEvaluationDoc } from '../types/evaluations';
import { LessonMediaHub } from './LessonVideoCard';
import { TeacherClassesCatalogTab } from './TeacherClassesCatalogTab';
import { TeacherEvaluationsTab } from './TeacherEvaluationsTab';
import { TeacherGroupsTab } from './TeacherGroupsTab';
import { TeacherLiveClassTab } from './TeacherLiveClassTab';
import { TeacherProgressTab } from './TeacherProgressTab';
import { TeacherStaffTab } from './TeacherStaffTab';

interface TeacherDashboardProps {
  user: User | null;
  authReady: boolean;
  isPrimaryAdmin: boolean;
  invitedTeacherProfile: TeacherProfileDoc | null;
  manifest: CurriculumManifest | null;
  presencialManifest?: CurriculumManifest | null;
  onBackToApp: () => void;
  onPreviewGroup?: (group: ClassGroupDoc) => void;
  onPreviewLesson?: (
    program: AcademyProgram,
    moduleNumber: number,
    week: number,
    modality?: ClassModality,
  ) => void;
  onPreviewPresencialLesson?: (
    program: AcademyProgram,
    lessonRef: CurriculumLessonRef,
    moduleTitle: string,
    moduleNumber?: number,
  ) => void;
  onLessonVideoUpdated: (lessonId: string) => void;
}

export function TeacherDashboard({
  user,
  authReady,
  isPrimaryAdmin,
  invitedTeacherProfile,
  manifest,
  presencialManifest,
  onBackToApp,
  onPreviewGroup,
  onPreviewLesson,
  onPreviewPresencialLesson,
  onLessonVideoUpdated,
}: TeacherDashboardProps) {
  const isClassesOnlyTeacher =
    !isPrimaryAdmin && invitedTeacherProfile?.accessScope === 'classes_only';
  const canAccessLiveClass =
    isPrimaryAdmin || (invitedTeacherProfile?.canAccessLiveClass ?? true);

  const [activeTab, setActiveTab] = useState<
    'classes' | 'groups' | 'evaluations' | 'live_class' | 'staff' | 'progress' | 'grades' | 'videos'
  >(isClassesOnlyTeacher ? 'classes' : 'groups');

  // Primary Admin customizable display name
  const [adminDisplayName, setAdminDisplayName] = useState(DEFAULT_TEACHER_NAME);
  const [editingMyName, setEditingMyName] = useState(false);
  const [myNameDraft, setMyNameDraft] = useState(DEFAULT_TEACHER_NAME);
  const [syncMyNameToGroups, setSyncMyNameToGroups] = useState(true);
  const [savingMyName, setSavingMyName] = useState(false);
  const [myNameError, setMyNameError] = useState<string | null>(null);
  const [myNameSavedNotice, setMyNameSavedNotice] = useState(false);

  const [classGroups, setClassGroups] = useState<ClassGroupDoc[]>([]);
  const [loadingGroups, setLoadingGroups] = useState(false);

  const [teachersList, setTeachersList] = useState<TeacherProfileDoc[]>([]);
  const [loadingTeachers, setLoadingTeachers] = useState(false);
  const [syncingTeacherUids, setSyncingTeacherUids] = useState(false);

  const [studentProgressItems, setStudentProgressItems] = useState<StudentProgressDoc[]>([]);
  const [loadingProgress, setLoadingProgress] = useState(false);

  const [evaluationsList, setEvaluationsList] = useState<StudentEvaluationDoc[]>([]);
  const [loadingEvaluations, setLoadingEvaluations] = useState(false);

  const [submissions, setSubmissions] = useState<StudentSubmissionDoc[]>([]);
  const [loadingList, setLoadingList] = useState(false);
  const [listError, setListError] = useState<string | null>(null);
  const [authError, setAuthError] = useState<string | null>(null);
  const [signingIn, setSigningIn] = useState(false);

  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | TeacherReviewStatus>('all');
  const [programFilter, setProgramFilter] = useState<'all' | AcademyProgram>('all');
  const [groupFilter, setGroupFilter] = useState<string>('all');
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const [answers, setAnswers] = useState<SubmissionAnswerDoc[]>([]);
  const [loadingAnswers, setLoadingAnswers] = useState(false);
  const [answersError, setAnswersError] = useState<string | null>(null);

  const [noteDraft, setNoteDraft] = useState('');
  const [statusDraft, setStatusDraft] = useState<TeacherReviewStatus>('pending');
  const [savingReview, setSavingReview] = useState(false);
  const [savedNotice, setSavedNotice] = useState(false);

  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);

  // Google Drive Lesson Videos manager state
  const allLessonOptions = useMemo(
    () =>
      manifest?.modules.flatMap((mod) =>
        mod.lessons.map((lessonRef) => {
          const modNum = mod.moduleNumber ?? 1;
          const progLabel = mod.program ? PROGRAM_META[mod.program].label : mod.title;
          const prefix = isTrialModule(modNum)
            ? `Clase Muestra · ${progLabel}`
            : `${progLabel} · ${formatModuleShortLabel(modNum)} · Sesión ${lessonRef.week}`;
          return {
            ...lessonRef,
            moduleNumber: modNum,
            optionLabel: `${prefix} — ${lessonRef.title}`,
            shortOptionLabel: `${prefix} · ${lessonRef.shortTitle}`,
          };
        }),
      ) ?? [],
    [manifest],
  );
  const [videoLessonId, setVideoLessonId] = useState<string>('');
  const [song1UrlInput, setSong1UrlInput] = useState('');
  const [song1TitleInput, setSong1TitleInput] = useState('');
  const [song2UrlInput, setSong2UrlInput] = useState('');
  const [song2TitleInput, setSong2TitleInput] = useState('');
  const [videoUrlInput, setVideoUrlInput] = useState('');
  const [videoTitleInput, setVideoTitleInput] = useState('');
  const [loadingVideoSetting, setLoadingVideoSetting] = useState(false);
  const [savingVideo, setSavingVideo] = useState(false);
  const [videoMessage, setVideoMessage] = useState<string | null>(null);
  const [videoError, setVideoError] = useState<string | null>(null);
  const [savedLessonVideos, setSavedLessonVideos] = useState<LessonVideoSettings[]>([]);
  const [showInstallLinkBox, setShowInstallLinkBox] = useState(false);
  const [copiedInstallLink, setCopiedInstallLink] = useState(false);

  const isTeacher = isPrimaryAdmin || Boolean(invitedTeacherProfile?.active);
  const installUrl = useMemo(() => buildInstallUrl(), []);
  const pwaEnv = useMemo(() => getPWAInstallSnapshot(), []);

  // Load Primary Admin's customizable teacher name
  useEffect(() => {
    if (!authReady || !user || !isPrimaryAdmin) return;
    let active = true;
    fetchAdminDisplayName(user)
      .then((name) => {
        if (!active) return;
        setAdminDisplayName(name);
        setMyNameDraft(name);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [authReady, user, isPrimaryAdmin]);

  const handleSaveMyAdminName = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !isPrimaryAdmin) return;
    setMyNameError(null);
    setSavingMyName(true);
    try {
      const saved = await saveAdminDisplayName(user, myNameDraft);
      setAdminDisplayName(saved);
      if (syncMyNameToGroups && classGroups.length > 0) {
        await Promise.all(
          classGroups.map((g) => updateClassGroup(g.code, { teacherName: saved }).catch(() => {})),
        );
      }
      setEditingMyName(false);
      setMyNameSavedNotice(true);
      setTimeout(() => setMyNameSavedNotice(false), 3000);
    } catch (err) {
      setMyNameError(
        err instanceof Error && !err.message.startsWith('{')
          ? err.message
          : 'No se pudo guardar tu nombre. Intenta de nuevo.',
      );
    } finally {
      setSavingMyName(false);
    }
  };

  // Enforce strict tab boundaries by role, accessScope & live-class permission
  useEffect(() => {
    if (!canAccessLiveClass && activeTab === 'live_class') {
      setActiveTab(isClassesOnlyTeacher ? 'classes' : 'groups');
      return;
    }
    if (isClassesOnlyTeacher) {
      if (activeTab !== 'classes' && activeTab !== 'live_class') {
        setActiveTab('classes');
      }
      return;
    }
    if (!isPrimaryAdmin && (activeTab === 'staff' || activeTab === 'videos')) {
      setActiveTab('groups');
    }
  }, [isPrimaryAdmin, isClassesOnlyTeacher, canAccessLiveClass, activeTab]);

  const handleCopyInstallLink = async () => {
    const ok = await copyTextSafely(installUrl);
    if (ok) {
      setCopiedInstallLink(true);
      setTimeout(() => setCopiedInstallLink(false), 2600);
    }
  };

  // Default selected lesson for video editor (prefers HoneyBees Feelings trial or first lesson)
  useEffect(() => {
    if (!videoLessonId && allLessonOptions.length > 0) {
      const feelings = allLessonOptions.find((l) => l.id === 'honeybees-i-am-feelings');
      const wearing = allLessonOptions.find((l) => l.id === 'honeybees-i-am-wearing');
      setVideoLessonId(feelings?.id || wearing?.id || allLessonOptions[0].id);
    }
  }, [allLessonOptions, videoLessonId]);

  // Load saved media across all lessons (Primary Admin only)
  useEffect(() => {
    if (!isPrimaryAdmin || allLessonOptions.length === 0) return;
    let active = true;
    fetchAllLessonVideoSettings(allLessonOptions.map((l) => l.id))
      .then((items) => {
        if (active) setSavedLessonVideos(items);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [isPrimaryAdmin, allLessonOptions]);

  // Load saved media settings when admin switches lesson in Videos tab
  useEffect(() => {
    if (!isPrimaryAdmin || !videoLessonId) return;
    let active = true;
    setLoadingVideoSetting(true);
    setVideoError(null);
    setVideoMessage(null);
    fetchLessonVideoSettings(videoLessonId)
      .then((settings) => {
        if (!active) return;
        setSong1UrlInput(settings?.song1Url || '');
        setSong1TitleInput(settings?.song1Title || '');
        setSong2UrlInput(settings?.song2Url || '');
        setSong2TitleInput(settings?.song2Title || '');
        setVideoUrlInput(settings?.videoUrl || '');
        setVideoTitleInput(settings?.videoTitle || '');
        setLoadingVideoSetting(false);
      })
      .catch(() => {
        if (!active) return;
        setLoadingVideoSetting(false);
      });
    return () => {
      active = false;
    };
  }, [isPrimaryAdmin, videoLessonId]);

  // Subscribe to invited teachers directory (Primary Admin only)
  useEffect(() => {
    if (!authReady || !user || !isPrimaryAdmin) {
      setTeachersList([]);
      return;
    }
    setLoadingTeachers(true);
    const unsubTeachers = subscribeAllTeachers(
      (items) => {
        setTeachersList(items);
        setLoadingTeachers(false);
      },
      () => {
        setLoadingTeachers(false);
      },
    );
    return () => unsubTeachers();
  }, [authReady, user, isPrimaryAdmin]);

  useEffect(() => {
    if (!authReady || !user || !isTeacher) {
      setClassGroups([]);
      return;
    }

    setLoadingGroups(true);
    const unsubscribeGroups = isPrimaryAdmin
      ? subscribeAllClassGroups(
          (items) => {
            setClassGroups(items);
            setLoadingGroups(false);
          },
          () => {
            setLoadingGroups(false);
          },
        )
      : subscribeAssignedClassGroups(
          user.uid,
          (items) => {
            setClassGroups(items);
            setLoadingGroups(false);
          },
          () => {
            setLoadingGroups(false);
          },
        );

    return () => unsubscribeGroups();
  }, [authReady, user, isTeacher, isPrimaryAdmin]);

  useEffect(() => {
    if (!authReady || !user || !isTeacher || isClassesOnlyTeacher) {
      setStudentProgressItems([]);
      return;
    }

    setLoadingProgress(true);
    const unsubscribeProgress = isPrimaryAdmin
      ? subscribeAllStudentProgress(
          (items) => {
            setStudentProgressItems(items);
            setLoadingProgress(false);
          },
          () => {
            setLoadingProgress(false);
          },
        )
      : subscribeAssignedStudentProgress(
          user.uid,
          (items) => {
            setStudentProgressItems(items);
            setLoadingProgress(false);
          },
          () => {
            setLoadingProgress(false);
          },
        );

    return () => unsubscribeProgress();
  }, [authReady, user, isTeacher, isPrimaryAdmin, isClassesOnlyTeacher]);

  useEffect(() => {
    if (!authReady || !user || !isTeacher || isClassesOnlyTeacher) {
      setEvaluationsList([]);
      return;
    }

    setLoadingEvaluations(true);
    const unsubscribeEvaluations = isPrimaryAdmin
      ? subscribeAllStudentEvaluations(
          (items) => {
            setEvaluationsList(items);
            setLoadingEvaluations(false);
          },
          () => {
            setLoadingEvaluations(false);
          },
        )
      : subscribeAssignedStudentEvaluations(
          user.uid,
          (items) => {
            setEvaluationsList(items);
            setLoadingEvaluations(false);
          },
          () => {
            setLoadingEvaluations(false);
          },
        );

    return () => unsubscribeEvaluations();
  }, [authReady, user, isTeacher, isPrimaryAdmin, isClassesOnlyTeacher]);

  useEffect(() => {
    if (!authReady || !user || !isTeacher || isClassesOnlyTeacher) {
      setSubmissions([]);
      return;
    }

    setLoadingList(true);
    setListError(null);

    const unsubscribe = isPrimaryAdmin
      ? subscribeSubmissions(
          (items) => {
            setSubmissions(items);
            setLoadingList(false);
          },
          () => {
            setListError('No se pudieron cargar las entregas desde Firebase. Verifica tus permisos.');
            setLoadingList(false);
          },
        )
      : subscribeAssignedSubmissions(
          user.uid,
          (items) => {
            setSubmissions(items);
            setLoadingList(false);
          },
          () => {
            setListError('No se pudieron cargar las entregas de tus grupos asignados.');
            setLoadingList(false);
          },
        );

    return () => unsubscribe();
  }, [authReady, user, isTeacher, isPrimaryAdmin, isClassesOnlyTeacher]);

  const handleSyncAssignedUids = async () => {
    if (!isPrimaryAdmin) return;
    setSyncingTeacherUids(true);
    try {
      await syncAssignedTeacherUidsForAcademy({
        groups: classGroups,
        teachers: teachersList,
        progressItems: studentProgressItems,
        submissions,
      });
    } finally {
      setSyncingTeacherUids(false);
    }
  };

  // Auto-sync opaque teacher UIDs in the background when admin has active invited teachers
  const teachersSyncKey = useMemo(
    () =>
      teachersList
        .map(
          (t) =>
            `${t.teacherId}:${t.uid}:${t.active}:${t.accessScope}:${t.assignedGroupCodes.join(',')}`,
        )
        .join('|'),
    [teachersList],
  );

  useEffect(() => {
    if (!isPrimaryAdmin || loadingGroups || loadingTeachers || loadingProgress || loadingList) {
      return;
    }
    if (teachersList.length === 0 || classGroups.length === 0) return;
    const timer = window.setTimeout(() => {
      void syncAssignedTeacherUidsForAcademy({
        groups: classGroups,
        teachers: teachersList,
        progressItems: studentProgressItems,
        submissions,
      }).catch(() => {});
    }, 600);
    return () => window.clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isPrimaryAdmin, teachersSyncKey, classGroups.length, studentProgressItems.length, submissions.length]);

  const filteredSubmissions = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return submissions.filter((item) => {
      if (statusFilter !== 'all' && item.teacherStatus !== statusFilter) {
        return false;
      }
      if (programFilter !== 'all') {
        const prefix = PROGRAM_META[programFilter].codePrefix.toLowerCase();
        const progLabel = PROGRAM_META[programFilter].label.toLowerCase();
        const haystack = `${item.lessonId} ${item.lessonTitle} ${item.groupName}`.toLowerCase();
        if (!haystack.includes(progLabel) && !haystack.includes(prefix)) {
          return false;
        }
      }
      if (groupFilter !== 'all') {
        const groupTarget = groupFilter.toLowerCase();
        if (!item.groupName.toLowerCase().includes(groupTarget)) {
          return false;
        }
      }
      if (!q) return true;
      return (
        item.studentName.toLowerCase().includes(q) ||
        item.groupName.toLowerCase().includes(q) ||
        item.lessonTitle.toLowerCase().includes(q)
      );
    });
  }, [submissions, searchTerm, statusFilter, programFilter, groupFilter]);

  useEffect(() => {
    if (filteredSubmissions.length === 0) {
      setSelectedId(null);
      return;
    }
    if (!selectedId || !filteredSubmissions.some((s) => s.id === selectedId)) {
      setSelectedId(filteredSubmissions[0].id);
    }
  }, [filteredSubmissions, selectedId]);

  const selectedSubmission = useMemo(
    () => submissions.find((s) => s.id === selectedId) ?? null,
    [submissions, selectedId],
  );

  useEffect(() => {
    if (!selectedSubmission) {
      setAnswers([]);
      return;
    }
    setNoteDraft(selectedSubmission.teacherNote || '');
    setStatusDraft(selectedSubmission.teacherStatus);
    setSavedNotice(false);
    setConfirmDeleteId(null);

    let active = true;
    setLoadingAnswers(true);
    setAnswersError(null);

    fetchSubmissionAnswers(
      selectedSubmission.id,
      !isPrimaryAdmin && user ? user.uid : undefined,
    )
      .then((loaded) => {
        if (!active) return;
        setAnswers(loaded);
        setLoadingAnswers(false);
      })
      .catch(() => {
        if (!active) return;
        setAnswersError('No se pudieron cargar las respuestas y audios de esta sesión.');
        setLoadingAnswers(false);
      });

    return () => {
      active = false;
    };
  }, [selectedSubmission?.id, isPrimaryAdmin, user]);

  const metrics = useMemo(() => {
    const total = submissions.length;
    const avgScore =
      total > 0
        ? Math.round(submissions.reduce((acc, s) => acc + s.scorePercent, 0) / total)
        : 0;
    const pendingCount = submissions.filter((s) => s.teacherStatus === 'pending').length;
    const totalAudios = submissions.reduce((acc, s) => acc + s.audioClipCount, 0);
    return { total, avgScore, pendingCount, totalAudios };
  }, [submissions]);

  const handleGoogleLogin = async () => {
    setSigningIn(true);
    setAuthError(null);
    try {
      await signInWithGoogle();
    } catch {
      setAuthError('No se pudo completar el inicio de sesión con Google. Inténtalo de nuevo.');
    } finally {
      setSigningIn(false);
    }
  };

  const handleSaveReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedSubmission) return;
    setSavingReview(true);
    setSavedNotice(false);
    try {
      await updateSubmissionReview(selectedSubmission.id, statusDraft, noteDraft);
      setSavedNotice(true);
      setTimeout(() => setSavedNotice(false), 2500);
    } catch {
      setAnswersError('No se pudo guardar la revisión. Intenta de nuevo.');
    } finally {
      setSavingReview(false);
    }
  };

  const handleConfirmDelete = async (submissionId: string) => {
    setDeleting(true);
    try {
      await deleteSubmissionWithAnswers(submissionId);
      setConfirmDeleteId(null);
      setSelectedId(null);
    } catch {
      setAnswersError('No se pudo eliminar esta entrega.');
    } finally {
      setDeleting(false);
    }
  };

  const handleSaveVideo = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!videoLessonId) return;
    setSavingVideo(true);
    setVideoError(null);
    setVideoMessage(null);
    try {
      await saveLessonVideoSettings({
        lessonId: videoLessonId,
        song1Url: song1UrlInput,
        song1Title: song1TitleInput,
        song2Url: song2UrlInput,
        song2Title: song2TitleInput,
        videoUrl: videoUrlInput,
        videoTitle: videoTitleInput,
      });
      onLessonVideoUpdated(videoLessonId);
      const refreshed = await fetchAllLessonVideoSettings(allLessonOptions.map((l) => l.id));
      setSavedLessonVideos(refreshed);
      const totalSaved = [song1UrlInput, song2UrlInput, videoUrlInput].filter((u) =>
        u.trim(),
      ).length;
      setVideoMessage(
        totalSaved > 0
          ? `¡Listo! Se guardaron ${totalSaved} ${totalSaved === 1 ? 'video' : 'videos'} para esta lección. Tus alumnos ya pueden verlos.`
          : 'Se limpiaron los videos de esta lección.',
      );
    } catch (err) {
      setVideoError(
        err instanceof Error && !err.message.startsWith('{')
          ? err.message
          : 'No se pudieron guardar los videos. Revisa que los enlaces de YouTube o Google Drive sean válidos.',
      );
    } finally {
      setSavingVideo(false);
    }
  };

  const formatDate = (sub: StudentSubmissionDoc) => {
    if (!sub.createdAt) return 'Reciente';
    return sub.createdAt.toDate().toLocaleString('es-MX', {
      day: '2-digit',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  if (!authReady) {
    return (
      <section className="w-full max-w-4xl mx-auto px-4 sm:px-6 py-16 text-center">
        <Loader2 className="w-8 h-8 animate-spin text-[#663399] mx-auto" aria-hidden="true" />
        <p className="text-sm text-[#594372] mt-3">Conectando con Firebase…</p>
      </section>
    );
  }

  if (!user || !isTeacher) {
    return (
      <section className="w-full max-w-xl mx-auto px-4 sm:px-6 py-10">
        <div className="bg-white rounded-3xl border border-[#663399]/16 p-7 sm:p-10 text-center space-y-5 shadow-sm">
          <div className="space-y-2">
            <p className="text-xs font-semibold text-[#663399]">
              Happy English · Honey Speak
            </p>
            <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#2A1442]">
              Panel de Maestra
            </h1>
            <p className="text-sm text-[#594372]">
              {user
                ? `Iniciaste sesión como ${user.email}, pero este correo todavía no está autorizado como maestra en Happy English. Pide a la administradora (${PRIMARY_TEACHER_EMAIL}) que agregue tu correo en el panel de Maestras.`
                : 'Inicia sesión con tu cuenta de Google autorizada de maestra para ver tus grupos asignados, presentar tu clase en vivo y revisar calificaciones.'}
            </p>
          </div>

          {authError && (
            <p className="text-xs font-semibold text-red-700 bg-red-50 rounded-xl p-3">
              {authError}
            </p>
          )}

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={handleGoogleLogin}
              disabled={signingIn}
              className="min-h-[48px] px-6 py-3 rounded-2xl bg-[#663399] hover:bg-[#552882] disabled:opacity-60 text-white font-display font-bold text-sm inline-flex items-center justify-center gap-2 transition-colors whitespace-nowrap"
            >
              {signingIn ? (
                <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
              ) : (
                <LogIn className="w-4 h-4" aria-hidden="true" />
              )}
              {user ? 'Cambiar a cuenta de Maestra' : 'Entrar con Google'}
            </button>

            <button
              type="button"
              onClick={onBackToApp}
              className="min-h-[48px] px-5 py-3 rounded-2xl bg-[#FAF5FF] hover:bg-[#EFE4FA] text-[#663399] font-semibold text-sm inline-flex items-center justify-center gap-2 transition-colors whitespace-nowrap"
            >
              <ArrowLeft className="w-4 h-4" aria-hidden="true" />
              Volver a HoneyBot
            </button>
          </div>
        </div>
      </section>
    );
  }

  const previewLessonMedia: LessonVideoSettings = {
    lessonId: videoLessonId || 'preview',
    song1Url: song1UrlInput,
    song1Title: song1TitleInput,
    song2Url: song2UrlInput,
    song2Title: song2TitleInput,
    videoUrl: videoUrlInput,
    videoTitle: videoTitleInput,
  };
  const previewItemsCount = getLessonMediaItems(previewLessonMedia).length;

  return (
    <section className="w-full max-w-6xl mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6">
      {/* Header Row */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <p className="text-xs font-semibold text-[#663399] inline-flex items-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
              <span>
                {isPrimaryAdmin
                  ? `${adminDisplayName} · Administradora Principal · ${user.email}`
                  : `${invitedTeacherProfile?.displayName || 'Maestra'} · ${
                      isClassesOnlyTeacher ? 'Acceso a Clases y Actividades' : 'Maestra de Grupo'
                    } · ${user.email}`}
              </span>
            </p>
            {isPrimaryAdmin && !editingMyName && (
              <button
                type="button"
                onClick={() => {
                  setMyNameDraft(adminDisplayName);
                  setMyNameError(null);
                  setEditingMyName(true);
                }}
                className="min-h-[28px] px-2.5 py-0.5 rounded-lg bg-[#FAF5FF] hover:bg-[#EFE4FA] border border-[#663399]/18 text-[11px] font-bold text-[#663399] inline-flex items-center gap-1 transition-colors"
              >
                <Pencil className="w-3 h-3" aria-hidden="true" />
                Cambiar mi nombre
              </button>
            )}
            {myNameSavedNotice && (
              <span className="text-[11px] font-bold text-emerald-700 inline-flex items-center gap-1">
                <Check className="w-3.5 h-3.5" aria-hidden="true" />
                Nombre guardado
              </span>
            )}
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#2A1442] tracking-tight">
            {isPrimaryAdmin
              ? `Panel de ${adminDisplayName}`
              : isClassesOnlyTeacher
                ? 'Clases y Actividades'
                : 'Panel de Maestra'}
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {!isClassesOnlyTeacher && (
            <button
              type="button"
              onClick={() => {
                setShowInstallLinkBox((prev) => !prev);
                void handleCopyInstallLink();
              }}
              className="min-h-[44px] px-3.5 py-2 rounded-xl bg-white border border-[#663399]/20 hover:bg-[#FAF5FF] text-[#663399] text-xs font-bold inline-flex items-center gap-1.5 whitespace-nowrap transition-colors"
            >
              <Link2 className="w-4 h-4" aria-hidden="true" />
              Enlace de instalación
            </button>
          )}

          {activeTab === 'grades' && !isClassesOnlyTeacher && (
            <button
              type="button"
              onClick={() => exportSubmissionsToCsv(filteredSubmissions)}
              disabled={filteredSubmissions.length === 0}
              className="min-h-[44px] px-4 py-2 rounded-xl bg-[#FFD600] hover:bg-[#F2CA00] disabled:opacity-45 text-[#2A1442] text-xs font-bold inline-flex items-center gap-2 whitespace-nowrap transition-colors"
            >
              <Download className="w-4 h-4" aria-hidden="true" />
              Exportar CSV (Excel)
            </button>
          )}

          <button
            type="button"
            onClick={() => void signOutUser()}
            className="min-h-[44px] px-3.5 py-2 rounded-xl bg-white border border-[#663399]/18 hover:bg-[#FAF5FF] text-[#663399] text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap transition-colors"
          >
            <LogOut className="w-4 h-4" aria-hidden="true" />
            Salir
          </button>

          <button
            type="button"
            onClick={onBackToApp}
            className="min-h-[44px] px-3.5 py-2 rounded-xl bg-[#FAF5FF] hover:bg-[#EFE4FA] text-[#663399] text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap transition-colors"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            Práctica
          </button>
        </div>
      </div>

      {/* Inline Primary Admin Display Name Editor */}
      {isPrimaryAdmin && editingMyName && (
        <form
          onSubmit={handleSaveMyAdminName}
          className="bg-white rounded-2xl border-2 border-[#663399]/20 p-4 sm:p-5 shadow-sm space-y-3"
        >
          <div className="flex items-start justify-between gap-2">
            <div>
              <p className="font-display text-sm font-extrabold text-[#2A1442]">
                Cambiar tu nombre de maestra
              </p>
              <p className="text-xs text-[#594372]">
                Este nombre se usará automáticamente al crear nuevos grupos y aparecerá para tus alumnos y papás.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setEditingMyName(false)}
              aria-label="Cerrar editor de nombre"
              className="min-w-[34px] min-h-[34px] rounded-lg bg-[#FAF5FF] hover:bg-[#EFE4FA] text-[#663399] flex items-center justify-center shrink-0"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
            <input
              type="text"
              required
              maxLength={60}
              value={myNameDraft}
              onChange={(e) => setMyNameDraft(e.target.value)}
              placeholder="Ej. Miss Ale, Teacher Ale..."
              aria-label="Tu nombre de maestra"
              className="flex-1 min-h-[44px] px-3.5 py-2 rounded-xl bg-[#FDFBF7] border border-[#663399]/25 text-sm font-semibold text-[#2A1442] focus:outline-none focus:border-[#663399]"
            />
            <button
              type="submit"
              disabled={savingMyName}
              className="min-h-[44px] px-5 py-2 rounded-xl bg-[#663399] hover:bg-[#552882] disabled:opacity-60 text-white font-display text-xs font-extrabold inline-flex items-center justify-center gap-1.5 shrink-0"
            >
              {savingMyName ? (
                <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
              ) : (
                <Check className="w-4 h-4 text-[#FFD600]" aria-hidden="true" />
              )}
              Guardar nombre
            </button>
          </div>

          {classGroups.length > 0 && (
            <label className="inline-flex items-center gap-2 text-xs font-semibold text-[#42285E] cursor-pointer">
              <input
                type="checkbox"
                checked={syncMyNameToGroups}
                onChange={(e) => setSyncMyNameToGroups(e.target.checked)}
                className="w-4 h-4 accent-[#663399]"
              />
              <span>Actualizar también mi nombre en los {classGroups.length} grupos actuales</span>
            </label>
          )}

          {myNameError && (
            <p className="text-xs font-semibold text-red-700 bg-red-50 rounded-xl p-2.5">
              {myNameError}
            </p>
          )}
        </form>
      )}

      {showInstallLinkBox && (
        <div className="bg-white rounded-2xl border border-[#663399]/18 p-4 sm:p-5 shadow-sm space-y-3">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="font-display text-sm font-extrabold text-[#2A1442]">
                Enlace de instalación de HoneySpeak
              </p>
              <p className="text-xs text-[#594372] mt-0.5">
                {pwaEnv.isInIframe || pwaEnv.isDevPreviewHost
                  ? 'Para instalarla en tu celular, ábrela primero en una pestaña nueva. Para enviársela a los papás, usa el enlace público publicado desde el botón Share / Compartir de AI Studio (agregando ?install=1 al final).'
                  : 'Comparte este enlace por WhatsApp para que los papás instalen HoneySpeak en su celular.'}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowInstallLinkBox(false)}
              aria-label="Cerrar enlace de instalación"
              className="min-w-[36px] min-h-[36px] rounded-lg bg-[#FAF5FF] hover:bg-[#EFE4FA] text-[#663399] flex items-center justify-center shrink-0"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
            <input
              type="text"
              readOnly
              value={installUrl}
              onFocus={(e) => e.currentTarget.select()}
              aria-label="URL de instalación de HoneySpeak"
              className="flex-1 min-w-0 min-h-[44px] px-3.5 py-2 rounded-xl bg-[#FDFBF7] border border-[#663399]/20 text-xs text-[#2A1442]"
            />
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => void handleCopyInstallLink()}
                className="flex-1 sm:flex-initial min-h-[44px] px-4 py-2 rounded-xl bg-[#FAF5FF] hover:bg-[#EFE4FA] text-[#663399] text-xs font-bold inline-flex items-center justify-center gap-1.5"
              >
                {copiedInstallLink ? (
                  <>
                    <Check className="w-4 h-4 text-emerald-600" aria-hidden="true" />
                    Copiado
                  </>
                ) : (
                  <>
                    <Copy className="w-4 h-4" aria-hidden="true" />
                    Copiar
                  </>
                )}
              </button>
              <a
                href={installUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 sm:flex-initial min-h-[44px] px-4 py-2 rounded-xl bg-[#663399] hover:bg-[#552882] text-white text-xs font-bold inline-flex items-center justify-center gap-1.5"
              >
                <ExternalLink className="w-4 h-4" aria-hidden="true" />
                Abrir para instalar
              </a>
            </div>
          </div>
        </div>
      )}

      {/* Main Dashboard Section Tabs */}
      <div className="inline-flex flex-wrap items-center gap-1.5 p-1.5 bg-[#F2ECF8] rounded-2xl">
        {!isClassesOnlyTeacher && (
          <button
            type="button"
            onClick={() => setActiveTab('groups')}
            className={`min-h-[42px] px-4 py-2 rounded-xl font-display text-sm font-bold inline-flex items-center gap-2 transition-colors whitespace-nowrap ${
              activeTab === 'groups'
                ? 'bg-white text-[#2A1442] shadow-xs'
                : 'text-[#594372] hover:text-[#2A1442]'
            }`}
          >
            <Users className="w-4 h-4 text-[#663399]" aria-hidden="true" />
            {isPrimaryAdmin
              ? `Grupos y Candados (${classGroups.length})`
              : `Mis Grupos (${classGroups.length})`}
          </button>
        )}

        <button
          type="button"
          onClick={() => setActiveTab('classes')}
          className={`min-h-[42px] px-4 py-2 rounded-xl font-display text-sm font-bold inline-flex items-center gap-2 transition-colors whitespace-nowrap ${
            activeTab === 'classes'
              ? 'bg-white text-[#2A1442] shadow-xs'
              : 'text-[#594372] hover:text-[#2A1442]'
          }`}
        >
          <BookOpen className="w-4 h-4 text-[#663399]" aria-hidden="true" />
          Lecciones y Actividades
        </button>

        {canAccessLiveClass && (
          <button
            type="button"
            onClick={() => setActiveTab('live_class')}
            className={`min-h-[42px] px-4 py-2 rounded-xl font-display text-sm font-bold inline-flex items-center gap-2 transition-colors whitespace-nowrap ${
              activeTab === 'live_class'
                ? 'bg-[#FFD600] text-[#2A1442] shadow-xs'
                : 'text-[#594372] hover:text-[#2A1442]'
            }`}
          >
            <Presentation className="w-4 h-4 text-[#663399]" aria-hidden="true" />
            Clase en Vivo (40 min)
          </button>
        )}

        {isPrimaryAdmin && (
          <button
            type="button"
            onClick={() => setActiveTab('staff')}
            className={`min-h-[42px] px-4 py-2 rounded-xl font-display text-sm font-bold inline-flex items-center gap-2 transition-colors whitespace-nowrap ${
              activeTab === 'staff'
                ? 'bg-white text-[#2A1442] shadow-xs'
                : 'text-[#594372] hover:text-[#2A1442]'
            }`}
          >
            <UserPlus className="w-4 h-4 text-[#663399]" aria-hidden="true" />
            Maestras ({teachersList.length})
          </button>
        )}

        {!isClassesOnlyTeacher && (
          <button
            type="button"
            onClick={() => setActiveTab('progress')}
            className={`min-h-[42px] px-4 py-2 rounded-xl font-display text-sm font-bold inline-flex items-center gap-2 transition-colors whitespace-nowrap ${
              activeTab === 'progress'
                ? 'bg-white text-[#2A1442] shadow-xs'
                : 'text-[#594372] hover:text-[#2A1442]'
            }`}
          >
            <TrendingUp className="w-4 h-4 text-[#663399]" aria-hidden="true" />
            Avance por Alumno ({studentProgressItems.length})
          </button>
        )}

        {!isClassesOnlyTeacher && (
          <button
            type="button"
            onClick={() => setActiveTab('evaluations')}
            className={`min-h-[42px] px-4 py-2 rounded-xl font-display text-sm font-bold inline-flex items-center gap-2 transition-colors whitespace-nowrap ${
              activeTab === 'evaluations'
                ? 'bg-white text-[#2A1442] shadow-xs'
                : 'text-[#594372] hover:text-[#2A1442]'
            }`}
          >
            <ClipboardCheck className="w-4 h-4 text-[#663399]" aria-hidden="true" />
            Evaluaciones ({evaluationsList.length})
          </button>
        )}

        {!isClassesOnlyTeacher && (
          <button
            type="button"
            onClick={() => setActiveTab('grades')}
            className={`min-h-[42px] px-4 py-2 rounded-xl font-display text-sm font-bold inline-flex items-center gap-2 transition-colors whitespace-nowrap ${
              activeTab === 'grades'
                ? 'bg-white text-[#2A1442] shadow-xs'
                : 'text-[#594372] hover:text-[#2A1442]'
            }`}
          >
            <Volume2 className="w-4 h-4 text-[#663399]" aria-hidden="true" />
            Calificaciones y Audios
          </button>
        )}

        {isPrimaryAdmin && (
          <button
            type="button"
            onClick={() => setActiveTab('videos')}
            className={`min-h-[42px] px-4 py-2 rounded-xl font-display text-sm font-bold inline-flex items-center gap-2 transition-colors whitespace-nowrap ${
              activeTab === 'videos'
                ? 'bg-white text-[#2A1442] shadow-xs'
                : 'text-[#594372] hover:text-[#2A1442]'
            }`}
          >
            <Video className="w-4 h-4 text-[#663399]" aria-hidden="true" />
            Videos y Canciones
          </button>
        )}
      </div>

      {/* TAB: Lessons & Activities Catalog (available to Primary Admin, group teachers, and classes-only teachers) */}
      {activeTab === 'classes' ? (
        <TeacherClassesCatalogTab
          teacherDisplayName={
            isPrimaryAdmin ? adminDisplayName : invitedTeacherProfile?.displayName || 'Maestra'
          }
          allowedPrograms={
            isPrimaryAdmin
              ? ['honeybees', 'explorers', 'royals']
              : invitedTeacherProfile?.allowedPrograms || ['honeybees', 'explorers', 'royals']
          }
          canAccessLiveClass={canAccessLiveClass}
          manifest={manifest}
          presencialManifest={presencialManifest}
          assignedGroups={classGroups}
          onPreviewLesson={(prog, modNum, week, modality) => {
            if (onPreviewLesson) {
              onPreviewLesson(prog, modNum, week, modality);
            } else {
              onBackToApp();
            }
          }}
          onPreviewPresencialLesson={onPreviewPresencialLesson}
          onPreviewGroup={onPreviewGroup}
          onOpenLiveClass={canAccessLiveClass ? () => setActiveTab('live_class') : undefined}
        />
      ) : activeTab === 'groups' && !isClassesOnlyTeacher ? (
        <TeacherGroupsTab
          groups={classGroups}
          loading={loadingGroups}
          manifest={manifest}
          presencialManifest={presencialManifest}
          readOnly={!isPrimaryAdmin}
          defaultTeacherName={isPrimaryAdmin ? adminDisplayName : invitedTeacherProfile?.displayName}
          onPreviewGroup={onPreviewGroup}
          onPreviewGroupLesson={
            onPreviewLesson
              ? (group, week) =>
                  onPreviewLesson(group.program, group.activeModule, week, group.modality)
              : undefined
          }
        />
      ) : activeTab === 'live_class' && canAccessLiveClass ? (
        <TeacherLiveClassTab
          isPrimaryAdmin={isPrimaryAdmin}
          allowedPrograms={isPrimaryAdmin ? undefined : invitedTeacherProfile?.allowedPrograms}
        />
      ) : activeTab === 'staff' && isPrimaryAdmin ? (
        <TeacherStaffTab
          teachers={teachersList}
          groups={classGroups}
          loading={loadingTeachers}
          syncingUids={syncingTeacherUids}
          onSyncNow={handleSyncAssignedUids}
        />
      ) : activeTab === 'progress' && !isClassesOnlyTeacher ? (
        <TeacherProgressTab
          items={studentProgressItems}
          groups={classGroups}
          loading={loadingProgress}
          canDelete={isPrimaryAdmin}
        />
      ) : activeTab === 'evaluations' && !isClassesOnlyTeacher ? (
        <TeacherEvaluationsTab
          evaluations={evaluationsList}
          students={studentProgressItems}
          groups={classGroups}
          loading={loadingEvaluations}
          defaultTeacherName={isPrimaryAdmin ? adminDisplayName : invitedTeacherProfile?.displayName}
          canDelete={isPrimaryAdmin}
        />
      ) : activeTab === 'videos' && isPrimaryAdmin ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <form
            onSubmit={handleSaveVideo}
            className="lg:col-span-6 bg-white rounded-3xl border border-[#663399]/14 p-5 sm:p-6 space-y-5 shadow-sm"
          >
            <div className="space-y-1">
              <h2 className="font-display text-xl font-extrabold text-[#2A1442]">
                Canciones y Mini-historia de la lección
              </h2>
              <p className="text-xs text-[#594372]">
                Agrega hasta <strong>2 canciones</strong> (YouTube o Google Drive) y <strong>1 mini-historia</strong> grabada por ti. Aparecerán en pestañas súper fáciles para tus alumnos al iniciar la clase.
              </p>
            </div>

            <div className="rounded-2xl bg-[#FFFDF2] border border-[#FFD600]/60 p-3.5 text-xs text-[#42285E] space-y-1">
              <p className="font-bold text-[#2A1442]">Enlaces compatibles:</p>
              <ul className="list-disc pl-4 space-y-0.5">
                <li>
                  <strong>YouTube:</strong> pega cualquier enlace normal de canción (<code className="text-[11px]">youtube.com/watch?v=...</code> o <code className="text-[11px]">youtu.be/...</code>).
                </li>
                <li>
                  <strong>Google Drive (tu mini-historia):</strong> sube tu video, pulsa <strong>Compartir → Cualquier persona con el enlace (Lector)</strong> y pega el enlace aquí.
                </li>
              </ul>
            </div>

            <label className="space-y-1.5 block">
              <span className="text-xs font-bold text-[#2A1442]">Lección o Clase Muestra</span>
              <select
                value={videoLessonId}
                onChange={(e) => setVideoLessonId(e.target.value)}
                className="w-full min-h-[46px] px-4 py-2.5 rounded-xl bg-[#FDFBF7] border border-[#663399]/20 text-sm font-semibold text-[#2A1442] focus:outline-none focus:border-[#663399]"
              >
                {allLessonOptions.map((l) => (
                  <option key={l.id} value={l.id}>
                    {l.optionLabel}
                  </option>
                ))}
              </select>
            </label>

            {/* Slot 1: Canción 1 */}
            <div className="rounded-2xl bg-[#FAF5FF] border border-[#663399]/14 p-4 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="w-8 h-8 rounded-xl bg-[#FFD600] text-[#2A1442] flex items-center justify-center shrink-0">
                    <Music className="w-4 h-4" aria-hidden="true" />
                  </span>
                  <div>
                    <p className="font-display text-sm font-extrabold text-[#2A1442]">
                      Canción 1
                    </p>
                    <p className="text-[11px] text-[#594372]">Calentamiento / canción principal</p>
                  </div>
                </div>
                {song1UrlInput && (
                  <button
                    type="button"
                    onClick={() => {
                      setSong1UrlInput('');
                      setSong1TitleInput('');
                    }}
                    className="text-[11px] font-bold text-[#663399] hover:underline"
                  >
                    Quitar
                  </button>
                )}
              </div>

              <div className="space-y-2.5">
                <input
                  type="text"
                  maxLength={120}
                  value={song1TitleInput}
                  onChange={(e) => setSong1TitleInput(e.target.value)}
                  disabled={loadingVideoSetting}
                  placeholder="Título (ej. If You're Happy and You Know It)"
                  className="w-full min-h-[42px] px-3.5 py-2 rounded-xl bg-white border border-[#663399]/18 text-sm text-[#2A1442] placeholder:text-[#7E6B94] focus:outline-none focus:border-[#663399]"
                />
                <input
                  type="url"
                  maxLength={500}
                  value={song1UrlInput}
                  onChange={(e) => setSong1UrlInput(e.target.value)}
                  disabled={loadingVideoSetting}
                  placeholder="https://www.youtube.com/watch?v=... o Google Drive"
                  className="w-full min-h-[42px] px-3.5 py-2 rounded-xl bg-white border border-[#663399]/18 text-sm text-[#2A1442] placeholder:text-[#7E6B94] focus:outline-none focus:border-[#663399]"
                />
              </div>
            </div>

            {/* Slot 2: Canción 2 */}
            <div className="rounded-2xl bg-[#FAF5FF] border border-[#663399]/14 p-4 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="w-8 h-8 rounded-xl bg-[#FFD600] text-[#2A1442] flex items-center justify-center shrink-0">
                    <Music className="w-4 h-4" aria-hidden="true" />
                  </span>
                  <div>
                    <p className="font-display text-sm font-extrabold text-[#2A1442]">
                      Canción 2
                    </p>
                    <p className="text-[11px] text-[#594372]">Segunda canción de vocabulario</p>
                  </div>
                </div>
                {song2UrlInput && (
                  <button
                    type="button"
                    onClick={() => {
                      setSong2UrlInput('');
                      setSong2TitleInput('');
                    }}
                    className="text-[11px] font-bold text-[#663399] hover:underline"
                  >
                    Quitar
                  </button>
                )}
              </div>

              <div className="space-y-2.5">
                <input
                  type="text"
                  maxLength={120}
                  value={song2TitleInput}
                  onChange={(e) => setSong2TitleInput(e.target.value)}
                  disabled={loadingVideoSetting}
                  placeholder="Título (ej. Feelings Song — Super Simple)"
                  className="w-full min-h-[42px] px-3.5 py-2 rounded-xl bg-white border border-[#663399]/18 text-sm text-[#2A1442] placeholder:text-[#7E6B94] focus:outline-none focus:border-[#663399]"
                />
                <input
                  type="url"
                  maxLength={500}
                  value={song2UrlInput}
                  onChange={(e) => setSong2UrlInput(e.target.value)}
                  disabled={loadingVideoSetting}
                  placeholder="https://www.youtube.com/watch?v=... o Google Drive"
                  className="w-full min-h-[42px] px-3.5 py-2 rounded-xl bg-white border border-[#663399]/18 text-sm text-[#2A1442] placeholder:text-[#7E6B94] focus:outline-none focus:border-[#663399]"
                />
              </div>
            </div>

            {/* Slot 3: Mini-historia de Miss */}
            <div className="rounded-2xl bg-[#FFFDF2] border border-[#FFD600]/65 p-4 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="w-8 h-8 rounded-xl bg-[#663399] text-white flex items-center justify-center shrink-0">
                    <BookOpen className="w-4 h-4" aria-hidden="true" />
                  </span>
                  <div>
                    <p className="font-display text-sm font-extrabold text-[#2A1442]">
                      Mini-historia de Miss
                    </p>
                    <p className="text-[11px] text-[#594372]">Tu video corto (Google Drive o YouTube)</p>
                  </div>
                </div>
                {videoUrlInput && (
                  <button
                    type="button"
                    onClick={() => {
                      setVideoUrlInput('');
                      setVideoTitleInput('');
                    }}
                    className="text-[11px] font-bold text-[#663399] hover:underline"
                  >
                    Quitar
                  </button>
                )}
              </div>

              <div className="space-y-2.5">
                <input
                  type="text"
                  maxLength={120}
                  value={videoTitleInput}
                  onChange={(e) => setVideoTitleInput(e.target.value)}
                  disabled={loadingVideoSetting}
                  placeholder="Título (ej. Mini-historia: How are you today?)"
                  className="w-full min-h-[42px] px-3.5 py-2 rounded-xl bg-white border border-[#663399]/18 text-sm text-[#2A1442] placeholder:text-[#7E6B94] focus:outline-none focus:border-[#663399]"
                />
                <input
                  type="url"
                  maxLength={500}
                  value={videoUrlInput}
                  onChange={(e) => setVideoUrlInput(e.target.value)}
                  disabled={loadingVideoSetting}
                  placeholder="https://drive.google.com/file/d/.../view?usp=sharing"
                  className="w-full min-h-[42px] px-3.5 py-2 rounded-xl bg-white border border-[#663399]/18 text-sm text-[#2A1442] placeholder:text-[#7E6B94] focus:outline-none focus:border-[#663399]"
                />
              </div>
            </div>

            {videoError && (
              <p className="text-xs font-semibold text-red-700 bg-red-50 rounded-xl p-3">
                {videoError}
              </p>
            )}
            {videoMessage && (
              <p className="text-xs font-semibold text-emerald-800 bg-emerald-50 rounded-xl p-3">
                {videoMessage}
              </p>
            )}

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="submit"
                disabled={savingVideo || loadingVideoSetting}
                className="min-h-[46px] px-6 py-2.5 rounded-xl bg-[#663399] hover:bg-[#552882] disabled:opacity-60 text-white font-display font-bold text-sm inline-flex items-center gap-2 transition-colors"
              >
                {savingVideo ? (
                  <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                ) : (
                  <Check className="w-4 h-4" aria-hidden="true" />
                )}
                Guardar videos de esta lección
              </button>

              {(song1UrlInput || song2UrlInput || videoUrlInput) && (
                <button
                  type="button"
                  onClick={() => {
                    setSong1UrlInput('');
                    setSong1TitleInput('');
                    setSong2UrlInput('');
                    setSong2TitleInput('');
                    setVideoUrlInput('');
                    setVideoTitleInput('');
                  }}
                  className="min-h-[46px] px-4 py-2.5 rounded-xl bg-[#FAF5FF] hover:bg-[#EFE4FA] text-[#663399] text-xs font-semibold"
                >
                  Limpiar todos
                </button>
              )}
            </div>

            {/* Quick 1-click reuse from another lesson */}
            {savedLessonVideos.some((v) => v.lessonId !== videoLessonId) && (
              <div className="pt-4 border-t border-[#663399]/10 space-y-2">
                <p className="text-xs font-bold text-[#2A1442]">
                  ¿Quieres copiar los videos de otra lección en 1 clic?
                </p>
                <div className="space-y-2">
                  {savedLessonVideos
                    .filter((v) => v.lessonId !== videoLessonId)
                    .map((saved) => {
                      const ref = allLessonOptions.find((l) => l.id === saved.lessonId);
                      const count = getLessonMediaItems(saved).length;
                      return (
                        <div
                          key={saved.lessonId}
                          className="flex items-center justify-between gap-2 p-3 rounded-xl bg-[#FAF5FF] border border-[#663399]/12"
                        >
                          <div className="min-w-0">
                            <p className="text-xs font-bold text-[#2A1442] truncate">
                              {ref ? ref.shortOptionLabel : saved.lessonId}
                            </p>
                            <p className="text-[11px] text-[#594372] truncate">
                              {count} {count === 1 ? 'video configurado' : 'videos configurados'}
                              {saved.song1Title ? ` · ${saved.song1Title}` : ''}
                              {saved.videoTitle ? ` · ${saved.videoTitle}` : ''}
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => {
                              setSong1UrlInput(saved.song1Url || '');
                              setSong1TitleInput(saved.song1Title || '');
                              setSong2UrlInput(saved.song2Url || '');
                              setSong2TitleInput(saved.song2Title || '');
                              setVideoUrlInput(saved.videoUrl || '');
                              setVideoTitleInput(saved.videoTitle || '');
                              setVideoMessage(
                                'Videos copiados. Pulsa “Guardar videos de esta lección” para activarlos aquí.',
                              );
                            }}
                            className="min-h-[38px] px-3 py-1.5 rounded-lg bg-[#FFD600] hover:bg-[#F2CA00] text-[#2A1442] text-xs font-bold whitespace-nowrap shrink-0"
                          >
                            Usar aquí
                          </button>
                        </div>
                      );
                    })}
                </div>
              </div>
            )}
          </form>

          <div className="lg:col-span-6 space-y-4">
            {previewItemsCount > 0 ? (
              <LessonMediaHub lessonVideo={previewLessonMedia} />
            ) : (
              <div className="bg-white rounded-3xl border border-[#663399]/14 p-8 text-center space-y-2">
                <Video className="w-10 h-10 text-[#663399]/40 mx-auto" aria-hidden="true" />
                <p className="font-display font-bold text-base text-[#2A1442]">
                  Vista previa de tus canciones y mini-historia
                </p>
                <p className="text-xs text-[#594372] max-w-sm mx-auto">
                  Pega los enlaces de YouTube o Google Drive a la izquierda y aquí verás exactamente cómo lo verán y tocarán tus alumnos.
                </p>
              </div>
            )}
          </div>
        </div>
      ) : (
        /* TAB 1: Grades & Student Audios */
        <>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
            <div className="bg-white rounded-2xl border border-[#663399]/14 p-4">
              <p className="text-xs font-medium text-[#594372]">Entregas recibidas</p>
              <p className="font-display text-2xl sm:text-3xl font-extrabold text-[#2A1442] tabular-nums mt-1">
                {metrics.total}
              </p>
            </div>
            <div className="bg-white rounded-2xl border border-[#663399]/14 p-4">
              <p className="text-xs font-medium text-[#594372]">Promedio del grupo</p>
              <p className="font-display text-2xl sm:text-3xl font-extrabold text-[#663399] tabular-nums mt-1">
                {metrics.avgScore}%
              </p>
            </div>
            <div className="bg-white rounded-2xl border border-[#663399]/14 p-4">
              <p className="text-xs font-medium text-[#594372]">Pendientes de revisar</p>
              <p className="font-display text-2xl sm:text-3xl font-extrabold text-[#2A1442] tabular-nums mt-1">
                {metrics.pendingCount}
              </p>
            </div>
            <div className="bg-white rounded-2xl border border-[#663399]/14 p-4">
              <p className="text-xs font-medium text-[#594372]">Clips de voz guardados</p>
              <p className="font-display text-2xl sm:text-3xl font-extrabold text-[#2A1442] tabular-nums mt-1">
                {metrics.totalAudios}
              </p>
            </div>
          </div>

          <div className="flex flex-col gap-3">
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
              <div className="relative flex-1 max-w-md">
                <Search
                  className="w-4 h-4 text-[#663399]/60 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Buscar alumno, código de grupo o lección…"
                  aria-label="Buscar entregas"
                  className="w-full min-h-[44px] pl-10 pr-4 py-2 rounded-xl bg-white border border-[#663399]/18 text-sm text-[#2A1442] placeholder:text-[#7E6B94] focus:outline-none focus:border-[#663399]"
                />
              </div>

              <div className="inline-flex items-center gap-1 p-1 bg-[#F2ECF8] rounded-xl self-start sm:self-auto">
                {(
                  [
                    ['all', 'Todas'],
                    ['pending', 'Pendientes'],
                    ['reviewed', 'Revisadas'],
                  ] as const
                ).map(([val, label]) => (
                  <button
                    key={val}
                    type="button"
                    onClick={() => setStatusFilter(val)}
                    className={`min-h-[38px] px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                      statusFilter === val
                        ? 'bg-white text-[#2A1442] shadow-xs'
                        : 'text-[#594372] hover:text-[#2A1442]'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>

            {/* Academy Level & Group Filters for 150+ students */}
            <div className="flex flex-wrap items-center gap-2.5">
              <div className="inline-flex items-center gap-1 p-1 bg-white border border-[#663399]/14 rounded-xl">
                {(
                  [
                    ['all', 'Todos los niveles'],
                    ['honeybees', 'HoneyBees'],
                    ['explorers', 'Explorers'],
                    ['royals', 'Royals'],
                  ] as const
                ).map(([val, label]) => (
                  <button
                    key={val}
                    type="button"
                    onClick={() => {
                      setProgramFilter(val);
                      setGroupFilter('all');
                    }}
                    className={`min-h-[34px] px-3 py-1 rounded-lg text-xs font-bold transition-colors whitespace-nowrap ${
                      programFilter === val
                        ? 'bg-[#663399] text-white'
                        : 'text-[#594372] hover:text-[#2A1442]'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>

              {classGroups.length > 0 && (
                <select
                  value={groupFilter}
                  onChange={(e) => setGroupFilter(e.target.value)}
                  aria-label="Filtrar por grupo"
                  className="min-h-[42px] px-3.5 py-1.5 rounded-xl bg-white border border-[#663399]/18 text-xs font-bold text-[#2A1442] focus:outline-none focus:border-[#663399]"
                >
                  <option value="all">Todos los horarios</option>
                  {classGroups
                    .filter((g) => programFilter === 'all' || g.program === programFilter)
                    .map((g) => (
                      <option key={g.code} value={g.code}>
                        {g.name} ({g.code})
                      </option>
                    ))}
                </select>
              )}
            </div>
          </div>

          {listError && (
            <div className="p-4 rounded-2xl bg-red-50 border border-red-200 text-sm text-red-800">
              {listError}
            </div>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
            <div className="lg:col-span-5 bg-white rounded-3xl border border-[#663399]/14 overflow-hidden">
              {loadingList ? (
                <div className="p-10 text-center text-sm text-[#594372]">
                  <Loader2 className="w-6 h-6 animate-spin text-[#663399] mx-auto mb-2" aria-hidden="true" />
                  Cargando entregas…
                </div>
              ) : filteredSubmissions.length === 0 ? (
                <div className="p-8 text-center space-y-2">
                  <p className="font-display font-bold text-base text-[#2A1442]">
                    Aún no hay entregas
                  </p>
                  <p className="text-xs text-[#594372] leading-relaxed">
                    Cuando un alumno termine la lección y mamá o papá pulsen “Enviar a la maestra”, aparecerá aquí al instante con su calificación y audios.
                  </p>
                </div>
              ) : (
                <div className="divide-y divide-[#663399]/10 max-h-[640px] overflow-y-auto">
                  {filteredSubmissions.map((sub) => {
                    const active = sub.id === selectedId;
                    return (
                      <button
                        key={sub.id}
                        type="button"
                        onClick={() => setSelectedId(sub.id)}
                        className={`w-full text-left p-4 transition-colors flex items-start justify-between gap-3 ${
                          active ? 'bg-[#FAF5FF]' : 'hover:bg-[#FDFBF7]'
                        }`}
                      >
                        <div className="min-w-0 space-y-1">
                          <div className="flex items-center gap-2">
                            <p className="font-display font-bold text-base text-[#2A1442] truncate">
                              {sub.studentName}
                            </p>
                            {sub.groupName && (
                              <span className="text-xs text-[#594372] truncate">
                                · {sub.groupName}
                              </span>
                            )}
                          </div>
                          <p className="text-xs text-[#594372] truncate">{sub.lessonTitle}</p>
                          <div className="flex items-center gap-2 text-xs text-[#663399]/80">
                            <span className="tabular-nums">{formatDate(sub)}</span>
                            <span aria-hidden="true">·</span>
                            <span className="inline-flex items-center gap-1 tabular-nums">
                              <Mic className="w-3 h-3" aria-hidden="true" />
                              {sub.audioClipCount} audios
                            </span>
                          </div>
                        </div>

                        <div className="text-right shrink-0 space-y-1">
                          <p className="font-display text-lg font-extrabold text-[#663399] tabular-nums">
                            {sub.completedCount}/{sub.totalQuestions}
                          </p>
                          <p className="text-xs font-semibold tabular-nums text-[#2A1442]">
                            {sub.scorePercent}%
                          </p>
                          <p
                            className={`text-[11px] font-semibold inline-flex items-center gap-1 ${
                              sub.teacherStatus === 'reviewed'
                                ? 'text-emerald-700'
                                : 'text-amber-700'
                            }`}
                          >
                            {sub.teacherStatus === 'reviewed' ? (
                              <>
                                <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                                Revisada
                              </>
                            ) : (
                              <>
                                <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                                Pendiente
                              </>
                            )}
                          </p>
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            <div className="lg:col-span-7 bg-white rounded-3xl border border-[#663399]/14 p-5 sm:p-6 space-y-6">
              {!selectedSubmission ? (
                <div className="py-12 text-center text-sm text-[#594372]">
                  Selecciona un alumno de la lista para escuchar sus audios y revisar su calificación.
                </div>
              ) : (
                <>
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-5 border-b border-[#663399]/12">
                    <div className="space-y-1">
                      <h2 className="font-display text-2xl font-extrabold text-[#2A1442]">
                        {selectedSubmission.studentName}
                        {selectedSubmission.groupName ? ` · ${selectedSubmission.groupName}` : ''}
                      </h2>
                      <p className="text-sm text-[#594372]">
                        {selectedSubmission.lessonTitle}
                      </p>
                      <p className="text-xs text-[#663399]/80 tabular-nums">
                        Enviado: {formatDate(selectedSubmission)} · Voz: {selectedSubmission.voiceAnswerCount} · Modo Padres: {selectedSubmission.parentAssistedCount} · Audios: {selectedSubmission.audioClipCount}
                      </p>
                    </div>

                    <div className="text-right shrink-0">
                      <p className="font-display text-3xl font-extrabold text-[#663399] tabular-nums">
                        {selectedSubmission.scorePercent}%
                      </p>
                      <p className="text-xs font-semibold text-[#594372] tabular-nums">
                        {selectedSubmission.completedCount} de {selectedSubmission.totalQuestions} logradas
                      </p>
                    </div>
                  </div>

                  <div className="space-y-3">
                    <h3 className="font-display text-base font-bold text-[#2A1442] inline-flex items-center gap-2">
                      <Volume2 className="w-5 h-5 text-[#663399]" aria-hidden="true" />
                      Respuestas y audios grabados
                    </h3>

                    {loadingAnswers ? (
                      <div className="py-8 text-center text-sm text-[#594372]">
                        <Loader2 className="w-5 h-5 animate-spin text-[#663399] mx-auto mb-2" aria-hidden="true" />
                        Cargando audios del alumno…
                      </div>
                    ) : answersError ? (
                      <p className="text-xs text-red-700 bg-red-50 rounded-xl p-3">{answersError}</p>
                    ) : (
                      <div className="divide-y divide-[#663399]/10 border border-[#663399]/12 rounded-2xl overflow-hidden">
                        {answers.map((ans) => (
                          <div key={ans.id} className="p-4 space-y-2.5 bg-white">
                            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1.5">
                              <p className="font-display font-bold text-sm text-[#2A1442]">
                                <span className="tabular-nums text-[#663399] mr-1.5">
                                  {ans.questionOrder}.
                                </span>
                                {ans.promptText}
                              </p>

                              <div className="flex items-center gap-2 text-xs shrink-0">
                                <span
                                  className={`font-bold ${
                                    ans.matched ? 'text-emerald-700' : 'text-amber-700'
                                  }`}
                                >
                                  {ans.matched ? '✓ Lograda' : '• En práctica'}
                                </span>
                                <span aria-hidden="true" className="text-[#663399]/40">·</span>
                                <span className="text-[#594372]">
                                  {ans.mode === 'voice'
                                    ? 'Voz local'
                                    : ans.mode === 'parent_assisted'
                                      ? 'Modo Padres'
                                      : 'Sin responder'}
                                </span>
                              </div>
                            </div>

                            {ans.transcript && (
                              <p className="text-xs text-[#42285E]">
                                Texto reconocido: <span className="font-semibold">“{ans.transcript}”</span>
                              </p>
                            )}

                            {ans.audioDataUrl ? (
                              <div className="flex flex-col sm:flex-row sm:items-center gap-2.5 pt-1">
                                <audio
                                  controls
                                  preload="none"
                                  src={ans.audioDataUrl}
                                  className="w-full sm:flex-1 h-10"
                                />
                                <a
                                  href={ans.audioDataUrl}
                                  download={`${selectedSubmission.studentName.replace(/\s+/g, '_')}_q${ans.questionOrder}.wav`}
                                  className="min-h-[40px] px-3 py-2 rounded-xl bg-[#FAF5FF] hover:bg-[#EFE4FA] text-[#663399] text-xs font-semibold inline-flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0"
                                >
                                  <Download className="w-3.5 h-3.5" aria-hidden="true" />
                                  WAV ({ans.audioDurationSec}s)
                                </a>
                              </div>
                            ) : (
                              <p className="text-xs text-[#7E6B94]">
                                Sin clip de audio en esta pregunta.
                              </p>
                            )}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  <form
                    onSubmit={handleSaveReview}
                    className="pt-5 border-t border-[#663399]/12 space-y-4"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <h3 className="font-display text-base font-bold text-[#2A1442]">
                        Revisión de la maestra
                      </h3>
                      <div className="inline-flex items-center gap-1 p-1 bg-[#F2ECF8] rounded-xl self-start">
                        <button
                          type="button"
                          onClick={() => setStatusDraft('pending')}
                          className={`min-h-[36px] px-3 py-1.5 rounded-lg text-xs font-semibold ${
                            statusDraft === 'pending'
                              ? 'bg-white text-[#2A1442] shadow-xs'
                              : 'text-[#594372]'
                          }`}
                        >
                          Pendiente
                        </button>
                        <button
                          type="button"
                          onClick={() => setStatusDraft('reviewed')}
                          className={`min-h-[36px] px-3 py-1.5 rounded-lg text-xs font-semibold ${
                            statusDraft === 'reviewed'
                              ? 'bg-white text-emerald-700 shadow-xs'
                              : 'text-[#594372]'
                          }`}
                        >
                          Revisada
                        </button>
                      </div>
                    </div>

                    <textarea
                      rows={2}
                      maxLength={400}
                      value={noteDraft}
                      onChange={(e) => setNoteDraft(e.target.value)}
                      placeholder="Nota privada para tu registro (ej. Excelente pronunciación en Morning Routines)…"
                      className="w-full rounded-2xl border border-[#663399]/18 bg-[#FDFBF7] px-4 py-3 text-sm text-[#2A1442] placeholder:text-[#7E6B94] focus:outline-none focus:border-[#663399]"
                    />

                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <button
                          type="submit"
                          disabled={savingReview}
                          className="min-h-[44px] px-5 py-2.5 rounded-xl bg-[#663399] hover:bg-[#552882] disabled:opacity-60 text-white text-xs font-bold inline-flex items-center gap-2 transition-colors"
                        >
                          {savingReview ? (
                            <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                          ) : (
                            <Check className="w-4 h-4" aria-hidden="true" />
                          )}
                          Guardar revisión
                        </button>
                        {savedNotice && (
                          <span className="text-xs font-semibold text-emerald-700">
                            ¡Guardado!
                          </span>
                        )}
                      </div>

                      {isPrimaryAdmin &&
                        (confirmDeleteId === selectedSubmission.id ? (
                          <div className="flex items-center gap-2">
                            <span className="text-xs text-red-700 font-medium">
                              ¿Borrar entrega y audios?
                            </span>
                            <button
                              type="button"
                              disabled={deleting}
                              onClick={() => void handleConfirmDelete(selectedSubmission.id)}
                              className="min-h-[40px] px-3 py-1.5 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-bold"
                            >
                              {deleting ? 'Borrando…' : 'Sí, borrar'}
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(null)}
                              className="min-h-[40px] px-3 py-1.5 rounded-xl bg-[#F5F2F8] text-[#2A1442] text-xs font-semibold"
                            >
                              Cancelar
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(selectedSubmission.id)}
                            className="min-h-[40px] px-3.5 py-2 rounded-xl text-red-700 hover:bg-red-50 text-xs font-semibold inline-flex items-center gap-1.5 transition-colors"
                          >
                            <Trash2 className="w-4 h-4" aria-hidden="true" />
                            Eliminar audios
                          </button>
                        ))}
                    </div>
                  </form>
                </>
              )}
            </div>
          </div>
        </>
      )}
    </section>
  );
}

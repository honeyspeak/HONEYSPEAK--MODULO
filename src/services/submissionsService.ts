import {
  collection,
  doc,
  getDocs,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  updateDoc,
  where,
  writeBatch,
  type Unsubscribe,
} from 'firebase/firestore';
import {
  OperationType,
  auth,
  db,
  handleFirestoreError,
  isPrimaryTeacherUser,
} from '../firebase';
import type { Lesson } from '../types/curriculum';
import type {
  SessionAnswerCapture,
  StudentSubmissionDoc,
  SubmissionAnswerDoc,
  TeacherReviewStatus,
} from '../types/submissions';

const ID_SAFE_REGEX = /^[a-zA-Z0-9_-]+$/;
const MAX_AUDIO_DATA_URL_LEN = 150000;

function sanitizeId(raw: string, fallback: string): string {
  const cleaned = raw.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 80);
  return cleaned && ID_SAFE_REGEX.test(cleaned) ? cleaned : fallback;
}

function clampString(raw: string, maxLen: number): string {
  return (raw || '').trim().slice(0, maxLen);
}

function generateSubmissionId(): string {
  const ts = Date.now().toString(36);
  const rand = Math.random().toString(36).slice(2, 10);
  return `sub_${ts}_${rand}`;
}

export interface SubmitSessionInput {
  lesson: Lesson;
  studentName: string;
  groupName: string;
  groupCode?: string;
  assignedTeacherUids?: string[];
  includeAudio: boolean;
  parentConsent: boolean;
  capturesByQuestionId: Record<string, SessionAnswerCapture>;
}

/**
 * Atomically submits a parent-authorized student grade summary and per-question answers/audio clips
 * to Firestore in a single batch matching firebase-blueprint.json & firestore.rules.
 */
export async function submitSessionToTeacher(
  input: SubmitSessionInput,
): Promise<{ submissionId: string }> {
  const user = auth.currentUser;
  if (!user || !user.emailVerified) {
    throw new Error('Debes iniciar sesión con una cuenta de Google verificada para enviar la práctica.');
  }
  if (!input.parentConsent) {
    throw new Error('Se requiere autorización expresa de madre, padre o tutor.');
  }

  const studentName = clampString(input.studentName, 60);
  if (!studentName) {
    throw new Error('Por favor escribe el nombre o apodo del alumno.');
  }
  const groupName = clampString(input.groupName, 40);
  const rawGroupCode = (input.groupCode || '').trim().toUpperCase().slice(0, 24);
  const groupCode = /^[A-Z0-9_-]{3,24}$/.test(rawGroupCode) ? rawGroupCode : '';
  const assignedTeacherUids = Array.from(
    new Set(
      (input.assignedTeacherUids || []).filter(
        (uid) => typeof uid === 'string' && ID_SAFE_REGEX.test(uid),
      ),
    ),
  ).slice(0, 10);
  const lessonId = sanitizeId(input.lesson.id, 'lesson_1');
  const lessonTitle = clampString(input.lesson.title, 120) || 'Honey Speak Lesson';

  const submissionId = generateSubmissionId();
  const submissionRef = doc(db, 'submissions', submissionId);
  const batch = writeBatch(db);
  const now = serverTimestamp();

  let completedCount = 0;
  let voiceAnswerCount = 0;
  let parentAssistedCount = 0;
  let audioClipCount = 0;

  const totalQuestions = Math.max(1, Math.min(50, input.lesson.questions.length));

  for (let i = 0; i < totalQuestions; i++) {
    const q = input.lesson.questions[i];
    const questionId = sanitizeId(q.id, `q_${i + 1}`);
    const capture = input.capturesByQuestionId[q.id];

    const matched = Boolean(capture?.matched);
    const mode = capture?.mode ?? 'skipped';
    if (matched) completedCount += 1;
    if (mode === 'voice') voiceAnswerCount += 1;
    if (mode === 'parent_assisted') parentAssistedCount += 1;

    const rawAudio = input.includeAudio && capture?.audioDataUrl ? capture.audioDataUrl : '';
    const validAudio =
      rawAudio.startsWith('data:audio/wav;base64,') && rawAudio.length <= MAX_AUDIO_DATA_URL_LEN
        ? rawAudio
        : '';
    if (validAudio) audioClipCount += 1;

    const audioDurationSec = validAudio
      ? Math.max(0, Math.min(15, Number(capture?.audioDurationSec || 0)))
      : 0;

    const answerRef = doc(db, 'submissions', submissionId, 'answers', questionId);
    batch.set(answerRef, {
      submissionId,
      submitterUid: user.uid,
      assignedTeacherUids,
      questionId,
      questionOrder: Math.max(1, Math.min(50, q.order || i + 1)),
      promptText: clampString(q.promptText, 160) || `Question ${i + 1}`,
      matched,
      mode,
      transcript: clampString(capture?.transcript || '', 240),
      feedbackText: clampString(capture?.feedbackText || '', 200),
      audioDataUrl: validAudio,
      audioDurationSec,
      createdAt: now,
    });
  }

  // Also attach the student's "Ask Benny!" role-reversal recording so teachers can evaluate question asking!
  const askCapture = input.capturesByQuestionId['ask_benny'];
  if (input.lesson.askBenny && askCapture) {
    const rawAskAudio =
      input.includeAudio && askCapture.audioDataUrl ? askCapture.audioDataUrl : '';
    const validAskAudio =
      rawAskAudio.startsWith('data:audio/wav;base64,') &&
      rawAskAudio.length <= MAX_AUDIO_DATA_URL_LEN
        ? rawAskAudio
        : '';
    if (validAskAudio) audioClipCount = Math.min(50, audioClipCount + 1);

    const askDurationSec = validAskAudio
      ? Math.max(0, Math.min(15, Number(askCapture.audioDurationSec || 0)))
      : 0;

    const askRef = doc(db, 'submissions', submissionId, 'answers', 'ask_benny');
    batch.set(askRef, {
      submissionId,
      submitterUid: user.uid,
      assignedTeacherUids,
      questionId: 'ask_benny',
      questionOrder: Math.min(50, totalQuestions + 1),
      promptText: clampString(`Ask Benny: ${input.lesson.askBenny.targetQuestionText}`, 160),
      matched: Boolean(askCapture.matched),
      mode: askCapture.mode,
      transcript: clampString(askCapture.transcript || '', 240),
      feedbackText: clampString(askCapture.feedbackText || '', 200),
      audioDataUrl: validAskAudio,
      audioDurationSec: askDurationSec,
      createdAt: now,
    });
  }

  const scorePercent = Math.round((completedCount / totalQuestions) * 100);

  batch.set(submissionRef, {
    submitterUid: user.uid,
    studentName,
    groupName,
    groupCode,
    assignedTeacherUids,
    lessonId,
    lessonTitle,
    completedCount,
    totalQuestions,
    scorePercent,
    voiceAnswerCount,
    parentAssistedCount,
    audioClipCount,
    parentConsent: true,
    teacherStatus: 'pending',
    teacherNote: '',
    createdAt: now,
    updatedAt: now,
  });

  try {
    await batch.commit();
    return { submissionId };
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `submissions/${submissionId}`);
  }
}

/**
 * Real-time listener for the Teacher Dashboard (admin sees all submissions;
 * non-admin parent only sees their own submitted sessions).
 */
export function subscribeSubmissions(
  onData: (items: StudentSubmissionDoc[]) => void,
  onError?: (err: Error) => void,
): Unsubscribe {
  const user = auth.currentUser;
  if (!user) {
    onData([]);
    return () => {};
  }

  const colRef = collection(db, 'submissions');
  const q = isPrimaryTeacherUser(user)
    ? query(colRef, orderBy('createdAt', 'desc'))
    : query(colRef, where('submitterUid', '==', user.uid), orderBy('createdAt', 'desc'));

  return onSnapshot(
    q,
    (snapshot) => {
      const items: StudentSubmissionDoc[] = snapshot.docs.map((docSnap) => {
        const d = docSnap.data();
        return {
          id: docSnap.id,
          submitterUid: d.submitterUid || '',
          studentName: d.studentName || '',
          groupName: d.groupName || '',
          groupCode: typeof d.groupCode === 'string' ? d.groupCode : '',
          assignedTeacherUids: Array.isArray(d.assignedTeacherUids)
            ? d.assignedTeacherUids.filter((u: unknown): u is string => typeof u === 'string')
            : [],
          lessonId: d.lessonId || '',
          lessonTitle: d.lessonTitle || '',
          completedCount: Number(d.completedCount ?? 0),
          totalQuestions: Number(d.totalQuestions ?? 7),
          scorePercent: Number(d.scorePercent ?? 0),
          voiceAnswerCount: Number(d.voiceAnswerCount ?? 0),
          parentAssistedCount: Number(d.parentAssistedCount ?? 0),
          audioClipCount: Number(d.audioClipCount ?? 0),
          parentConsent: Boolean(d.parentConsent),
          teacherStatus: (d.teacherStatus === 'reviewed' ? 'reviewed' : 'pending') as TeacherReviewStatus,
          teacherNote: d.teacherNote || '',
          createdAt: d.createdAt ?? null,
          updatedAt: d.updatedAt ?? null,
        };
      });
      onData(items);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, 'submissions');
      } catch (wrapped) {
        onError?.(wrapped instanceof Error ? wrapped : new Error(String(wrapped)));
      }
    },
  );
}

/**
 * Composite-index-free real-time listener for an invited teacher to see ONLY
 * submissions belonging to their assigned class groups.
 */
export function subscribeAssignedSubmissions(
  teacherUid: string,
  onData: (items: StudentSubmissionDoc[]) => void,
  onError?: (err: Error) => void,
): Unsubscribe {
  if (!teacherUid) {
    onData([]);
    return () => {};
  }

  const q = query(
    collection(db, 'submissions'),
    where('assignedTeacherUids', 'array-contains', teacherUid),
  );

  return onSnapshot(
    q,
    (snapshot) => {
      const items: StudentSubmissionDoc[] = snapshot.docs
        .map((docSnap) => {
          const d = docSnap.data();
          return {
            id: docSnap.id,
            submitterUid: d.submitterUid || '',
            studentName: d.studentName || '',
            groupName: d.groupName || '',
            groupCode: typeof d.groupCode === 'string' ? d.groupCode : '',
            assignedTeacherUids: Array.isArray(d.assignedTeacherUids)
              ? d.assignedTeacherUids.filter((u: unknown): u is string => typeof u === 'string')
              : [],
            lessonId: d.lessonId || '',
            lessonTitle: d.lessonTitle || '',
            completedCount: Number(d.completedCount ?? 0),
            totalQuestions: Number(d.totalQuestions ?? 7),
            scorePercent: Number(d.scorePercent ?? 0),
            voiceAnswerCount: Number(d.voiceAnswerCount ?? 0),
            parentAssistedCount: Number(d.parentAssistedCount ?? 0),
            audioClipCount: Number(d.audioClipCount ?? 0),
            parentConsent: Boolean(d.parentConsent),
            teacherStatus: (d.teacherStatus === 'reviewed'
              ? 'reviewed'
              : 'pending') as TeacherReviewStatus,
            teacherNote: d.teacherNote || '',
            createdAt: d.createdAt ?? null,
            updatedAt: d.updatedAt ?? null,
          };
        })
        .sort((a, b) => {
          const am = a.createdAt && typeof a.createdAt.toMillis === 'function' ? a.createdAt.toMillis() : 0;
          const bm = b.createdAt && typeof b.createdAt.toMillis === 'function' ? b.createdAt.toMillis() : 0;
          return bm - am;
        });
      onData(items);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, 'submissions');
      } catch (wrapped) {
        onError?.(wrapped instanceof Error ? wrapped : new Error(String(wrapped)));
      }
    },
  );
}

/**
 * Composite-index-free real-time listener for a signed-in parent to view their own
 * submitted lessons, speaking scores, and teacher review notes in "Mi Progreso".
 */
export function subscribeMySubmissions(
  ownerUid: string,
  onData: (items: StudentSubmissionDoc[]) => void,
  onError?: (err: Error) => void,
): Unsubscribe {
  if (!ownerUid) {
    onData([]);
    return () => {};
  }

  const q = query(collection(db, 'submissions'), where('submitterUid', '==', ownerUid));
  return onSnapshot(
    q,
    (snapshot) => {
      const items: StudentSubmissionDoc[] = snapshot.docs
        .map((docSnap) => {
          const d = docSnap.data();
          return {
            id: docSnap.id,
            submitterUid: d.submitterUid || '',
            studentName: d.studentName || '',
            groupName: d.groupName || '',
            lessonId: d.lessonId || '',
            lessonTitle: d.lessonTitle || '',
            completedCount: Number(d.completedCount ?? 0),
            totalQuestions: Number(d.totalQuestions ?? 7),
            scorePercent: Number(d.scorePercent ?? 0),
            voiceAnswerCount: Number(d.voiceAnswerCount ?? 0),
            parentAssistedCount: Number(d.parentAssistedCount ?? 0),
            audioClipCount: Number(d.audioClipCount ?? 0),
            parentConsent: Boolean(d.parentConsent),
            teacherStatus: (d.teacherStatus === 'reviewed'
              ? 'reviewed'
              : 'pending') as TeacherReviewStatus,
            teacherNote: d.teacherNote || '',
            createdAt: d.createdAt ?? null,
            updatedAt: d.updatedAt ?? null,
          };
        })
        .sort((a, b) => {
          const am = a.createdAt && typeof a.createdAt.toMillis === 'function' ? a.createdAt.toMillis() : 0;
          const bm = b.createdAt && typeof b.createdAt.toMillis === 'function' ? b.createdAt.toMillis() : 0;
          return bm - am;
        });
      onData(items);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, 'submissions');
      } catch (wrapped) {
        onError?.(wrapped instanceof Error ? wrapped : new Error(String(wrapped)));
      }
    },
  );
}

export async function fetchSubmissionAnswers(
  submissionId: string,
  teacherUidFilter?: string,
): Promise<SubmissionAnswerDoc[]> {
  const path = `submissions/${submissionId}/answers`;
  try {
    const q = teacherUidFilter
      ? query(
          collection(db, path),
          where('assignedTeacherUids', 'array-contains', teacherUidFilter),
        )
      : query(collection(db, path), orderBy('questionOrder', 'asc'));
    const snap = await getDocs(q);
    return snap.docs
      .map((docSnap) => {
        const d = docSnap.data();
        return {
          id: docSnap.id,
          submissionId: d.submissionId || submissionId,
          submitterUid: d.submitterUid || '',
          assignedTeacherUids: Array.isArray(d.assignedTeacherUids)
            ? d.assignedTeacherUids.filter((u: unknown): u is string => typeof u === 'string')
            : [],
          questionId: d.questionId || docSnap.id,
          questionOrder: Number(d.questionOrder ?? 1),
          promptText: d.promptText || '',
          matched: Boolean(d.matched),
          mode: d.mode || 'skipped',
          transcript: d.transcript || '',
          feedbackText: d.feedbackText || '',
          audioDataUrl: d.audioDataUrl || '',
          audioDurationSec: Number(d.audioDurationSec ?? 0),
          createdAt: d.createdAt ?? null,
        };
      })
      .sort((a, b) => a.questionOrder - b.questionOrder);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function updateSubmissionReview(
  submissionId: string,
  teacherStatus: TeacherReviewStatus,
  teacherNote: string,
): Promise<void> {
  const path = `submissions/${submissionId}`;
  try {
    await updateDoc(doc(db, 'submissions', submissionId), {
      teacherStatus,
      teacherNote: clampString(teacherNote, 400),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteSubmissionWithAnswers(submissionId: string): Promise<void> {
  const answersPath = `submissions/${submissionId}/answers`;
  try {
    const answersSnap = await getDocs(collection(db, answersPath));
    const batch = writeBatch(db);
    answersSnap.forEach((docSnap) => {
      batch.delete(docSnap.ref);
    });
    batch.delete(doc(db, 'submissions', submissionId));
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `submissions/${submissionId}`);
  }
}

export function exportSubmissionsToCsv(submissions: StudentSubmissionDoc[]): void {
  const headers = [
    'Fecha',
    'Alumno',
    'Grupo',
    'Leccion',
    'Completadas',
    'Total Preguntas',
    'Calificacion (%)',
    'Respuestas por Voz',
    'Modo Padres',
    'Audios',
    'Estado Maestra',
    'Nota Maestra',
  ];

  const escapeCsv = (val: string | number) => {
    const str = String(val ?? '');
    if (str.includes(',') || str.includes('"') || str.includes('\n')) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };

  const rows = submissions.map((s) => {
    const dateStr = s.createdAt
      ? s.createdAt.toDate().toLocaleString('es-MX')
      : '';
    return [
      dateStr,
      s.studentName,
      s.groupName,
      s.lessonTitle,
      s.completedCount,
      s.totalQuestions,
      s.scorePercent,
      s.voiceAnswerCount,
      s.parentAssistedCount,
      s.audioClipCount,
      s.teacherStatus === 'reviewed' ? 'Revisada' : 'Pendiente',
      s.teacherNote,
    ]
      .map(escapeCsv)
      .join(',');
  });

  const csvContent = '\uFEFF' + [headers.join(','), ...rows].join('\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `happy-english-calificaciones-${new Date().toISOString().slice(0, 10)}.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

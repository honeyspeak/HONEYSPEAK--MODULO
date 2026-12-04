import {
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  type Timestamp,
  type Unsubscribe,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../firebase';
import { normalizeGroupCode, isValidGroupCodeFormat, buildGroupJoinUrl } from './classGroupsService';
import {
  EVALUATION_CADENCE_META,
  RUBRIC_LEVEL_META,
  type EvaluationCadence,
  type RubricLevel,
  type StudentEvaluationDoc,
} from '../types/evaluations';
import {
  DEFAULT_TEACHER_NAME,
  MODALITY_META,
  PROGRAM_META,
  type AcademyProgram,
  type ClassModality,
} from '../types/groups';

const EVALUATIONS_COLLECTION = 'studentEvaluations';

const VALID_CADENCES = new Set<EvaluationCadence>(['weekly', 'biweekly', 'monthly', 'custom']);
const VALID_RUBRIC_LEVELS = new Set<RubricLevel>(['developing', 'achieved', 'outstanding']);

function parseCadence(raw: unknown): EvaluationCadence {
  return typeof raw === 'string' && VALID_CADENCES.has(raw as EvaluationCadence)
    ? (raw as EvaluationCadence)
    : 'biweekly';
}

function parseRubricLevel(raw: unknown): RubricLevel {
  return typeof raw === 'string' && VALID_RUBRIC_LEVELS.has(raw as RubricLevel)
    ? (raw as RubricLevel)
    : 'achieved';
}

function parseEvaluationDoc(id: string, raw: Record<string, unknown>): StudentEvaluationDoc {
  const program: AcademyProgram =
    raw.program === 'explorers' || raw.program === 'royals' ? raw.program : 'honeybees';
  const modality: ClassModality = raw.modality === 'online' ? 'online' : 'presencial';
  const overallScore =
    typeof raw.overallScore === 'number' && Number.isFinite(raw.overallScore)
      ? Math.min(100, Math.max(0, Math.round(raw.overallScore)))
      : 0;
  const recommendedSession =
    typeof raw.recommendedSession === 'number' && Number.isFinite(raw.recommendedSession)
      ? Math.min(12, Math.max(0, Math.round(raw.recommendedSession)))
      : 0;
  const assignedTeacherUids = Array.isArray(raw.assignedTeacherUids)
    ? raw.assignedTeacherUids
        .filter((u): u is string => typeof u === 'string' && u.trim().length > 0)
        .slice(0, 10)
    : [];

  return {
    evaluationId: typeof raw.evaluationId === 'string' && raw.evaluationId ? raw.evaluationId : id,
    progressId: typeof raw.progressId === 'string' ? raw.progressId : '',
    ownerUid: typeof raw.ownerUid === 'string' ? raw.ownerUid : '',
    studentName: typeof raw.studentName === 'string' ? raw.studentName : 'Alumno',
    groupCode: typeof raw.groupCode === 'string' ? raw.groupCode : '',
    program,
    modality,
    cadence: parseCadence(raw.cadence),
    periodLabel: typeof raw.periodLabel === 'string' ? raw.periodLabel : 'Evaluación de Avance',
    teacherName:
      typeof raw.teacherName === 'string' && raw.teacherName.trim()
        ? raw.teacherName.trim().slice(0, 60)
        : DEFAULT_TEACHER_NAME,
    assignedTeacherUids,
    listeningLevel: parseRubricLevel(raw.listeningLevel),
    speakingLevel: parseRubricLevel(raw.speakingLevel),
    vocabularyLevel: parseRubricLevel(raw.vocabularyLevel),
    participationLevel: parseRubricLevel(raw.participationLevel),
    overallScore,
    highlightNote: typeof raw.highlightNote === 'string' ? raw.highlightNote : '',
    homePracticeNote: typeof raw.homePracticeNote === 'string' ? raw.homePracticeNote : '',
    recommendedSession,
    createdAt: (raw.createdAt as Timestamp | null) ?? null,
    updatedAt: (raw.updatedAt as Timestamp | null) ?? null,
  };
}

function buildEvaluationId(progressId: string): string {
  const safeProgress = progressId.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 40) || 'student';
  const rand = Math.random().toString(36).slice(2, 8);
  return `eval_${safeProgress}_${Date.now()}_${rand}`.slice(0, 128);
}

export interface CreateStudentEvaluationInput {
  progressId: string;
  ownerUid: string;
  studentName: string;
  groupCode: string;
  program: AcademyProgram;
  modality: ClassModality;
  cadence: EvaluationCadence;
  periodLabel: string;
  teacherName: string;
  assignedTeacherUids?: string[];
  listeningLevel: RubricLevel;
  speakingLevel: RubricLevel;
  vocabularyLevel: RubricLevel;
  participationLevel: RubricLevel;
  overallScore: number;
  highlightNote: string;
  homePracticeNote: string;
  recommendedSession: number;
}

export async function createStudentEvaluation(
  input: CreateStudentEvaluationInput,
): Promise<StudentEvaluationDoc> {
  const evaluationId = buildEvaluationId(input.progressId);
  const progressId = input.progressId.trim().slice(0, 128);
  const ownerUid = input.ownerUid.trim().slice(0, 128);
  const studentName = input.studentName.trim().slice(0, 60);
  const groupCode = normalizeGroupCode(input.groupCode);
  const periodLabel = input.periodLabel.trim().slice(0, 80);
  const teacherName = (input.teacherName || DEFAULT_TEACHER_NAME).trim().slice(0, 60) || DEFAULT_TEACHER_NAME;
  const highlightNote = input.highlightNote.trim().slice(0, 400);
  const homePracticeNote = input.homePracticeNote.trim().slice(0, 400);
  const overallScore = Math.min(100, Math.max(0, Math.round(Number(input.overallScore) || 0)));
  const recommendedSession = Math.min(12, Math.max(0, Math.round(Number(input.recommendedSession) || 0)));
  const assignedTeacherUids = Array.from(
    new Set((input.assignedTeacherUids || []).filter((u) => typeof u === 'string' && u.trim().length > 0)),
  ).slice(0, 10);

  if (!progressId || !ownerUid || !studentName) {
    throw new Error('Selecciona un alumno con perfil en la nube para enviar su evaluación.');
  }
  if (!isValidGroupCodeFormat(groupCode)) {
    throw new Error('Código de grupo inválido.');
  }
  if (!periodLabel) {
    throw new Error('Escribe un título o periodo para la evaluación (ej. Evaluación Quincenal).');
  }

  const path = `${EVALUATIONS_COLLECTION}/${evaluationId}`;
  const docRef = doc(db, EVALUATIONS_COLLECTION, evaluationId);

  const payload: Record<string, unknown> = {
    evaluationId,
    progressId,
    ownerUid,
    studentName,
    groupCode,
    program: input.program,
    modality: input.modality,
    cadence: input.cadence,
    periodLabel,
    teacherName,
    listeningLevel: input.listeningLevel,
    speakingLevel: input.speakingLevel,
    vocabularyLevel: input.vocabularyLevel,
    participationLevel: input.participationLevel,
    overallScore,
    highlightNote,
    homePracticeNote,
    recommendedSession,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  if (assignedTeacherUids.length > 0) {
    payload.assignedTeacherUids = assignedTeacherUids;
  }

  try {
    await setDoc(docRef, payload);
    return {
      evaluationId,
      progressId,
      ownerUid,
      studentName,
      groupCode,
      program: input.program,
      modality: input.modality,
      cadence: input.cadence,
      periodLabel,
      teacherName,
      assignedTeacherUids,
      listeningLevel: input.listeningLevel,
      speakingLevel: input.speakingLevel,
      vocabularyLevel: input.vocabularyLevel,
      participationLevel: input.participationLevel,
      overallScore,
      highlightNote,
      homePracticeNote,
      recommendedSession,
      createdAt: null,
      updatedAt: null,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export interface UpdateStudentEvaluationPatch {
  cadence?: EvaluationCadence;
  periodLabel?: string;
  teacherName?: string;
  listeningLevel?: RubricLevel;
  speakingLevel?: RubricLevel;
  vocabularyLevel?: RubricLevel;
  participationLevel?: RubricLevel;
  overallScore?: number;
  highlightNote?: string;
  homePracticeNote?: string;
  recommendedSession?: number;
}

export async function updateStudentEvaluation(
  evaluationId: string,
  patch: UpdateStudentEvaluationPatch,
): Promise<void> {
  const path = `${EVALUATIONS_COLLECTION}/${evaluationId}`;
  const payload: Record<string, unknown> = {
    updatedAt: serverTimestamp(),
  };

  if (patch.cadence) payload.cadence = patch.cadence;
  if (typeof patch.periodLabel === 'string') {
    const clean = patch.periodLabel.trim().slice(0, 80);
    if (!clean) throw new Error('El título de la evaluación no puede estar vacío.');
    payload.periodLabel = clean;
  }
  if (typeof patch.teacherName === 'string') {
    payload.teacherName = patch.teacherName.trim().slice(0, 60) || DEFAULT_TEACHER_NAME;
  }
  if (patch.listeningLevel) payload.listeningLevel = patch.listeningLevel;
  if (patch.speakingLevel) payload.speakingLevel = patch.speakingLevel;
  if (patch.vocabularyLevel) payload.vocabularyLevel = patch.vocabularyLevel;
  if (patch.participationLevel) payload.participationLevel = patch.participationLevel;
  if (typeof patch.overallScore === 'number') {
    payload.overallScore = Math.min(100, Math.max(0, Math.round(patch.overallScore)));
  }
  if (typeof patch.highlightNote === 'string') {
    payload.highlightNote = patch.highlightNote.trim().slice(0, 400);
  }
  if (typeof patch.homePracticeNote === 'string') {
    payload.homePracticeNote = patch.homePracticeNote.trim().slice(0, 400);
  }
  if (typeof patch.recommendedSession === 'number') {
    payload.recommendedSession = Math.min(12, Math.max(0, Math.round(patch.recommendedSession)));
  }

  try {
    await updateDoc(doc(db, EVALUATIONS_COLLECTION, evaluationId), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteStudentEvaluation(evaluationId: string): Promise<void> {
  const path = `${EVALUATIONS_COLLECTION}/${evaluationId}`;
  try {
    await deleteDoc(doc(db, EVALUATIONS_COLLECTION, evaluationId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

/**
 * Primary Admin real-time list of all periodic student evaluations.
 */
export function subscribeAllStudentEvaluations(
  onData: (items: StudentEvaluationDoc[]) => void,
  onError?: (err: unknown) => void,
): Unsubscribe {
  const q = query(collection(db, EVALUATIONS_COLLECTION), orderBy('createdAt', 'desc'));
  return onSnapshot(
    q,
    (snapshot) => {
      onData(
        snapshot.docs.map((docSnap) =>
          parseEvaluationDoc(docSnap.id, docSnap.data() as Record<string, unknown>),
        ),
      );
    },
    (err) => {
      if (onError) onError(err);
      else handleFirestoreError(err, OperationType.LIST, EVALUATIONS_COLLECTION);
    },
  );
}

/**
 * Invited group teacher real-time list of evaluations scoped to assigned groups (zero-get Pillar 8).
 */
export function subscribeAssignedStudentEvaluations(
  teacherUid: string,
  onData: (items: StudentEvaluationDoc[]) => void,
  onError?: (err: unknown) => void,
): Unsubscribe {
  if (!teacherUid) {
    onData([]);
    return () => {};
  }
  const q = query(
    collection(db, EVALUATIONS_COLLECTION),
    where('assignedTeacherUids', 'array-contains', teacherUid),
  );
  return onSnapshot(
    q,
    (snapshot) => {
      const items = snapshot.docs
        .map((docSnap) => parseEvaluationDoc(docSnap.id, docSnap.data() as Record<string, unknown>))
        .sort((a, b) => (b.createdAt?.toMillis() ?? 0) - (a.createdAt?.toMillis() ?? 0));
      onData(items);
    },
    (err) => {
      if (onError) onError(err);
      else handleFirestoreError(err, OperationType.LIST, EVALUATIONS_COLLECTION);
    },
  );
}

/**
 * Parent/student real-time list of evaluations belonging to the signed-in parent account.
 */
export function subscribeMyStudentEvaluations(
  ownerUid: string,
  onData: (items: StudentEvaluationDoc[]) => void,
  onError?: (err: unknown) => void,
): Unsubscribe {
  if (!ownerUid) {
    onData([]);
    return () => {};
  }
  const q = query(
    collection(db, EVALUATIONS_COLLECTION),
    where('ownerUid', '==', ownerUid),
  );
  return onSnapshot(
    q,
    (snapshot) => {
      const items = snapshot.docs
        .map((docSnap) => parseEvaluationDoc(docSnap.id, docSnap.data() as Record<string, unknown>))
        .sort((a, b) => (b.createdAt?.toMillis() ?? 0) - (a.createdAt?.toMillis() ?? 0));
      onData(items);
    },
    (err) => {
      if (onError) onError(err);
      else handleFirestoreError(err, OperationType.LIST, EVALUATIONS_COLLECTION);
    },
  );
}

export function buildEvaluationWhatsAppSummary(ev: StudentEvaluationDoc): string {
  const cadenceLabel = EVALUATION_CADENCE_META[ev.cadence].shortEs;
  const progLabel = PROGRAM_META[ev.program].label;
  const modLabel = MODALITY_META[ev.modality].label;
  const joinUrl = buildGroupJoinUrl(ev.groupCode);

  const lines: string[] = [
    `¡Hola papás de ${ev.studentName}! 🐝✨`,
    `Les comparto su *${ev.periodLabel}* (${cadenceLabel}) de Happy English — ${progLabel} (${modLabel}):`,
    '',
    `🎧 Comprensión auditiva: *${RUBRIC_LEVEL_META[ev.listeningLevel].labelEs}*`,
    `🗣️ Expresión oral y chunks: *${RUBRIC_LEVEL_META[ev.speakingLevel].labelEs}*`,
    `📚 Vocabulario en contexto: *${RUBRIC_LEVEL_META[ev.vocabularyLevel].labelEs}*`,
    `⭐ Participación y actitud: *${RUBRIC_LEVEL_META[ev.participationLevel].labelEs}*`,
  ];

  if (ev.overallScore > 0) {
    lines.push(`🏅 Calificación general: *${ev.overallScore}%*`);
  }
  if (ev.highlightNote.trim()) {
    lines.push('', `💛 Logro destacado: ${ev.highlightNote.trim()}`);
  }
  if (ev.homePracticeNote.trim()) {
    lines.push(`🏡 Para reforzar en casa: ${ev.homePracticeNote.trim()}`);
  }
  if (ev.recommendedSession > 0) {
    lines.push(`🎯 Misión sugerida en HoneySpeak: *Misión ${String(ev.recommendedSession).padStart(2, '0')}*`);
  }

  lines.push(
    '',
    `También ya pueden ver esta evaluación en el perfil de ${ev.studentName} en HoneySpeak (sección *Mi Avance*):`,
    joinUrl,
    `— ${ev.teacherName} · Happy English`,
  );

  return lines.join('\n');
}

export function exportEvaluationsToCsv(items: StudentEvaluationDoc[]): void {
  if (typeof window === 'undefined' || items.length === 0) return;

  const esc = (val: string | number) => {
    const s = String(val ?? '').replace(/"/g, '""');
    return `"${s}"`;
  };

  const headers = [
    'Fecha',
    'Alumno',
    'Grupo',
    'Programa',
    'Modalidad',
    'Frecuencia',
    'Periodo',
    'Comprensión Auditiva',
    'Expresión Oral',
    'Vocabulario',
    'Participación',
    'Calificación (%)',
    'Misión Sugerida',
    'Logro Destacado',
    'Refuerzo en Casa',
    'Maestra',
  ];

  const rows = items.map((ev) => {
    const dateStr = ev.createdAt
      ? ev.createdAt.toDate().toLocaleDateString('es-MX')
      : '';
    return [
      dateStr,
      ev.studentName,
      ev.groupCode,
      PROGRAM_META[ev.program].label,
      MODALITY_META[ev.modality].label,
      EVALUATION_CADENCE_META[ev.cadence].shortEs,
      ev.periodLabel,
      RUBRIC_LEVEL_META[ev.listeningLevel].labelEs,
      RUBRIC_LEVEL_META[ev.speakingLevel].labelEs,
      RUBRIC_LEVEL_META[ev.vocabularyLevel].labelEs,
      RUBRIC_LEVEL_META[ev.participationLevel].labelEs,
      ev.overallScore > 0 ? ev.overallScore : '',
      ev.recommendedSession > 0 ? `Misión ${ev.recommendedSession}` : '',
      ev.highlightNote,
      ev.homePracticeNote,
      ev.teacherName,
    ]
      .map(esc)
      .join(',');
  });

  const csvContent = '\uFEFF' + [headers.map(esc).join(','), ...rows].join('\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `HoneySpeak_Evaluaciones_${new Date().toISOString().slice(0, 10)}.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

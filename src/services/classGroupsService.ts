import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  type Unsubscribe,
} from 'firebase/firestore';
import { OperationType, db, handleFirestoreError } from '../firebase';
import {
  PROGRAM_META,
  type AcademyProgram,
  type ClassGroupDoc,
  type ClassModality,
  type StudentLocalProfile,
} from '../types/groups';

const GROUP_CODE_REGEX = /^[A-Z0-9_-]{3,24}$/;
const PROFILE_STORAGE_KEY = 'honeyspeak_student_profile_v1';
const COMPLETED_SESSIONS_KEY = 'honeyspeak_completed_sessions_v1';

export function sanitizeGroupCodeWhileTyping(raw: string): string {
  return (raw || '')
    .toUpperCase()
    .replace(/\s+/g, '-')
    .replace(/[^A-Z0-9_-]/g, '')
    .replace(/-{2,}/g, '-')
    .slice(0, 24);
}

export function normalizeGroupCode(raw: string): string {
  return sanitizeGroupCodeWhileTyping(raw).replace(/^-+|-+$/g, '');
}

export function isValidGroupCodeFormat(code: string): boolean {
  return GROUP_CODE_REGEX.test(code);
}

export function suggestGroupCode(
  program: AcademyProgram,
  modality: ClassModality,
  moduleNumber: number,
  customSuffix?: string,
): string {
  const prefix = PROGRAM_META[program].codePrefix;
  const modTag = modality === 'online' ? 'ON' : 'PR';
  const cleanSuffix = (customSuffix || '')
    .trim()
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, '')
    .slice(0, 6);
  const raw = cleanSuffix
    ? `${prefix}-${cleanSuffix}`
    : moduleNumber === 0
      ? `${prefix}-MUESTRA`
      : `${prefix}-M${moduleNumber}-${modTag}`;
  return normalizeGroupCode(raw);
}

function parseGroupDoc(id: string, d: Record<string, unknown>): ClassGroupDoc {
  const program: AcademyProgram =
    d.program === 'explorers' || d.program === 'royals' ? d.program : 'honeybees';
  const modality: ClassModality = d.modality === 'online' ? 'online' : 'presencial';
  const activeModule =
    typeof d.activeModule === 'number' && d.activeModule >= 0 && d.activeModule <= 6
      ? Math.round(d.activeModule)
      : 1;
  const rawSessions = Array.isArray(d.unlockedSessions) ? d.unlockedSessions : [1];
  const unlockedSessions = Array.from(
    new Set(
      rawSessions
        .map((n) => Number(n))
        .filter((n) => Number.isInteger(n) && n >= 1 && n <= 12),
    ),
  ).sort((a, b) => a - b);

  const teacherName =
    typeof d.teacherName === 'string' && d.teacherName.trim()
      ? d.teacherName.trim().slice(0, 60)
      : undefined;

  const assignedTeacherUids = Array.isArray(d.assignedTeacherUids)
    ? d.assignedTeacherUids
        .filter((u): u is string => typeof u === 'string' && u.trim().length > 0)
        .slice(0, 10)
    : [];

  return {
    code: typeof d.code === 'string' && d.code ? d.code : id,
    name: typeof d.name === 'string' ? d.name : id,
    program,
    modality,
    activeModule,
    unlockedSessions,
    active: typeof d.active === 'boolean' ? d.active : true,
    teacherName,
    assignedTeacherUids,
    createdAt: (d.createdAt as ClassGroupDoc['createdAt']) ?? null,
    updatedAt: (d.updatedAt as ClassGroupDoc['updatedAt']) ?? null,
  };
}

/**
 * Single-document public non-PII lookup by exact group code.
 */
export async function fetchClassGroupByCode(rawCode: string): Promise<ClassGroupDoc | null> {
  const code = normalizeGroupCode(rawCode);
  if (!isValidGroupCodeFormat(code)) return null;
  const path = `classGroups/${code}`;
  try {
    const snap = await getDoc(doc(db, 'classGroups', code));
    if (!snap.exists()) return null;
    return parseGroupDoc(snap.id, snap.data() as Record<string, unknown>);
  } catch (error) {
    if (error instanceof Error && error.message.toLowerCase().includes('permission')) {
      handleFirestoreError(error, OperationType.GET, path);
    }
    return null;
  }
}

/**
 * Real-time listener for a single group document so unlocks by the teacher appear
 * instantaneously on students' devices without reloading.
 */
export function subscribeClassGroupByCode(
  rawCode: string,
  onData: (group: ClassGroupDoc | null) => void,
  onError?: (err: unknown) => void,
): Unsubscribe {
  const code = normalizeGroupCode(rawCode);
  if (!isValidGroupCodeFormat(code)) {
    onData(null);
    return () => {};
  }
  const path = `classGroups/${code}`;
  return onSnapshot(
    doc(db, 'classGroups', code),
    (snap) => {
      if (!snap.exists()) {
        onData(null);
        return;
      }
      onData(parseGroupDoc(snap.id, snap.data() as Record<string, unknown>));
    },
    (err) => {
      if (onError) onError(err);
      else handleFirestoreError(err, OperationType.GET, path);
    },
  );
}

/**
 * Teacher-only real-time list of all academy class groups.
 */
export function subscribeAllClassGroups(
  onData: (groups: ClassGroupDoc[]) => void,
  onError?: (err: unknown) => void,
): Unsubscribe {
  const path = 'classGroups';
  const q = query(collection(db, 'classGroups'), orderBy('createdAt', 'desc'));
  return onSnapshot(
    q,
    (snapshot) => {
      const items = snapshot.docs.map((docSnap) =>
        parseGroupDoc(docSnap.id, docSnap.data() as Record<string, unknown>),
      );
      onData(items);
    },
    (err) => {
      if (onError) onError(err);
      else handleFirestoreError(err, OperationType.LIST, path);
    },
  );
}

/**
 * Invited-teacher scoped real-time list of only their assigned class groups
 * (uses array-contains on opaque UIDs — zero composite index required).
 */
export function subscribeAssignedClassGroups(
  teacherUid: string,
  onData: (groups: ClassGroupDoc[]) => void,
  onError?: (err: unknown) => void,
): Unsubscribe {
  if (!teacherUid) {
    onData([]);
    return () => {};
  }
  const path = 'classGroups';
  const q = query(
    collection(db, 'classGroups'),
    where('assignedTeacherUids', 'array-contains', teacherUid),
  );
  return onSnapshot(
    q,
    (snapshot) => {
      const items = snapshot.docs
        .map((docSnap) => parseGroupDoc(docSnap.id, docSnap.data() as Record<string, unknown>))
        .sort((a, b) => a.name.localeCompare(b.name));
      onData(items);
    },
    (err) => {
      if (onError) onError(err);
      else handleFirestoreError(err, OperationType.LIST, path);
    },
  );
}

export interface CreateClassGroupInput {
  code: string;
  name: string;
  program: AcademyProgram;
  modality: ClassModality;
  activeModule: number;
  unlockedSessions: number[];
  teacherName?: string;
}

export async function createClassGroup(input: CreateClassGroupInput): Promise<ClassGroupDoc> {
  const code = normalizeGroupCode(input.code);
  if (!isValidGroupCodeFormat(code)) {
    throw new Error('El código debe tener entre 3 y 24 letras/números (ej. BEES-LU4).');
  }
  const name = input.name.trim().slice(0, 60);
  if (!name) {
    throw new Error('Escribe un nombre para el grupo (ej. HoneyBees Lunes 4pm).');
  }
  const teacherName = (input.teacherName || 'Miss Ale').trim().slice(0, 60) || 'Miss Ale';

  const rawModule = typeof input.activeModule === 'number' ? input.activeModule : 1;
  const activeModule = Math.min(6, Math.max(0, Math.round(rawModule)));
  const unlockedSessions = Array.from(
    new Set(
      (input.unlockedSessions || [1])
        .map((n) => Math.round(Number(n)))
        .filter((n) => Number.isInteger(n) && n >= 1 && n <= 12),
    ),
  )
    .sort((a, b) => a - b)
    .slice(0, 12);

  const path = `classGroups/${code}`;
  try {
    const ref = doc(db, 'classGroups', code);
    const existingSnap = await getDoc(ref);
    if (existingSnap.exists()) {
      throw new Error(`Ya existe un grupo con el código ${code}. Elige otro código.`);
    }

    await setDoc(ref, {
      code,
      name,
      program: input.program,
      modality: input.modality,
      activeModule,
      unlockedSessions,
      active: true,
      teacherName,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    return {
      code,
      name,
      program: input.program,
      modality: input.modality,
      activeModule,
      unlockedSessions,
      active: true,
      teacherName,
      createdAt: null,
      updatedAt: null,
    };
  } catch (error) {
    if (error instanceof Error && error.message.startsWith('Ya existe')) {
      throw error;
    }
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export interface UpdateClassGroupPatch {
  name?: string;
  program?: AcademyProgram;
  modality?: ClassModality;
  activeModule?: number;
  unlockedSessions?: number[];
  active?: boolean;
  teacherName?: string;
  assignedTeacherUids?: string[];
}

export async function updateClassGroup(
  rawCode: string,
  patch: UpdateClassGroupPatch,
): Promise<void> {
  const code = normalizeGroupCode(rawCode);
  if (!isValidGroupCodeFormat(code)) {
    throw new Error('Código de grupo inválido.');
  }

  const payload: Record<string, unknown> = {
    updatedAt: serverTimestamp(),
  };

  if (typeof patch.name === 'string') {
    const trimmed = patch.name.trim().slice(0, 60);
    if (!trimmed) throw new Error('El nombre del grupo no puede estar vacío.');
    payload.name = trimmed;
  }
  if (patch.program) {
    payload.program = patch.program;
  }
  if (patch.modality) {
    payload.modality = patch.modality;
  }
  if (typeof patch.activeModule === 'number') {
    payload.activeModule = Math.min(6, Math.max(0, Math.round(patch.activeModule)));
  }
  if (Array.isArray(patch.unlockedSessions)) {
    payload.unlockedSessions = Array.from(
      new Set(
        patch.unlockedSessions
          .map((n) => Math.round(Number(n)))
          .filter((n) => Number.isInteger(n) && n >= 1 && n <= 12),
      ),
    )
      .sort((a, b) => a - b)
      .slice(0, 12);
  }
  if (typeof patch.active === 'boolean') {
    payload.active = patch.active;
  }
  if (typeof patch.teacherName === 'string') {
    payload.teacherName = patch.teacherName.trim().slice(0, 60) || 'Miss Ale';
  }
  if (Array.isArray(patch.assignedTeacherUids)) {
    payload.assignedTeacherUids = Array.from(
      new Set(patch.assignedTeacherUids.filter((u) => typeof u === 'string' && u.trim())),
    ).slice(0, 10);
  }

  const path = `classGroups/${code}`;
  try {
    await updateDoc(doc(db, 'classGroups', code), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteClassGroup(rawCode: string): Promise<void> {
  const code = normalizeGroupCode(rawCode);
  if (!isValidGroupCodeFormat(code)) return;
  const path = `classGroups/${code}`;
  try {
    await deleteDoc(doc(db, 'classGroups', code));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function seedStarterClassGroups(): Promise<void> {
  const starters: CreateClassGroupInput[] = [
    {
      code: 'BEES-M1-PR',
      name: 'HoneyBees · Presencial M1',
      program: 'honeybees',
      modality: 'presencial',
      activeModule: 1,
      unlockedSessions: [1, 2, 3],
    },
    {
      code: 'EXP-M1-ON',
      name: 'Explorers · Online M1',
      program: 'explorers',
      modality: 'online',
      activeModule: 1,
      unlockedSessions: [1],
    },
    {
      code: 'ROY-M1-ON',
      name: 'Royals · Online M1',
      program: 'royals',
      modality: 'online',
      activeModule: 1,
      unlockedSessions: [1],
    },
  ];

  for (const starter of starters) {
    try {
      await createClassGroup(starter);
    } catch {
      // Skip if code already exists
    }
  }
}

/**
 * Formats a compact group label <= 40 chars compatible with StudentSubmission.groupName.
 */
export function formatSubmissionGroupLabel(group: ClassGroupDoc): string {
  const modShort = group.modality === 'online' ? 'Online' : 'Pres.';
  const moduleTag = group.activeModule === 0 ? 'Muestra' : `M${group.activeModule}`;
  return `${group.code} · ${moduleTag} ${modShort}`.slice(0, 40);
}

/**
 * Builds a direct shareable URL so parents tapping a WhatsApp link land directly
 * on their group's join screen with the code pre-filled.
 */
export function buildGroupJoinUrl(code: string): string {
  if (typeof window === 'undefined') return '';
  const url = new URL(window.location.href);
  if (url.hostname.startsWith('ais-dev-')) {
    url.hostname = url.hostname.replace(/^ais-dev-/, 'ais-pre-');
  }
  url.search = '';
  url.hash = '';
  url.searchParams.set('grupo', normalizeGroupCode(code));
  return url.toString();
}

export function getRequestedGroupCodeFromUrl(): string | null {
  if (typeof window === 'undefined') return null;
  const params = new URLSearchParams(window.location.search);
  const raw = params.get('grupo') || params.get('group');
  if (!raw) return null;
  const clean = normalizeGroupCode(raw);
  return isValidGroupCodeFormat(clean) ? clean : null;
}

export function loadStudentProfile(): StudentLocalProfile | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(PROFILE_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<StudentLocalProfile>;
    const code = normalizeGroupCode(parsed.groupCode || '');
    const studentName = (parsed.studentName || '').trim().slice(0, 60);
    if (!isValidGroupCodeFormat(code) || !studentName) return null;
    const progressId =
      typeof parsed.progressId === 'string' && parsed.progressId.trim()
        ? parsed.progressId.trim().slice(0, 128)
        : undefined;
    return progressId ? { studentName, groupCode: code, progressId } : { studentName, groupCode: code };
  } catch {
    return null;
  }
}

export function saveStudentProfile(profile: StudentLocalProfile): void {
  if (typeof window === 'undefined') return;
  try {
    const payload: StudentLocalProfile = {
      studentName: profile.studentName.trim().slice(0, 60),
      groupCode: normalizeGroupCode(profile.groupCode),
    };
    if (profile.progressId && profile.progressId.trim()) {
      payload.progressId = profile.progressId.trim().slice(0, 128);
    }
    window.localStorage.setItem(PROFILE_STORAGE_KEY, JSON.stringify(payload));
  } catch {
    // ignore storage quota issues
  }
}

export function clearStudentProfile(): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.removeItem(PROFILE_STORAGE_KEY);
  } catch {
    // ignore
  }
}

export function loadCompletedSessionsMap(): Record<string, number[]> {
  if (typeof window === 'undefined') return {};
  try {
    const raw = window.localStorage.getItem(COMPLETED_SESSIONS_KEY);
    if (!raw) return {};
    return JSON.parse(raw) as Record<string, number[]>;
  } catch {
    return {};
  }
}

export function saveCompletedSessionsMap(map: Record<string, number[]>): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(COMPLETED_SESSIONS_KEY, JSON.stringify(map));
  } catch {
    // ignore
  }
}

export function markSessionCompletedLocally(
  program: AcademyProgram,
  moduleNumber: number,
  sessionNumber: number,
  modality?: ClassModality,
): Record<string, number[]> {
  const key =
    modality === 'presencial' && moduleNumber !== 0
      ? `presencial-${program}-m${moduleNumber}`
      : `${program}-m${moduleNumber}`;
  const current = loadCompletedSessionsMap();
  const prevList = Array.isArray(current[key]) ? current[key] : [];
  if (!prevList.includes(sessionNumber)) {
    current[key] = [...prevList, sessionNumber].sort((a, b) => a - b);
    saveCompletedSessionsMap(current);
  }
  return current;
}

const GAMES_BADGES_KEY = 'honeyspeak_games_badges_v1';

export function loadGamesBadgesList(): string[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(GAMES_BADGES_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((id): id is string => typeof id === 'string') : [];
  } catch {
    return [];
  }
}

export function saveGamesBadgesList(badges: string[]): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(GAMES_BADGES_KEY, JSON.stringify(badges));
  } catch {
    // ignore
  }
}

export function markGamesBadgeEarnedLocally(lessonId: string): string[] {
  const current = loadGamesBadgesList();
  if (!current.includes(lessonId)) {
    const next = [...current, lessonId];
    saveGamesBadgesList(next);
    return next;
  }
  return current;
}

const CLAIMED_REWARDS_KEY = 'honeyspeak_claimed_rewards_v1';
const EQUIPPED_ACCESSORY_KEY = 'honeyspeak_equipped_accessory_v1';

export function loadClaimedRewardIds(): string[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(CLAIMED_REWARDS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed)
      ? parsed.filter((id): id is string => typeof id === 'string' && id.trim().length > 0).slice(0, 40)
      : [];
  } catch {
    return [];
  }
}

export function saveClaimedRewardIds(ids: string[]): void {
  if (typeof window === 'undefined') return;
  try {
    const bounded = Array.from(
      new Set(ids.map((id) => id.trim()).filter((id) => id.length > 0 && id.length <= 80)),
    ).slice(0, 40);
    window.localStorage.setItem(CLAIMED_REWARDS_KEY, JSON.stringify(bounded));
  } catch {
    // ignore storage quota errors
  }
}

export function markRewardsClaimedLocally(rewardIds: string[]): string[] {
  const current = loadClaimedRewardIds();
  const next = Array.from(
    new Set([
      ...current,
      ...rewardIds.map((id) => id.trim()).filter((id) => id.length > 0 && id.length <= 80),
    ]),
  ).slice(0, 40);
  saveClaimedRewardIds(next);
  return next;
}

export function loadEquippedAccessory(): string {
  if (typeof window === 'undefined') return '';
  try {
    return (window.localStorage.getItem(EQUIPPED_ACCESSORY_KEY) || '').trim().slice(0, 32);
  } catch {
    return '';
  }
}

export function saveEquippedAccessory(accessoryId: string): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(EQUIPPED_ACCESSORY_KEY, (accessoryId || '').trim().slice(0, 32));
  } catch {
    // ignore storage quota errors
  }
}



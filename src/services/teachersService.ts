import type { User } from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  onSnapshot,
  serverTimestamp,
  setDoc,
  updateDoc,
  type Timestamp,
  type Unsubscribe,
} from 'firebase/firestore';
import {
  OperationType,
  PRIMARY_TEACHER_EMAIL,
  db,
  handleFirestoreError,
} from '../firebase';
import {
  DEFAULT_TEACHER_NAME,
  type AcademyProgram,
  type ClassGroupDoc,
  type StudentProgressDoc,
  type TeacherAccessScope,
  type TeacherProfileDoc,
} from '../types/groups';
import type { StudentSubmissionDoc } from '../types/submissions';
import { isValidGroupCodeFormat, normalizeGroupCode } from './classGroupsService';

const TEACHERS_COLLECTION = 'teachers';
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const VALID_ID_REGEX = /^[a-zA-Z0-9_-]{1,128}$/;

/**
 * Deterministic Firestore document ID matching `currentTeacherDocId()` in firestore.rules:
 * `request.auth.token.email.lower().replace('[^a-z0-9]', '_')`
 */
export function emailToTeacherDocId(email: string): string {
  return (email || '')
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]/g, '_')
    .slice(0, 128);
}

function getTimestampMillis(ts: Timestamp | null): number {
  if (!ts || typeof ts.toMillis !== 'function') return 0;
  return ts.toMillis();
}

function sanitizeGroupCodes(codes: string[]): string[] {
  return Array.from(
    new Set(
      (codes || [])
        .map((c) => normalizeGroupCode(c))
        .filter((c) => isValidGroupCodeFormat(c)),
    ),
  ).slice(0, 30);
}

const ALL_PROGRAMS: AcademyProgram[] = ['honeybees', 'explorers', 'royals'];

function sanitizeAllowedPrograms(programs: unknown): AcademyProgram[] {
  if (!Array.isArray(programs)) return [...ALL_PROGRAMS];
  const cleaned = Array.from(
    new Set(
      programs.filter(
        (p): p is AcademyProgram =>
          p === 'honeybees' || p === 'explorers' || p === 'royals',
      ),
    ),
  );
  return cleaned.length > 0 ? cleaned : [...ALL_PROGRAMS];
}

function parseTeacherDoc(id: string, raw: Record<string, unknown>): TeacherProfileDoc {
  const assignedGroupCodes = Array.isArray(raw.assignedGroupCodes)
    ? sanitizeGroupCodes(raw.assignedGroupCodes.map((x) => String(x || '')))
    : [];
  const accessScope: TeacherAccessScope =
    raw.accessScope === 'classes_only' ? 'classes_only' : 'group_teacher';
  const allowedPrograms = Array.isArray(raw.allowedPrograms)
    ? sanitizeAllowedPrograms(raw.allowedPrograms)
    : [...ALL_PROGRAMS];
  const canAccessLiveClass =
    typeof raw.canAccessLiveClass === 'boolean' ? raw.canAccessLiveClass : true;

  return {
    teacherId: typeof raw.teacherId === 'string' && raw.teacherId ? raw.teacherId : id,
    uid: typeof raw.uid === 'string' ? raw.uid.trim() : '',
    displayName: typeof raw.displayName === 'string' ? raw.displayName : 'Maestra',
    email: typeof raw.email === 'string' ? raw.email.toLowerCase() : '',
    role: raw.role === 'admin' ? 'admin' : 'teacher',
    accessScope,
    allowedPrograms,
    canAccessLiveClass,
    assignedGroupCodes,
    active: typeof raw.active === 'boolean' ? raw.active : true,
    createdAt: (raw.createdAt as Timestamp | null) ?? null,
    updatedAt: (raw.updatedAt as Timestamp | null) ?? null,
  };
}

/**
 * Reads the Primary Admin's customizable display name from /teachers/{adminId}.
 */
export async function fetchAdminDisplayName(user: User | null): Promise<string> {
  if (!user || !user.emailVerified || !user.email) return DEFAULT_TEACHER_NAME;
  const teacherId = emailToTeacherDocId(user.email);
  if (!VALID_ID_REGEX.test(teacherId)) return DEFAULT_TEACHER_NAME;
  try {
    const snap = await getDoc(doc(db, TEACHERS_COLLECTION, teacherId));
    if (!snap.exists()) return DEFAULT_TEACHER_NAME;
    const raw = snap.data() as Record<string, unknown>;
    const name = typeof raw.displayName === 'string' ? raw.displayName.trim() : '';
    return name || DEFAULT_TEACHER_NAME;
  } catch {
    return DEFAULT_TEACHER_NAME;
  }
}

/**
 * Persists the Primary Admin's teacher display name in /teachers/{adminId}
 * so it syncs across devices and becomes the default for new groups.
 */
export async function saveAdminDisplayName(
  user: User,
  displayName: string,
): Promise<string> {
  if (!user.emailVerified || !user.email) {
    throw new Error('Inicia sesión con tu cuenta verificada de administradora.');
  }
  const cleanName = (displayName || '').trim().slice(0, 60);
  if (!cleanName) {
    throw new Error('Escribe tu nombre de maestra antes de guardar.');
  }
  const email = user.email.trim().toLowerCase().slice(0, 120);
  const teacherId = emailToTeacherDocId(email);
  const ref = doc(db, TEACHERS_COLLECTION, teacherId);
  const path = `${TEACHERS_COLLECTION}/${teacherId}`;

  try {
    const existingSnap = await getDoc(ref);
    if (existingSnap.exists()) {
      await updateDoc(ref, {
        displayName: cleanName,
        uid: user.uid,
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(ref, {
        teacherId,
        uid: user.uid,
        displayName: cleanName,
        email,
        role: 'admin',
        accessScope: 'group_teacher',
        allowedPrograms: [...ALL_PROGRAMS],
        canAccessLiveClass: true,
        assignedGroupCodes: [],
        active: true,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
    return cleanName;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

/**
 * Looks up whether the currently signed-in verified Google user has an active
 * invitation in /teachers/{emailToTeacherDocId(email)}.
 */
export async function fetchMyTeacherProfile(user: User | null): Promise<TeacherProfileDoc | null> {
  if (!user || !user.emailVerified || !user.email) return null;
  const teacherId = emailToTeacherDocId(user.email);
  if (!VALID_ID_REGEX.test(teacherId)) return null;

  try {
    const snap = await getDoc(doc(db, TEACHERS_COLLECTION, teacherId));
    if (!snap.exists()) return null;
    const profile = parseTeacherDoc(snap.id, snap.data() as Record<string, unknown>);
    return profile.active ? profile : null;
  } catch {
    return null;
  }
}

/**
 * When an invited teacher signs in with Google, automatically records their Firebase UID
 * on their /teachers/{id} profile and registers their UID on each assigned /classGroups/{code}
 * so they immediately see their assigned groups and future student submissions.
 */
export async function claimInvitedTeacherProfile(
  user: User,
  profile: TeacherProfileDoc,
): Promise<TeacherProfileDoc> {
  if (!user.emailVerified || !profile.active) return profile;

  let nextProfile = profile;

  if (profile.uid !== user.uid) {
    try {
      await updateDoc(doc(db, TEACHERS_COLLECTION, profile.teacherId), {
        uid: user.uid,
        updatedAt: serverTimestamp(),
      });
      nextProfile = { ...profile, uid: user.uid };
    } catch {
      // Non-fatal if concurrent claim already ran
    }
  }

  for (const code of nextProfile.assignedGroupCodes) {
    try {
      const groupRef = doc(db, 'classGroups', code);
      const groupSnap = await getDoc(groupRef);
      if (!groupSnap.exists()) continue;
      const raw = groupSnap.data() as Record<string, unknown>;
      const existingUids = Array.isArray(raw.assignedTeacherUids)
        ? raw.assignedTeacherUids.filter((u): u is string => typeof u === 'string' && VALID_ID_REGEX.test(u))
        : [];
      if (!existingUids.includes(user.uid) && existingUids.length < 10) {
        await updateDoc(groupRef, {
          assignedTeacherUids: [...existingUids, user.uid],
          updatedAt: serverTimestamp(),
        });
      }
    } catch {
      // Skip deleted or inaccessible group codes silently
    }
  }

  return nextProfile;
}

/**
 * Primary Admin real-time listener for all invited teachers (excludes admin's own profile doc).
 */
export function subscribeAllTeachers(
  onData: (teachers: TeacherProfileDoc[]) => void,
  onError?: (err: Error) => void,
): Unsubscribe {
  const colRef = collection(db, TEACHERS_COLLECTION);
  return onSnapshot(
    colRef,
    (snapshot) => {
      const items = snapshot.docs
        .map((d) => parseTeacherDoc(d.id, d.data() as Record<string, unknown>))
        .filter(
          (t) =>
            t.role !== 'admin' &&
            t.email.toLowerCase() !== PRIMARY_TEACHER_EMAIL.toLowerCase(),
        )
        .sort((a, b) => getTimestampMillis(b.createdAt) - getTimestampMillis(a.createdAt));
      onData(items);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, TEACHERS_COLLECTION);
      } catch (wrapped) {
        onError?.(wrapped instanceof Error ? wrapped : new Error(String(wrapped)));
      }
    },
  );
}

export interface InviteTeacherInput {
  displayName: string;
  email: string;
  accessScope: TeacherAccessScope;
  allowedPrograms: AcademyProgram[];
  canAccessLiveClass: boolean;
  assignedGroupCodes: string[];
}

export async function inviteTeacherByEmail(input: InviteTeacherInput): Promise<TeacherProfileDoc> {
  const email = (input.email || '').trim().toLowerCase().slice(0, 120);
  if (!EMAIL_REGEX.test(email)) {
    throw new Error('Escribe un correo electrónico válido (ej. maestra@gmail.com).');
  }
  if (email === PRIMARY_TEACHER_EMAIL.toLowerCase()) {
    throw new Error('Tu correo ya es la cuenta de Administradora Principal.');
  }

  const displayName = (input.displayName || '').trim().slice(0, 80);
  if (!displayName) {
    throw new Error('Escribe el nombre de la maestra (ej. Miss Sofía).');
  }

  const teacherId = emailToTeacherDocId(email);
  if (!VALID_ID_REGEX.test(teacherId)) {
    throw new Error('El correo tiene caracteres no soportados.');
  }

  const accessScope: TeacherAccessScope =
    input.accessScope === 'classes_only' ? 'classes_only' : 'group_teacher';
  const allowedPrograms = sanitizeAllowedPrograms(input.allowedPrograms);
  const canAccessLiveClass = Boolean(input.canAccessLiveClass);
  const assignedGroupCodes = sanitizeGroupCodes(input.assignedGroupCodes);
  const path = `${TEACHERS_COLLECTION}/${teacherId}`;
  const ref = doc(db, TEACHERS_COLLECTION, teacherId);

  try {
    const existingSnap = await getDoc(ref);
    if (existingSnap.exists()) {
      const existing = parseTeacherDoc(existingSnap.id, existingSnap.data() as Record<string, unknown>);
      await updateDoc(ref, {
        displayName,
        accessScope,
        allowedPrograms,
        canAccessLiveClass,
        assignedGroupCodes,
        active: true,
        updatedAt: serverTimestamp(),
      });
      return {
        ...existing,
        displayName,
        accessScope,
        allowedPrograms,
        canAccessLiveClass,
        assignedGroupCodes,
        active: true,
      };
    }

    await setDoc(ref, {
      teacherId,
      uid: '',
      displayName,
      email,
      role: 'teacher',
      accessScope,
      allowedPrograms,
      canAccessLiveClass,
      assignedGroupCodes,
      active: true,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    return {
      teacherId,
      uid: '',
      displayName,
      email,
      role: 'teacher',
      accessScope,
      allowedPrograms,
      canAccessLiveClass,
      assignedGroupCodes,
      active: true,
      createdAt: null,
      updatedAt: null,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function updateInvitedTeacher(
  teacherId: string,
  patch: {
    displayName?: string;
    accessScope?: TeacherAccessScope;
    allowedPrograms?: AcademyProgram[];
    canAccessLiveClass?: boolean;
    assignedGroupCodes?: string[];
    active?: boolean;
  },
): Promise<void> {
  if (!VALID_ID_REGEX.test(teacherId)) return;
  const payload: Record<string, unknown> = {
    updatedAt: serverTimestamp(),
  };
  if (typeof patch.displayName === 'string') {
    const clean = patch.displayName.trim().slice(0, 80);
    if (!clean) throw new Error('El nombre no puede estar vacío.');
    payload.displayName = clean;
  }
  if (patch.accessScope === 'classes_only' || patch.accessScope === 'group_teacher') {
    payload.accessScope = patch.accessScope;
  }
  if (Array.isArray(patch.allowedPrograms)) {
    payload.allowedPrograms = sanitizeAllowedPrograms(patch.allowedPrograms);
  }
  if (typeof patch.canAccessLiveClass === 'boolean') {
    payload.canAccessLiveClass = patch.canAccessLiveClass;
  }
  if (Array.isArray(patch.assignedGroupCodes)) {
    payload.assignedGroupCodes = sanitizeGroupCodes(patch.assignedGroupCodes);
  }
  if (typeof patch.active === 'boolean') {
    payload.active = patch.active;
  }
  const path = `${TEACHERS_COLLECTION}/${teacherId}`;
  try {
    await updateDoc(doc(db, TEACHERS_COLLECTION, teacherId), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteInvitedTeacher(teacherId: string): Promise<void> {
  if (!VALID_ID_REGEX.test(teacherId)) return;
  const path = `${TEACHERS_COLLECTION}/${teacherId}`;
  try {
    await deleteDoc(doc(db, TEACHERS_COLLECTION, teacherId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

function sameUidSet(a: string[] | undefined, b: string[]): boolean {
  const left = Array.from(new Set(a || [])).sort();
  const right = Array.from(new Set(b)).sort();
  if (left.length !== right.length) return false;
  return left.every((val, idx) => val === right[idx]);
}

function resolveGroupCodeForSubmission(
  sub: StudentSubmissionDoc,
  knownGroupCodes: string[],
): string | null {
  if (sub.groupCode && knownGroupCodes.includes(sub.groupCode)) {
    return sub.groupCode;
  }
  const rawName = (sub.groupName || '').toUpperCase();
  for (const code of knownGroupCodes) {
    if (rawName.includes(code.toUpperCase())) {
      return code;
    }
  }
  return null;
}

/**
 * Primary Admin sync helper: keeps opaque `assignedTeacherUids` in sync across
 * classGroups, studentProgress, submissions, and submission answers whenever
 * teacher group assignments change or a newly invited teacher activates their account.
 */
export async function syncAssignedTeacherUidsForAcademy(params: {
  groups: ClassGroupDoc[];
  teachers: TeacherProfileDoc[];
  progressItems: StudentProgressDoc[];
  submissions: StudentSubmissionDoc[];
}): Promise<number> {
  const { groups, teachers, progressItems, submissions } = params;
  const groupViewUidsByGroup: Record<string, string[]> = {};
  const gradingUidsByGroup: Record<string, string[]> = {};
  const knownCodes = groups.map((g) => g.code);

  for (const g of groups) {
    groupViewUidsByGroup[g.code] = [];
    gradingUidsByGroup[g.code] = [];
  }

  for (const t of teachers) {
    if (!t.active || !t.uid || !VALID_ID_REGEX.test(t.uid)) continue;
    const canGrade = t.accessScope !== 'classes_only';
    for (const code of t.assignedGroupCodes) {
      if (!groupViewUidsByGroup[code]) groupViewUidsByGroup[code] = [];
      if (!groupViewUidsByGroup[code].includes(t.uid) && groupViewUidsByGroup[code].length < 10) {
        groupViewUidsByGroup[code].push(t.uid);
      }
      if (canGrade) {
        if (!gradingUidsByGroup[code]) gradingUidsByGroup[code] = [];
        if (!gradingUidsByGroup[code].includes(t.uid) && gradingUidsByGroup[code].length < 10) {
          gradingUidsByGroup[code].push(t.uid);
        }
      }
    }
  }

  let updatedCount = 0;

  // 1. Sync /classGroups/{code} (non-PII schedules: both classes_only & group_teacher)
  for (const g of groups) {
    const expected = groupViewUidsByGroup[g.code] || [];
    if (!sameUidSet(g.assignedTeacherUids, expected)) {
      try {
        await updateDoc(doc(db, 'classGroups', g.code), {
          assignedTeacherUids: expected,
          updatedAt: serverTimestamp(),
        });
        updatedCount += 1;
      } catch {
        // continue syncing other docs
      }
    }
  }

  // 2. Sync /studentProgress/{progressId} (strictly group_teacher ONLY — excludes classes_only!)
  for (const p of progressItems) {
    const expected = gradingUidsByGroup[p.groupCode] || [];
    if (!sameUidSet(p.assignedTeacherUids, expected)) {
      try {
        await updateDoc(doc(db, 'studentProgress', p.progressId), {
          assignedTeacherUids: expected,
          updatedAt: serverTimestamp(),
        });
        updatedCount += 1;
      } catch {
        // continue
      }
    }
  }

  // 3. Sync /submissions/{id} + /submissions/{id}/answers/{aid} (strictly group_teacher ONLY!)
  for (const sub of submissions) {
    const matchedCode = resolveGroupCodeForSubmission(sub, knownCodes);
    const expected = matchedCode ? gradingUidsByGroup[matchedCode] || [] : [];
    if (!sameUidSet(sub.assignedTeacherUids, expected)) {
      try {
        await updateDoc(doc(db, 'submissions', sub.id), {
          assignedTeacherUids: expected,
          updatedAt: serverTimestamp(),
        });
        const answersSnap = await getDocs(collection(db, 'submissions', sub.id, 'answers'));
        for (const ansDoc of answersSnap.docs) {
          await updateDoc(ansDoc.ref, {
            assignedTeacherUids: expected,
          });
        }
        updatedCount += 1;
      } catch {
        // continue
      }
    }
  }

  return updatedCount;
}

export function buildTeacherAccessUrl(): string {
  if (typeof window === 'undefined') return '';
  const url = new URL(window.location.href);
  if (url.hostname.startsWith('ais-dev-')) {
    url.hostname = url.hostname.replace(/^ais-dev-/, 'ais-pre-');
  }
  url.search = '';
  url.hash = '';
  url.searchParams.set('maestra', '1');
  return url.toString();
}

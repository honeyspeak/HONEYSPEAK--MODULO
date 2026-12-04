import type { User } from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  type Timestamp,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../firebase';
import { sanitizeEquippedAccessory } from '../data/lessonRewards';
import type { AcademyProgram, ClassGroupDoc, StudentProgressDoc } from '../types/groups';

const PROGRESS_COLLECTION = 'studentProgress';
const MAX_LIST_ENTRIES = 80;
const MAX_CLAIMED_REWARDS = 40;

/**
 * Generates a deterministic, Firestore-safe progress document ID for a student under a parent's UID.
 * Supports multiple siblings under the same parent Google account cleanly.
 */
export function buildStudentProgressId(ownerUid: string, studentName: string): string {
  const safeUid = ownerUid.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 48) || 'user';
  const normalizedName = studentName
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '')
    .slice(0, 40);
  const slug = normalizedName || 'alumno';
  return `${safeUid}_${slug}`.slice(0, 128);
}

/**
 * Converts local completedSessionsMap (e.g. { "honeybees-m1": [1, 2] })
 * into a flat bounded list of session keys (e.g. ["honeybees-m1-s1", "honeybees-m1-s2"]).
 */
export function completedMapToKeys(map: Record<string, number[]>): string[] {
  const keys = new Set<string>();
  for (const [moduleKey, sessions] of Object.entries(map)) {
    if (!Array.isArray(sessions)) continue;
    for (const num of sessions) {
      if (Number.isInteger(num) && num >= 1 && num <= 13) {
        keys.add(`${moduleKey}-s${num}`);
      }
    }
  }
  return Array.from(keys).slice(0, MAX_LIST_ENTRIES);
}

/**
 * Converts flat session keys (e.g. ["honeybees-m0-s1", "honeybees-m1-s3", "presencial-honeybees-m2-s1"])
 * back into the Record<string, number[]> map used by SessionMap.
 * Preserves 100% compatibility with historical keys while isolating Presencial vs Online progress.
 */
export function keysToCompletedMap(keys: string[]): Record<string, number[]> {
  const map: Record<string, number[]> = {};
  for (const key of keys) {
    const match = /^((?:(?:presencial|online)-)?[a-z]+-m\d+)-s(\d+)$/.exec(key);
    if (!match) continue;
    const moduleKey = match[1];
    const sessionNum = Number(match[2]);
    if (!Number.isInteger(sessionNum) || sessionNum < 1 || sessionNum > 13) continue;
    const existing = map[moduleKey] || [];
    if (!existing.includes(sessionNum)) {
      map[moduleKey] = [...existing, sessionNum].sort((a, b) => a - b);
    }
  }
  return map;
}

export function mergeUniqueStrings(a: string[], b: string[], max = MAX_LIST_ENTRIES): string[] {
  const merged = new Set<string>();
  for (const item of [...a, ...b]) {
    const trimmed = String(item || '').trim();
    if (trimmed && trimmed.length <= 100) {
      merged.add(trimmed);
    }
    if (merged.size >= max) break;
  }
  return Array.from(merged);
}

export function computeTotalStars(
  completedSessionKeys: string[],
  gamesBadges: string[],
  claimedRewardIds: string[] = [],
): number {
  return Math.min(
    5000,
    completedSessionKeys.length * 10 + gamesBadges.length * 5 + claimedRewardIds.length * 5,
  );
}

function sanitizeClaimedRewards(items: unknown): string[] {
  if (!Array.isArray(items)) return [];
  const unique = new Set<string>();
  for (const item of items) {
    if (typeof item !== 'string') continue;
    const trimmed = item.trim();
    if (trimmed.length >= 1 && trimmed.length <= 80) {
      unique.add(trimmed);
    }
    if (unique.size >= MAX_CLAIMED_REWARDS) break;
  }
  return Array.from(unique);
}

function parseProgressDoc(id: string, raw: Record<string, unknown>): StudentProgressDoc {
  const program =
    raw.program === 'explorers' || raw.program === 'royals' ? raw.program : 'honeybees';
  return {
    progressId: typeof raw.progressId === 'string' ? raw.progressId : id,
    ownerUid: typeof raw.ownerUid === 'string' ? raw.ownerUid : '',
    ownerEmail: typeof raw.ownerEmail === 'string' ? raw.ownerEmail : '',
    studentName: typeof raw.studentName === 'string' ? raw.studentName : 'Alumno',
    groupCode: typeof raw.groupCode === 'string' ? raw.groupCode : '',
    program: program as AcademyProgram,
    activeModule: typeof raw.activeModule === 'number' ? raw.activeModule : 1,
    completedSessionKeys: Array.isArray(raw.completedSessionKeys)
      ? raw.completedSessionKeys.filter((x): x is string => typeof x === 'string').slice(0, MAX_LIST_ENTRIES)
      : [],
    gamesBadges: Array.isArray(raw.gamesBadges)
      ? raw.gamesBadges.filter((x): x is string => typeof x === 'string').slice(0, MAX_LIST_ENTRIES)
      : [],
    lastLessonId: typeof raw.lastLessonId === 'string' ? raw.lastLessonId : '',
    lastLessonTitle: typeof raw.lastLessonTitle === 'string' ? raw.lastLessonTitle : '',
    totalStars: typeof raw.totalStars === 'number' ? raw.totalStars : 0,
    claimedRewardIds: sanitizeClaimedRewards(raw.claimedRewardIds),
    equippedAccessory: sanitizeEquippedAccessory(raw.equippedAccessory),
    teacherComment: typeof raw.teacherComment === 'string' ? raw.teacherComment : '',
    teacherCommentUpdatedAt: (raw.teacherCommentUpdatedAt as Timestamp | null) ?? null,
    assignedTeacherUids: Array.isArray(raw.assignedTeacherUids)
      ? raw.assignedTeacherUids.filter((u): u is string => typeof u === 'string' && u.trim().length > 0).slice(0, 10)
      : [],
    createdAt: (raw.createdAt as Timestamp | null) ?? null,
    updatedAt: (raw.updatedAt as Timestamp | null) ?? null,
  };
}

function getTimestampMillis(ts: Timestamp | null): number {
  if (!ts || typeof ts.toMillis !== 'function') return 0;
  return ts.toMillis();
}

/**
 * Fetches all saved student profiles belonging to the currently signed-in parent account.
 */
export async function fetchMyStudentProfiles(ownerUid: string): Promise<StudentProgressDoc[]> {
  if (!ownerUid) return [];
  const path = PROGRESS_COLLECTION;
  try {
    const q = query(collection(db, PROGRESS_COLLECTION), where('ownerUid', '==', ownerUid));
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => parseProgressDoc(d.id, d.data() as Record<string, unknown>))
      .sort((a, b) => getTimestampMillis(b.updatedAt) - getTimestampMillis(a.updatedAt));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

/**
 * Creates or updates a student's cloud progress document upon joining/signing in,
 * merging any existing local device progress so no badges or completed sessions are ever lost.
 */
export async function upsertStudentProgressOnJoin(params: {
  user: User;
  studentName: string;
  group: ClassGroupDoc;
  localCompletedMap: Record<string, number[]>;
  localGamesBadges: string[];
  localClaimedRewards?: string[];
  localEquippedAccessory?: string;
  existingProgressId?: string;
}): Promise<StudentProgressDoc> {
  const { user, group, localCompletedMap, localGamesBadges } = params;
  const cleanName = params.studentName.trim().slice(0, 60) || 'Alumno';
  const progressId =
    params.existingProgressId && /^[a-zA-Z0-9_-]{1,128}$/.test(params.existingProgressId)
      ? params.existingProgressId
      : buildStudentProgressId(user.uid, cleanName);

  const docRef = doc(db, PROGRESS_COLLECTION, progressId);
  const path = `${PROGRESS_COLLECTION}/${progressId}`;
  const localKeys = completedMapToKeys(localCompletedMap);
  const localRewards = sanitizeClaimedRewards(params.localClaimedRewards || []);
  const localAccessory = sanitizeEquippedAccessory(params.localEquippedAccessory || '');

  try {
    const existingSnap = await getDoc(docRef);
    if (existingSnap.exists()) {
      const existingData = parseProgressDoc(
        existingSnap.id,
        existingSnap.data() as Record<string, unknown>,
      );
      const mergedKeys = mergeUniqueStrings(existingData.completedSessionKeys, localKeys);
      const mergedBadges = mergeUniqueStrings(existingData.gamesBadges, localGamesBadges);
      const mergedRewards = mergeUniqueStrings(
        existingData.claimedRewardIds || [],
        localRewards,
        MAX_CLAIMED_REWARDS,
      );
      const resolvedAccessory = sanitizeEquippedAccessory(
        existingData.equippedAccessory || localAccessory,
      );
      const totalStars = computeTotalStars(mergedKeys, mergedBadges, mergedRewards);

      const assignedTeacherUids = (group.assignedTeacherUids || []).slice(0, 10);

      await updateDoc(docRef, {
        studentName: cleanName,
        groupCode: group.code,
        program: group.program,
        activeModule: group.activeModule,
        completedSessionKeys: mergedKeys,
        gamesBadges: mergedBadges,
        claimedRewardIds: mergedRewards,
        equippedAccessory: resolvedAccessory,
        lastLessonId: existingData.lastLessonId.slice(0, 100),
        lastLessonTitle: existingData.lastLessonTitle.slice(0, 120),
        totalStars,
        assignedTeacherUids,
        updatedAt: serverTimestamp(),
      });

      return {
        ...existingData,
        studentName: cleanName,
        groupCode: group.code,
        program: group.program,
        activeModule: group.activeModule,
        completedSessionKeys: mergedKeys,
        gamesBadges: mergedBadges,
        claimedRewardIds: mergedRewards,
        equippedAccessory: resolvedAccessory,
        totalStars,
        assignedTeacherUids,
      };
    }

    const cleanBadges = mergeUniqueStrings(localGamesBadges, []);
    const cleanKeys = mergeUniqueStrings(localKeys, []);
    const totalStars = computeTotalStars(cleanKeys, cleanBadges, localRewards);
    const ownerEmail = (user.email || '').slice(0, 120);
    const assignedTeacherUids = (group.assignedTeacherUids || []).slice(0, 10);

    await setDoc(docRef, {
      progressId,
      ownerUid: user.uid,
      ownerEmail,
      studentName: cleanName,
      groupCode: group.code,
      program: group.program,
      activeModule: group.activeModule,
      completedSessionKeys: cleanKeys,
      gamesBadges: cleanBadges,
      claimedRewardIds: localRewards,
      equippedAccessory: localAccessory,
      lastLessonId: '',
      lastLessonTitle: '',
      totalStars,
      assignedTeacherUids,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    return {
      progressId,
      ownerUid: user.uid,
      ownerEmail,
      studentName: cleanName,
      groupCode: group.code,
      program: group.program,
      activeModule: group.activeModule,
      completedSessionKeys: cleanKeys,
      gamesBadges: cleanBadges,
      claimedRewardIds: localRewards,
      equippedAccessory: localAccessory,
      lastLessonId: '',
      lastLessonTitle: '',
      totalStars,
      assignedTeacherUids,
      createdAt: null,
      updatedAt: null,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

/**
 * Syncs newly earned Games Badges or completed sessions to Firestore for a signed-in student.
 */
export async function syncStudentProgressUpdate(params: {
  user: User;
  progressId: string;
  studentName: string;
  group: ClassGroupDoc;
  completedMap: Record<string, number[]>;
  gamesBadges: string[];
  claimedRewardIds?: string[];
  equippedAccessory?: string;
  lastLessonId?: string;
  lastLessonTitle?: string;
}): Promise<void> {
  const { user, progressId, group, completedMap, gamesBadges } = params;
  if (!user.emailVerified || !progressId) return;

  const docRef = doc(db, PROGRESS_COLLECTION, progressId);
  const path = `${PROGRESS_COLLECTION}/${progressId}`;
  const cleanName = params.studentName.trim().slice(0, 60) || 'Alumno';
  const completedSessionKeys = completedMapToKeys(completedMap);
  const cleanBadges = mergeUniqueStrings(gamesBadges, []);
  const cleanRewards = sanitizeClaimedRewards(params.claimedRewardIds || []);
  const cleanAccessory =
    typeof params.equippedAccessory === 'string'
      ? sanitizeEquippedAccessory(params.equippedAccessory)
      : undefined;
  const totalStars = computeTotalStars(completedSessionKeys, cleanBadges, cleanRewards);
  const lastLessonId = (params.lastLessonId || '').slice(0, 100);
  const lastLessonTitle = (params.lastLessonTitle || '').slice(0, 120);

  try {
    const existingSnap = await getDoc(docRef);
    if (existingSnap.exists()) {
      const existing = parseProgressDoc(
        existingSnap.id,
        existingSnap.data() as Record<string, unknown>,
      );
      const mergedKeys = mergeUniqueStrings(existing.completedSessionKeys, completedSessionKeys);
      const mergedBadges = mergeUniqueStrings(existing.gamesBadges, cleanBadges);
      const mergedRewards = mergeUniqueStrings(
        existing.claimedRewardIds || [],
        cleanRewards,
        MAX_CLAIMED_REWARDS,
      );
      const nextAccessory =
        cleanAccessory !== undefined
          ? cleanAccessory
          : sanitizeEquippedAccessory(existing.equippedAccessory || '');
      const mergedStars = computeTotalStars(mergedKeys, mergedBadges, mergedRewards);

      const assignedTeacherUids = (group.assignedTeacherUids || []).slice(0, 10);

      await updateDoc(docRef, {
        studentName: cleanName,
        groupCode: group.code,
        program: group.program,
        activeModule: group.activeModule,
        completedSessionKeys: mergedKeys,
        gamesBadges: mergedBadges,
        claimedRewardIds: mergedRewards,
        equippedAccessory: nextAccessory,
        lastLessonId: lastLessonId || existing.lastLessonId.slice(0, 100),
        lastLessonTitle: lastLessonTitle || existing.lastLessonTitle.slice(0, 120),
        totalStars: mergedStars,
        assignedTeacherUids,
        updatedAt: serverTimestamp(),
      });
    } else {
      const assignedTeacherUids = (group.assignedTeacherUids || []).slice(0, 10);
      await setDoc(docRef, {
        progressId,
        ownerUid: user.uid,
        ownerEmail: (user.email || '').slice(0, 120),
        studentName: cleanName,
        groupCode: group.code,
        program: group.program,
        activeModule: group.activeModule,
        completedSessionKeys,
        gamesBadges: cleanBadges,
        claimedRewardIds: cleanRewards,
        equippedAccessory: cleanAccessory ?? '',
        lastLessonId,
        lastLessonTitle,
        totalStars,
        assignedTeacherUids,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

/**
 * Real-time subscription for the Teacher Dashboard ("Avance por Alumno").
 */
export function subscribeAllStudentProgress(
  onData: (items: StudentProgressDoc[]) => void,
  onError?: (err: Error) => void,
): () => void {
  const path = PROGRESS_COLLECTION;
  const colRef = collection(db, PROGRESS_COLLECTION);
  return onSnapshot(
    colRef,
    (snapshot) => {
      const items = snapshot.docs
        .map((d) => parseProgressDoc(d.id, d.data() as Record<string, unknown>))
        .sort((a, b) => getTimestampMillis(b.updatedAt) - getTimestampMillis(a.updatedAt));
      onData(items);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, path);
      } catch (wrapped) {
        onError?.(wrapped instanceof Error ? wrapped : new Error(String(wrapped)));
      }
    },
  );
}

/**
 * Invited-teacher scoped real-time subscription for assigned students' progress.
 */
export function subscribeAssignedStudentProgress(
  teacherUid: string,
  onData: (items: StudentProgressDoc[]) => void,
  onError?: (err: Error) => void,
): () => void {
  if (!teacherUid) {
    onData([]);
    return () => {};
  }
  const path = PROGRESS_COLLECTION;
  const q = query(
    collection(db, PROGRESS_COLLECTION),
    where('assignedTeacherUids', 'array-contains', teacherUid),
  );
  return onSnapshot(
    q,
    (snapshot) => {
      const items = snapshot.docs
        .map((d) => parseProgressDoc(d.id, d.data() as Record<string, unknown>))
        .sort((a, b) => getTimestampMillis(b.updatedAt) - getTimestampMillis(a.updatedAt));
      onData(items);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, path);
      } catch (wrapped) {
        onError?.(wrapped instanceof Error ? wrapped : new Error(String(wrapped)));
      }
    },
  );
}

export async function deleteStudentProgressDoc(progressId: string): Promise<void> {
  const path = `${PROGRESS_COLLECTION}/${progressId}`;
  try {
    await deleteDoc(doc(db, PROGRESS_COLLECTION, progressId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

/**
 * Real-time listener for a single student's own progress doc so teacher comments
 * appear immediately inside the student's "Mi Progreso" tab without reloading.
 */
export function subscribeMyStudentProgressDoc(
  progressId: string,
  onData: (item: StudentProgressDoc | null) => void,
  onError?: (err: Error) => void,
): () => void {
  if (!progressId) {
    onData(null);
    return () => {};
  }
  const path = `${PROGRESS_COLLECTION}/${progressId}`;
  return onSnapshot(
    doc(db, PROGRESS_COLLECTION, progressId),
    (snap) => {
      if (!snap.exists()) {
        onData(null);
        return;
      }
      onData(parseProgressDoc(snap.id, snap.data() as Record<string, unknown>));
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.GET, path);
      } catch (wrapped) {
        onError?.(wrapped instanceof Error ? wrapped : new Error(String(wrapped)));
      }
    },
  );
}

/**
 * Teacher-only update for the general encouragement/feedback note on a student's progress card.
 */
export async function updateStudentTeacherComment(
  progressId: string,
  teacherComment: string,
): Promise<void> {
  if (!progressId) return;
  const path = `${PROGRESS_COLLECTION}/${progressId}`;
  const cleanComment = (teacherComment || '').trim().slice(0, 500);
  try {
    await updateDoc(doc(db, PROGRESS_COLLECTION, progressId), {
      teacherComment: cleanComment,
      teacherCommentUpdatedAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

import type { Timestamp } from 'firebase/firestore';

export type AcademyProgram = 'honeybees' | 'explorers' | 'royals';
export type ClassModality = 'presencial' | 'online';

export const DEFAULT_TEACHER_NAME = 'Miss Ale';

export interface ClassGroupDoc {
  code: string;
  name: string;
  program: AcademyProgram;
  modality: ClassModality;
  activeModule: number;
  unlockedSessions: number[];
  active: boolean;
  teacherName?: string;
  assignedTeacherUids?: string[];
  createdAt: Timestamp | null;
  updatedAt: Timestamp | null;
}

export type TeacherAccessScope = 'classes_only' | 'group_teacher';

export interface TeacherProfileDoc {
  teacherId: string;
  uid: string;
  displayName: string;
  email: string;
  role: 'teacher' | 'admin';
  accessScope: TeacherAccessScope;
  allowedPrograms: AcademyProgram[];
  canAccessLiveClass: boolean;
  assignedGroupCodes: string[];
  active: boolean;
  createdAt: Timestamp | null;
  updatedAt: Timestamp | null;
}

export interface StudentLocalProfile {
  studentName: string;
  groupCode: string;
  progressId?: string;
}

export interface StudentProgressDoc {
  progressId: string;
  ownerUid: string;
  ownerEmail: string;
  studentName: string;
  groupCode: string;
  program: AcademyProgram;
  activeModule: number;
  completedSessionKeys: string[];
  gamesBadges: string[];
  lastLessonId: string;
  lastLessonTitle: string;
  totalStars: number;
  claimedRewardIds?: string[];
  equippedAccessory?: string;
  teacherComment?: string;
  teacherCommentUpdatedAt?: Timestamp | null;
  assignedTeacherUids?: string[];
  createdAt: Timestamp | null;
  updatedAt: Timestamp | null;
}

export const TRIAL_MODULE_NUMBER = 0;
export const SESSION_NUMBERS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12] as const;
export const EXTENDED_SESSION_NUMBERS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13] as const;
export const TRIAL_SESSION_NUMBERS = [1, 2, 3, 4] as const;
export const MODULE_NUMBERS = [1, 2, 3] as const;
export const ALL_MODULE_OPTIONS = [0, 1, 2, 3] as const;

/** Firestore classGroups rule currently validates unlockedSessions in [1..12]. */
export const MAX_FIRESTORE_UNLOCKED_SESSION = 12;

export function getSessionNumbersForTotal(totalSessions?: number): readonly number[] {
  if (totalSessions === 13) return EXTENDED_SESSION_NUMBERS;
  return SESSION_NUMBERS;
}

export function isTrialModule(moduleNumber: number): boolean {
  return moduleNumber === TRIAL_MODULE_NUMBER;
}

export function formatModuleLabel(moduleNumber: number): string {
  return moduleNumber === TRIAL_MODULE_NUMBER ? 'Clase Muestra' : `Módulo ${moduleNumber}`;
}

export function formatModuleShortLabel(moduleNumber: number): string {
  return moduleNumber === TRIAL_MODULE_NUMBER ? 'Muestra' : `M${moduleNumber}`;
}

export const PROGRAM_META: Record<
  AcademyProgram,
  {
    label: string;
    ageRange: string;
    levelLabel: string;
    badgeBg: string;
    badgeText: string;
    codePrefix: string;
  }
> = {
  honeybees: {
    label: 'HoneyBees',
    ageRange: '4–7 años',
    levelLabel: 'Pre-A1',
    badgeBg: 'bg-[#FFF7CC]',
    badgeText: 'text-[#2A1442]',
    codePrefix: 'BEES',
  },
  explorers: {
    label: 'Explorers',
    ageRange: '7–9 años',
    levelLabel: 'A1',
    badgeBg: 'bg-[#EDE4F7]',
    badgeText: 'text-[#663399]',
    codePrefix: 'EXP',
  },
  royals: {
    label: 'Royals',
    ageRange: '10–13 años',
    levelLabel: 'A1+ / A2',
    badgeBg: 'bg-[#2A1442]',
    badgeText: 'text-[#FFD600]',
    codePrefix: 'ROY',
  },
};

export const MODALITY_META: Record<ClassModality, { label: string }> = {
  presencial: { label: 'Presencial' },
  online: { label: 'Online' },
};

export const MODALITY_PACING_GUIDES: Record<
  ClassModality,
  {
    shortTag: string;
    recommendedFlowEs: string;
  }
> = {
  presencial: {
    shortTag: 'Secuencia Presencial',
    recommendedFlowEs:
      'Desbloquea 1 misión por semana después de clase presencial: juegos auditivos + práctica oral guiada en casa (5–8 min).',
  },
  online: {
    shortTag: 'Secuencia Online LIVE',
    recommendedFlowEs:
      'Habilita la misión antes o justo al terminar la sesión LIVE: canciones/video + juegos cortos + 2 micro-prácticas orales en la semana.',
  },
};

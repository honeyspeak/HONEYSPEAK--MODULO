import type {
  CurriculumLessonRef,
  CurriculumManifest,
  CurriculumModule,
} from '../types/curriculum';
import {
  isTrialModule,
  type AcademyProgram,
  type ClassModality,
} from '../types/groups';

export type CurriculumRouteKind = 'presencial' | 'online' | 'trial';

export interface ResolvedCurriculumRoute {
  routeKind: CurriculumRouteKind;
  routeId: string;
  routeLabelEs: string;
  modality: ClassModality;
  program: AcademyProgram;
  moduleNumber: number;
  module: CurriculumModule | null;
  totalSessions: number;
  lessonsBySession: Record<number, CurriculumLessonRef | undefined>;
}

/**
 * Deterministically builds the canonical curriculum route identifier without
 * requiring any extra fields in Firestore classGroups documents.
 *
 * Examples:
 * - presencial-honeybees-m2
 * - online-honeybees-m1
 * - trial-honeybees-m0
 */
export function buildCurriculumRouteId(
  modality: ClassModality,
  program: AcademyProgram,
  moduleNumber: number,
): string {
  if (isTrialModule(moduleNumber)) {
    return `trial-${program}-m0`;
  }
  return `${modality}-${program}-m${moduleNumber}`;
}

/**
 * Returns the local/cloud progress map key for a given track.
 * - Online LIVE and Clases Muestra keep historical keys (`honeybees-m1`, `honeybees-m0`)
 *   so 100% of existing student progress, stars, and rewards stay intact.
 * - Presencial regular uses modality-scoped keys (`presencial-honeybees-m2`)
 *   so Presencial and Online LIVE completions never collide.
 */
export function buildProgressModuleKey(
  modality: ClassModality,
  program: AcademyProgram,
  moduleNumber: number,
): string {
  if (isTrialModule(moduleNumber) || modality === 'online') {
    return `${program}-m${moduleNumber}`;
  }
  return `presencial-${program}-m${moduleNumber}`;
}

/**
 * Reads completed sessions for the active route while preserving backward compatibility
 * for historical records that may have been stored before modality scoping.
 */
export function getCompletedSessionsForRoute(
  completedSessionsMap: Record<string, number[]>,
  modality: ClassModality,
  program: AcademyProgram,
  moduleNumber: number,
): number[] {
  const canonicalKey = buildProgressModuleKey(modality, program, moduleNumber);
  const direct = completedSessionsMap[canonicalKey] || [];
  if (isTrialModule(moduleNumber) || modality === 'online') {
    return direct;
  }
  // Presencial M2+ is strictly isolated from Online LIVE completions.
  return direct;
}

/**
 * Strict 3-route curriculum resolver:
 *  A. Clases Muestra (`moduleNumber === 0`): resolves ONLY trial modules.
 *  B. Presencial regular (`modality === 'presencial' && moduleNumber >= 1`):
 *     resolves ONLY from `presencialManifest`. NEVER falls back to Online LIVE.
 *  C. Online LIVE (`modality === 'online' && moduleNumber >= 1`):
 *     resolves ONLY from `onlineManifest` non-trial, non-presencial modules.
 */
export function resolveCurriculumRoute(
  onlineManifest: CurriculumManifest | null,
  presencialManifest: CurriculumManifest | null,
  modality: ClassModality,
  program: AcademyProgram,
  moduleNumber: number,
): ResolvedCurriculumRoute {
  const isTrial = isTrialModule(moduleNumber);
  const routeKind: CurriculumRouteKind = isTrial
    ? 'trial'
    : modality === 'presencial'
      ? 'presencial'
      : 'online';

  const routeId = buildCurriculumRouteId(modality, program, moduleNumber);
  const routeLabelEs =
    routeKind === 'trial'
      ? 'Clase Muestra'
      : routeKind === 'presencial'
        ? 'Presencial regular'
        : 'Online LIVE';

  let matchedModule: CurriculumModule | null = null;

  if (routeKind === 'trial') {
    matchedModule =
      onlineManifest?.modules.find(
        (m) => (m.program || 'honeybees') === program && isTrialModule(m.moduleNumber ?? 1),
      ) ?? null;
  } else if (routeKind === 'presencial') {
    matchedModule =
      presencialManifest?.modules.find(
        (m) =>
          (m.program || 'honeybees') === program &&
          (m.moduleNumber ?? 2) === moduleNumber &&
          (m.modality ?? 'presencial') === 'presencial',
      ) ?? null;
  } else {
    matchedModule =
      onlineManifest?.modules.find(
        (m) =>
          (m.program || 'honeybees') === program &&
          (m.moduleNumber ?? 1) === moduleNumber &&
          !isTrialModule(m.moduleNumber ?? 1) &&
          m.modality !== 'presencial',
      ) ?? null;
  }

  const lessonsBySession: Record<number, CurriculumLessonRef | undefined> = {};
  if (matchedModule) {
    for (const ref of matchedModule.lessons) {
      lessonsBySession[ref.week] = ref;
    }
  }

  const defaultTotal = routeKind === 'trial' ? 4 : routeKind === 'presencial' && moduleNumber === 2 ? 13 : 12;
  const totalSessions = matchedModule?.totalSessions ?? defaultTotal;

  return {
    routeKind,
    routeId,
    routeLabelEs,
    modality,
    program,
    moduleNumber,
    module: matchedModule,
    totalSessions,
    lessonsBySession,
  };
}

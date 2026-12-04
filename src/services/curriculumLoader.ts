import type { CurriculumManifest, Lesson } from '../types/curriculum';

const CURRICULUM_VERSION = '2026-12-04-presencial-env-v1';

function withVersion(url: string): string {
  const sep = url.includes('?') ? '&' : '?';
  return `${url}${sep}v=${CURRICULUM_VERSION}`;
}

async function fetchFreshJson<T>(url: string, errorLabel: string): Promise<T> {
  try {
    const versionedRes = await fetch(withVersion(url), { cache: 'no-store' });
    if (versionedRes.ok) {
      return (await versionedRes.json()) as T;
    }
  } catch {
    // Fallback to clean URL for offline cache hit
  }

  const fallbackRes = await fetch(url, { cache: 'no-cache' });
  if (!fallbackRes.ok) {
    throw new Error(errorLabel);
  }
  return (await fallbackRes.json()) as T;
}

export async function loadCurriculumManifest(): Promise<CurriculumManifest> {
  return fetchFreshJson<CurriculumManifest>(
    './curriculum/manifest.json',
    'Could not load curriculum manifest.',
  );
}

export async function loadPresencialCurriculumManifest(): Promise<CurriculumManifest> {
  return fetchFreshJson<CurriculumManifest>(
    './curriculum/presencial-manifest.json',
    'Could not load Presencial curriculum manifest.',
  );
}

export async function loadLessonByFile(filePath: string): Promise<Lesson> {
  return fetchFreshJson<Lesson>(filePath, `Could not load lesson file: ${filePath}`);
}

/**
 * Resolves ?lesson=<id> query parameter so Genially links can open a specific lesson directly.
 */
export function getRequestedLessonIdFromUrl(): string | null {
  if (typeof window === 'undefined') return null;
  const params = new URLSearchParams(window.location.search);
  return params.get('lesson');
}

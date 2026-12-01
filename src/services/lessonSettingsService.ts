import {
  doc,
  getDoc,
  onSnapshot,
  serverTimestamp,
  setDoc,
  type Unsubscribe,
} from 'firebase/firestore';
import { OperationType, db, handleFirestoreError } from '../firebase';
import type { LessonMediaItem, LessonVideoSettings } from '../types/curriculum';
import { resolveVideoEmbed } from './videoEmbed';

const ID_SAFE_REGEX = /^[a-zA-Z0-9_-]+$/;

function sanitizeLessonId(lessonId: string): string {
  const cleaned = (lessonId || '').trim().slice(0, 100);
  if (!cleaned || !ID_SAFE_REGEX.test(cleaned)) {
    throw new Error('ID de lección inválido.');
  }
  return cleaned;
}

export interface SaveLessonMediaInput {
  lessonId: string;
  song1Url: string;
  song1Title: string;
  song2Url: string;
  song2Title: string;
  videoUrl: string;
  videoTitle: string;
}

/**
 * Returns the ordered list of valid videos (Canción 1, Canción 2, Mini-historia)
 * configured for a lesson, gracefully supporting legacy 1-video documents.
 */
export function getLessonMediaItems(
  settings: LessonVideoSettings | null | undefined,
  fallbackStoryUrl?: string,
  fallbackStoryTitle?: string,
): LessonMediaItem[] {
  const items: LessonMediaItem[] = [];

  const song1Url = (settings?.song1Url || '').trim();
  if (song1Url && resolveVideoEmbed(song1Url)) {
    items.push({
      slot: 'song1',
      badgeLabel: 'Canción 1',
      title: (settings?.song1Title || '').trim() || 'Canción 1',
      url: song1Url,
    });
  }

  const song2Url = (settings?.song2Url || '').trim();
  if (song2Url && resolveVideoEmbed(song2Url)) {
    items.push({
      slot: 'song2',
      badgeLabel: 'Canción 2',
      title: (settings?.song2Title || '').trim() || 'Canción 2',
      url: song2Url,
    });
  }

  const storyUrl = (settings?.videoUrl || fallbackStoryUrl || '').trim();
  if (storyUrl && resolveVideoEmbed(storyUrl)) {
    items.push({
      slot: 'story',
      badgeLabel: 'Mini-historia',
      title:
        (settings?.videoTitle || fallbackStoryTitle || '').trim() ||
        'Mini-historia de Miss',
      url: storyUrl,
    });
  }

  return items;
}

export function hasLessonMedia(
  settings: LessonVideoSettings | null | undefined,
  fallbackStoryUrl?: string,
): boolean {
  return getLessonMediaItems(settings, fallbackStoryUrl).length > 0;
}

/**
 * Fetches teacher-configured media settings (2 songs + 1 mini-story) for a lesson.
 * Public non-PII read so children/parents can watch without logging in.
 */
export async function fetchLessonVideoSettings(
  lessonId: string,
): Promise<LessonVideoSettings | null> {
  if (!lessonId || !ID_SAFE_REGEX.test(lessonId)) return null;
  const path = `lessonSettings/${lessonId}`;
  try {
    const snap = await getDoc(doc(db, 'lessonSettings', lessonId));
    if (!snap.exists()) return null;
    const d = snap.data();
    return {
      lessonId: d.lessonId || lessonId,
      videoUrl: typeof d.videoUrl === 'string' ? d.videoUrl : '',
      videoTitle: typeof d.videoTitle === 'string' ? d.videoTitle : '',
      song1Url: typeof d.song1Url === 'string' ? d.song1Url : '',
      song1Title: typeof d.song1Title === 'string' ? d.song1Title : '',
      song2Url: typeof d.song2Url === 'string' ? d.song2Url : '',
      song2Title: typeof d.song2Title === 'string' ? d.song2Title : '',
    };
  } catch (error) {
    // Non-fatal fallback if offline; still report structured error on permission issue
    if (error instanceof Error && error.message.toLowerCase().includes('permission')) {
      handleFirestoreError(error, OperationType.GET, path);
    }
    return null;
  }
}

/**
 * Real-time single-document listener for a lesson's public non-PII video/song links.
 * Ensures student screens update immediately when the teacher changes songs.
 */
export function subscribeLessonVideoSettings(
  lessonId: string,
  onData: (settings: LessonVideoSettings | null) => void,
): Unsubscribe {
  if (!lessonId || !ID_SAFE_REGEX.test(lessonId)) {
    onData(null);
    return () => {};
  }
  const path = `lessonSettings/${lessonId}`;
  return onSnapshot(
    doc(db, 'lessonSettings', lessonId),
    (snap) => {
      if (!snap.exists()) {
        onData(null);
        return;
      }
      const d = snap.data();
      onData({
        lessonId: d.lessonId || lessonId,
        videoUrl: typeof d.videoUrl === 'string' ? d.videoUrl : '',
        videoTitle: typeof d.videoTitle === 'string' ? d.videoTitle : '',
        song1Url: typeof d.song1Url === 'string' ? d.song1Url : '',
        song1Title: typeof d.song1Title === 'string' ? d.song1Title : '',
        song2Url: typeof d.song2Url === 'string' ? d.song2Url : '',
        song2Title: typeof d.song2Title === 'string' ? d.song2Title : '',
      });
    },
    (error) => {
      if (error instanceof Error && error.message.toLowerCase().includes('permission')) {
        handleFirestoreError(error, OperationType.GET, path);
      }
      onData(null);
    },
  );
}

/**
 * Loads saved video settings for a list of lesson IDs using individual non-PII getDoc calls.
 */
export async function fetchAllLessonVideoSettings(
  lessonIds: string[],
): Promise<LessonVideoSettings[]> {
  const results = await Promise.all(lessonIds.map((id) => fetchLessonVideoSettings(id)));
  return results.filter((item): item is LessonVideoSettings =>
    Boolean(item && (item.videoUrl || item.song1Url || item.song2Url)),
  );
}

/**
 * Saves or clears a lesson's media links (2 songs + 1 mini-story) — authorized teacher only.
 */
export async function saveLessonVideoSettings(
  input: SaveLessonMediaInput,
): Promise<void> {
  const safeId = sanitizeLessonId(input.lessonId);
  const song1Url = (input.song1Url || '').trim().slice(0, 500);
  const song1Title = (input.song1Title || '').trim().slice(0, 120);
  const song2Url = (input.song2Url || '').trim().slice(0, 500);
  const song2Title = (input.song2Title || '').trim().slice(0, 120);
  const videoUrl = (input.videoUrl || '').trim().slice(0, 500);
  const videoTitle = (input.videoTitle || '').trim().slice(0, 120);

  const slotsToValidate: Array<{ label: string; url: string }> = [
    { label: 'Canción 1', url: song1Url },
    { label: 'Canción 2', url: song2Url },
    { label: 'Mini-historia', url: videoUrl },
  ];

  for (const slot of slotsToValidate) {
    if (slot.url && !resolveVideoEmbed(slot.url)) {
      throw new Error(
        `El enlace de ${slot.label} no es válido. Pega un enlace de YouTube, Google Drive (https://drive.google.com/file/d/.../view) o un video HTTPS .mp4.`,
      );
    }
  }

  const path = `lessonSettings/${safeId}`;
  try {
    await setDoc(doc(db, 'lessonSettings', safeId), {
      lessonId: safeId,
      videoUrl,
      videoTitle: videoTitle || (videoUrl ? 'Mini-historia de Miss' : ''),
      song1Url,
      song1Title: song1Title || (song1Url ? 'Canción 1' : ''),
      song2Url,
      song2Title: song2Title || (song2Url ? 'Canción 2' : ''),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

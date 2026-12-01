import {
  doc,
  getDoc,
  onSnapshot,
  serverTimestamp,
  setDoc,
  type Unsubscribe,
} from 'firebase/firestore';
import { OperationType, db, handleFirestoreError } from '../firebase';
import { resolveVideoEmbed } from './videoEmbed';

export const HONEYBEES_FEELINGS_LIVE_ID = 'honeybees_feelings_live';

const ID_SAFE_REGEX = /^[a-zA-Z0-9_-]+$/;

export interface LiveClassMediaDoc {
  classId: string;
  welcomeUrl: string;
  welcomeTitle: string;
  topic1Url: string;
  topic1Title: string;
  topic2Url: string;
  topic2Title: string;
  goodbyeUrl: string;
  goodbyeTitle: string;
}

export const EMPTY_LIVE_CLASS_MEDIA: Omit<LiveClassMediaDoc, 'classId'> = {
  welcomeUrl: '',
  welcomeTitle: '',
  topic1Url: '',
  topic1Title: '',
  topic2Url: '',
  topic2Title: '',
  goodbyeUrl: '',
  goodbyeTitle: '',
};

function sanitizeClassId(classId: string): string {
  const cleaned = (classId || '').trim().slice(0, 100);
  if (!cleaned || !ID_SAFE_REGEX.test(cleaned)) {
    throw new Error('ID de clase en vivo inválido.');
  }
  return cleaned;
}

export function countConfiguredLiveVideos(media: LiveClassMediaDoc | null | undefined): number {
  if (!media) return 0;
  return [media.welcomeUrl, media.topic1Url, media.topic2Url, media.goodbyeUrl].filter((u) =>
    Boolean(u && resolveVideoEmbed(u)),
  ).length;
}

/**
 * Fetches teacher-configured 4-video set (welcome, 2 topic videos, goodbye) for a Live Class.
 */
export async function fetchLiveClassMedia(
  classId: string,
): Promise<LiveClassMediaDoc> {
  const safeId = sanitizeClassId(classId);
  const path = `liveClassMedia/${safeId}`;
  try {
    const snap = await getDoc(doc(db, 'liveClassMedia', safeId));
    if (!snap.exists()) {
      return { classId: safeId, ...EMPTY_LIVE_CLASS_MEDIA };
    }
    const d = snap.data();
    return {
      classId: typeof d.classId === 'string' ? d.classId : safeId,
      welcomeUrl: typeof d.welcomeUrl === 'string' ? d.welcomeUrl : '',
      welcomeTitle: typeof d.welcomeTitle === 'string' ? d.welcomeTitle : '',
      topic1Url: typeof d.topic1Url === 'string' ? d.topic1Url : '',
      topic1Title: typeof d.topic1Title === 'string' ? d.topic1Title : '',
      topic2Url: typeof d.topic2Url === 'string' ? d.topic2Url : '',
      topic2Title: typeof d.topic2Title === 'string' ? d.topic2Title : '',
      goodbyeUrl: typeof d.goodbyeUrl === 'string' ? d.goodbyeUrl : '',
      goodbyeTitle: typeof d.goodbyeTitle === 'string' ? d.goodbyeTitle : '',
    };
  } catch (error) {
    if (error instanceof Error && error.message.toLowerCase().includes('permission')) {
      handleFirestoreError(error, OperationType.GET, path);
    }
    return { classId: safeId, ...EMPTY_LIVE_CLASS_MEDIA };
  }
}

/**
 * Real-time single-document listener for a Live Class's public non-PII 4-video set.
 */
export function subscribeLiveClassMedia(
  classId: string,
  onData: (media: LiveClassMediaDoc) => void,
): Unsubscribe {
  let safeId: string;
  try {
    safeId = sanitizeClassId(classId);
  } catch {
    onData({ classId: '', ...EMPTY_LIVE_CLASS_MEDIA });
    return () => {};
  }
  const path = `liveClassMedia/${safeId}`;
  return onSnapshot(
    doc(db, 'liveClassMedia', safeId),
    (snap) => {
      if (!snap.exists()) {
        onData({ classId: safeId, ...EMPTY_LIVE_CLASS_MEDIA });
        return;
      }
      const d = snap.data();
      onData({
        classId: typeof d.classId === 'string' ? d.classId : safeId,
        welcomeUrl: typeof d.welcomeUrl === 'string' ? d.welcomeUrl : '',
        welcomeTitle: typeof d.welcomeTitle === 'string' ? d.welcomeTitle : '',
        topic1Url: typeof d.topic1Url === 'string' ? d.topic1Url : '',
        topic1Title: typeof d.topic1Title === 'string' ? d.topic1Title : '',
        topic2Url: typeof d.topic2Url === 'string' ? d.topic2Url : '',
        topic2Title: typeof d.topic2Title === 'string' ? d.topic2Title : '',
        goodbyeUrl: typeof d.goodbyeUrl === 'string' ? d.goodbyeUrl : '',
        goodbyeTitle: typeof d.goodbyeTitle === 'string' ? d.goodbyeTitle : '',
      });
    },
    (error) => {
      if (error instanceof Error && error.message.toLowerCase().includes('permission')) {
        handleFirestoreError(error, OperationType.GET, path);
      }
      onData({ classId: safeId, ...EMPTY_LIVE_CLASS_MEDIA });
    },
  );
}

/**
 * Saves or clears the 4 live-class video slots (Primary Admin only).
 */
export async function saveLiveClassMedia(input: LiveClassMediaDoc): Promise<LiveClassMediaDoc> {
  const safeId = sanitizeClassId(input.classId);

  const welcomeUrl = (input.welcomeUrl || '').trim().slice(0, 500);
  const welcomeTitle = (input.welcomeTitle || '').trim().slice(0, 120);
  const topic1Url = (input.topic1Url || '').trim().slice(0, 500);
  const topic1Title = (input.topic1Title || '').trim().slice(0, 120);
  const topic2Url = (input.topic2Url || '').trim().slice(0, 500);
  const topic2Title = (input.topic2Title || '').trim().slice(0, 120);
  const goodbyeUrl = (input.goodbyeUrl || '').trim().slice(0, 500);
  const goodbyeTitle = (input.goodbyeTitle || '').trim().slice(0, 120);

  const slots: Array<{ label: string; url: string }> = [
    { label: 'Video de Bienvenida', url: welcomeUrl },
    { label: 'Video del Tema 1', url: topic1Url },
    { label: 'Video del Tema 2', url: topic2Url },
    { label: 'Video de Despedida', url: goodbyeUrl },
  ];

  for (const slot of slots) {
    if (slot.url && !resolveVideoEmbed(slot.url)) {
      throw new Error(
        `El enlace de "${slot.label}" no es válido. Usa un enlace de YouTube, Google Drive (Compartir → Cualquier persona con el enlace) o un video HTTPS .mp4.`,
      );
    }
  }

  const normalized: LiveClassMediaDoc = {
    classId: safeId,
    welcomeUrl,
    welcomeTitle: welcomeTitle || (welcomeUrl ? 'Hello Song · Bienvenida' : ''),
    topic1Url,
    topic1Title: topic1Title || (topic1Url ? 'Feelings Song · Video 1' : ''),
    topic2Url,
    topic2Title: topic2Title || (topic2Url ? 'My Feelings · Video 2' : ''),
    goodbyeUrl,
    goodbyeTitle: goodbyeTitle || (goodbyeUrl ? 'Goodbye Song · Despedida' : ''),
  };

  const path = `liveClassMedia/${safeId}`;
  try {
    await setDoc(doc(db, 'liveClassMedia', safeId), {
      ...normalized,
      updatedAt: serverTimestamp(),
    });
    return normalized;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
    throw error;
  }
}

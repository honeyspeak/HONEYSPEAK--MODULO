export type ResolvedVideoKind = 'gdrive' | 'youtube' | 'mp4';

export interface ResolvedVideoEmbed {
  kind: ResolvedVideoKind;
  embedUrl: string;
  originalUrl: string;
  providerLabel: string;
  thumbnailUrl?: string;
}

/**
 * Safely parses Google Drive share links (and optional YouTube unlisted / direct HTTPS MP4 links)
 * into clean, ad-free embed URLs. Strictly rejects non-HTTPS or unsafe protocols.
 */
export function resolveVideoEmbed(rawUrl: string): ResolvedVideoEmbed | null {
  const trimmed = (rawUrl || '').trim();
  if (!trimmed || !trimmed.startsWith('https://')) {
    return null;
  }

  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    return null;
  }

  const host = parsed.hostname.toLowerCase();

  // 1. Google Drive links:
  // - https://drive.google.com/file/d/<FILE_ID>/view?usp=sharing
  // - https://drive.google.com/file/d/<FILE_ID>/preview
  // - https://drive.google.com/open?id=<FILE_ID>
  // - https://drive.google.com/uc?id=<FILE_ID>
  if (host === 'drive.google.com' || host === 'docs.google.com') {
    const fileMatch = parsed.pathname.match(/\/file\/d\/([a-zA-Z0-9_-]{10,})/);
    const queryId = parsed.searchParams.get('id');
    const fileId = fileMatch?.[1] || (queryId && /^[a-zA-Z0-9_-]{10,}$/.test(queryId) ? queryId : null);

    if (fileId) {
      return {
        kind: 'gdrive',
        embedUrl: `https://drive.google.com/file/d/${fileId}/preview`,
        originalUrl: trimmed,
        providerLabel: 'Google Drive',
        thumbnailUrl: `https://drive.google.com/thumbnail?id=${fileId}&sz=w960`,
      };
    }
  }

  // 2. YouTube unlisted / regular links -> privacy-enhanced youtube-nocookie.com
  if (
    host === 'youtu.be' ||
    host === 'www.youtube.com' ||
    host === 'youtube.com' ||
    host === 'm.youtube.com' ||
    host === 'www.youtube-nocookie.com'
  ) {
    let videoId = '';
    if (host === 'youtu.be') {
      videoId = parsed.pathname.replace(/^\//, '').split('/')[0] || '';
    } else if (parsed.pathname.startsWith('/embed/')) {
      videoId = parsed.pathname.split('/')[2] || '';
    } else if (parsed.pathname.startsWith('/shorts/')) {
      videoId = parsed.pathname.split('/')[2] || '';
    } else {
      videoId = parsed.searchParams.get('v') || '';
    }

    if (/^[a-zA-Z0-9_-]{6,20}$/.test(videoId)) {
      return {
        kind: 'youtube',
        embedUrl: `https://www.youtube-nocookie.com/embed/${videoId}?rel=0&modestbranding=1&autoplay=1&playsinline=1`,
        originalUrl: trimmed,
        providerLabel: 'YouTube',
        thumbnailUrl: `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`,
      };
    }
  }

  // 3. Direct HTTPS MP4 video URL
  if (/\.mp4($|\?)/i.test(parsed.pathname + parsed.search)) {
    return {
      kind: 'mp4',
      embedUrl: trimmed,
      originalUrl: trimmed,
      providerLabel: 'MP4',
    };
  }

  return null;
}

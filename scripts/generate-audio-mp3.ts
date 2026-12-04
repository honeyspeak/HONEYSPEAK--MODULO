import fs from 'node:fs/promises';
import path from 'node:path';
import { MsEdgeTTS, OUTPUT_FORMAT } from 'msedge-tts';

interface ManifestClip {
  src: string;
  fallbackText: string;
  lang?: string;
  pendingMp3?: boolean;
}

interface AudioManifest {
  version: string;
  defaultLang?: string;
  clips: Record<string, ManifestClip>;
}

interface VoiceSpec {
  voice: string;
  rate: string;
  pitch: string;
  subdir: 'en' | 'es';
}

const MANIFEST_PATH = path.resolve(process.cwd(), 'public/audio/manifest.json');
const PUBLIC_DIR = path.resolve(process.cwd(), 'public');
const CONCURRENCY = Number(process.argv.find((a) => a.startsWith('--concurrency='))?.split('=')[1]) || 16;
const BATCH_LIMIT = Number(process.argv.find((a) => a.startsWith('--batch='))?.split('=')[1]) || 0;
const FORCE_ALL = process.argv.includes('--all');

function sanitizeTextForSpeech(raw: string, isSpanish: boolean): string {
  return raw
    .replace(/[\p{Extended_Pictographic}\u2600-\u27BF\uFE0F]/gu, ' ')
    .replace(/\(([^)]+)\)/g, ', $1')
    .replace(/\s*\/\s*/g, isSpanish ? ', o ' : ', or ')
    .replace(/\s*[·•|]\s*/g, ', ')
    .replace(/\s*—\s*/g, ', ')
    .replace(/\s+/g, ' ')
    .trim();
}

function escapeXml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function selectVoice(clipId: string, clip: ManifestClip): VoiceSpec {
  const isSpanish =
    (clip.lang || '').toLowerCase().startsWith('es') || /_es$/i.test(clipId);
  if (isSpanish) {
    return {
      voice: 'es-MX-DaliaNeural',
      rate: '-3%',
      pitch: '+0Hz',
      subdir: 'es',
    };
  }

  const lower = clipId.toLowerCase();

  // Character-differentiated preteen/youth voices for multi-speaker dialogues & group chats
  if (lower.includes('_emma_')) {
    return {
      voice: 'en-US-AvaNeural',
      rate: '-2%',
      pitch: '+2Hz',
      subdir: 'en',
    };
  }
  if (lower.includes('_leo_')) {
    return {
      voice: 'en-US-AndrewNeural',
      rate: '-2%',
      pitch: '+2Hz',
      subdir: 'en',
    };
  }
  if (lower.includes('_sofia_')) {
    return {
      voice: 'en-US-EmmaNeural',
      rate: '-2%',
      pitch: '+1Hz',
      subdir: 'en',
    };
  }
  if (lower.includes('_mateo_')) {
    return {
      voice: 'en-US-BrianNeural',
      rate: '-3%',
      pitch: '+1Hz',
      subdir: 'en',
    };
  }

  // Royals (10–13 years): natural, articulate modern American English, zero baby-talk
  if (/^(proy_|roy_|royals_)/.test(lower)) {
    return {
      voice: 'en-US-AriaNeural',
      rate: '-2%',
      pitch: '+0Hz',
      subdir: 'en',
    };
  }

  // Explorers (7–9 years): warm, upbeat, energetic clear American English
  if (/^(pexp_|exp_|explorers_)/.test(lower)) {
    return {
      voice: 'en-US-JennyNeural',
      rate: '-4%',
      pitch: '+2Hz',
      subdir: 'en',
    };
  }

  // HoneyBees (4–7 years) & shared young learner clips: warm, playful, crystal-clear
  return {
    voice: 'en-US-AnaNeural',
    rate: '-7%',
    pitch: '+1Hz',
    subdir: 'en',
  };
}

function safeFileName(clipId: string): string {
  return clipId.replace(/[^a-zA-Z0-9_-]/g, '_');
}

async function synthesizeMp3(text: string, spec: VoiceSpec): Promise<Buffer> {
  let lastErr: unknown = null;

  for (let attempt = 0; attempt < 4; attempt += 1) {
    const tts = new MsEdgeTTS();
    try {
      await tts.setMetadata(spec.voice, OUTPUT_FORMAT.AUDIO_24KHZ_48KBITRATE_MONO_MP3);
      const { audioStream } = tts.toStream(escapeXml(text), {
        rate: spec.rate,
        pitch: spec.pitch,
      });

      const chunks: Buffer[] = [];
      await new Promise<void>((resolve, reject) => {
        const timeout = setTimeout(() => reject(new Error('TTS stream timeout')), 15000);
        audioStream.on('data', (chunk: Buffer | Uint8Array) => {
          chunks.push(Buffer.from(chunk));
        });
        audioStream.on('end', () => {
          clearTimeout(timeout);
          resolve();
        });
        audioStream.on('error', (err: Error) => {
          clearTimeout(timeout);
          reject(err);
        });
      });

      const buf = Buffer.concat(chunks);
      if (buf.byteLength < 256) {
        throw new Error(`Audio too small (${buf.byteLength} bytes)`);
      }
      return buf;
    } catch (err) {
      lastErr = err;
      await new Promise((r) => setTimeout(r, 350 * (attempt + 1)));
    } finally {
      try {
        tts.close();
      } catch {
        // ignore close errors
      }
    }
  }

  throw lastErr instanceof Error ? lastErr : new Error('Failed to synthesize MP3');
}

async function main(): Promise<void> {
  const raw = await fs.readFile(MANIFEST_PATH, 'utf8');
  const manifest = JSON.parse(raw) as AudioManifest;
  const entries = Object.entries(manifest.clips);

  await fs.mkdir(path.join(PUBLIC_DIR, 'audio', 'en'), { recursive: true });
  await fs.mkdir(path.join(PUBLIC_DIR, 'audio', 'es'), { recursive: true });

  // Deduplicate identical (voice + rate + pitch + cleaned text) so identical lines share one MP3
  interface Job {
    dedupKey: string;
    primaryId: string;
    relSrc: string;
    diskPath: string;
    text: string;
    spec: VoiceSpec;
    clipIds: string[];
  }

  const jobsByKey = new Map<string, Job>();

  for (const [clipId, clip] of entries) {
    const spec = selectVoice(clipId, clip);
    const cleanText = sanitizeTextForSpeech(clip.fallbackText || '', spec.subdir === 'es');
    if (!cleanText) continue;

    const dedupKey = `${spec.voice}|${spec.rate}|${spec.pitch}|${cleanText.toLowerCase()}`;
    const existingJob = jobsByKey.get(dedupKey);
    if (existingJob) {
      existingJob.clipIds.push(clipId);
      continue;
    }

    const existingSrc = clip.src && clip.src.trim() ? clip.src.trim() : '';
    const relSrc = existingSrc
      ? existingSrc.startsWith('./')
        ? existingSrc
        : `./${existingSrc.replace(/^\/+/, '')}`
      : `./audio/${spec.subdir}/${safeFileName(clipId)}.mp3`;
    const diskPath = path.join(PUBLIC_DIR, relSrc.replace(/^\.?\//, ''));

    jobsByKey.set(dedupKey, {
      dedupKey,
      primaryId: clipId,
      relSrc,
      diskPath,
      text: cleanText,
      spec,
      clipIds: [clipId],
    });
  }

  const allJobs = [...jobsByKey.values()];
  const toGenerate: Job[] = [];

  for (const job of allJobs) {
    let exists = false;
    if (!FORCE_ALL) {
      try {
        const st = await fs.stat(job.diskPath);
        exists = st.size > 256;
      } catch {
        exists = false;
      }
    }
    if (!exists) {
      toGenerate.push(job);
    }
  }

  const totalRemaining = toGenerate.length;
  const batchJobs = BATCH_LIMIT > 0 ? toGenerate.slice(0, BATCH_LIMIT) : toGenerate;

  console.log(
    `Total manifest clips: ${entries.length} | Unique MP3s: ${allJobs.length} | Remaining: ${totalRemaining} | Running batch: ${batchJobs.length}`,
  );

  let completed = 0;
  const failed: Array<{ id: string; error: string }> = [];
  let cursor = 0;

  async function worker(): Promise<void> {
    while (true) {
      const idx = cursor++;
      if (idx >= batchJobs.length) return;
      const job = batchJobs[idx];
      try {
        const mp3 = await synthesizeMp3(job.text, job.spec);
        await fs.mkdir(path.dirname(job.diskPath), { recursive: true });
        await fs.writeFile(job.diskPath, mp3);
        completed += 1;
        if (completed % 100 === 0 || completed === batchJobs.length) {
          console.log(`Progress: ${completed}/${batchJobs.length} generated (failed: ${failed.length})`);
        }
      } catch (err) {
        failed.push({
          id: job.primaryId,
          error: err instanceof Error ? err.message : String(err),
        });
      }
    }
  }

  await Promise.all(Array.from({ length: CONCURRENCY }, () => worker()));

  // Update manifest.json with verified disk paths
  let linkedClips = 0;
  let missingAfter = 0;
  for (const job of allJobs) {
    let fileReady = false;
    try {
      const st = await fs.stat(job.diskPath);
      fileReady = st.size > 256;
    } catch {
      fileReady = false;
    }

    for (const clipId of job.clipIds) {
      const clip = manifest.clips[clipId];
      if (!clip) continue;
      if (fileReady) {
        clip.src = job.relSrc;
        delete clip.pendingMp3;
        linkedClips += 1;
      } else {
        missingAfter += 1;
      }
    }
  }

  manifest.version = `2026.12.04-mp3-v3`;
  await fs.writeFile(MANIFEST_PATH, JSON.stringify(manifest, null, 2) + '\n', 'utf8');

  console.log(
    JSON.stringify(
      {
        totalClips: entries.length,
        uniqueAudioFiles: allJobs.length,
        generatedNow: completed,
        linkedClips,
        missingAfter,
        failedCount: failed.length,
        failedSample: failed.slice(0, 10),
      },
      null,
      2,
    ),
  );

  if (failed.length > 0) {
    process.exitCode = 1;
  }
}

void main();

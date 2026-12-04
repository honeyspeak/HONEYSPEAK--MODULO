import 'dotenv/config';
import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';
import express from 'express';
import { GoogleGenAI } from '@google/genai';

type VoiceProgram = 'honeybees' | 'explorers' | 'royals';
type VoiceTone = 'prompt' | 'feedback' | 'celebrate' | 'retry' | 'instruction';

const PORT = Number(process.env.PORT) || 3000;
const IS_PROD = process.env.NODE_ENV === 'production';
const TTS_MODEL = 'gemini-3.8-flash-lite-tts';
const TTS_CACHE_DIR = path.resolve(process.cwd(), '.cache', 'tts');
const MAX_CONCURRENT_TTS = 3;

// speechMetadata and speechConfig require apiVersion "v1beta" with @google/genai >= 3.0.0.
const ttsAi = process.env.GEMINI_API_KEY
  ? new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY,
      apiVersion: 'v1beta',
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    })
  : null;

const inFlightRequests = new Map<string, Promise<Buffer>>();
let activeCalls = 0;
const waitQueue: Array<() => void> = [];

async function withConcurrencySlot<T>(task: () => Promise<T>): Promise<T> {
  if (activeCalls >= MAX_CONCURRENT_TTS) {
    await new Promise<void>((resolve) => waitQueue.push(resolve));
  }
  activeCalls += 1;
  try {
    return await task();
  } finally {
    activeCalls -= 1;
    const next = waitQueue.shift();
    if (next) next();
  }
}

function sanitizeTextForSpeech(raw: string, lang: 'en' | 'es'): string {
  let cleaned = raw
    // Remove emojis and dingbat symbols that TTS reads awkwardly
    .replace(/[\p{Extended_Pictographic}\u2600-\u27BF\uFE0F]/gu, ' ')
    // Turn parenthetical alternative hints like "(or No, I don't.)" into smooth speech
    .replace(/\(([^)]+)\)/g, ', $1')
    // Turn slash options like "Yes, I'd love to! / Sure!" into natural conjunctions
    .replace(/\s*\/\s*/g, lang === 'es' ? ', o ' : ', or ')
    // Replace middots and em-dashes with natural breath pauses
    .replace(/\s*[·•|]\s*/g, ', ')
    .replace(/\s*—\s*/g, ', ')
    // Collapse whitespace
    .replace(/\s+/g, ' ')
    .trim();

  // Keep length bounded for safe low-latency synthesis
  if (cleaned.length > 520) {
    cleaned = cleaned.slice(0, 520).trim();
  }
  return cleaned;
}

function selectVoiceProfile(
  lang: 'en' | 'es',
  program: VoiceProgram,
  tone: VoiceTone,
): { voiceName: string; style: string } {
  const toneNuance =
    tone === 'celebrate'
      ? 'with joyful, celebratory warmth and sparkling enthusiasm'
      : tone === 'retry'
        ? 'with gentle, patient, encouraging warmth'
        : tone === 'feedback'
          ? 'with proud, warm, encouraging praise'
          : 'with clear, expressive, inviting intonation';

  if (lang === 'es') {
    return {
      voiceName: 'Kore',
      style: `Warm, friendly Latin American Mexican Spanish children's teacher speaking clearly and naturally ${toneNuance}.`,
    };
  }

  if (program === 'royals') {
    return {
      voiceName: 'Kore',
      style: `Natural, articulate, friendly modern American English mentor for preteens aged 10 to 13, conversational pace, crisp pronunciation, zero baby-talk, ${toneNuance}.`,
    };
  }

  if (program === 'explorers') {
    return {
      voiceName: 'Puck',
      style: `Upbeat, energetic, friendly American English adventure guide for kids aged 7 to 9, crisp articulation and clear natural rhythm, ${toneNuance}.`,
    };
  }

  // Default: HoneyBees (4–7 years)
  return {
    voiceName: 'Zephyr',
    style: `Warm, cheerful, playful American English children's teacher for ages 4 to 7, slightly slower crystal-clear pronunciation of every word and chunk, ${toneNuance}.`,
  };
}

function buildCacheKey(voiceName: string, style: string, lang: 'en' | 'es', text: string): string {
  return crypto
    .createHash('sha256')
    .update(`v2|${TTS_MODEL}|${voiceName}|${style}|${lang}|${text}`)
    .digest('hex')
    .slice(0, 32);
}

async function generateStudioWav(
  text: string,
  lang: 'en' | 'es',
  program: VoiceProgram,
  tone: VoiceTone,
): Promise<{ buffer: Buffer; cacheHit: boolean }> {
  const { voiceName, style } = selectVoiceProfile(lang, program, tone);
  const cacheKey = buildCacheKey(voiceName, style, lang, text);
  const cachePath = path.join(TTS_CACHE_DIR, `${cacheKey}.wav`);

  // 1. Check persistent disk cache
  try {
    const existing = await fs.readFile(cachePath);
    if (existing.byteLength > 128) {
      return { buffer: existing, cacheHit: true };
    }
  } catch {
    // Cache miss — continue to synthesis
  }

  // 2. Deduplicate concurrent requests for identical clip
  const activePromise = inFlightRequests.get(cacheKey);
  if (activePromise) {
    const buffer = await activePromise;
    return { buffer, cacheHit: false };
  }

  if (!ttsAi) {
    throw new Error('GEMINI_API_KEY is not configured on the server.');
  }

  const synthPromise = withConcurrencySlot(async () => {
    let lastError: unknown = null;

    for (let attempt = 0; attempt < 3; attempt += 1) {
      try {
        const response = await ttsAi.models.generateContent({
          model: TTS_MODEL,
          contents: [
            {
              role: 'user',
              parts: [
                {
                  text,
                  speechMetadata: {
                    style,
                  },
                },
              ],
            },
          ],
          config: {
            responseModalities: ['AUDIO'],
            speechConfig: {
              voiceConfig: {
                prebuiltVoiceConfig: { voiceName },
              },
            },
          },
        });

        const base64Audio =
          response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
        if (!base64Audio) {
          throw new Error('Gemini TTS returned no audio payload.');
        }

        // Unary Gemini 3.8 TTS returns a complete 24kHz mono 16-bit WAV file.
        const wavBuffer = Buffer.from(base64Audio, 'base64');
        if (wavBuffer.byteLength < 128) {
          throw new Error('Gemini TTS returned an unexpectedly small audio clip.');
        }

        // Save to disk cache atomically
        await fs.mkdir(TTS_CACHE_DIR, { recursive: true });
        const tmpPath = `${cachePath}.${process.pid}.${Date.now()}.tmp`;
        await fs.writeFile(tmpPath, wavBuffer);
        await fs.rename(tmpPath, cachePath);

        return wavBuffer;
      } catch (err) {
        lastError = err;
        const status =
          typeof err === 'object' && err !== null && 'status' in err
            ? Number((err as { status?: number }).status)
            : 0;
        const isTransient = status === 429 || status >= 500 || status === 0;
        if (!isTransient || attempt === 2) {
          throw err;
        }
        await new Promise((resolve) => setTimeout(resolve, 450 * (attempt + 1)));
      }
    }

    throw lastError instanceof Error ? lastError : new Error('TTS generation failed.');
  });

  inFlightRequests.set(cacheKey, synthPromise);
  try {
    const buffer = await synthPromise;
    return { buffer, cacheHit: false };
  } finally {
    inFlightRequests.delete(cacheKey);
  }
}

async function startServer(): Promise<void> {
  const app = express();
  app.use(express.json({ limit: '64kb' }));

  app.get('/api/tts/health', async (_req, res) => {
    let cachedCount = 0;
    try {
      const files = await fs.readdir(TTS_CACHE_DIR);
      cachedCount = files.filter((f) => f.endsWith('.wav')).length;
    } catch {
      cachedCount = 0;
    }
    res.json({
      ready: Boolean(ttsAi),
      model: TTS_MODEL,
      cachedClips: cachedCount,
    });
  });

  app.post('/api/tts', async (req, res) => {
    try {
      const body = (req.body ?? {}) as {
        text?: unknown;
        lang?: unknown;
        program?: unknown;
        tone?: unknown;
      };

      const rawText = typeof body.text === 'string' ? body.text : '';
      const lang: 'en' | 'es' = body.lang === 'es' ? 'es' : 'en';
      const program: VoiceProgram =
        body.program === 'explorers' || body.program === 'royals'
          ? body.program
          : 'honeybees';
      const tone: VoiceTone =
        body.tone === 'feedback' ||
        body.tone === 'celebrate' ||
        body.tone === 'retry' ||
        body.tone === 'instruction'
          ? body.tone
          : 'prompt';

      const cleanText = sanitizeTextForSpeech(rawText, lang);
      if (!cleanText) {
        res.status(400).json({ error: 'Missing text to synthesize.' });
        return;
      }

      if (!ttsAi) {
        res.status(503).json({ error: 'Studio TTS is not configured on this server.' });
        return;
      }

      const { buffer, cacheHit } = await generateStudioWav(cleanText, lang, program, tone);
      res.setHeader('Content-Type', 'audio/wav');
      res.setHeader('Content-Length', String(buffer.byteLength));
      res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
      res.setHeader('X-TTS-Cache', cacheHit ? 'HIT' : 'MISS');
      res.setHeader('X-TTS-Model', TTS_MODEL);
      res.status(200).send(buffer);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'TTS generation failed.';
      const status =
        typeof err === 'object' && err !== null && 'status' in err
          ? Number((err as { status?: number }).status)
          : 500;
      const httpStatus = status >= 400 && status < 600 ? status : 500;
      console.error('[TTS Error]', message);
      res.status(httpStatus).json({ error: message });
    }
  });

  if (!IS_PROD) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (req, res, next) => {
      if (req.path.startsWith('/api/')) {
        next();
        return;
      }
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`HoneySpeak server listening on http://0.0.0.0:${PORT} (TTS: ${ttsAi ? TTS_MODEL : 'disabled'})`);
  });
}

void startServer();

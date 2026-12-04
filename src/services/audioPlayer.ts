import type { AudioManifest, Lesson, VoiceMode } from '../types/curriculum';

export interface VoicePlaybackReport {
  played: boolean;
  mode: VoiceMode;
  offlineVoiceName?: string;
}

export type VoiceProgram = 'honeybees' | 'explorers' | 'royals';
type VoiceTone = 'prompt' | 'feedback' | 'celebrate' | 'retry' | 'instruction';

const STUDIO_DB_NAME = 'honeyspeak-studio-audio-v2';
const STUDIO_STORE_NAME = 'clips';

function sanitizeTextForSpeech(raw: string, lang: 'en' | 'es'): string {
  return raw
    .replace(/[\p{Extended_Pictographic}\u2600-\u27BF\uFE0F]/gu, ' ')
    .replace(/\(([^)]+)\)/g, ', $1')
    .replace(/\s*\/\s*/g, lang === 'es' ? ', o ' : ', or ')
    .replace(/\s*[·•|]\s*/g, ', ')
    .replace(/\s*—\s*/g, ', ')
    .replace(/\s+/g, ' ')
    .trim();
}

function inferProgramFromAudioId(audioId: string | undefined, fallback: VoiceProgram): VoiceProgram {
  if (!audioId) return fallback;
  const lower = audioId.toLowerCase();
  if (/^(proy_|roy_|royals_)/.test(lower)) return 'royals';
  if (/^(pexp_|exp_|explorers_)/.test(lower)) return 'explorers';
  if (/^(phb_|hb_|honeybees_)/.test(lower)) return 'honeybees';
  return fallback;
}

function inferToneFromAudioId(audioId: string | undefined, lang: 'en' | 'es'): VoiceTone {
  if (lang === 'es') return 'instruction';
  if (!audioId) return 'prompt';
  const lower = audioId.toLowerCase();
  if (/(complete|done|celebrat)/.test(lower)) return 'celebrate';
  if (/(retry|_no$|_wrong|gentle)/.test(lower)) return 'retry';
  if (/(_ok$|_fb|^fb_|success|positive|awesome|great|yummy|wonderful)/.test(lower)) return 'feedback';
  return 'prompt';
}

/**
 * Plays HoneySpeak™ voice prompts across every level and modality using:
 * 1. Studio Neural Voice via server-side Gemini 3.8 TTS (/api/tts) with persistent IndexedDB + Web Audio caching
 * 2. Prerecorded MP3 files listed in public/audio/manifest.json (instant offline fallback)
 * 3. Enhanced local device TTS with curated natural voices (offline safety net)
 * 4. Gentle Web Audio chimes for tactile audio cues
 */
class HoneyAudioPlayer {
  private manifest: AudioManifest | null = null;
  private failedMp3Urls = new Set<string>();
  private decodedBufferCache = new Map<string, AudioBuffer>();
  private inFlightStudioFetches = new Map<string, Promise<ArrayBuffer | null>>();
  private activeBufferSource: AudioBufferSourceNode | null = null;
  private fallbackAudioEl: HTMLAudioElement | null = null;
  private audioCtx: AudioContext | null = null;
  private cachedOfflineEnglishVoice: SpeechSynthesisVoice | null = null;
  private cachedOfflineSpanishVoice: SpeechSynthesisVoice | null = null;
  private voicesChecked = false;
  private playbackToken = 0;
  private activeProgram: VoiceProgram = 'honeybees';
  private studioUnavailableUntil = 0;
  private studioDbPromise: Promise<IDBDatabase | null> | null = null;
  private preloadToken = 0;
  private legacyCachePurged = false;

  setVoiceProfile(program: VoiceProgram): void {
    this.activeProgram = program;
  }

  private resolveVersionedSrc(src: string, version?: string): string {
    if (!version) return src;
    const sep = src.includes('?') ? '&' : '?';
    return `${src}${sep}v=${encodeURIComponent(version)}`;
  }

  private openStudioDb(): Promise<IDBDatabase | null> {
    if (typeof window === 'undefined' || !('indexedDB' in window)) {
      return Promise.resolve(null);
    }
    if (!this.studioDbPromise) {
      this.studioDbPromise = new Promise((resolve) => {
        try {
          const req = window.indexedDB.open(STUDIO_DB_NAME, 1);
          req.onupgradeneeded = () => {
            const db = req.result;
            if (!db.objectStoreNames.contains(STUDIO_STORE_NAME)) {
              db.createObjectStore(STUDIO_STORE_NAME);
            }
          };
          req.onsuccess = () => resolve(req.result);
          req.onerror = () => resolve(null);
        } catch {
          resolve(null);
        }
      });
    }
    return this.studioDbPromise;
  }

  private async readFromStudioDb(key: string): Promise<ArrayBuffer | null> {
    const db = await this.openStudioDb();
    if (!db) return null;
    return new Promise((resolve) => {
      try {
        const tx = db.transaction(STUDIO_STORE_NAME, 'readonly');
        const req = tx.objectStore(STUDIO_STORE_NAME).get(key);
        req.onsuccess = () => {
          const val = req.result;
          resolve(val instanceof ArrayBuffer && val.byteLength > 128 ? val : null);
        };
        req.onerror = () => resolve(null);
      } catch {
        resolve(null);
      }
    });
  }

  private async writeToStudioDb(key: string, buffer: ArrayBuffer): Promise<void> {
    const db = await this.openStudioDb();
    if (!db) return;
    await new Promise<void>((resolve) => {
      try {
        const tx = db.transaction(STUDIO_STORE_NAME, 'readwrite');
        tx.objectStore(STUDIO_STORE_NAME).put(buffer, key);
        tx.oncomplete = () => resolve();
        tx.onerror = () => resolve();
      } catch {
        resolve();
      }
    });
  }

  async loadManifest(): Promise<AudioManifest | null> {
    if (!this.legacyCachePurged && typeof window !== 'undefined' && 'caches' in window) {
      this.legacyCachePurged = true;
      void window.caches.delete('honeyspeak-audio-cache').catch(() => {});
      void window.caches.delete('honeyspeak-curriculum-cache').catch(() => {});
    }
    if (this.manifest) return this.manifest;
    try {
      const response = await fetch(`./audio/manifest.json?t=${Date.now()}`, { cache: 'no-store' });
      if (!response.ok) return null;
      this.manifest = (await response.json()) as AudioManifest;
      return this.manifest;
    } catch {
      return null;
    }
  }

  /**
   * Unlocks Web Audio on the first user tap so Studio WAV, MP3 clips, and chimes
   * play reliably on iOS Safari and Android Chrome.
   */
  unlock(): void {
    const ctx = this.getAudioContext();
    if (ctx && ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    if (!this.fallbackAudioEl && typeof Audio !== 'undefined') {
      this.fallbackAudioEl = new Audio();
      this.fallbackAudioEl.preload = 'auto';
    }
  }

  /**
   * Finds the most natural built-in browser English voice as an offline fallback.
   */
  getOfflineEnglishVoice(): SpeechSynthesisVoice | null {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      return null;
    }
    const voices = window.speechSynthesis.getVoices();
    if (voices.length === 0 && !this.voicesChecked) {
      return null;
    }
    this.voicesChecked = true;

    const allEnglish = voices.filter((v) => v.lang.toLowerCase().startsWith('en'));
    if (allEnglish.length === 0) {
      this.cachedOfflineEnglishVoice = null;
      return null;
    }

    const scoreVoice = (v: SpeechSynthesisVoice): number => {
      const name = v.name.toLowerCase();
      const lang = v.lang.toLowerCase();
      let score = 0;
      if (lang === 'en-us') score += 30;
      else if (lang.startsWith('en-us')) score += 20;
      if (/natural|neural|enhanced|premium|siri/i.test(name)) score += 60;
      if (/google us english|aria|jenny|ava|samantha|allison|emma|olivia|sonia/i.test(name)) score += 45;
      if (/karen|moira|tessa|zira/i.test(name)) score += 20;
      if (/espeak|compact|eloquence|albert|bad news|bells|boing|bubbles|cellos|trinoids|whisper|zarvox/i.test(name)) {
        score -= 100;
      }
      if (v.localService) score += 8;
      return score;
    };

    const ranked = [...allEnglish].sort((a, b) => scoreVoice(b) - scoreVoice(a));
    this.cachedOfflineEnglishVoice = ranked[0] || null;
    return this.cachedOfflineEnglishVoice;
  }

  /**
   * Finds the most natural Latin American / Mexican Spanish voice available on the device.
   */
  getOfflineSpanishVoice(): SpeechSynthesisVoice | null {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      return null;
    }
    const voices = window.speechSynthesis.getVoices();
    if (voices.length === 0 && !this.voicesChecked) {
      return null;
    }
    this.voicesChecked = true;

    const allSpanish = voices.filter((v) => v.lang.toLowerCase().startsWith('es'));
    if (allSpanish.length === 0) {
      this.cachedOfflineSpanishVoice = null;
      return null;
    }

    const scoreVoice = (v: SpeechSynthesisVoice): number => {
      const name = v.name.toLowerCase();
      const lang = v.lang.toLowerCase();
      let score = 0;
      if (/es-mx|es-us|es-419/.test(lang)) score += 35;
      else if (/es-co|es-ar|es-cl/.test(lang)) score += 20;
      if (/natural|neural|enhanced|premium|siri/i.test(name)) score += 60;
      if (/paulina|dalia|sabina|angelica|jimena|sofia|google español de estados unidos/i.test(name)) score += 45;
      if (/monica|lucia|elena|google español/i.test(name)) score += 20;
      if (/espeak|compact|eloquence/i.test(name)) score -= 100;
      if (v.localService) score += 8;
      return score;
    };

    const ranked = [...allSpanish].sort((a, b) => scoreVoice(b) - scoreVoice(a));
    this.cachedOfflineSpanishVoice = ranked[0] || null;
    return this.cachedOfflineSpanishVoice;
  }

  initVoiceDetection(onVoiceUpdated?: (voiceName: string | null) => void): void {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    const check = () => {
      const voice = this.getOfflineEnglishVoice();
      this.getOfflineSpanishVoice();
      onVoiceUpdated?.(voice ? `${voice.name} (${voice.lang})` : null);
    };
    check();
    window.speechSynthesis.addEventListener?.('voiceschanged', check);
  }

  stop(): void {
    this.playbackToken += 1;
    if (this.activeBufferSource) {
      try {
        this.activeBufferSource.onended = null;
        this.activeBufferSource.stop();
        this.activeBufferSource.disconnect();
      } catch {
        // ignore already-stopped node
      }
      this.activeBufferSource = null;
    }
    if (this.fallbackAudioEl) {
      this.fallbackAudioEl.pause();
      this.fallbackAudioEl.currentTime = 0;
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
  }

  private getAudioContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.audioCtx) {
      const AudioCtxCtor =
        window.AudioContext ||
        (window as Window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtxCtor) return null;
      this.audioCtx = new AudioCtxCtor();
    }
    if (this.audioCtx.state === 'suspended') {
      this.audioCtx.resume().catch(() => {});
    }
    return this.audioCtx;
  }

  private waitWithToken(ms: number, token: number): Promise<boolean> {
    return new Promise((resolve) => {
      window.setTimeout(() => {
        resolve(token === this.playbackToken);
      }, ms);
    });
  }

  private async playArrayBuffer(
    cacheKey: string,
    arrayBuffer: ArrayBuffer,
    token: number,
  ): Promise<boolean> {
    if (token !== this.playbackToken) return true;

    const ctx = this.getAudioContext();
    if (ctx) {
      try {
        let decoded = this.decodedBufferCache.get(cacheKey);
        if (!decoded) {
          decoded = await ctx.decodeAudioData(arrayBuffer.slice(0));
          this.decodedBufferCache.set(cacheKey, decoded);
        }
        if (token !== this.playbackToken) return true;
        if (ctx.state === 'suspended') {
          await ctx.resume();
        }
        return await new Promise<boolean>((resolve) => {
          const source = ctx.createBufferSource();
          source.buffer = decoded!;
          source.connect(ctx.destination);
          this.activeBufferSource = source;
          source.onended = () => {
            if (this.activeBufferSource === source) {
              this.activeBufferSource = null;
            }
            resolve(true);
          };
          source.start(0);
        });
      } catch {
        // Fall through to HTMLAudioElement blob playback
      }
    }

    // Fallback via Blob URL on <audio>
    return new Promise<boolean>((resolve) => {
      if (token !== this.playbackToken) {
        resolve(true);
        return;
      }
      try {
        const blob = new Blob([arrayBuffer], { type: 'audio/wav' });
        const url = URL.createObjectURL(blob);
        const audio = this.fallbackAudioEl || new Audio();
        this.fallbackAudioEl = audio;
        audio.src = url;
        const cleanup = () => URL.revokeObjectURL(url);
        audio.onended = () => {
          cleanup();
          resolve(true);
        };
        audio.onerror = () => {
          cleanup();
          resolve(false);
        };
        audio.play().catch(() => {
          cleanup();
          resolve(false);
        });
      } catch {
        resolve(false);
      }
    });
  }

  private buildStudioKey(
    text: string,
    lang: 'en' | 'es',
    program: VoiceProgram,
    tone: VoiceTone,
  ): string {
    return `studio:v2:${program}:${lang}:${tone}:${text}`;
  }

  private async fetchStudioWavBuffer(
    rawText: string,
    lang: 'en' | 'es',
    program: VoiceProgram,
    tone: VoiceTone,
  ): Promise<{ cacheKey: string; buffer: ArrayBuffer } | null> {
    const cleanText = sanitizeTextForSpeech(rawText, lang);
    if (!cleanText) return null;

    const cacheKey = this.buildStudioKey(cleanText, lang, program, tone);

    // 1. Check in-memory decoded cache (instant)
    if (this.decodedBufferCache.has(cacheKey)) {
      return { cacheKey, buffer: new ArrayBuffer(0) };
    }

    // 2. Check persistent IndexedDB cache (works offline too!)
    const idbCached = await this.readFromStudioDb(cacheKey);
    if (idbCached) {
      return { cacheKey, buffer: idbCached };
    }

    // 3. Respect short cooldown if backend TTS was unavailable
    if (Date.now() < this.studioUnavailableUntil) {
      return null;
    }

    // 4. Deduplicate concurrent network calls
    let pending = this.inFlightStudioFetches.get(cacheKey);
    if (!pending) {
      pending = (async () => {
        const controller = new AbortController();
        const timeoutId = window.setTimeout(() => controller.abort(), 9000);
        try {
          const res = await fetch('/api/tts', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              text: cleanText,
              lang,
              program,
              tone,
            }),
            signal: controller.signal,
          });
          const contentType = (res.headers.get('content-type') || '').toLowerCase();
          if (!res.ok || !contentType.includes('audio')) {
            // Only back off on missing route / disabled server / server error
            if (res.status === 404 || res.status === 503 || res.status === 502) {
              this.studioUnavailableUntil = Date.now() + 20000;
            }
            return null;
          }
          const arrayBuffer = await res.arrayBuffer();
          if (arrayBuffer.byteLength < 128) return null;
          void this.writeToStudioDb(cacheKey, arrayBuffer.slice(0));
          return arrayBuffer;
        } catch {
          // Network offline or timeout — short backoff
          this.studioUnavailableUntil = Date.now() + 12000;
          return null;
        } finally {
          window.clearTimeout(timeoutId);
        }
      })();
      this.inFlightStudioFetches.set(cacheKey, pending);
    }

    try {
      const arrayBuffer = await pending;
      if (!arrayBuffer) return null;
      return { cacheKey, buffer: arrayBuffer };
    } finally {
      this.inFlightStudioFetches.delete(cacheKey);
    }
  }

  private async playStudioTts(
    text: string,
    lang: 'en' | 'es',
    program: VoiceProgram,
    tone: VoiceTone,
    token: number,
  ): Promise<boolean> {
    const fetched = await this.fetchStudioWavBuffer(text, lang, program, tone);
    if (!fetched) return false;
    if (token !== this.playbackToken) return true;

    // If already decoded in memory, play directly from AudioBuffer
    const decoded = this.decodedBufferCache.get(fetched.cacheKey);
    if (decoded) {
      const ctx = this.getAudioContext();
      if (ctx) {
        if (ctx.state === 'suspended') {
          await ctx.resume().catch(() => {});
        }
        return await new Promise<boolean>((resolve) => {
          const source = ctx.createBufferSource();
          source.buffer = decoded;
          source.connect(ctx.destination);
          this.activeBufferSource = source;
          source.onended = () => {
            if (this.activeBufferSource === source) {
              this.activeBufferSource = null;
            }
            resolve(true);
          };
          source.start(0);
        });
      }
    }

    return this.playArrayBuffer(fetched.cacheKey, fetched.buffer, token);
  }

  /**
   * Silently warms up static MP3s for the active lesson into Web Audio memory
   * (zero API calls, zero quota cost, works 100% offline & on static hosting).
   */
  preloadLesson(lesson: Lesson | null, program?: VoiceProgram): void {
    if (!lesson || typeof window === 'undefined') return;
    if (program) this.activeProgram = program;
    const myToken = ++this.preloadToken;

    const audioIds: string[] = [];
    const seen = new Set<string>();
    const enqueue = (audioId?: string) => {
      if (!audioId || seen.has(audioId)) return;
      seen.add(audioId);
      audioIds.push(audioId);
    };

    enqueue(lesson.welcomeAudioId);
    if (lesson.listenMatch) {
      enqueue(lesson.listenMatch.promptAudioId);
      lesson.listenMatch.items.slice(0, 7).forEach((item) => enqueue(item.audioId));
    }
    if (lesson.helpBennyGame) {
      enqueue(lesson.helpBennyGame.promptAudioId);
      lesson.helpBennyGame.rounds.slice(0, 3).forEach((r) => enqueue(r.bennyPromptAudioId));
    }
    if (lesson.yesNoGame) {
      enqueue(lesson.yesNoGame.promptAudioId);
      lesson.yesNoGame.rounds.slice(0, 4).forEach((r) => enqueue(r.audioId));
    }
    if (lesson.magicBoxGame) {
      enqueue(lesson.magicBoxGame.promptAudioId);
      lesson.magicBoxGame.items.slice(0, 3).forEach((item) => enqueue(item.clueAudioId));
    }
    lesson.questions.slice(0, 3).forEach((q) => enqueue(q.promptAudioId));

    void (async () => {
      const manifest = await this.loadManifest();
      if (!manifest || myToken !== this.preloadToken) return;
      const ctx = this.getAudioContext();
      for (const audioId of audioIds) {
        if (myToken !== this.preloadToken) return;
        const clip = manifest.clips?.[audioId];
        if (!clip?.src) continue;
        const src = this.resolveVersionedSrc(clip.src, manifest.version);
        if (this.decodedBufferCache.has(src) || this.failedMp3Urls.has(src)) continue;
        try {
          const res = await fetch(src);
          const contentType = (res.headers.get('content-type') || '').toLowerCase();
          if (!res.ok || contentType.includes('text/html')) continue;
          const arr = await res.arrayBuffer();
          if (arr.byteLength > 128 && ctx) {
            const decoded = await ctx.decodeAudioData(arr.slice(0));
            this.decodedBufferCache.set(src, decoded);
          }
        } catch {
          // Ignore prefetch errors silently
        }
      }
    })();
  }

  private async playMp3ViaWebAudio(src: string, token: number): Promise<boolean> {
    if (this.failedMp3Urls.has(src)) return false;

    const ctx = this.getAudioContext();
    if (!ctx) return this.playMp3ViaElement(src, token);

    try {
      let buffer = this.decodedBufferCache.get(src);
      if (!buffer) {
        let res = await fetch(src);
        let contentType = (res.headers.get('content-type') || '').toLowerCase();
        if (!res.ok || contentType.includes('text/html')) {
          const bustSep = src.includes('?') ? '&' : '?';
          res = await fetch(`${src}${bustSep}cb=${Date.now()}`, { cache: 'reload' });
          contentType = (res.headers.get('content-type') || '').toLowerCase();
        }
        if (!res.ok || contentType.includes('text/html')) {
          this.failedMp3Urls.add(src);
          return false;
        }
        const arrayBuffer = await res.arrayBuffer();
        if (arrayBuffer.byteLength < 128) {
          this.failedMp3Urls.add(src);
          return false;
        }
        buffer = await ctx.decodeAudioData(arrayBuffer.slice(0));
        this.decodedBufferCache.set(src, buffer);
      }

      if (token !== this.playbackToken) return true;
      if (ctx.state === 'suspended') {
        await ctx.resume();
      }

      return await new Promise<boolean>((resolve) => {
        const source = ctx.createBufferSource();
        source.buffer = buffer!;
        source.connect(ctx.destination);
        this.activeBufferSource = source;
        source.onended = () => {
          if (this.activeBufferSource === source) {
            this.activeBufferSource = null;
          }
          resolve(true);
        };
        source.start(0);
      });
    } catch {
      return this.playMp3ViaElement(src, token);
    }
  }

  private playMp3ViaElement(src: string, token: number): Promise<boolean> {
    if (this.failedMp3Urls.has(src)) return Promise.resolve(false);
    return new Promise((resolve) => {
      if (token !== this.playbackToken) {
        resolve(true);
        return;
      }
      const audio = this.fallbackAudioEl || new Audio();
      this.fallbackAudioEl = audio;
      audio.src = src;

      audio.onended = () => resolve(true);
      audio.onerror = () => {
        this.failedMp3Urls.add(src);
        resolve(false);
      };
      audio.play().catch(() => resolve(false));
    });
  }

  private speakOfflineTts(
    rawText: string,
    lang: 'en' | 'es' = 'en',
    token?: number,
  ): Promise<{ played: boolean; voiceName?: string }> {
    const text = sanitizeTextForSpeech(rawText, lang);
    return new Promise((resolve) => {
      if (!text || typeof window === 'undefined' || !('speechSynthesis' in window)) {
        resolve({ played: false });
        return;
      }
      if (token !== undefined && token !== this.playbackToken) {
        resolve({ played: false });
        return;
      }

      const selectedVoice =
        lang === 'es'
          ? this.cachedOfflineSpanishVoice || this.getOfflineSpanishVoice()
          : this.cachedOfflineEnglishVoice || this.getOfflineEnglishVoice();

      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      if (selectedVoice) {
        utterance.voice = selectedVoice;
        utterance.lang = selectedVoice.lang || (lang === 'es' ? 'es-MX' : 'en-US');
      } else {
        utterance.lang = lang === 'es' ? 'es-MX' : 'en-US';
      }
      utterance.rate =
        lang === 'es'
          ? 0.96
          : this.activeProgram === 'royals'
            ? 0.98
            : this.activeProgram === 'explorers'
              ? 0.94
              : 0.9;
      utterance.pitch = lang === 'es' ? 1.03 : this.activeProgram === 'royals' ? 1.0 : 1.05;

      let settled = false;
      let timerId: number | null = null;
      const done = (played: boolean) => {
        if (settled) return;
        settled = true;
        if (timerId !== null) {
          window.clearTimeout(timerId);
          timerId = null;
        }
        resolve({
          played,
          voiceName: selectedVoice?.name || (lang === 'es' ? 'es-MX' : 'en-US'),
        });
      };

      utterance.onend = () => done(true);
      utterance.onerror = () => done(false);

      const timeoutMs = Math.min(11000, Math.max(4500, text.length * 105));
      timerId = window.setTimeout(() => done(true), timeoutMs);
      window.speechSynthesis.speak(utterance);
    });
  }

  /**
   * Speaks a fluent bilingual instruction: static pregenerated MP3 first (0ms, $0 cost),
   * falling back cleanly to Studio TTS or local device voice only when no MP3 exists.
   */
  async playBilingualInstruction(options: {
    enAudioId?: string;
    esAudioId?: string;
    enText: string;
    esText: string;
    pauseMs?: number;
  }): Promise<VoicePlaybackReport & { cancelled: boolean }> {
    this.stop();
    const token = this.playbackToken;
    const manifest = await this.loadManifest();
    let mode: VoiceMode = 'visual-only';
    let playedAny = false;

    // 1. English part (Static MP3 first -> Studio TTS fallback -> local voice)
    const cleanEn = options.enText.trim();
    if (cleanEn) {
      const enClip = options.enAudioId ? manifest?.clips?.[options.enAudioId] : undefined;
      let playedEn = false;

      if (enClip?.src) {
        const enSrc = this.resolveVersionedSrc(enClip.src, manifest?.version);
        playedEn = await this.playMp3ViaWebAudio(enSrc, token);
        if (playedEn) {
          mode = 'mp3';
          playedAny = true;
        }
      }

      if (!playedEn && token === this.playbackToken) {
        const enProgram = inferProgramFromAudioId(options.enAudioId, this.activeProgram);
        const enTone = inferToneFromAudioId(options.enAudioId, 'en');
        playedEn = await this.playStudioTts(cleanEn, 'en', enProgram, enTone, token);
        if (playedEn) {
          mode = 'studio-tts';
          playedAny = true;
        }
      }

      if (!playedEn && token === this.playbackToken) {
        const ttsEn = await this.speakOfflineTts(cleanEn, 'en', token);
        if (ttsEn.played) {
          mode = 'offline-tts';
          playedAny = true;
        }
      }
    }

    if (token !== this.playbackToken) {
      return { played: playedAny, mode, cancelled: true };
    }

    // 2. Brief natural pause between English and Spanish
    const stillActive = await this.waitWithToken(options.pauseMs ?? 220, token);
    if (!stillActive) {
      return { played: playedAny, mode, cancelled: true };
    }

    // 3. Spanish part (Static ES MP3 first -> Studio Spanish fallback -> local Spanish voice)
    const cleanEs = options.esText.trim();
    if (cleanEs) {
      const resolvedEsAudioId =
        options.esAudioId || (options.enAudioId ? `${options.enAudioId}_es` : undefined);
      const esClip = resolvedEsAudioId ? manifest?.clips?.[resolvedEsAudioId] : undefined;
      let playedEs = false;

      if (esClip?.src) {
        const esSrc = this.resolveVersionedSrc(esClip.src, manifest?.version);
        playedEs = await this.playMp3ViaWebAudio(esSrc, token);
        if (playedEs) {
          if (mode === 'visual-only') mode = 'mp3';
          playedAny = true;
        }
      }

      if (!playedEs && token === this.playbackToken) {
        const esProgram = inferProgramFromAudioId(resolvedEsAudioId, this.activeProgram);
        playedEs = await this.playStudioTts(cleanEs, 'es', esProgram, 'instruction', token);
        if (playedEs) {
          if (mode === 'visual-only') mode = 'studio-tts';
          playedAny = true;
        }
      }

      if (!playedEs && token === this.playbackToken) {
        const ttsEs = await this.speakOfflineTts(cleanEs, 'es', token);
        if (ttsEs.played) {
          if (mode === 'visual-only') mode = 'offline-tts';
          playedAny = true;
        }
      }
    }

    return {
      played: playedAny,
      mode,
      cancelled: token !== this.playbackToken,
    };
  }

  async playClip(audioId: string, fallbackText?: string): Promise<VoicePlaybackReport> {
    this.stop();
    const token = this.playbackToken;
    const manifest = await this.loadManifest();
    const clip = manifest?.clips?.[audioId];
    const lang: 'en' | 'es' =
      clip?.lang?.toLowerCase().startsWith('es') || /_es$/i.test(audioId) ? 'es' : 'en';
    const textToSpeak = fallbackText || clip?.fallbackText;

    // 1. Pregenerated Static MP3 FIRST (0ms, $0 API cost, 100% Vercel & offline compatible!)
    if (clip?.src) {
      const versionedSrc = this.resolveVersionedSrc(clip.src, manifest?.version);
      const playedMp3 = await this.playMp3ViaWebAudio(versionedSrc, token);
      if (playedMp3) {
        return { played: true, mode: 'mp3' };
      }
    }

    if (token !== this.playbackToken) {
      return { played: true, mode: 'mp3' };
    }

    // 2. Studio Neural Voice fallback (only for brand-new unsaved drafts without an MP3 yet)
    if (textToSpeak) {
      const program = inferProgramFromAudioId(audioId, this.activeProgram);
      const tone = inferToneFromAudioId(audioId, lang);
      const playedStudio = await this.playStudioTts(textToSpeak, lang, program, tone, token);
      if (playedStudio) {
        return { played: true, mode: 'studio-tts' };
      }
    }

    if (token !== this.playbackToken) {
      return { played: true, mode: 'studio-tts' };
    }

    // 3. Enhanced local offline TTS safety net
    if (textToSpeak) {
      const tts = await this.speakOfflineTts(textToSpeak, lang, token);
      if (tts.played) {
        return {
          played: true,
          mode: 'offline-tts',
          offlineVoiceName: tts.voiceName,
        };
      }
    }

    return { played: false, mode: 'visual-only' };
  }

  /**
   * Local synthesized Web Audio feedback chimes (gentle, pleasant, zero network calls).
   */
  playChime(kind: 'start' | 'stop' | 'success' | 'retry' | 'celebrate'): void {
    const ctx = this.getAudioContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const playTone = (freq: number, startOffset: number, duration: number, gainPeak = 0.09) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + startOffset);
      gain.gain.setValueAtTime(0.0001, now + startOffset);
      gain.gain.exponentialRampToValueAtTime(gainPeak, now + startOffset + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + startOffset + duration);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + startOffset);
      osc.stop(now + startOffset + duration + 0.02);
    };

    if (kind === 'start') {
      playTone(523.25, 0, 0.14, 0.08);
      playTone(659.25, 0.09, 0.18, 0.08);
    } else if (kind === 'stop') {
      playTone(587.33, 0, 0.12, 0.07);
      playTone(440, 0.08, 0.14, 0.06);
    } else if (kind === 'success') {
      playTone(523.25, 0, 0.14, 0.09);
      playTone(659.25, 0.1, 0.14, 0.09);
      playTone(783.99, 0.2, 0.24, 0.1);
    } else if (kind === 'retry') {
      playTone(440, 0, 0.16, 0.06);
      playTone(493.88, 0.14, 0.2, 0.06);
    } else if (kind === 'celebrate') {
      playTone(523.25, 0, 0.14, 0.09);
      playTone(659.25, 0.11, 0.14, 0.09);
      playTone(783.99, 0.22, 0.14, 0.09);
      playTone(1046.5, 0.34, 0.36, 0.11);
    }
  }
}

export const audioPlayer = new HoneyAudioPlayer();

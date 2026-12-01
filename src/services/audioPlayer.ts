import type { AudioManifest, VoiceMode } from '../types/curriculum';

export interface VoicePlaybackReport {
  played: boolean;
  mode: VoiceMode;
  offlineVoiceName?: string;
}

/**
 * Plays HoneyBot voice prompts using:
 * 1. Prerecorded MP3 files listed in public/audio/manifest.json (preferred)
 * 2. Local device offline TTS ONLY when an offline English voice (localService === true) exists
 * 3. Gentle Web Audio chimes for tactile audio cues (100% local, zero cloud calls)
 */
class HoneyAudioPlayer {
  private manifest: AudioManifest | null = null;
  private failedMp3Urls = new Set<string>();
  private decodedBufferCache = new Map<string, AudioBuffer>();
  private activeBufferSource: AudioBufferSourceNode | null = null;
  private fallbackAudioEl: HTMLAudioElement | null = null;
  private audioCtx: AudioContext | null = null;
  private cachedOfflineEnglishVoice: SpeechSynthesisVoice | null = null;
  private cachedOfflineSpanishVoice: SpeechSynthesisVoice | null = null;
  private voicesChecked = false;
  private playbackToken = 0;

  private legacyCachePurged = false;

  private resolveVersionedSrc(src: string, version?: string): string {
    if (!version) return src;
    const sep = src.includes('?') ? '&' : '?';
    return `${src}${sep}v=${encodeURIComponent(version)}`;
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
   * Unlocks Web Audio on the first user tap so MP3 clips and chimes play reliably
   * on iOS Safari and Android Chrome even after async local Whisper processing.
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
   * Finds the best built-in browser English voice, preferring natural offline voices first.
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
    const offlineEnglish = allEnglish.filter((v) => v.localService === true);
    const pool = offlineEnglish.length > 0 ? offlineEnglish : allEnglish;

    if (pool.length === 0) {
      this.cachedOfflineEnglishVoice = null;
      return null;
    }

    const preferred =
      pool.find((v) =>
        /samantha|ava|allison|karen|moira|aria|jenny|zira|google us english|en-us/i.test(
          `${v.name} ${v.lang}`,
        ),
      ) ||
      pool.find((v) => v.lang.toLowerCase() === 'en-us') ||
      pool[0];

    this.cachedOfflineEnglishVoice = preferred;
    return preferred;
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

    const offlineSpanish = allSpanish.filter((v) => v.localService === true);
    const pool = offlineSpanish.length > 0 ? offlineSpanish : allSpanish;

    const preferred =
      pool.find((v) =>
        /paulina|dalia|sabina|angelica|jimena|sofia|google español de estados unidos|es-mx/i.test(
          `${v.name} ${v.lang}`,
        ),
      ) ||
      pool.find((v) => /es-mx|es-us|es-419|es-co|es-ar/i.test(v.lang)) ||
      pool.find((v) => /monica|lucia|elena|google español/i.test(v.name)) ||
      pool[0];

    this.cachedOfflineSpanishVoice = preferred;
    return preferred;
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

  private async playMp3ViaWebAudio(src: string, token: number): Promise<boolean> {
    if (this.failedMp3Urls.has(src)) return false;

    const ctx = this.getAudioContext();
    if (!ctx) return this.playMp3ViaElement(src, token);

    try {
      let buffer = this.decodedBufferCache.get(src);
      if (!buffer) {
        let res = await fetch(src);
        let contentType = (res.headers.get('content-type') || '').toLowerCase();
        // Self-heal if a stale SW/browser cache returned index.html for a newly uploaded MP3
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
    text: string,
    lang: 'en' | 'es' = 'en',
    token?: number,
  ): Promise<{ played: boolean; voiceName?: string }> {
    return new Promise((resolve) => {
      if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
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
      // Natural warm child-friendly cadence tailored to each language
      utterance.rate = lang === 'es' ? 0.97 : 0.9;
      utterance.pitch = lang === 'es' ? 1.04 : 1.07;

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
   * Speaks a fluent bilingual instruction: English voice first, short natural breath pause,
   * then Latin American Spanish voice. Cancels cleanly if user taps any control mid-speech.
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

    // 1. English part (prefer prerecorded MP3 if present, otherwise natural EN voice)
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
    const stillActive = await this.waitWithToken(options.pauseMs ?? 240, token);
    if (!stillActive) {
      return { played: playedAny, mode, cancelled: true };
    }

    // 3. Spanish part (prefer prerecorded Spanish MP3 if present, otherwise native Spanish TTS)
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

    // 1. Try prerecorded MP3 first (decoded & cached via Web Audio for reliable mobile playback)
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

    // 2. Fallback strictly to offline local TTS voice (never remote/cloud TTS)
    const textToSpeak = fallbackText || clip?.fallbackText;
    if (textToSpeak) {
      const tts = await this.speakOfflineTts(textToSpeak, 'en', token);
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

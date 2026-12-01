export interface RecordedAudioResult {
  samples16kHz: Float32Array;
  durationSec: number;
  peakLevel: number;
  rmsLevel: number;
}

export type MicrophonePermissionState = 'unknown' | 'granted' | 'denied' | 'unsupported';

const TARGET_SAMPLE_RATE = 16000;

/**
 * Downsamples a mono Float32Array from sourceSampleRate to 16000 Hz locally in memory.
 * Using pure linear interpolation avoids codec decoding issues on iOS Safari / Android.
 */
function downsampleTo16kHz(input: Float32Array, sourceSampleRate: number): Float32Array {
  if (sourceSampleRate === TARGET_SAMPLE_RATE) {
    return input;
  }
  const ratio = sourceSampleRate / TARGET_SAMPLE_RATE;
  const targetLength = Math.max(1, Math.round(input.length / ratio));
  const result = new Float32Array(targetLength);

  for (let i = 0; i < targetLength; i++) {
    const srcIndex = i * ratio;
    const low = Math.floor(srcIndex);
    const high = Math.min(low + 1, input.length - 1);
    const weight = srcIndex - low;
    result[i] = input[low] * (1 - weight) + input[high] * weight;
  }
  return result;
}

function mergeChunks(chunks: Float32Array[]): Float32Array {
  let totalLength = 0;
  for (const chunk of chunks) {
    totalLength += chunk.length;
  }
  const merged = new Float32Array(totalLength);
  let offset = 0;
  for (const chunk of chunks) {
    merged.set(chunk, offset);
    offset += chunk.length;
  }
  return merged;
}

function createWorkletProcessorUrl(): string {
  const workletCode = `
    class HoneyPcmCaptureProcessor extends AudioWorkletProcessor {
      constructor() {
        super();
        this.buffer = new Float32Array(2048);
        this.offset = 0;
      }
      process(inputs) {
        const input = inputs[0];
        if (input && input[0] && input[0].length > 0) {
          const channel = input[0];
          let readIdx = 0;
          while (readIdx < channel.length) {
            const remaining = this.buffer.length - this.offset;
            const copyCount = Math.min(remaining, channel.length - readIdx);
            this.buffer.set(channel.subarray(readIdx, readIdx + copyCount), this.offset);
            this.offset += copyCount;
            readIdx += copyCount;
            if (this.offset >= this.buffer.length) {
              const out = this.buffer;
              this.port.postMessage(out, [out.buffer]);
              this.buffer = new Float32Array(2048);
              this.offset = 0;
            }
          }
        }
        return true;
      }
    }
    registerProcessor('honey-pcm-capture', HoneyPcmCaptureProcessor);
  `;
  const blob = new Blob([workletCode], { type: 'application/javascript' });
  return URL.createObjectURL(blob);
}

/**
 * Captures microphone audio strictly in volatile RAM for local Whisper inference.
 * Never persists recordings to storage or transmits them over any network.
 */
export class LocalAudioRecorder {
  private stream: MediaStream | null = null;
  private audioCtx: AudioContext | null = null;
  private sourceNode: MediaStreamAudioSourceNode | null = null;
  private analyser: AnalyserNode | null = null;
  private workletNode: AudioWorkletNode | null = null;
  private scriptNode: ScriptProcessorNode | null = null;
  private silentGain: GainNode | null = null;
  private workletUrl: string | null = null;
  private pcmChunks: Float32Array[] = [];
  private levelRafId: number | null = null;
  private isRecording = false;
  private sourceSampleRate = 48000;

  static isSupported(): boolean {
    return Boolean(
      typeof navigator !== 'undefined' &&
        navigator.mediaDevices &&
        typeof navigator.mediaDevices.getUserMedia === 'function' &&
        (typeof AudioContext !== 'undefined' ||
          typeof (window as Window & { webkitAudioContext?: typeof AudioContext })
            .webkitAudioContext !== 'undefined'),
    );
  }

  static isSecureContextReady(): boolean {
    if (typeof window === 'undefined') return true;
    return window.isSecureContext;
  }

  async start(
    onVolumeLevel?: (level: number) => void,
    onSilenceAutoStop?: () => void,
  ): Promise<void> {
    if (this.isRecording) return;

    if (!LocalAudioRecorder.isSupported()) {
      throw new Error('MICROPHONE_UNSUPPORTED');
    }

    this.pcmChunks = [];

    const stream = await navigator.mediaDevices.getUserMedia({
      audio: {
        channelCount: 1,
        echoCancellation: true,
        noiseSuppression: true,
        autoGainControl: true,
      },
    });
    this.stream = stream;

    const AudioCtxCtor =
      window.AudioContext ||
      (window as Window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtxCtor) {
      this.cleanup();
      throw new Error('AUDIO_CONTEXT_UNSUPPORTED');
    }

    const audioCtx = new AudioCtxCtor();
    if (audioCtx.state === 'suspended') {
      await audioCtx.resume();
    }
    this.audioCtx = audioCtx;
    this.sourceSampleRate = audioCtx.sampleRate;

    const source = audioCtx.createMediaStreamSource(stream);
    this.sourceNode = source;

    const analyser = audioCtx.createAnalyser();
    analyser.fftSize = 256;
    this.analyser = analyser;

    // Silent gain prevents microphone playback feedback into speakers
    const silentGain = audioCtx.createGain();
    silentGain.gain.value = 0;
    this.silentGain = silentGain;

    source.connect(analyser);

    let usingWorklet = false;
    if (audioCtx.audioWorklet && typeof AudioWorkletNode !== 'undefined') {
      try {
        this.workletUrl = createWorkletProcessorUrl();
        await audioCtx.audioWorklet.addModule(this.workletUrl);
        const workletNode = new AudioWorkletNode(audioCtx, 'honey-pcm-capture');
        workletNode.port.onmessage = (event: MessageEvent<Float32Array>) => {
          if (this.isRecording && event.data) {
            this.pcmChunks.push(event.data);
          }
        };
        source.connect(workletNode);
        workletNode.connect(silentGain);
        silentGain.connect(audioCtx.destination);
        this.workletNode = workletNode;
        usingWorklet = true;
      } catch {
        usingWorklet = false;
      }
    }

    if (!usingWorklet) {
      // Cross-browser fallback (including older iOS Safari builds)
      const scriptNode = audioCtx.createScriptProcessor(4096, 1, 1);
      scriptNode.onaudioprocess = (event: AudioProcessingEvent) => {
        if (!this.isRecording) return;
        const channel = event.inputBuffer.getChannelData(0);
        this.pcmChunks.push(new Float32Array(channel));
      };
      source.connect(scriptNode);
      scriptNode.connect(silentGain);
      silentGain.connect(audioCtx.destination);
      this.scriptNode = scriptNode;
    }

    this.isRecording = true;

    if (onVolumeLevel || onSilenceAutoStop) {
      const timeData = new Uint8Array(analyser.fftSize);
      const startedAt = performance.now();
      let lastEmitTs = 0;
      let lastEmittedLevel = -1;
      let speechFrames = 0;
      let speechDetected = false;
      let silenceStartedAt: number | null = null;
      let autoStopFired = false;

      const tick = (now: number) => {
        if (!this.isRecording || !this.analyser) return;
        if (now - lastEmitTs >= 90) {
          lastEmitTs = now;
          this.analyser.getByteTimeDomainData(timeData);
          let sumSq = 0;
          for (let i = 0; i < timeData.length; i++) {
            const norm = (timeData[i] - 128) / 128;
            sumSq += norm * norm;
          }
          const rms = Math.sqrt(sumSq / timeData.length);

          if (onVolumeLevel) {
            const nextLevel = Math.round(Math.min(1, rms * 4.5) * 20) / 20;
            if (Math.abs(nextLevel - lastEmittedLevel) >= 0.04) {
              lastEmittedLevel = nextLevel;
              onVolumeLevel(nextLevel);
            }
          }

          if (onSilenceAutoStop && !autoStopFired) {
            if (rms >= 0.025) {
              speechFrames += 1;
              if (speechFrames >= 2) {
                speechDetected = true;
              }
              silenceStartedAt = null;
            } else if (speechDetected && rms < 0.018) {
              if (silenceStartedAt === null) {
                silenceStartedAt = now;
              } else if (now - silenceStartedAt >= 1500 && now - startedAt >= 1200) {
                autoStopFired = true;
                onSilenceAutoStop();
                return;
              }
            }
          }
        }
        this.levelRafId = requestAnimationFrame(tick);
      };
      this.levelRafId = requestAnimationFrame(tick);
    }
  }

  stop(): RecordedAudioResult {
    this.isRecording = false;

    const merged = mergeChunks(this.pcmChunks);
    const sampleRate = this.sourceSampleRate;

    // Immediately clear chunks and release microphone hardware
    this.pcmChunks = [];
    this.cleanup();

    const samples16kHz = downsampleTo16kHz(merged, sampleRate);
    const durationSec = samples16kHz.length / TARGET_SAMPLE_RATE;

    let peakLevel = 0;
    let sumSq = 0;
    for (let i = 0; i < samples16kHz.length; i++) {
      const abs = Math.abs(samples16kHz[i]);
      if (abs > peakLevel) peakLevel = abs;
      sumSq += samples16kHz[i] * samples16kHz[i];
    }
    const rmsLevel = samples16kHz.length > 0 ? Math.sqrt(sumSq / samples16kHz.length) : 0;

    return {
      samples16kHz,
      durationSec,
      peakLevel,
      rmsLevel,
    };
  }

  cancel(): void {
    this.isRecording = false;
    this.pcmChunks = [];
    this.cleanup();
  }

  private cleanup(): void {
    if (this.levelRafId !== null) {
      cancelAnimationFrame(this.levelRafId);
      this.levelRafId = null;
    }
    if (this.workletNode) {
      this.workletNode.port.onmessage = null;
      try {
        this.workletNode.disconnect();
      } catch {
        // ignore
      }
      this.workletNode = null;
    }
    if (this.scriptNode) {
      this.scriptNode.onaudioprocess = null;
      try {
        this.scriptNode.disconnect();
      } catch {
        // ignore
      }
      this.scriptNode = null;
    }
    if (this.sourceNode) {
      try {
        this.sourceNode.disconnect();
      } catch {
        // ignore
      }
      this.sourceNode = null;
    }
    if (this.analyser) {
      try {
        this.analyser.disconnect();
      } catch {
        // ignore
      }
      this.analyser = null;
    }
    if (this.silentGain) {
      try {
        this.silentGain.disconnect();
      } catch {
        // ignore
      }
      this.silentGain = null;
    }
    if (this.audioCtx) {
      this.audioCtx.close().catch(() => {});
      this.audioCtx = null;
    }
    if (this.stream) {
      for (const track of this.stream.getTracks()) {
        track.stop();
      }
      this.stream = null;
    }
    if (this.workletUrl) {
      URL.revokeObjectURL(this.workletUrl);
      this.workletUrl = null;
    }
  }
}

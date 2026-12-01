import type { WhisperBackend, WhisperStatus } from '../types/curriculum';

type StatusListener = (status: WhisperStatus) => void;

interface PendingTranscription {
  resolve: (result: { text: string; elapsedMs: number; backend: WhisperBackend }) => void;
  reject: (err: Error) => void;
  timeoutId: ReturnType<typeof setTimeout>;
}

/**
 * Manages the dedicated local Whisper Tiny English Web Worker.
 * Strictly local — never calls any cloud speech API.
 */
class WhisperClient {
  private worker: Worker | null = null;
  private listeners = new Set<StatusListener>();
  private pending = new Map<string, PendingTranscription>();
  private status: WhisperStatus = {
    state: 'idle',
    backend: 'none',
    progress: 0,
    activeFile: '',
    statusMessage: 'Local speech engine not loaded yet',
  };

  private ensureWorker(): Worker {
    if (this.worker) return this.worker;

    this.worker = new Worker(
      new URL('../workers/whisper.worker.ts', import.meta.url),
      { type: 'module' },
    );

    this.worker.addEventListener('message', (event: MessageEvent) => {
      const msg = event.data;
      if (!msg || typeof msg !== 'object') return;

      if (msg.type === 'progress') {
        this.updateStatus({
          state: 'loading',
          backend: msg.backend || this.status.backend,
          progress: typeof msg.progress === 'number' ? msg.progress : this.status.progress,
          activeFile: msg.activeFile || '',
          statusMessage: msg.statusMessage || 'Loading local speech model…',
          errorMessage: undefined,
        });
      } else if (msg.type === 'ready') {
        this.updateStatus({
          state: 'ready',
          backend: msg.backend || 'wasm',
          progress: 100,
          activeFile: '',
          statusMessage: `Ready locally (${(msg.backend || 'wasm').toUpperCase()})`,
          errorMessage: undefined,
        });
      } else if (msg.type === 'error') {
        this.updateStatus({
          state: 'error',
          backend: 'none',
          progress: 0,
          activeFile: '',
          statusMessage: 'Local speech model unavailable',
          errorMessage: msg.error || 'Could not load Whisper Tiny English.',
        });
      } else if (msg.type === 'result') {
        const job = this.pending.get(msg.id);
        if (job) {
          clearTimeout(job.timeoutId);
          this.pending.delete(msg.id);
          job.resolve({
            text: msg.text || '',
            elapsedMs: msg.elapsedMs || 0,
            backend: msg.backend || this.status.backend,
          });
        }
      } else if (msg.type === 'transcribe-error') {
        const job = this.pending.get(msg.id);
        if (job) {
          clearTimeout(job.timeoutId);
          this.pending.delete(msg.id);
          job.reject(new Error(msg.error || 'Transcription error'));
        }
      }
    });

    this.worker.addEventListener('error', (event) => {
      this.updateStatus({
        state: 'error',
        backend: 'none',
        progress: 0,
        activeFile: '',
        statusMessage: 'Local speech worker error',
        errorMessage: event.message || 'Browser worker failed to start.',
      });
      for (const [id, job] of this.pending.entries()) {
        clearTimeout(job.timeoutId);
        job.reject(new Error('Speech worker encountered an error.'));
        this.pending.delete(id);
      }
    });

    return this.worker;
  }

  private updateStatus(next: WhisperStatus) {
    this.status = next;
    for (const listener of this.listeners) {
      listener(this.status);
    }
  }

  getStatus(): WhisperStatus {
    return this.status;
  }

  subscribe(listener: StatusListener): () => void {
    this.listeners.add(listener);
    listener(this.status);
    return () => {
      this.listeners.delete(listener);
    };
  }

  load(): void {
    if (this.status.state === 'loading' || this.status.state === 'ready') return;

    if (typeof Worker === 'undefined') {
      this.updateStatus({
        state: 'error',
        backend: 'none',
        progress: 0,
        activeFile: '',
        statusMessage: 'Web Workers are not supported on this browser',
        errorMessage: 'Please use Parent-Assisted Mode to continue.',
      });
      return;
    }

    this.updateStatus({
      state: 'loading',
      backend: 'none',
      progress: 1,
      activeFile: '',
      statusMessage: 'Checking WebGPU / WASM support…',
      errorMessage: undefined,
    });

    const worker = this.ensureWorker();
    worker.postMessage({ type: 'load' });
  }

  retryLoad(): void {
    if (this.worker) {
      this.worker.terminate();
      this.worker = null;
    }
    this.status = {
      state: 'idle',
      backend: 'none',
      progress: 0,
      activeFile: '',
      statusMessage: 'Retrying local speech model…',
    };
    this.load();
  }

  transcribe(
    audio16kHz: Float32Array,
  ): Promise<{ text: string; elapsedMs: number; backend: WhisperBackend }> {
    const worker = this.ensureWorker();
    const id = `tx_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;

    return new Promise((resolve, reject) => {
      const timeoutId = setTimeout(() => {
        this.pending.delete(id);
        reject(new Error('Local speech processing took too long.'));
      }, 30000);

      this.pending.set(id, { resolve, reject, timeoutId });

      // Transfer buffer ownership directly to worker — zero copies, immediately freed from main thread.
      const copy = new Float32Array(audio16kHz);
      worker.postMessage({ type: 'transcribe', id, audio: copy }, [copy.buffer]);
    });
  }
}

export const whisperClient = new WhisperClient();

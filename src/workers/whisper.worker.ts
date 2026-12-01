/// <reference lib="webworker" />
import { env, pipeline } from '@huggingface/transformers';

const MODEL_ID = 'onnx-community/whisper-tiny.en';

// Configure Transformers.js strictly for local browser execution with browser cache.
// Voice audio is processed strictly inside this worker and never uploaded anywhere.
env.allowLocalModels = false;
env.allowRemoteModels = true;
env.useBrowserCache = true;

// Prevent SharedArrayBuffer errors on static hosts without COOP/COEP headers (e.g. GitHub Pages, iOS Safari).
if (typeof self !== 'undefined' && !self.crossOriginIsolated) {
  const onnxWasm = env.backends?.onnx?.wasm;
  if (onnxWasm && 'numThreads' in onnxWasm) {
    (onnxWasm as { numThreads?: number }).numThreads = 1;
  }
}

type AsrPipeline = (
  audio: Float32Array,
  options?: Record<string, unknown>,
) => Promise<{ text: string } | Array<{ text: string }>>;

let transcriber: AsrPipeline | null = null;
let activeBackend: 'webgpu' | 'wasm' = 'wasm';
let isLoading = false;

interface ProgressItem {
  loaded: number;
  total: number;
}

const fileProgress = new Map<string, ProgressItem>();

function computeAggregateProgress(): number {
  let loaded = 0;
  let total = 0;
  for (const item of fileProgress.values()) {
    if (item.total > 0) {
      loaded += Math.min(item.loaded, item.total);
      total += item.total;
    }
  }
  if (total === 0) return 0;
  return Math.min(99, Math.round((loaded / total) * 100));
}

function isMobileBrowser(): boolean {
  try {
    const ua = (navigator.userAgent || '').toLowerCase();
    return /android|iphone|ipad|ipod|mobile/.test(ua);
  } catch {
    return false;
  }
}

async function detectWebGPU(): Promise<boolean> {
  // On mobile GPUs (e.g. Android Mali/Adreno), WebGPU FP32 encoder passes can stall
  // the phone's UI compositor for several seconds. Quantized q8 WASM runs smoothly in
  // this background worker thread without ever locking the screen or touch input.
  if (isMobileBrowser()) {
    return false;
  }
  try {
    const nav = navigator as Navigator & {
      gpu?: { requestAdapter: () => Promise<unknown | null> };
    };
    if (!nav.gpu) return false;
    const adapter = await nav.gpu.requestAdapter();
    return Boolean(adapter);
  } catch {
    return false;
  }
}

function emitProgress(
  backend: 'webgpu' | 'wasm',
  progress: number,
  activeFile: string,
  statusMessage: string,
) {
  self.postMessage({
    type: 'progress',
    backend,
    progress,
    activeFile,
    statusMessage,
  });
}

async function createWhisperPipeline(backend: 'webgpu' | 'wasm'): Promise<AsrPipeline> {
  fileProgress.clear();

  const progressCallback = (info: {
    status?: string;
    file?: string;
    loaded?: number;
    total?: number;
    progress?: number;
  }) => {
    const file = info.file || 'model';
    if (info.status === 'progress' || info.status === 'download') {
      if (typeof info.loaded === 'number' && typeof info.total === 'number' && info.total > 0) {
        fileProgress.set(file, { loaded: info.loaded, total: info.total });
      }
      const pct =
        fileProgress.size > 0
          ? computeAggregateProgress()
          : Math.round(info.progress ?? 0);
      emitProgress(
        backend,
        pct,
        file,
        `Downloading Whisper Tiny English (${backend.toUpperCase()})…`,
      );
    } else if (info.status === 'initiate') {
      emitProgress(
        backend,
        computeAggregateProgress(),
        file,
        `Preparing ${file}…`,
      );
    } else if (info.status === 'done') {
      const existing = fileProgress.get(file);
      if (existing) {
        fileProgress.set(file, { loaded: existing.total, total: existing.total });
      }
      emitProgress(
        backend,
        computeAggregateProgress(),
        file,
        `Loaded ${file}`,
      );
    } else if (info.status === 'ready') {
      emitProgress(backend, 100, '', `Local voice ready (${backend.toUpperCase()})`);
    }
  };

  const options =
    backend === 'webgpu'
      ? {
          device: 'webgpu' as const,
          dtype: {
            encoder_model: 'fp32' as const,
            decoder_model_merged: 'q4' as const,
          },
          progress_callback: progressCallback,
        }
      : {
          device: 'wasm' as const,
          dtype: 'q8' as const,
          progress_callback: progressCallback,
        };

  const instance = await pipeline('automatic-speech-recognition', MODEL_ID, options);
  return instance as unknown as AsrPipeline;
}

async function loadModel() {
  if (transcriber) {
    self.postMessage({
      type: 'ready',
      backend: activeBackend,
    });
    return;
  }
  if (isLoading) return;
  isLoading = true;

  try {
    const webgpuAvailable = await detectWebGPU();

    if (webgpuAvailable) {
      try {
        emitProgress('webgpu', 2, '', 'Starting local speech model on WebGPU…');
        transcriber = await createWhisperPipeline('webgpu');
        activeBackend = 'webgpu';
      } catch (webgpuErr) {
        // Gracefully fall back to local WASM — never cloud!
        console.warn('WebGPU initialization failed, falling back to local WASM:', webgpuErr);
        emitProgress('wasm', 4, '', 'Switching to local WASM speech engine…');
        transcriber = await createWhisperPipeline('wasm');
        activeBackend = 'wasm';
      }
    } else {
      emitProgress('wasm', 2, '', 'Starting local speech model on WASM…');
      transcriber = await createWhisperPipeline('wasm');
      activeBackend = 'wasm';
    }

    self.postMessage({
      type: 'ready',
      backend: activeBackend,
    });
  } catch (err) {
    const message =
      err instanceof Error
        ? err.message
        : 'Could not load the local Whisper speech model.';
    self.postMessage({
      type: 'error',
      error: message,
    });
  } finally {
    isLoading = false;
  }
}

self.addEventListener('message', async (event: MessageEvent) => {
  const data = event.data;
  if (!data || typeof data !== 'object') return;

  if (data.type === 'load') {
    await loadModel();
    return;
  }

  if (data.type === 'transcribe') {
    const { id, audio } = data as { id: string; audio: Float32Array };
    try {
      if (!transcriber) {
        await loadModel();
      }
      if (!transcriber) {
        throw new Error('Local Whisper model is not loaded.');
      }

      const start = performance.now();
      const output = await transcriber(audio, {
        return_timestamps: false,
        max_new_tokens: 24,
      });
      const elapsedMs = Math.round(performance.now() - start);
      const text = Array.isArray(output)
        ? output.map((item) => item.text).join(' ').trim()
        : (output?.text ?? '').trim();

      self.postMessage({
        type: 'result',
        id,
        text,
        elapsedMs,
        backend: activeBackend,
      });
    } catch (err) {
      self.postMessage({
        type: 'transcribe-error',
        id,
        error:
          err instanceof Error ? err.message : 'Local speech transcription failed.',
      });
    }
  }
});

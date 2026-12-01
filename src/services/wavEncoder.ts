/**
 * Encodes 16kHz mono Float32Array PCM samples into a compact 8kHz 8-bit unsigned mono WAV
 * data URL (plays natively in Chrome, Firefox, Android, and iOS Safari).
 *
 * Leading and trailing silence is trimmed first (with comfortable padding) so child clips
 * are typically 18–35 KB instead of 80–120 KB — dramatically faster to encode and upload on mobile.
 */

const TARGET_WAV_SAMPLE_RATE = 8000;
const MAX_AUDIO_DATA_URL_LENGTH = 148000;
const MAX_DURATION_SECONDS = 7;

/**
 * Trims leading and trailing near-silence from 16kHz mono audio while keeping
 * natural breath padding (250ms before, 300ms after) so words are never clipped.
 */
export function trimSilence16kHz(samples16k: Float32Array): Float32Array {
  if (!samples16k || samples16k.length === 0) return samples16k;

  const sampleRate = 16000;
  const maxSamples = sampleRate * MAX_DURATION_SECONDS;

  let peak = 0;
  for (let i = 0; i < samples16k.length; i++) {
    const abs = Math.abs(samples16k[i]);
    if (abs > peak) peak = abs;
  }

  if (peak < 0.008) {
    return samples16k.subarray(0, Math.min(samples16k.length, maxSamples));
  }

  // Adaptive threshold: 8% of peak, clamped between 0.012 and 0.045
  const threshold = Math.max(0.012, Math.min(0.045, peak * 0.08));

  let start = 0;
  while (start < samples16k.length && Math.abs(samples16k[start]) < threshold) {
    start++;
  }

  let end = samples16k.length - 1;
  while (end > start && Math.abs(samples16k[end]) < threshold) {
    end--;
  }

  if (end <= start) {
    return samples16k.subarray(0, Math.min(samples16k.length, maxSamples));
  }

  const padBefore = Math.round(sampleRate * 0.25);
  const padAfter = Math.round(sampleRate * 0.3);
  const trimmedStart = Math.max(0, start - padBefore);
  const trimmedEnd = Math.min(samples16k.length, end + padAfter);
  const finalEnd = Math.min(trimmedEnd, trimmedStart + maxSamples);

  return samples16k.subarray(trimmedStart, finalEnd);
}

function downsample16kTo8k(samples16k: Float32Array): Float32Array {
  const maxSamples16k = Math.min(samples16k.length, 16000 * MAX_DURATION_SECONDS);
  const outLength = Math.max(1, Math.floor(maxSamples16k / 2));
  const out = new Float32Array(outLength);
  for (let i = 0; i < outLength; i++) {
    const a = samples16k[i * 2] ?? 0;
    const b = samples16k[i * 2 + 1] ?? a;
    out[i] = (a + b) * 0.5;
  }
  return out;
}

function writeAscii(view: DataView, offset: number, str: string) {
  for (let i = 0; i < str.length; i++) {
    view.setUint8(offset + i, str.charCodeAt(i));
  }
}

function bytesToBase64(bytes: Uint8Array): string {
  const parts: string[] = [];
  const chunkSize = 2048;
  for (let i = 0; i < bytes.length; i += chunkSize) {
    const end = Math.min(i + chunkSize, bytes.length);
    let chunk = '';
    for (let j = i; j < end; j++) {
      chunk += String.fromCharCode(bytes[j]);
    }
    parts.push(chunk);
  }
  return btoa(parts.join(''));
}

export function encodeCompactWavDataUrl(samples16k: Float32Array): {
  dataUrl: string;
  durationSec: number;
} {
  if (!samples16k || samples16k.length === 0) {
    return { dataUrl: '', durationSec: 0 };
  }

  const trimmed = trimSilence16kHz(samples16k);
  const downsampled = downsample16kTo8k(trimmed);

  // Gentle auto-gain normalization so soft children's voices are clearly audible to the teacher
  let peak = 0;
  for (let i = 0; i < downsampled.length; i++) {
    const abs = Math.abs(downsampled[i]);
    if (abs > peak) peak = abs;
  }
  const gain = peak > 0.01 ? Math.min(3.5, 0.85 / peak) : 1;

  const dataByteLength = downsampled.length;
  const buffer = new ArrayBuffer(44 + dataByteLength);
  const view = new DataView(buffer);

  // RIFF header
  writeAscii(view, 0, 'RIFF');
  view.setUint32(4, 36 + dataByteLength, true);
  writeAscii(view, 8, 'WAVE');

  // fmt chunk (PCM, 1 channel, 8000 Hz, 8-bit unsigned)
  writeAscii(view, 12, 'fmt ');
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true); // PCM
  view.setUint16(22, 1, true); // Mono
  view.setUint32(24, TARGET_WAV_SAMPLE_RATE, true);
  view.setUint32(28, TARGET_WAV_SAMPLE_RATE, true); // ByteRate = SampleRate * 1 * 8/8
  view.setUint16(32, 1, true); // BlockAlign
  view.setUint16(34, 8, true); // BitsPerSample

  // data chunk
  writeAscii(view, 36, 'data');
  view.setUint32(40, dataByteLength, true);

  for (let i = 0; i < downsampled.length; i++) {
    const clamped = Math.max(-1, Math.min(1, downsampled[i] * gain));
    const u8 = Math.round((clamped * 0.5 + 0.5) * 255);
    view.setUint8(44 + i, u8);
  }

  const base64 = bytesToBase64(new Uint8Array(buffer));
  const dataUrl = `data:audio/wav;base64,${base64}`;

  if (dataUrl.length > MAX_AUDIO_DATA_URL_LENGTH) {
    return { dataUrl: '', durationSec: 0 };
  }

  const durationSec = Math.round((downsampled.length / TARGET_WAV_SAMPLE_RATE) * 10) / 10;
  return { dataUrl, durationSec };
}

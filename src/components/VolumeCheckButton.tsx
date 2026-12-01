import { X } from 'lucide-react';

interface VolumeCheckButtonProps {
  isSpeaking: boolean;
  justTested: boolean;
  onTestSound: () => void;
}

export function VolumeCheckButton({
  isSpeaking,
  justTested,
  onTestSound,
}: VolumeCheckButtonProps) {
  const active = isSpeaking || justTested;

  return (
    <button
      type="button"
      onClick={onTestSound}
      aria-label="Probar sonido y recordar subir el volumen"
      className={`min-h-[44px] px-2.5 sm:px-3.5 py-2 rounded-xl font-display font-bold text-xs sm:text-sm inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-all active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#663399] ${
        active
          ? 'bg-[#FFD600] text-[#2A1442] shadow-xs ring-2 ring-[#E6BE00]/60'
          : 'bg-[#FFFDF2] hover:bg-[#FFF7CC] border border-[#E6BE00]/55 text-[#2A1442]'
      }`}
    >
      <svg
        viewBox="0 0 28 28"
        className="w-5 h-5 shrink-0"
        fill="none"
        aria-hidden="true"
      >
        <path
          d="M5 11.2h4l5.2-4.4a1 1 0 0 1 1.65.76v12.92a1 1 0 0 1-1.65.76L9 16.8H5a1.5 1.5 0 0 1-1.5-1.5v-2.6A1.5 1.5 0 0 1 5 11.2Z"
          fill="#663399"
        />
        <path
          d="M19 10.6a4.5 4.5 0 0 1 0 6.8"
          stroke={active ? '#2A1442' : '#663399'}
          strokeWidth="2.3"
          strokeLinecap="round"
          className={active ? 'animate-pulse' : ''}
        />
        <path
          d="M22.2 7.8a8.2 8.2 0 0 1 0 12.4"
          stroke={active ? '#663399' : '#E6BE00'}
          strokeWidth="2.3"
          strokeLinecap="round"
          className={active ? 'animate-pulse' : ''}
        />
      </svg>
      <span>{isSpeaking ? 'Sonando' : 'Sonido'}</span>
    </button>
  );
}

interface VolumeReminderToastProps {
  visible: boolean;
  reason: 'manual' | 'repeat';
  onTestSound: () => void;
  onDismiss: () => void;
}

export function VolumeReminderToast({
  visible,
  reason,
  onTestSound,
  onDismiss,
}: VolumeReminderToastProps) {
  if (!visible) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed top-16 sm:top-[72px] left-1/2 -translate-x-1/2 z-40 w-[calc(100%-1.5rem)] max-w-md"
    >
      <div className="rounded-2xl bg-[#2A1442] text-white shadow-xl border-2 border-[#FFD600] px-4 py-3 flex items-center gap-3">
        <span className="w-10 h-10 rounded-xl bg-[#FFD600] text-[#2A1442] flex items-center justify-center shrink-0">
          <svg
            viewBox="0 0 28 28"
            className="w-6 h-6"
            fill="none"
            aria-hidden="true"
          >
            <path
              d="M5 11.2h4l5.2-4.4a1 1 0 0 1 1.65.76v12.92a1 1 0 0 1-1.65.76L9 16.8H5a1.5 1.5 0 0 1-1.5-1.5v-2.6A1.5 1.5 0 0 1 5 11.2Z"
              fill="#2A1442"
            />
            <path
              d="M19 10.6a4.5 4.5 0 0 1 0 6.8"
              stroke="#663399"
              strokeWidth="2.4"
              strokeLinecap="round"
              className="animate-pulse"
            />
            <path
              d="M22.2 7.8a8.2 8.2 0 0 1 0 12.4"
              stroke="#663399"
              strokeWidth="2.4"
              strokeLinecap="round"
              className="animate-pulse"
            />
          </svg>
        </span>

        <div className="flex-1 min-w-0">
          <p className="font-display text-sm font-extrabold text-[#FFD600] leading-tight">
            {reason === 'repeat'
              ? 'Volume UP! · ¿No se escucha? Sube el volumen'
              : 'Sound ON! · Sube el volumen de tu celular'}
          </p>
          <p className="text-xs text-white/90 leading-snug mt-0.5">
            Turn off silent mode so you can hear HoneyBot. · Quita el modo silencio para oír a HoneyBot.
          </p>
        </div>

        <button
          type="button"
          onClick={onTestSound}
          className="min-h-[36px] px-2.5 py-1.5 rounded-xl bg-[#FFD600] hover:bg-[#F2CA00] text-[#2A1442] font-display text-xs font-extrabold whitespace-nowrap shrink-0 transition-colors"
        >
          Test · Probar
        </button>

        <button
          type="button"
          onClick={onDismiss}
          aria-label="Cerrar aviso de volumen"
          className="min-w-[32px] min-h-[32px] rounded-lg text-white/75 hover:text-white hover:bg-white/10 flex items-center justify-center shrink-0 transition-colors"
        >
          <X className="w-4 h-4" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}

interface VolumeInlineNoticeProps {
  isSpeaking?: boolean;
  onTestSound: () => void;
  className?: string;
}

export function VolumeInlineNotice({
  isSpeaking = false,
  onTestSound,
  className = '',
}: VolumeInlineNoticeProps) {
  return (
    <button
      type="button"
      onClick={onTestSound}
      className={`w-full sm:w-auto min-h-[38px] px-3.5 py-1.5 rounded-xl border text-xs font-bold inline-flex items-center justify-center gap-2 transition-all active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#663399] ${
        isSpeaking
          ? 'bg-[#FFD600] border-[#E6BE00] text-[#2A1442] shadow-xs'
          : 'bg-[#FFFDF2] hover:bg-[#FFF7CC] border-[#E6BE00]/60 text-[#2A1442]'
      } ${className}`}
    >
      <svg
        viewBox="0 0 28 28"
        className="w-4 h-4 shrink-0"
        fill="none"
        aria-hidden="true"
      >
        <path
          d="M5 11.2h4l5.2-4.4a1 1 0 0 1 1.65.76v12.92a1 1 0 0 1-1.65.76L9 16.8H5a1.5 1.5 0 0 1-1.5-1.5v-2.6A1.5 1.5 0 0 1 5 11.2Z"
          fill="#663399"
        />
        <path
          d="M19 10.6a4.5 4.5 0 0 1 0 6.8"
          stroke="#2A1442"
          strokeWidth="2.4"
          strokeLinecap="round"
          className={isSpeaking ? 'animate-pulse' : ''}
        />
        <path
          d="M22.2 7.8a8.2 8.2 0 0 1 0 12.4"
          stroke={isSpeaking ? '#663399' : '#D4AF00'}
          strokeWidth="2.4"
          strokeLinecap="round"
          className={isSpeaking ? 'animate-pulse' : ''}
        />
      </svg>
      <span>
        {isSpeaking
          ? 'Listening… · Escuchando…'
          : 'Sound ON · Sube el volumen'}
      </span>
    </button>
  );
}

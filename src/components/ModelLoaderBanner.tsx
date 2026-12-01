import { HandHeart, Mic, RefreshCw } from 'lucide-react';
import type { WhisperStatus } from '../types/curriculum';

interface ModelLoaderBannerProps {
  status: WhisperStatus;
  onRetryLoad: () => void;
  onEnableParentMode: () => void;
  compact?: boolean;
}

export function ModelLoaderBanner({
  status,
  onRetryLoad,
  onEnableParentMode,
  compact = false,
}: ModelLoaderBannerProps) {
  // Hide when ready OR idle (no technical "engine not loaded yet" card on welcome screen)
  if (status.state === 'ready' || status.state === 'idle') {
    return null;
  }

  return (
    <div
      className={`w-full rounded-2xl border border-[#663399]/18 bg-white ${
        compact ? 'p-3.5' : 'p-4 sm:p-5'
      }`}
      role="status"
      aria-live="polite"
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-start gap-3 min-w-0">
          <div className="w-9 h-9 rounded-xl bg-[#FAF5FF] text-[#663399] flex items-center justify-center shrink-0">
            <Mic className="w-5 h-5" aria-hidden="true" />
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-sm font-bold text-[#2A1442]">
              {status.state === 'error'
                ? 'No se pudo cargar el reconocimiento de voz'
                : 'Preparando reconocimiento de voz…'}
            </p>
            <p className="text-xs text-[#594372] mt-0.5">
              {status.state === 'error'
                ? 'Puedes reintentar o continuar fácilmente con el Modo Padres.'
                : 'Solo tarda unos segundos la primera vez y luego queda guardado en tu celular.'}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {status.state === 'error' && (
            <button
              type="button"
              onClick={onRetryLoad}
              className="min-h-[40px] px-3.5 py-2 rounded-xl border border-[#663399]/25 text-xs font-semibold text-[#663399] hover:bg-[#FAF5FF] inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors"
            >
              <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
              Reintentar
            </button>
          )}
          <button
            type="button"
            onClick={onEnableParentMode}
            className="min-h-[40px] px-3.5 py-2 rounded-xl bg-[#FFD600] text-[#2A1442] text-xs font-bold hover:bg-[#F2CA00] inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors"
          >
            <HandHeart className="w-4 h-4" aria-hidden="true" />
            Modo Padres
          </button>
        </div>
      </div>

      {status.state === 'loading' && (
        <div className="mt-3">
          <div className="flex items-center justify-between text-xs text-[#594372] mb-1.5">
            <span>Descargando voz privada en tu dispositivo…</span>
            <span className="font-bold tabular-nums text-[#663399]">
              {status.progress}%
            </span>
          </div>
          <div className="w-full h-2.5 rounded-full bg-[#EDE4F7] overflow-hidden">
            <div
              className="h-full rounded-full bg-[#663399] transition-[width] duration-200"
              style={{ width: `${Math.max(4, status.progress)}%` }}
            />
          </div>
        </div>
      )}
    </div>
  );
}

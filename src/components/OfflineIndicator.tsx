import { WifiOff } from 'lucide-react';
import { useOnlineStatus } from '../hooks/useOnlineStatus';

export function OfflineIndicator() {
  const isOnline = useOnlineStatus();

  if (isOnline) {
    return null;
  }

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-4 left-4 right-4 sm:right-auto z-40 flex items-center gap-2 rounded-2xl bg-[#2A1442] text-white px-4 py-2.5 text-xs font-semibold shadow-lg border border-[#FFD600]/40"
    >
      <WifiOff className="w-4 h-4 text-[#FFD600] shrink-0" aria-hidden="true" />
      <span>Modo sin conexión · Puedes seguir practicando localmente</span>
    </div>
  );
}

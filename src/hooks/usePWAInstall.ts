import { useEffect, useState } from 'react';
import {
  getPWAInstallSnapshot,
  subscribePWAInstall,
  triggerPWAInstall,
  type PWAInstallSnapshot,
} from '../services/pwaInstallStore';

export function usePWAInstall() {
  const [snapshot, setSnapshot] = useState<PWAInstallSnapshot>(() =>
    getPWAInstallSnapshot(),
  );

  useEffect(() => {
    return subscribePWAInstall(setSnapshot);
  }, []);

  return {
    ...snapshot,
    install: triggerPWAInstall,
  };
}

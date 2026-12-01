import { useEffect, useRef, useState } from 'react';
import type { User } from 'firebase/auth';
import {
  Cloud,
  CloudOff,
  GraduationCap,
  HandHeart,
  Loader2,
  LogOut,
  Mic,
  RefreshCw,
  Repeat2,
  ShieldCheck,
  Smartphone,
  X,
} from 'lucide-react';
import { isPrimaryTeacherUser, signInWithGoogle, signOutUser } from '../firebase';
import { usePWAInstall } from '../hooks/usePWAInstall';
import { LocalAudioRecorder } from '../services/audioRecorder';
import type { ClassGroupDoc, StudentLocalProfile } from '../types/groups';
import { PWAInstallButton } from './PWAInstallButton';

interface ParentModeDrawerProps {
  open: boolean;
  onClose: () => void;
  user: User | null;
  isTeacherUser?: boolean;
  studentProfile?: StudentLocalProfile | null;
  activeGroup?: ClassGroupDoc | null;
  syncingCloud?: boolean;
  cloudSyncMessage?: string | null;
  onConnectGoogleForProgress?: () => Promise<void>;
  onOpenTeacherPanel?: () => void;
  onOpenSwitchGroup?: () => void;
  parentAssistedMode: boolean;
  onToggleParentAssistedMode: (enabled: boolean) => void;
}

export function ParentModeDrawer({
  open,
  onClose,
  user,
  isTeacherUser = false,
  studentProfile = null,
  activeGroup = null,
  syncingCloud = false,
  cloudSyncMessage = null,
  onConnectGoogleForProgress,
  onOpenTeacherPanel,
  onOpenSwitchGroup,
  parentAssistedMode,
  onToggleParentAssistedMode,
}: ParentModeDrawerProps) {
  const [testingMic, setTestingMic] = useState(false);
  const [micTestLevel, setMicTestLevel] = useState(0);
  const [micTestMessage, setMicTestMessage] = useState<string | null>(null);
  const [authBusy, setAuthBusy] = useState(false);
  const [checkingUpdate, setCheckingUpdate] = useState(false);
  const testRecorderRef = useRef<LocalAudioRecorder | null>(null);
  const { isInstalled } = usePWAInstall();
  const isTeacher = isTeacherUser || isPrimaryTeacherUser(user);
  const isCloudSynced = Boolean(user && user.emailVerified && !isTeacher && studentProfile?.progressId);

  const handleForceRefreshApp = async () => {
    setCheckingUpdate(true);
    try {
      if ('serviceWorker' in navigator) {
        const regs = await navigator.serviceWorker.getRegistrations();
        await Promise.all(regs.map((r) => r.update().catch(() => {})));
      }
      if ('caches' in window) {
        const names = await caches.keys();
        await Promise.all(
          names
            .filter((name) => name.includes('workbox-precache'))
            .map((name) => caches.delete(name)),
        );
      }
    } catch {
      // ignore and reload cleanly
    } finally {
      window.location.reload();
    }
  };

  useEffect(() => {
    if (!open && testRecorderRef.current) {
      testRecorderRef.current.cancel();
      testRecorderRef.current = null;
      setTestingMic(false);
      setMicTestLevel(0);
    }
  }, [open]);

  if (!open) return null;

  const handleToggleMicTest = async () => {
    if (testingMic) {
      testRecorderRef.current?.cancel();
      testRecorderRef.current = null;
      setTestingMic(false);
      setMicTestLevel(0);
      setMicTestMessage('¡Listo! El micrófono funciona bien.');
      return;
    }

    setMicTestMessage(null);
    if (!LocalAudioRecorder.isSecureContextReady()) {
      setMicTestMessage('El micrófono solo funciona con conexión segura HTTPS.');
      return;
    }

    try {
      const recorder = new LocalAudioRecorder();
      testRecorderRef.current = recorder;
      await recorder.start((level) => {
        setMicTestLevel(level);
      });
      setTestingMic(true);
      setMicTestMessage('Habla cerca del celular para ver la barra moverse.');
    } catch (err) {
      const name = err instanceof Error ? err.name : '';
      if (name === 'NotAllowedError' || name === 'PermissionDeniedError') {
        setMicTestMessage(
          'Permiso bloqueado. Activa el micrófono en los ajustes de tu navegador y recarga.',
        );
      } else {
        setMicTestMessage(
          'No se detectó micrófono. Activa "Practicar sin micrófono" aquí abajo.',
        );
      }
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-[#2A1442]/45 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label="Modo Padres"
    >
      <div className="w-full max-w-md bg-white h-full overflow-y-auto shadow-2xl flex flex-col">
        {/* Sticky Drawer Header */}
        <div className="sticky top-0 z-10 bg-white/95 backdrop-blur-sm border-b border-[#663399]/12 px-5 py-4 flex items-center justify-between gap-4">
          <div>
            <h2 className="font-display text-lg font-extrabold text-[#2A1442]">
              Modo Padres
            </h2>
            <p className="text-xs text-[#594372]">
              Ayuda rápida para mamá y papá
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar panel de padres"
            className="min-w-[44px] min-h-[44px] rounded-xl bg-[#FAF5FF] hover:bg-[#EFE4FA] text-[#663399] flex items-center justify-center transition-colors"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        <div className="p-5 flex-1 flex flex-col gap-5 text-sm text-[#2A1442]">
          {/* Teacher-Only Quick Access (never visible to parents or students) */}
          {isTeacher && onOpenTeacherPanel && (
            <div className="pb-5 border-b border-[#663399]/12">
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenTeacherPanel();
                }}
                className="w-full min-h-[48px] px-4 py-3 rounded-2xl bg-[#663399] hover:bg-[#552882] text-white font-display text-sm font-extrabold inline-flex items-center justify-center gap-2 shadow-sm transition-colors"
              >
                <GraduationCap className="w-5 h-5 text-[#FFD600] shrink-0" aria-hidden="true" />
                <span>Abrir Panel de Maestra</span>
              </button>
            </div>
          )}

          {/* 0. Cloud Progress Sync Status / 1-Tap Upgrade */}
          {studentProfile && activeGroup && !isTeacher && (
            <div className="space-y-2.5 pb-5 border-b border-[#663399]/12">
              {isCloudSynced ? (
                <div className="rounded-2xl bg-emerald-50/80 border border-emerald-200 p-3.5 space-y-1">
                  <p className="font-display text-sm font-extrabold text-emerald-900 inline-flex items-center gap-2">
                    <Cloud className="w-4 h-4 text-emerald-700 shrink-0" aria-hidden="true" />
                    Avance guardado en la nube
                  </p>
                  <p className="text-xs text-emerald-900/85 leading-relaxed">
                    <strong>{studentProfile.studentName}</strong> ({activeGroup.code}) sincroniza sus sesiones, insignias y estrellas en{' '}
                    <span className="font-semibold">{user?.email}</span>.
                  </p>
                </div>
              ) : (
                <div className="rounded-2xl bg-[#FFFDF2] border border-[#FFD600]/80 p-3.5 space-y-2.5">
                  <div className="space-y-1">
                    <p className="font-display text-sm font-extrabold text-[#2A1442] inline-flex items-center gap-2">
                      <CloudOff className="w-4 h-4 text-[#663399] shrink-0" aria-hidden="true" />
                      Avance solo en este celular
                    </p>
                    <p className="text-xs text-[#42285E] leading-relaxed">
                      Conecta tu cuenta de Google para respaldar el avance actual de{' '}
                      <strong>{studentProfile.studentName}</strong> y que su maestra pueda verlo. No se perderá nada.
                    </p>
                  </div>
                  {onConnectGoogleForProgress && (
                    <button
                      type="button"
                      disabled={syncingCloud}
                      onClick={() => void onConnectGoogleForProgress()}
                      className="w-full min-h-[44px] px-4 py-2.5 rounded-xl bg-[#663399] hover:bg-[#552882] disabled:opacity-60 text-white text-xs font-extrabold inline-flex items-center justify-center gap-2 transition-colors"
                    >
                      {syncingCloud ? (
                        <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                      ) : (
                        <Cloud className="w-4 h-4 text-[#FFD600]" aria-hidden="true" />
                      )}
                      {syncingCloud ? 'Guardando avance…' : 'Conectar Google y guardar avance'}
                    </button>
                  )}
                </div>
              )}

              {cloudSyncMessage && (
                <p className="text-xs font-semibold text-[#4B2273] bg-[#FAF5FF] border border-[#663399]/16 rounded-xl px-3 py-2">
                  {cloudSyncMessage}
                </p>
              )}
            </div>
          )}

          {/* 1. Microphone Quick Help & Test */}
          <div className="space-y-3 pb-5 border-b border-[#663399]/12">
            <div className="flex items-center gap-2 text-[#663399] font-display font-bold">
              <Mic className="w-5 h-5 shrink-0" aria-hidden="true" />
              <h3>Ayuda de micrófono</h3>
            </div>

            <div className="space-y-1.5 text-xs text-[#42285E] bg-[#FFFDF2] border border-[#FFD600]/60 rounded-2xl p-3.5 leading-relaxed">
              <p>
                <strong>Android (Chrome):</strong> toca el candado o ajustes junto a la dirección → <em>Permisos</em> → activa <em>Micrófono</em>.
              </p>
              <p>
                <strong>iPhone / iPad (Safari):</strong> toca <strong>aA</strong> o el candado → <em>Configuración del sitio</em> → <em>Micrófono: Permitir</em>.
              </p>
            </div>

            <div className="space-y-2">
              <button
                type="button"
                onClick={handleToggleMicTest}
                className={`min-h-[44px] px-4 py-2.5 rounded-xl text-xs font-bold inline-flex items-center gap-2 transition-colors ${
                  testingMic
                    ? 'bg-[#2A1442] text-white'
                    : 'bg-[#663399] hover:bg-[#552882] text-white'
                }`}
              >
                <Mic className="w-4 h-4" aria-hidden="true" />
                {testingMic ? 'Detener prueba' : 'Probar micrófono'}
              </button>

              {testingMic && (
                <div className="w-full h-3 rounded-full bg-[#EDE4F7] overflow-hidden">
                  <div
                    className="h-full bg-[#663399] transition-[width] duration-75"
                    style={{ width: `${Math.max(5, Math.round(micTestLevel * 100))}%` }}
                  />
                </div>
              )}

              {micTestMessage && (
                <p className="text-xs font-medium text-[#42285E]">{micTestMessage}</p>
              )}
            </div>
          </div>

          {/* 2. Practice without Microphone Toggle */}
          <div className="space-y-2.5 pb-5 border-b border-[#663399]/12">
            <div className="flex items-center gap-2 text-[#663399] font-display font-bold">
              <HandHeart className="w-5 h-5 shrink-0" aria-hidden="true" />
              <h3>Practicar sin micrófono</h3>
            </div>

            <label className="flex items-start justify-between gap-4 p-3.5 rounded-2xl bg-[#FAF5FF] cursor-pointer">
              <div className="space-y-0.5">
                <span className="font-semibold block text-sm">
                  Activar modo manual
                </span>
                <span className="text-xs text-[#594372] block leading-relaxed">
                  Úsalo si el micrófono no funciona o hay mucho ruido. Podrás elegir la respuesta que dijo tu peque con un toque.
                </span>
              </div>
              <input
                type="checkbox"
                checked={parentAssistedMode}
                onChange={(e) => onToggleParentAssistedMode(e.target.checked)}
                className="mt-1 w-5 h-5 accent-[#663399] shrink-0"
              />
            </label>
          </div>

          {/* 3. App Install / Refresh */}
          <div className="space-y-2.5 pb-5 border-b border-[#663399]/12">
            {!isInstalled && (
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-[#FFFDF2] border border-[#FFD600]/60 p-3.5">
                <div className="flex items-center gap-2 min-w-0">
                  <Smartphone className="w-4 h-4 text-[#663399] shrink-0" aria-hidden="true" />
                  <span className="text-xs font-bold text-[#2A1442]">
                    Instalar HoneySpeak
                  </span>
                </div>
                <PWAInstallButton variant="banner" />
              </div>
            )}

            <div className="flex items-center justify-between gap-2 rounded-2xl bg-[#FDFBF7] border border-[#663399]/12 p-3.5">
              <div className="min-w-0">
                <p className="text-xs font-bold text-[#2A1442]">Actualizar app</p>
                <p className="text-[11px] text-[#594372]">
                  Descarga la versión más reciente
                </p>
              </div>
              <button
                type="button"
                disabled={checkingUpdate}
                onClick={() => void handleForceRefreshApp()}
                className="min-h-[40px] px-3 py-1.5 rounded-xl bg-white border border-[#663399]/20 hover:bg-[#FAF5FF] text-[#663399] text-xs font-bold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0"
              >
                <RefreshCw
                  className={`w-3.5 h-3.5 ${checkingUpdate ? 'animate-spin' : ''}`}
                  aria-hidden="true"
                />
                {checkingUpdate ? 'Actualizando…' : 'Actualizar'}
              </button>
            </div>

            {activeGroup && onOpenSwitchGroup && (
              <div className="flex items-center justify-between gap-2 rounded-2xl bg-[#FDFBF7] border border-[#663399]/12 p-3.5">
                <div className="min-w-0">
                  <p className="text-xs font-bold text-[#2A1442]">Cambiar alumno o grupo</p>
                  <p className="text-[11px] text-[#594372] truncate">
                    Grupo actual: {activeGroup.name} ({activeGroup.code})
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenSwitchGroup();
                  }}
                  className="min-h-[40px] px-3 py-1.5 rounded-xl bg-white border border-[#663399]/20 hover:bg-[#FAF5FF] text-[#663399] text-xs font-bold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0"
                >
                  <Repeat2 className="w-3.5 h-3.5" aria-hidden="true" />
                  Cambiar
                </button>
              </div>
            )}
          </div>

          {/* 4. Short Privacy & Kid-Lock Note */}
          <div className="rounded-2xl bg-[#FDFBF7] border border-[#663399]/12 p-3.5 space-y-2.5 text-xs text-[#594372]">
            <div className="space-y-1">
              <p className="font-bold text-[#2A1442] inline-flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-[#663399]" aria-hidden="true" />
                Privacidad infantil
              </p>
              <p className="leading-relaxed">
                Sin anuncios ni rastreadores. Los audios solo se envían a tu maestra de Happy English si tú lo autorizas al terminar.
              </p>
            </div>
            <div className="pt-2 border-t border-[#663399]/10 space-y-1">
              <p className="font-bold text-[#2A1442]">
                ¿Tu peque presiona los botones de abajo?
              </p>
              <p className="leading-relaxed">
                HoneySpeak protege el botón Atrás mientras juegan. Si deseas bloqueo total del celular, activa <strong>Fijar app</strong> (Android) o <strong>Acceso Guiado</strong> (iPhone).
              </p>
            </div>
          </div>

          {/* Quiet Teacher-Only Login Footer (keeps Google sign-in out of parents' way) */}
          <div className="mt-auto pt-3 border-t border-[#663399]/10 flex items-center justify-between gap-2 text-xs text-[#594372]">
            {user ? (
              <>
                <span className="truncate">Sesión: {user.email}</span>
                <button
                  type="button"
                  disabled={authBusy}
                  onClick={async () => {
                    setAuthBusy(true);
                    try {
                      await signOutUser();
                    } finally {
                      setAuthBusy(false);
                    }
                  }}
                  className="font-bold text-[#663399] hover:text-[#4B2273] inline-flex items-center gap-1 whitespace-nowrap shrink-0"
                >
                  <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
                  Salir
                </button>
              </>
            ) : (
              <button
                type="button"
                disabled={authBusy}
                onClick={async () => {
                  setAuthBusy(true);
                  try {
                    await signInWithGoogle();
                  } finally {
                    setAuthBusy(false);
                  }
                }}
                className="mx-auto min-h-[36px] px-2 text-xs font-semibold text-[#594372] hover:text-[#663399] inline-flex items-center gap-1.5 transition-colors"
              >
                <GraduationCap className="w-3.5 h-3.5" aria-hidden="true" />
                <span>¿Eres maestra? Iniciar sesión</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

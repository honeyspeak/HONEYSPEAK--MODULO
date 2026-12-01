import { useEffect, useState } from 'react';
import type { User } from 'firebase/auth';
import {
  ArrowRight,
  Award,
  Cloud,
  GraduationCap,
  KeyRound,
  Loader2,
  ShieldCheck,
  Smartphone,
  Star,
  UserRound,
  X,
} from 'lucide-react';
import { isPrimaryTeacherUser, signInWithGoogle } from '../firebase';
import {
  fetchClassGroupByCode,
  isValidGroupCodeFormat,
  normalizeGroupCode,
  sanitizeGroupCodeWhileTyping,
} from '../services/classGroupsService';
import {
  formatModuleLabel,
  isTrialModule,
  MODALITY_META,
  PROGRAM_META,
  type ClassGroupDoc,
  type StudentLocalProfile,
  type StudentProgressDoc,
} from '../types/groups';
import { HoneyBotMascot } from './HoneyBotMascot';

interface GroupJoinModalProps {
  initialCode?: string;
  initialStudentName?: string;
  canDismiss?: boolean;
  user?: User | null;
  isSignedIn?: boolean;
  savedProfiles?: StudentProgressDoc[];
  loadingSavedProfiles?: boolean;
  onDismiss?: () => void;
  onJoined: (profile: StudentLocalProfile, group: ClassGroupDoc) => void;
  onJoinedWithCloud?: (
    profile: StudentLocalProfile,
    group: ClassGroupDoc,
    signedInUser: User,
  ) => Promise<void> | void;
  onSelectSavedProfile?: (progress: StudentProgressDoc) => Promise<void> | void;
}

export function GroupJoinModal({
  initialCode = '',
  initialStudentName = '',
  canDismiss = false,
  user = null,
  isSignedIn = false,
  savedProfiles = [],
  loadingSavedProfiles = false,
  onDismiss,
  onJoined,
  onJoinedWithCloud,
  onSelectSavedProfile,
}: GroupJoinModalProps) {
  const [codeInput, setCodeInput] = useState(normalizeGroupCode(initialCode));
  const [studentName, setStudentName] = useState(initialStudentName);
  const [previewGroup, setPreviewGroup] = useState<ClassGroupDoc | null>(null);
  const [checkingMode, setCheckingMode] = useState<'cloud' | 'local' | null>(null);
  const [selectingProfileId, setSelectingProfileId] = useState<string | null>(null);
  const [signingInTeacher, setSigningInTeacher] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [showCodeEditor, setShowCodeEditor] = useState(false);

  const isParentSignedIn = Boolean(user && user.emailVerified && !isPrimaryTeacherUser(user));
  const isTrialPreview = Boolean(previewGroup && isTrialModule(previewGroup.activeModule));
  const isStreamlinedTrialPreview = Boolean(
    isTrialPreview && (previewGroup?.program === 'royals' || previewGroup?.program === 'honeybees'),
  );
  const isPrefilledTrialDirect = Boolean(
    isTrialPreview && normalizeGroupCode(initialCode) && !showCodeEditor && !canDismiss,
  );
  const busy = checkingMode !== null || selectingProfileId !== null || signingInTeacher;

  // Keep input synced if opened from a direct ?grupo=CODE link
  useEffect(() => {
    const clean = normalizeGroupCode(initialCode);
    if (!clean) return;
    setCodeInput(clean);
  }, [initialCode]);

  // Live debounced group preview whenever a valid code is entered or pre-filled
  useEffect(() => {
    const clean = normalizeGroupCode(codeInput);
    if (!isValidGroupCodeFormat(clean)) {
      setPreviewGroup(null);
      return;
    }
    let active = true;
    const timer = setTimeout(() => {
      fetchClassGroupByCode(clean)
        .then((found) => {
          if (active) {
            setPreviewGroup(found && found.active ? found : null);
          }
        })
        .catch(() => {
          if (active) setPreviewGroup(null);
        });
    }, 280);
    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [codeInput]);

  const validateAndFetchGroup = async (): Promise<{
    cleanName: string;
    group: ClassGroupDoc;
  } | null> => {
    setErrorMsg(null);
    const cleanCode = normalizeGroupCode(codeInput);
    const cleanName = studentName.trim().slice(0, 60);

    if (!isValidGroupCodeFormat(cleanCode)) {
      setErrorMsg('Escribe el código de tu grupo (ej. BEES-M1-PR).');
      return null;
    }
    if (!cleanName) {
      setErrorMsg('Escribe el nombre del alumno para continuar.');
      return null;
    }

    const group = await fetchClassGroupByCode(cleanCode);
    if (!group) {
      setErrorMsg(
        `No encontramos el grupo "${cleanCode}". Verifica el código con tu maestra de Happy English.`,
      );
      return null;
    }
    if (!group.active) {
      setErrorMsg(
        `El grupo "${cleanCode}" está pausado por tu maestra. Pídele tu nuevo código.`,
      );
      return null;
    }

    return { cleanName, group };
  };

  const handleJoinWithGoogle = async (e: React.FormEvent) => {
    e.preventDefault();
    setCheckingMode('cloud');
    try {
      const validated = await validateAndFetchGroup();
      if (!validated) return;

      let signedInUser = user;
      if (!signedInUser) {
        try {
          signedInUser = await signInWithGoogle();
        } catch {
          setErrorMsg(
            'No se completó el inicio de sesión con Google. Puedes intentar de nuevo o entrar sin correo abajo.',
          );
          return;
        }
      }

      if (onJoinedWithCloud && signedInUser && !isPrimaryTeacherUser(signedInUser)) {
        await onJoinedWithCloud(
          { studentName: validated.cleanName, groupCode: validated.group.code },
          validated.group,
          signedInUser,
        );
      } else {
        onJoined(
          { studentName: validated.cleanName, groupCode: validated.group.code },
          validated.group,
        );
      }
    } catch {
      setErrorMsg('No pudimos guardar tu avance en la nube. Revisa tu conexión o entra sin correo.');
    } finally {
      setCheckingMode(null);
    }
  };

  const handleJoinWithoutEmail = async () => {
    setCheckingMode('local');
    try {
      const validated = await validateAndFetchGroup();
      if (!validated) return;
      onJoined(
        { studentName: validated.cleanName, groupCode: validated.group.code },
        validated.group,
      );
    } catch {
      setErrorMsg('No pudimos verificar el código. Revisa tu conexión a internet.');
    } finally {
      setCheckingMode(null);
    }
  };

  const handlePickSavedProfile = async (profile: StudentProgressDoc) => {
    if (!onSelectSavedProfile) return;
    setSelectingProfileId(profile.progressId);
    setErrorMsg(null);
    try {
      await onSelectSavedProfile(profile);
    } catch (err) {
      setErrorMsg(
        err instanceof Error && err.message
          ? err.message
          : 'No pudimos abrir este perfil. Verifica el código del grupo con tu maestra.',
      );
    } finally {
      setSelectingProfileId(null);
    }
  };

  const handleTeacherGoogleLogin = async () => {
    setSigningInTeacher(true);
    setErrorMsg(null);
    try {
      await signInWithGoogle();
    } catch {
      setErrorMsg('No se pudo abrir el inicio de sesión de Google. Intenta de nuevo.');
    } finally {
      setSigningInTeacher(false);
    }
  };

  return (
    <section className="w-full max-w-lg mx-auto px-4 sm:px-6 py-6 sm:py-10">
      <div className="relative bg-white rounded-3xl border border-[#663399]/16 p-6 sm:p-8 shadow-sm space-y-5">
        {canDismiss && onDismiss && (
          <button
            type="button"
            onClick={onDismiss}
            aria-label="Cerrar cambio de grupo"
            className="absolute top-4 right-4 min-w-[40px] min-h-[40px] rounded-xl bg-[#FAF5FF] hover:bg-[#EFE4FA] text-[#663399] flex items-center justify-center transition-colors"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        )}

        <div className="flex flex-col items-center text-center gap-3">
          <div className="w-32 h-32 sm:w-36 sm:h-36 rounded-full bg-[#FFF7CC]/80 flex items-center justify-center p-2">
            <HoneyBotMascot
              mood="greeting"
              size="md"
              variant={previewGroup?.program === 'royals' ? 'royal' : 'default'}
            />
          </div>

          <div className="space-y-1">
            <p className="text-xs font-bold text-[#663399]">
              Happy English · HoneySpeak
            </p>
            <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#2A1442] tracking-tight text-balance">
              {canDismiss
                ? 'Cambiar alumno o grupo'
                : isTrialPreview && previewGroup
                  ? `¡Bienvenido a tu Clase Muestra de ${PROGRAM_META[previewGroup.program].label}!`
                  : '¡Bienvenido a HoneySpeak!'}
            </h1>
            <p className="text-xs sm:text-sm text-[#594372] max-w-sm mx-auto">
              {isPrefilledTrialDirect
                ? 'Solo escribe tu nombre y toca Empezar para hacer tu repaso interactivo.'
                : 'Escribe el código de tu grupo y el nombre del alumno para ver sus sesiones.'}
            </p>
          </div>
        </div>

        {/* 1-tap Saved Sibling Profiles when signed in with Google */}
        {isParentSignedIn && (loadingSavedProfiles || savedProfiles.length > 0) && (
          <div className="rounded-2xl bg-[#FAF5FF] border border-[#663399]/18 p-4 space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs font-extrabold text-[#2A1442] inline-flex items-center gap-1.5">
                <Cloud className="w-3.5 h-3.5 text-[#663399]" aria-hidden="true" />
                Alumnos guardados en tu cuenta
              </p>
              {user?.email && (
                <span className="text-[11px] text-[#594372] truncate max-w-[160px]">
                  {user.email}
                </span>
              )}
            </div>

            {loadingSavedProfiles ? (
              <div className="py-3 flex items-center justify-center gap-2 text-xs text-[#594372]">
                <Loader2 className="w-4 h-4 animate-spin text-[#663399]" aria-hidden="true" />
                Buscando perfiles guardados…
              </div>
            ) : (
              <div className="space-y-2">
                {savedProfiles.map((profile) => {
                  const isPicking = selectingProfileId === profile.progressId;
                  return (
                    <button
                      key={profile.progressId}
                      type="button"
                      disabled={busy}
                      onClick={() => void handlePickSavedProfile(profile)}
                      className="w-full min-h-[54px] px-3.5 py-2.5 rounded-xl bg-white hover:bg-[#FFFDF2] border border-[#663399]/16 hover:border-[#663399]/40 disabled:opacity-60 text-left flex items-center justify-between gap-3 transition-all"
                    >
                      <div className="min-w-0">
                        <p className="font-display text-sm font-extrabold text-[#2A1442] truncate">
                          {profile.studentName}
                        </p>
                        <p className="text-[11px] text-[#594372] truncate">
                          {profile.groupCode} · {profile.completedSessionKeys.length}{' '}
                          {profile.completedSessionKeys.length === 1 ? 'sesión' : 'sesiones'} ·{' '}
                          <Award className="w-3 h-3 inline text-[#D9A700]" aria-hidden="true" />{' '}
                          {profile.gamesBadges.length}
                        </p>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <span className="px-2 py-0.5 rounded-lg bg-[#FFF7CC] text-[#2A1442] text-[11px] font-extrabold inline-flex items-center gap-1 tabular-nums">
                          <Star
                            className="w-3 h-3 text-[#D9A700] fill-[#FFD600]"
                            aria-hidden="true"
                          />
                          {profile.totalStars}
                        </span>
                        {isPicking ? (
                          <Loader2
                            className="w-4 h-4 animate-spin text-[#663399]"
                            aria-hidden="true"
                          />
                        ) : (
                          <ArrowRight className="w-4 h-4 text-[#663399]" aria-hidden="true" />
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>
            )}

            <p className="text-[11px] text-center text-[#594372] pt-1">
              O agrega otro alumno / nuevo código aquí abajo:
            </p>
          </div>
        )}

        {previewGroup && (
          <div className="rounded-2xl bg-[#FFFDF2] border border-[#FFD600]/80 px-4 py-3 text-center space-y-0.5">
            <p className="font-display text-sm font-extrabold text-[#2A1442]">
              {PROGRAM_META[previewGroup.program].label} · {formatModuleLabel(previewGroup.activeModule)}
            </p>
            <p className="text-xs text-[#594372]">
              {previewGroup.name} ({MODALITY_META[previewGroup.modality].label})
            </p>
          </div>
        )}

        <form
          onSubmit={(e) => {
            if (isTrialPreview && !isParentSignedIn) {
              e.preventDefault();
              void handleJoinWithoutEmail();
            } else {
              void handleJoinWithGoogle(e);
            }
          }}
          className="space-y-4"
        >
          {isPrefilledTrialDirect && previewGroup ? (
            <div className="flex items-center justify-between gap-2 text-xs text-[#594372] px-1">
              <span>
                Grupo listo: <strong className="text-[#2A1442]">{previewGroup.code}</strong>
              </span>
              <button
                type="button"
                onClick={() => setShowCodeEditor(true)}
                className="font-bold text-[#663399] hover:underline whitespace-nowrap"
              >
                Cambiar código
              </button>
            </div>
          ) : (
            <label className="space-y-1.5 block">
              <span className="text-xs font-bold text-[#2A1442] inline-flex items-center gap-1.5">
                <KeyRound className="w-3.5 h-3.5 text-[#663399]" aria-hidden="true" />
                Código del grupo
              </span>
              <input
                type="text"
                required
                maxLength={24}
                value={codeInput}
                onChange={(e) => {
                  setCodeInput(sanitizeGroupCodeWhileTyping(e.target.value));
                  setErrorMsg(null);
                }}
                placeholder="Ej. ROYALS-MUESTRA o BEES-M1-PR"
                autoCapitalize="characters"
                autoComplete="off"
                className="w-full min-h-[50px] px-4 py-2.5 rounded-2xl bg-[#FDFBF7] border-2 border-[#663399]/20 focus:border-[#663399] text-base font-display font-extrabold tracking-wider text-[#2A1442] uppercase placeholder:normal-case placeholder:font-normal placeholder:tracking-normal placeholder:text-[#7E6B94] focus:outline-none"
              />
            </label>
          )}

          <label className="space-y-1.5 block">
            <span className="text-xs font-bold text-[#2A1442] inline-flex items-center gap-1.5">
              <UserRound className="w-3.5 h-3.5 text-[#663399]" aria-hidden="true" />
              {isTrialPreview ? 'Tu nombre' : 'Nombre del alumno'}
            </span>
            <input
              type="text"
              required
              maxLength={60}
              value={studentName}
              onChange={(e) => {
                setStudentName(e.target.value);
                setErrorMsg(null);
              }}
              placeholder={isTrialPreview ? 'Ej. Sofía' : 'Ej. Mateo López'}
              className="w-full min-h-[50px] px-4 py-2.5 rounded-2xl bg-[#FDFBF7] border-2 border-[#663399]/20 focus:border-[#663399] text-base font-semibold text-[#2A1442] placeholder:font-normal placeholder:text-[#7E6B94] focus:outline-none"
            />
          </label>

          {errorMsg && (
            <p className="text-xs font-semibold text-red-700 bg-red-50 border border-red-200 rounded-xl p-3">
              {errorMsg}
            </p>
          )}

          {isTrialPreview && !isParentSignedIn ? (
            /* Zero-friction 1-tap primary start for Trial Class families */
            <div className="space-y-2.5 pt-1">
              <button
                type="submit"
                disabled={busy}
                className="w-full min-h-[58px] px-5 py-3.5 rounded-2xl bg-[#663399] hover:bg-[#552882] border-b-4 border-[#4A1F75] active:translate-y-0.5 active:border-b-2 disabled:opacity-60 text-white font-display text-base sm:text-lg font-extrabold shadow-lg shadow-[#663399]/25 inline-flex items-center justify-center gap-2.5 transition-all"
              >
                {checkingMode === 'local' ? (
                  <Loader2 className="w-5 h-5 animate-spin" aria-hidden="true" />
                ) : (
                  <>
                    <span>
                      {isStreamlinedTrialPreview
                        ? 'Entrar a mi misión'
                        : '¡Empezar mi Clase Muestra!'}
                    </span>
                    <ArrowRight className="w-5 h-5 text-[#FFD600] shrink-0" aria-hidden="true" />
                  </>
                )}
              </button>

              {isStreamlinedTrialPreview ? (
                <div className="text-center space-y-1 pt-0.5">
                  <p className="text-[11px] text-[#594372]">
                    Tu progreso se guarda en este dispositivo, sin crear cuenta.
                  </p>
                  <button
                    type="button"
                    disabled={busy}
                    onClick={(e) => void handleJoinWithGoogle(e)}
                    className="min-h-[36px] px-3 py-1 rounded-xl text-xs font-semibold text-[#663399] hover:bg-[#FAF5FF] inline-flex items-center justify-center gap-1.5 transition-colors"
                  >
                    {checkingMode === 'cloud' ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin text-[#663399]" aria-hidden="true" />
                    ) : (
                      <Cloud className="w-3.5 h-3.5 text-[#663399]" aria-hidden="true" />
                    )}
                    <span>Opcional: guardar con Google</span>
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  disabled={busy}
                  onClick={(e) => void handleJoinWithGoogle(e)}
                  className="w-full min-h-[46px] px-5 py-2.5 rounded-2xl bg-[#FAF5FF] hover:bg-[#EFE4FA] border border-[#663399]/20 disabled:opacity-60 active:scale-[0.98] text-[#4B2273] font-display text-sm font-bold inline-flex items-center justify-center gap-2 transition-all"
                >
                  {checkingMode === 'cloud' ? (
                    <Loader2 className="w-4 h-4 animate-spin text-[#663399]" aria-hidden="true" />
                  ) : (
                    <>
                      <Cloud className="w-4 h-4 text-[#663399] shrink-0" aria-hidden="true" />
                      <span>O entrar con Google (guardar en la nube)</span>
                    </>
                  )}
                </button>
              )}
            </div>
          ) : (
            /* Regular enrolled students: Primary cloud sync with Google + local fallback */
            <div className="space-y-2.5 pt-1">
              <button
                type="submit"
                disabled={busy}
                className="w-full min-h-[56px] px-5 py-3.5 rounded-2xl bg-[#663399] hover:bg-[#552882] disabled:opacity-60 active:scale-[0.98] text-white font-display text-base sm:text-lg font-extrabold shadow-lg shadow-[#663399]/25 inline-flex items-center justify-center gap-2.5 transition-all"
              >
                {checkingMode === 'cloud' ? (
                  <Loader2 className="w-5 h-5 animate-spin" aria-hidden="true" />
                ) : (
                  <>
                    <Cloud className="w-5 h-5 text-[#FFD600] shrink-0" aria-hidden="true" />
                    <span>
                      {isParentSignedIn
                        ? 'Entrar y guardar mi avance'
                        : 'Entrar con Google · Guardar mi avance'}
                    </span>
                  </>
                )}
              </button>

              <button
                type="button"
                disabled={busy}
                onClick={() => void handleJoinWithoutEmail()}
                className="w-full min-h-[48px] px-5 py-2.5 rounded-2xl bg-[#FAF5FF] hover:bg-[#EFE4FA] border border-[#663399]/20 disabled:opacity-60 active:scale-[0.98] text-[#4B2273] font-display text-sm font-bold inline-flex items-center justify-center gap-2 transition-all"
              >
                {checkingMode === 'local' ? (
                  <Loader2 className="w-4 h-4 animate-spin text-[#663399]" aria-hidden="true" />
                ) : (
                  <>
                    <Smartphone className="w-4 h-4 text-[#663399] shrink-0" aria-hidden="true" />
                    <span>Entrar sin correo (solo en este celular)</span>
                  </>
                )}
              </button>
            </div>
          )}
        </form>

        <div className="pt-2 border-t border-[#663399]/10 flex flex-col items-center gap-2 text-center">
          {!isSignedIn && (
            <button
              type="button"
              disabled={busy}
              onClick={() => void handleTeacherGoogleLogin()}
              className="min-h-[40px] px-3 py-1.5 rounded-xl text-xs font-bold text-[#663399] hover:bg-[#FAF5FF] inline-flex items-center gap-1.5 transition-colors"
            >
              {signingInTeacher ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
              ) : (
                <GraduationCap className="w-4 h-4" aria-hidden="true" />
              )}
              <span>Soy maestra · Iniciar sesión con Google</span>
            </button>
          )}

          {!isStreamlinedTrialPreview && (
            <p className="text-[11px] text-[#594372] inline-flex items-center gap-1.5 pt-1">
              <ShieldCheck className="w-3.5 h-3.5 text-[#663399] shrink-0" aria-hidden="true" />
              <span>Con Google tu avance se guarda en la nube y puedes cambiar de celular</span>
            </p>
          )}
        </div>
      </div>
    </section>
  );
}

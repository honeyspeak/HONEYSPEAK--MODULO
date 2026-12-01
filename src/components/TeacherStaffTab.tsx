import { useState } from 'react';
import {
  Check,
  CheckCircle2,
  Clock,
  Copy,
  Loader2,
  Mail,
  MessageCircle,
  PauseCircle,
  Pencil,
  PlayCircle,
  Plus,
  Presentation,
  RefreshCw,
  ShieldCheck,
  Trash2,
  UserPlus,
  Users,
  X,
} from 'lucide-react';
import { copyTextSafely } from '../services/pwaInstallStore';
import {
  buildTeacherAccessUrl,
  deleteInvitedTeacher,
  inviteTeacherByEmail,
  updateInvitedTeacher,
} from '../services/teachersService';
import {
  formatModuleShortLabel,
  PROGRAM_META,
  type AcademyProgram,
  type ClassGroupDoc,
  type TeacherAccessScope,
  type TeacherProfileDoc,
} from '../types/groups';

const PROGRAM_OPTIONS: AcademyProgram[] = ['honeybees', 'explorers', 'royals'];

interface TeacherStaffTabProps {
  teachers: TeacherProfileDoc[];
  groups: ClassGroupDoc[];
  loading: boolean;
  syncingUids: boolean;
  onSyncNow: () => Promise<void>;
}

export function TeacherStaffTab({
  teachers,
  groups,
  loading,
  syncingUids,
  onSyncNow,
}: TeacherStaffTabProps) {
  const [displayName, setDisplayName] = useState('');
  const [email, setEmail] = useState('');
  const [accessScope, setAccessScope] = useState<TeacherAccessScope>('classes_only');
  const [selectedPrograms, setSelectedPrograms] = useState<AcademyProgram[]>([
    'honeybees',
    'explorers',
    'royals',
  ]);
  const [canAccessLiveClass, setCanAccessLiveClass] = useState(true);
  const [selectedCodes, setSelectedCodes] = useState<string[]>([]);
  const [savingNew, setSavingNew] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [formSuccess, setFormSuccess] = useState<string | null>(null);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [editName, setEditName] = useState('');
  const [editScope, setEditScope] = useState<TeacherAccessScope>('classes_only');
  const [editPrograms, setEditPrograms] = useState<AcademyProgram[]>([
    'honeybees',
    'explorers',
    'royals',
  ]);
  const [editLiveClass, setEditLiveClass] = useState(true);
  const [editCodes, setEditCodes] = useState<string[]>([]);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const toggleCode = (list: string[], code: string): string[] =>
    list.includes(code) ? list.filter((c) => c !== code) : [...list, code];

  const toggleProgram = (
    list: AcademyProgram[],
    prog: AcademyProgram,
  ): AcademyProgram[] => {
    if (list.includes(prog)) {
      if (list.length <= 1) return list; // Always keep at least 1 level
      return list.filter((p) => p !== prog);
    }
    return [...list, prog];
  };

  const handleInviteSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    setFormSuccess(null);
    setSavingNew(true);
    try {
      const saved = await inviteTeacherByEmail({
        displayName,
        email,
        accessScope,
        allowedPrograms: selectedPrograms,
        canAccessLiveClass,
        assignedGroupCodes: selectedCodes,
      });
      setDisplayName('');
      setEmail('');
      setAccessScope('classes_only');
      setSelectedPrograms(['honeybees', 'explorers', 'royals']);
      setCanAccessLiveClass(true);
      setSelectedCodes([]);
      setFormSuccess(
        `¡Listo! Se autorizó a ${saved.displayName} (${saved.email}) con acceso "${
          saved.accessScope === 'classes_only'
            ? 'Solo ver clases y actividades'
            : 'Clases + calificar grupos'
        }"${saved.canAccessLiveClass ? ' + material de Clase en Vivo' : ''}. Comparte el enlace de acceso para que entre con Google.`,
      );
      void onSyncNow();
    } catch (err) {
      setFormError(
        err instanceof Error && !err.message.startsWith('{')
          ? err.message
          : 'No se pudo autorizar el correo. Verifica los datos e intenta de nuevo.',
      );
    } finally {
      setSavingNew(false);
    }
  };

  const handleStartEdit = (t: TeacherProfileDoc) => {
    setEditingId(t.teacherId);
    setEditName(t.displayName);
    setEditScope(t.accessScope || 'group_teacher');
    setEditPrograms(
      t.allowedPrograms && t.allowedPrograms.length > 0
        ? t.allowedPrograms
        : ['honeybees', 'explorers', 'royals'],
    );
    setEditLiveClass(t.canAccessLiveClass ?? true);
    setEditCodes(t.assignedGroupCodes);
  };

  const handleSaveEdit = async (teacherId: string) => {
    setBusyId(teacherId);
    setFormError(null);
    try {
      await updateInvitedTeacher(teacherId, {
        displayName: editName,
        accessScope: editScope,
        allowedPrograms: editPrograms,
        canAccessLiveClass: editLiveClass,
        assignedGroupCodes: editCodes,
      });
      setEditingId(null);
      void onSyncNow();
    } catch (err) {
      setFormError(
        err instanceof Error && !err.message.startsWith('{')
          ? err.message
          : 'No se pudieron guardar los cambios.',
      );
    } finally {
      setBusyId(null);
    }
  };

  const handleToggleActive = async (t: TeacherProfileDoc) => {
    setBusyId(t.teacherId);
    try {
      await updateInvitedTeacher(t.teacherId, { active: !t.active });
      void onSyncNow();
    } finally {
      setBusyId(null);
    }
  };

  const handleDeleteTeacher = async (teacherId: string) => {
    setBusyId(teacherId);
    try {
      await deleteInvitedTeacher(teacherId);
      setConfirmDeleteId(null);
      void onSyncNow();
    } finally {
      setBusyId(null);
    }
  };

  const handleCopyInvite = async (t: TeacherProfileDoc, kind: 'wa' | 'link') => {
    const accessUrl = buildTeacherAccessUrl();
    const programsText = (t.allowedPrograms || PROGRAM_OPTIONS)
      .map((p) => PROGRAM_META[p].label)
      .join(', ');
    const groupsText =
      t.assignedGroupCodes.length > 0
        ? t.assignedGroupCodes.join(', ')
        : 'los grupos que te asignaré pronto';
    const liveText = t.canAccessLiveClass ? ' y el material de Clase en Vivo' : '';
    const text =
      kind === 'wa'
        ? t.accessScope === 'classes_only'
          ? `¡Hola ${t.displayName}! 🐝 Ya tienes acceso como maestra en HoneySpeak (Happy English).\nEntra aquí con tu correo de Google (${t.email}) para ver las clases, actividades${liveText} de ${programsText}:\n${accessUrl}`
          : `¡Hola ${t.displayName}! 🐝 Ya tienes acceso como maestra en HoneySpeak (Happy English).\nEntra aquí con tu correo de Google (${t.email}) para ver tus clases${liveText} y calificar tus grupos asignados (${groupsText}):\n${accessUrl}`
        : accessUrl;
    const ok = await copyTextSafely(text);
    if (ok) {
      setCopiedId(`${t.teacherId}_${kind}`);
      setTimeout(() => setCopiedId(null), 2600);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header Explanation Banner */}
      <div className="bg-white rounded-3xl border border-[#663399]/16 p-5 sm:p-6 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-1.5 text-xs font-bold text-[#663399]">
            <ShieldCheck className="w-4 h-4" aria-hidden="true" />
            <span>Control de Administradora Principal</span>
          </div>
          <h2 className="font-display text-xl sm:text-2xl font-extrabold text-[#2A1442]">
            Equipo de Maestras y Permisos por Grupo
          </h2>
          <p className="text-xs sm:text-sm text-[#594372] max-w-2xl">
            Tú conservas el control total como administradora. Las maestras que invites con su correo de Google solo pueden{' '}
            <strong className="text-[#2A1442]">ver las clases que impartirán</strong> (incluyendo Clase en Vivo) y{' '}
            <strong className="text-[#2A1442]">calificar o comentar únicamente sus grupos asignados</strong>.
          </p>
        </div>

        <button
          type="button"
          disabled={syncingUids}
          onClick={() => void onSyncNow()}
          className="min-h-[42px] px-4 py-2 rounded-xl bg-[#FAF5FF] hover:bg-[#EFE4FA] disabled:opacity-60 text-[#663399] text-xs font-bold inline-flex items-center justify-center gap-1.5 shrink-0 whitespace-nowrap transition-colors"
        >
          <RefreshCw
            className={`w-4 h-4 ${syncingUids ? 'animate-spin' : ''}`}
            aria-hidden="true"
          />
          {syncingUids ? 'Sincronizando permisos…' : 'Sincronizar permisos'}
        </button>
      </div>

      {/* Add Teacher Form */}
      <form
        onSubmit={handleInviteSubmit}
        className="bg-white rounded-3xl border-2 border-[#663399]/18 p-5 sm:p-6 shadow-sm space-y-4"
      >
        <div className="flex items-center gap-2.5">
          <span className="w-10 h-10 rounded-2xl bg-[#FFD600] text-[#2A1442] flex items-center justify-center shrink-0">
            <UserPlus className="w-5 h-5" aria-hidden="true" />
          </span>
          <div>
            <h3 className="font-display text-lg font-extrabold text-[#2A1442]">
              Dar acceso a una nueva maestra
            </h3>
            <p className="text-xs text-[#594372]">
              Agrega el correo de Google con el que entrará y marca los grupos que puede ver y calificar.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <label className="space-y-1 block">
            <span className="text-xs font-bold text-[#2A1442]">Nombre de la maestra *</span>
            <input
              type="text"
              required
              maxLength={80}
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              placeholder="Ej. Miss Sofía"
              className="w-full min-h-[44px] px-3.5 py-2 rounded-xl bg-[#FDFBF7] border border-[#663399]/20 text-sm text-[#2A1442] focus:outline-none focus:border-[#663399]"
            />
          </label>

          <label className="space-y-1 block">
            <span className="text-xs font-bold text-[#2A1442]">Correo de Google *</span>
            <div className="relative">
              <Mail
                className="w-4 h-4 text-[#7E6B94] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                type="email"
                required
                maxLength={120}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="maestra@gmail.com"
                className="w-full min-h-[44px] pl-10 pr-3.5 py-2 rounded-xl bg-[#FDFBF7] border border-[#663399]/20 text-sm text-[#2A1442] focus:outline-none focus:border-[#663399]"
              />
            </div>
          </label>
        </div>

        {/* Access Scope Selector */}
        <div className="space-y-2">
          <p className="text-xs font-bold text-[#2A1442]">Nivel de acceso *</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => setAccessScope('classes_only')}
              className={`p-3.5 rounded-2xl border-2 text-left transition-all space-y-1 ${
                accessScope === 'classes_only'
                  ? 'bg-[#FFFDF2] border-[#663399] shadow-xs'
                  : 'bg-[#FDFBF7] border-[#663399]/14 hover:border-[#663399]/35'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-display text-sm font-extrabold text-[#2A1442]">
                  Solo ver clases y actividades
                </span>
                <span
                  className={`px-2 py-0.5 rounded-md text-[10px] font-extrabold ${
                    accessScope === 'classes_only'
                      ? 'bg-[#FFD600] text-[#2A1442]'
                      : 'bg-[#FAF5FF] text-[#663399]'
                  }`}
                >
                  Limitado
                </span>
              </div>
              <p className="text-[11px] text-[#594372] leading-relaxed">
                Solo ve las actividades y Clase en Vivo de los niveles que elijas. No ve alumnos, audios ni calificaciones.
              </p>
            </button>

            <button
              type="button"
              onClick={() => setAccessScope('group_teacher')}
              className={`p-3.5 rounded-2xl border-2 text-left transition-all space-y-1 ${
                accessScope === 'group_teacher'
                  ? 'bg-[#FAF5FF] border-[#663399] shadow-xs'
                  : 'bg-[#FDFBF7] border-[#663399]/14 hover:border-[#663399]/35'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-display text-sm font-extrabold text-[#2A1442]">
                  Clases + calificar grupos
                </span>
                <span className="px-2 py-0.5 rounded-md bg-[#FAF5FF] text-[#663399] text-[10px] font-extrabold">
                  Maestra de grupo
                </span>
              </div>
              <p className="text-[11px] text-[#594372] leading-relaxed">
                Además de ver clases y actividades, puede ver el avance y escuchar audios solo de sus grupos asignados.
              </p>
            </button>
          </div>
        </div>

        {/* Allowed Programs Selector */}
        <div className="space-y-2">
          <p className="text-xs font-bold text-[#2A1442]">
            Niveles que puede ver e impartir ({selectedPrograms.length} seleccionados)
          </p>
          <div className="flex flex-wrap gap-2">
            {PROGRAM_OPTIONS.map((prog) => {
              const checked = selectedPrograms.includes(prog);
              const meta = PROGRAM_META[prog];
              return (
                <button
                  key={prog}
                  type="button"
                  onClick={() => setSelectedPrograms((prev) => toggleProgram(prev, prog))}
                  className={`min-h-[42px] px-3.5 py-2 rounded-xl border-2 text-xs font-extrabold inline-flex items-center gap-2 transition-all ${
                    checked
                      ? 'bg-[#663399] border-[#663399] text-white'
                      : 'bg-[#FDFBF7] border-[#663399]/16 text-[#594372] hover:border-[#663399]/40'
                  }`}
                >
                  <span>
                    {meta.label} ({meta.ageRange})
                  </span>
                  {checked && <Check className="w-3.5 h-3.5 text-[#FFD600] stroke-[3]" aria-hidden="true" />}
                </button>
              );
            })}
          </div>
        </div>

        {/* Live Class Teaching Material Toggle */}
        <label
          className={`flex items-start gap-3 p-3.5 rounded-2xl border-2 cursor-pointer transition-all ${
            canAccessLiveClass
              ? 'bg-[#FFFDF2] border-[#FFD600]'
              : 'bg-[#FDFBF7] border-[#663399]/14 hover:border-[#663399]/35'
          }`}
        >
          <input
            type="checkbox"
            checked={canAccessLiveClass}
            onChange={(e) => setCanAccessLiveClass(e.target.checked)}
            className="mt-0.5 w-5 h-5 accent-[#663399] shrink-0"
          />
          <div className="space-y-0.5">
            <span className="font-display text-sm font-extrabold text-[#2A1442] inline-flex items-center gap-1.5">
              <Presentation className="w-4 h-4 text-[#663399] shrink-0" aria-hidden="true" />
              Dar acceso a la Clase en Vivo (material y presentación)
            </span>
            <p className="text-[11px] text-[#594372] leading-relaxed">
              Permite abrir la pestaña <strong>Clase en Vivo (40 min)</strong> con diapositivas, ruleta, Mystery Box y tarjeta VIP para proyectar en Zoom/Meet.
            </p>
          </div>
        </label>

        <div className="space-y-2">
          <p className="text-xs font-bold text-[#2A1442]">
            Grupos asignados ({selectedCodes.length} seleccionados){' '}
            {accessScope === 'classes_only' && (
              <span className="font-normal text-[#594372]">— opcional en modo limitado</span>
            )}
          </p>
          {groups.length === 0 ? (
            <p className="text-xs text-[#594372] bg-[#FAF5FF] rounded-xl p-3">
              Primero crea al menos un grupo en la pestaña <strong>Grupos y Candados</strong> (o puedes asignarlos después).
            </p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
              {groups.map((g) => {
                const checked = selectedCodes.includes(g.code);
                return (
                  <button
                    key={g.code}
                    type="button"
                    onClick={() => setSelectedCodes((prev) => toggleCode(prev, g.code))}
                    className={`min-h-[46px] px-3 py-2 rounded-xl border-2 text-left transition-all flex items-center justify-between gap-2 ${
                      checked
                        ? 'bg-[#FAF5FF] border-[#663399] text-[#2A1442]'
                        : 'bg-[#FDFBF7] border-[#663399]/14 text-[#594372] hover:border-[#663399]/40'
                    }`}
                  >
                    <div className="min-w-0">
                      <p className="font-display text-xs font-extrabold truncate">{g.name}</p>
                      <p className="text-[11px] font-semibold text-[#663399] truncate">
                        {g.code} · {PROGRAM_META[g.program].label} · {formatModuleShortLabel(g.activeModule)}
                      </p>
                    </div>
                    <span
                      className={`w-5 h-5 rounded-md flex items-center justify-center shrink-0 ${
                        checked ? 'bg-[#663399] text-white' : 'border border-[#663399]/30 bg-white'
                      }`}
                    >
                      {checked && <Check className="w-3.5 h-3.5 stroke-[3]" aria-hidden="true" />}
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {formError && (
          <p className="text-xs font-semibold text-red-700 bg-red-50 rounded-xl p-3">{formError}</p>
        )}
        {formSuccess && (
          <p className="text-xs font-semibold text-emerald-800 bg-emerald-50 rounded-xl p-3">
            {formSuccess}
          </p>
        )}

        <button
          type="submit"
          disabled={savingNew}
          className="min-h-[46px] px-6 py-2.5 rounded-xl bg-[#663399] hover:bg-[#552882] disabled:opacity-60 text-white font-display font-bold text-sm inline-flex items-center gap-2 transition-colors"
        >
          {savingNew ? (
            <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
          ) : (
            <Plus className="w-4 h-4 text-[#FFD600]" aria-hidden="true" />
          )}
          Autorizar maestra
        </button>
      </form>

      {/* Invited Teachers List */}
      <div className="space-y-3">
        <div className="flex items-center justify-between gap-2">
          <h3 className="font-display text-lg font-extrabold text-[#2A1442] inline-flex items-center gap-2">
            <Users className="w-5 h-5 text-[#663399]" aria-hidden="true" />
            Maestras autorizadas ({teachers.length})
          </h3>
        </div>

        {loading ? (
          <div className="bg-white rounded-3xl border border-[#663399]/14 p-10 text-center text-sm text-[#594372]">
            <Loader2 className="w-6 h-6 animate-spin text-[#663399] mx-auto mb-2" aria-hidden="true" />
            Cargando equipo de maestras…
          </div>
        ) : teachers.length === 0 ? (
          <div className="bg-white rounded-3xl border border-[#663399]/14 p-8 text-center space-y-2">
            <p className="font-display text-base font-extrabold text-[#2A1442]">
              Aún no has agregado otras maestras
            </p>
            <p className="text-xs text-[#594372] max-w-md mx-auto">
              Cuando autorices un correo arriba, compártele el enlace de acceso por WhatsApp para que inicie sesión con Google y vea solo los grupos que le asignaste.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {teachers.map((t) => {
              const isEditing = editingId === t.teacherId;
              const isBusy = busyId === t.teacherId;
              const isActivated = Boolean(t.uid);

              return (
                <article
                  key={t.teacherId}
                  className={`bg-white rounded-3xl p-5 shadow-sm space-y-4 border ${
                    t.active ? 'border-[#663399]/16' : 'border-gray-200 opacity-80'
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0 space-y-1">
                      <div className="flex flex-wrap items-center gap-1.5">
                        {!t.active ? (
                          <span className="px-2.5 py-0.5 rounded-lg bg-gray-100 text-gray-600 text-[11px] font-bold">
                            Pausada
                          </span>
                        ) : isActivated ? (
                          <span className="px-2.5 py-0.5 rounded-lg bg-emerald-50 text-emerald-700 text-[11px] font-bold inline-flex items-center gap-1">
                            <CheckCircle2 className="w-3 h-3" aria-hidden="true" />
                            Activa
                          </span>
                        ) : (
                          <span className="px-2.5 py-0.5 rounded-lg bg-[#FFF7CC] text-[#2A1442] text-[11px] font-bold inline-flex items-center gap-1">
                            <Clock className="w-3 h-3 text-[#663399]" aria-hidden="true" />
                            Esperando 1er acceso
                          </span>
                        )}
                        <span
                          className={`px-2 py-0.5 rounded-lg text-[11px] font-bold ${
                            t.accessScope === 'classes_only'
                              ? 'bg-[#FFF7CC] text-[#2A1442]'
                              : 'bg-[#FAF5FF] text-[#663399]'
                          }`}
                        >
                          {t.accessScope === 'classes_only'
                            ? 'Solo clases y actividades'
                            : 'Clases + calificar grupos'}
                        </span>
                        <span
                          className={`px-2 py-0.5 rounded-lg text-[11px] font-bold inline-flex items-center gap-1 ${
                            t.canAccessLiveClass
                              ? 'bg-[#EDE4F7] text-[#4B2273]'
                              : 'bg-gray-100 text-gray-500'
                          }`}
                        >
                          <Presentation className="w-3 h-3" aria-hidden="true" />
                          {t.canAccessLiveClass ? 'Clase en Vivo' : 'Sin Clase en Vivo'}
                        </span>
                      </div>

                      <h4 className="font-display text-lg font-extrabold text-[#2A1442] truncate">
                        {t.displayName}
                      </h4>
                      <p className="text-xs font-medium text-[#594372] truncate">{t.email}</p>
                    </div>

                    {!isEditing && (
                      <button
                        type="button"
                        onClick={() => handleStartEdit(t)}
                        className="min-h-[36px] px-3 py-1 rounded-xl bg-[#FAF5FF] hover:bg-[#EFE4FA] text-[#663399] text-xs font-bold inline-flex items-center gap-1 shrink-0"
                      >
                        <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
                        Editar permisos
                      </button>
                    )}
                  </div>

                  {isEditing ? (
                    <div className="space-y-3 pt-1">
                      <input
                        type="text"
                        maxLength={80}
                        value={editName}
                        onChange={(e) => setEditName(e.target.value)}
                        aria-label="Nombre de la maestra"
                        className="w-full min-h-[40px] px-3 py-1.5 rounded-xl bg-[#FDFBF7] border border-[#663399]/25 text-sm font-semibold text-[#2A1442] focus:outline-none focus:border-[#663399]"
                      />

                      <div className="grid grid-cols-2 gap-2">
                        <button
                          type="button"
                          onClick={() => setEditScope('classes_only')}
                          className={`min-h-[38px] px-2.5 py-1.5 rounded-xl border text-xs font-bold transition-colors ${
                            editScope === 'classes_only'
                              ? 'bg-[#FFD600] border-[#D4AC00] text-[#2A1442]'
                              : 'bg-[#FDFBF7] border-[#663399]/18 text-[#594372]'
                          }`}
                        >
                          Solo clases
                        </button>
                        <button
                          type="button"
                          onClick={() => setEditScope('group_teacher')}
                          className={`min-h-[38px] px-2.5 py-1.5 rounded-xl border text-xs font-bold transition-colors ${
                            editScope === 'group_teacher'
                              ? 'bg-[#663399] border-[#663399] text-white'
                              : 'bg-[#FDFBF7] border-[#663399]/18 text-[#594372]'
                          }`}
                        >
                          Clases + calificar
                        </button>
                      </div>

                      <div className="flex flex-wrap gap-1.5">
                        {PROGRAM_OPTIONS.map((prog) => {
                          const checked = editPrograms.includes(prog);
                          return (
                            <button
                              key={prog}
                              type="button"
                              onClick={() => setEditPrograms((prev) => toggleProgram(prev, prog))}
                              className={`min-h-[34px] px-2.5 py-1 rounded-lg border text-xs font-bold inline-flex items-center gap-1 ${
                                checked
                                  ? 'bg-[#663399] border-[#663399] text-white'
                                  : 'bg-[#FDFBF7] border-[#663399]/18 text-[#594372]'
                              }`}
                            >
                              {PROGRAM_META[prog].label}
                              {checked && <Check className="w-3 h-3 text-[#FFD600]" aria-hidden="true" />}
                            </button>
                          );
                        })}
                      </div>

                      <label
                        className={`flex items-center gap-2.5 px-3 py-2 rounded-xl border text-xs font-bold cursor-pointer ${
                          editLiveClass
                            ? 'bg-[#FFFDF2] border-[#FFD600] text-[#2A1442]'
                            : 'bg-[#FDFBF7] border-[#663399]/18 text-[#594372]'
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={editLiveClass}
                          onChange={(e) => setEditLiveClass(e.target.checked)}
                          className="w-4 h-4 accent-[#663399] shrink-0"
                        />
                        <Presentation className="w-3.5 h-3.5 text-[#663399] shrink-0" aria-hidden="true" />
                        <span>Acceso a material de Clase en Vivo (40 min)</span>
                      </label>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                        {groups.map((g) => {
                          const checked = editCodes.includes(g.code);
                          return (
                            <button
                              key={g.code}
                              type="button"
                              onClick={() => setEditCodes((prev) => toggleCode(prev, g.code))}
                              className={`min-h-[40px] px-2.5 py-1.5 rounded-xl border text-left text-xs font-bold flex items-center justify-between gap-2 ${
                                checked
                                  ? 'bg-[#663399] border-[#663399] text-white'
                                  : 'bg-[#FDFBF7] border-[#663399]/18 text-[#4A3363]'
                              }`}
                            >
                              <span className="truncate">
                                {g.code} · {g.name}
                              </span>
                              {checked && <Check className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />}
                            </button>
                          );
                        })}
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => void handleSaveEdit(t.teacherId)}
                          className="min-h-[38px] px-4 py-1.5 rounded-xl bg-[#663399] hover:bg-[#552882] disabled:opacity-60 text-white text-xs font-bold inline-flex items-center gap-1.5"
                        >
                          {isBusy ? (
                            <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
                          ) : (
                            <Check className="w-3.5 h-3.5" aria-hidden="true" />
                          )}
                          Guardar
                        </button>
                        <button
                          type="button"
                          onClick={() => setEditingId(null)}
                          className="min-h-[38px] px-3 py-1.5 rounded-xl bg-[#FAF5FF] text-[#594372] text-xs font-bold inline-flex items-center gap-1"
                        >
                          <X className="w-3.5 h-3.5" aria-hidden="true" />
                          Cancelar
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-2.5">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="text-[11px] font-bold text-[#594372]">Niveles:</span>
                        {(t.allowedPrograms || PROGRAM_OPTIONS).map((prog) => (
                          <span
                            key={prog}
                            className={`px-2 py-0.5 rounded-md text-[11px] font-extrabold ${PROGRAM_META[prog].badgeBg} ${PROGRAM_META[prog].badgeText}`}
                          >
                            {PROGRAM_META[prog].label}
                          </span>
                        ))}
                      </div>

                      <div className="space-y-1">
                        <p className="text-[11px] font-bold text-[#594372]">
                          Grupos asignados ({t.assignedGroupCodes.length}):
                        </p>
                        {t.assignedGroupCodes.length === 0 ? (
                          <p className="text-xs text-[#7E6B94]">
                            {t.accessScope === 'classes_only'
                              ? 'Puede ver las actividades de sus niveles sin ver datos de alumnos.'
                              : 'Sin grupos asignados todavía. Toca “Editar permisos” para asignarle clases.'}
                          </p>
                        ) : (
                          <div className="flex flex-wrap gap-1.5">
                            {t.assignedGroupCodes.map((code) => {
                              const g = groups.find((item) => item.code === code);
                              return (
                                <span
                                  key={code}
                                  className="px-2.5 py-1 rounded-lg bg-[#FDFBF7] border border-[#663399]/18 text-xs font-bold text-[#2A1442]"
                                >
                                  {code}
                                  {g ? ` · ${g.name}` : ''}
                                </span>
                              );
                            })}
                          </div>
                        )}
                      </div>
                    </div>
                  )}

                  {/* Footer Actions */}
                  <div className="pt-3 border-t border-[#663399]/10 flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => void handleCopyInvite(t, 'wa')}
                        className="min-h-[38px] px-3 py-1.5 rounded-xl bg-[#FFD600] hover:bg-[#F2CA00] text-[#2A1442] text-xs font-extrabold inline-flex items-center gap-1.5"
                      >
                        {copiedId === `${t.teacherId}_wa` ? (
                          <>
                            <Check className="w-3.5 h-3.5" aria-hidden="true" />
                            ¡Copiado!
                          </>
                        ) : (
                          <>
                            <MessageCircle className="w-3.5 h-3.5" aria-hidden="true" />
                            Invitar por WhatsApp
                          </>
                        )}
                      </button>

                      <button
                        type="button"
                        onClick={() => void handleCopyInvite(t, 'link')}
                        className="min-h-[38px] px-3 py-1.5 rounded-xl bg-[#FAF5FF] hover:bg-[#EFE4FA] text-[#663399] text-xs font-bold inline-flex items-center gap-1.5"
                      >
                        {copiedId === `${t.teacherId}_link` ? (
                          <>
                            <Check className="w-3.5 h-3.5" aria-hidden="true" />
                            Enlace copiado
                          </>
                        ) : (
                          <>
                            <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                            Enlace
                          </>
                        )}
                      </button>
                    </div>

                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => void handleToggleActive(t)}
                        className="min-h-[36px] px-2.5 py-1.5 rounded-xl text-xs font-semibold text-[#594372] hover:bg-[#FAF5FF] inline-flex items-center gap-1"
                      >
                        {t.active ? (
                          <>
                            <PauseCircle className="w-3.5 h-3.5" aria-hidden="true" />
                            Pausar
                          </>
                        ) : (
                          <>
                            <PlayCircle className="w-3.5 h-3.5 text-emerald-700" aria-hidden="true" />
                            Activar
                          </>
                        )}
                      </button>

                      {confirmDeleteId === t.teacherId ? (
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => void handleDeleteTeacher(t.teacherId)}
                            className="min-h-[34px] px-2.5 py-1 rounded-lg bg-red-600 text-white text-xs font-bold"
                          >
                            Quitar
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(null)}
                            className="min-h-[34px] px-2 py-1 rounded-lg bg-[#FAF5FF] text-[#594372] text-xs font-bold"
                          >
                            No
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(t.teacherId)}
                          aria-label={`Quitar acceso a ${t.displayName}`}
                          className="min-h-[36px] px-2 py-1.5 rounded-xl text-red-700 hover:bg-red-50 inline-flex items-center"
                        >
                          <Trash2 className="w-4 h-4" aria-hidden="true" />
                        </button>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

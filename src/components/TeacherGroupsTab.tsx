import { useEffect, useMemo, useState } from 'react';
import {
  Check,
  Copy,
  Globe,
  Loader2,
  Lock,
  LockOpen,
  MapPin,
  MessageCircle,
  Pencil,
  Play,
  Plus,
  Sparkles,
  Trash2,
  Users,
  X,
} from 'lucide-react';
import {
  buildGroupJoinUrl,
  createClassGroup,
  deleteClassGroup,
  sanitizeGroupCodeWhileTyping,
  seedStarterClassGroups,
  suggestGroupCode,
  updateClassGroup,
} from '../services/classGroupsService';
import { copyTextSafely } from '../services/pwaInstallStore';
import type { CurriculumManifest } from '../types/curriculum';
import {
  ALL_MODULE_OPTIONS,
  DEFAULT_TEACHER_NAME,
  formatModuleLabel,
  isTrialModule,
  MODALITY_META,
  MODALITY_PACING_GUIDES,
  PROGRAM_META,
  SESSION_NUMBERS,
  TRIAL_MODULE_NUMBER,
  TRIAL_SESSION_NUMBERS,
  type AcademyProgram,
  type ClassGroupDoc,
  type ClassModality,
} from '../types/groups';

interface TeacherGroupsTabProps {
  groups: ClassGroupDoc[];
  loading: boolean;
  manifest: CurriculumManifest | null;
  readOnly?: boolean;
  defaultTeacherName?: string;
  onPreviewGroup?: (group: ClassGroupDoc) => void;
}

export function TeacherGroupsTab({
  groups,
  loading,
  manifest,
  readOnly = false,
  defaultTeacherName,
  onPreviewGroup,
}: TeacherGroupsTabProps) {
  const [programFilter, setProgramFilter] = useState<'all' | 'trial' | AcademyProgram>('all');
  const [showCreateForm, setShowCreateForm] = useState(false);

  // Create form state
  const [newName, setNewName] = useState('');
  const [newTeacherName, setNewTeacherName] = useState(
    defaultTeacherName?.trim() || DEFAULT_TEACHER_NAME,
  );
  const [newProgram, setNewProgram] = useState<AcademyProgram>('honeybees');
  const [newModality, setNewModality] = useState<ClassModality>('presencial');
  const [newModule, setNewModule] = useState<number>(1);
  const [newCode, setNewCode] = useState('BEES-M1-PR');
  const [codeEditedManually, setCodeEditedManually] = useState(false);
  const [creating, setCreating] = useState(false);
  const [seeding, setSeeding] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const [busyCode, setBusyCode] = useState<string | null>(null);
  const [confirmDeleteCode, setConfirmDeleteCode] = useState<string | null>(null);
  const [editingTeacherCode, setEditingTeacherCode] = useState<string | null>(null);
  const [teacherNameDraft, setTeacherNameDraft] = useState('');
  const [savingTeacherAll, setSavingTeacherAll] = useState(false);
  const [copiedState, setCopiedState] = useState<{ code: string; kind: 'wa' | 'link' } | null>(
    null,
  );
  const [statusError, setStatusError] = useState<string | null>(null);

  const preferredTeacherName = useMemo(() => {
    if (defaultTeacherName?.trim()) return defaultTeacherName.trim();
    const custom = groups.find((g) => g.teacherName?.trim())?.teacherName?.trim();
    return custom || DEFAULT_TEACHER_NAME;
  }, [defaultTeacherName, groups]);

  useEffect(() => {
    if (defaultTeacherName?.trim()) {
      setNewTeacherName(defaultTeacherName.trim());
    }
  }, [defaultTeacherName]);

  // Lookup which sessions actually have lesson JSON loaded and their pedagogical review status
  const availableLessonsMap = useMemo(() => {
    const map: Record<
      string,
      Record<number, { shortTitle: string; reviewStatus?: 'approved' | 'draft_pending_review' }>
    > = {};
    if (!manifest) return map;
    for (const mod of manifest.modules) {
      const prog = mod.program || 'honeybees';
      const modNum = mod.moduleNumber ?? 1;
      const key = `${prog}-${modNum}`;
      const byWeek: Record<
        number,
        { shortTitle: string; reviewStatus?: 'approved' | 'draft_pending_review' }
      > = {};
      for (const l of mod.lessons) {
        byWeek[l.week] = { shortTitle: l.shortTitle, reviewStatus: l.reviewStatus };
      }
      map[key] = byWeek;
    }
    return map;
  }, [manifest]);

  const trialGroupCount = useMemo(
    () => groups.filter((g) => isTrialModule(g.activeModule)).length,
    [groups],
  );

  const filteredGroups = useMemo(() => {
    if (programFilter === 'all') return groups;
    if (programFilter === 'trial') return groups.filter((g) => isTrialModule(g.activeModule));
    return groups.filter((g) => g.program === programFilter);
  }, [groups, programFilter]);

  const updateSuggestedCode = (
    prog: AcademyProgram,
    mod: ClassModality,
    modNum: number,
  ) => {
    if (!codeEditedManually) {
      setNewCode(suggestGroupCode(prog, mod, modNum));
    }
  };

  const handleCreateGroup = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    setCreating(true);
    try {
      const initialUnlocked =
        newProgram === 'honeybees' && newModule === 1 ? [1, 2, 3] : [1];
      await createClassGroup({
        code: newCode,
        name: newName,
        program: newProgram,
        modality: newModality,
        activeModule: newModule,
        unlockedSessions: initialUnlocked,
        teacherName: newTeacherName,
      });
      setNewName('');
      setNewTeacherName(preferredTeacherName);
      setCodeEditedManually(false);
      setNewCode(suggestGroupCode(newProgram, newModality, newModule));
      setShowCreateForm(false);
    } catch (err) {
      setFormError(
        err instanceof Error && !err.message.startsWith('{')
          ? err.message
          : 'No se pudo crear el grupo. Verifica el código e intenta de nuevo.',
      );
    } finally {
      setCreating(false);
    }
  };

  const handleSeedStarters = async () => {
    setSeeding(true);
    setStatusError(null);
    try {
      await seedStarterClassGroups();
    } catch {
      setStatusError('No se pudieron crear los grupos de ejemplo.');
    } finally {
      setSeeding(false);
    }
  };

  const handleToggleSession = async (group: ClassGroupDoc, sessionNum: number) => {
    setBusyCode(group.code);
    setStatusError(null);
    try {
      const exists = group.unlockedSessions.includes(sessionNum);
      const next = exists
        ? group.unlockedSessions.filter((n) => n !== sessionNum)
        : [...group.unlockedSessions, sessionNum].sort((a, b) => a - b);
      await updateClassGroup(group.code, { unlockedSessions: next });
    } catch {
      setStatusError(`No se pudo actualizar la Sesión ${sessionNum} de ${group.code}.`);
    } finally {
      setBusyCode(null);
    }
  };

  const handleUnlockNextSession = async (group: ClassGroupDoc) => {
    const nextLocked = SESSION_NUMBERS.find((n) => !group.unlockedSessions.includes(n));
    if (!nextLocked) return;
    await handleToggleSession(group, nextLocked);
  };

  const handleChangeModule = async (group: ClassGroupDoc, nextModule: number) => {
    if (group.activeModule === nextModule) return;
    setBusyCode(group.code);
    setStatusError(null);
    try {
      // When switching to a new module, safely start with Session 1 unlocked so future sessions stay locked
      await updateClassGroup(group.code, {
        activeModule: nextModule,
        unlockedSessions: [1],
      });
    } catch {
      setStatusError(`No se pudo cambiar el módulo de ${group.code}.`);
    } finally {
      setBusyCode(null);
    }
  };

  const handleDeleteGroup = async (code: string) => {
    setBusyCode(code);
    setStatusError(null);
    try {
      await deleteClassGroup(code);
      setConfirmDeleteCode(null);
    } catch {
      setStatusError(`No se pudo eliminar el grupo ${code}.`);
    } finally {
      setBusyCode(null);
    }
  };

  const handleStartEditTeacher = (group: ClassGroupDoc) => {
    setStatusError(null);
    setEditingTeacherCode(group.code);
    setTeacherNameDraft(group.teacherName?.trim() || DEFAULT_TEACHER_NAME);
  };

  const handleSaveTeacherName = async (group: ClassGroupDoc, applyToAll = false) => {
    const cleaned = teacherNameDraft.trim().slice(0, 60);
    if (!cleaned) {
      setStatusError('Escribe el nombre de la maestra antes de guardar.');
      return;
    }
    setBusyCode(group.code);
    if (applyToAll) setSavingTeacherAll(true);
    setStatusError(null);
    try {
      if (applyToAll) {
        await Promise.all(
          groups.map((g) => updateClassGroup(g.code, { teacherName: cleaned })),
        );
      } else {
        await updateClassGroup(group.code, { teacherName: cleaned });
      }
      setNewTeacherName(cleaned);
      setEditingTeacherCode(null);
    } catch {
      setStatusError('No se pudo actualizar el nombre de la maestra. Intenta de nuevo.');
    } finally {
      setBusyCode(null);
      setSavingTeacherAll(false);
    }
  };

  const openTrialCreatePreset = () => {
    setFormError(null);
    setNewProgram('honeybees');
    setNewModality('presencial');
    setNewModule(TRIAL_MODULE_NUMBER);
    setNewName('Clase Muestra · HoneyBees');
    setNewTeacherName(preferredTeacherName);
    setCodeEditedManually(false);
    setNewCode(suggestGroupCode('honeybees', 'presencial', TRIAL_MODULE_NUMBER));
    setShowCreateForm(true);
  };

  const handleCopyInvite = async (group: ClassGroupDoc, kind: 'wa' | 'link') => {
    const joinUrl = buildGroupJoinUrl(group.code);
    const isTrial = isTrialModule(group.activeModule);
    const text =
      kind === 'wa'
        ? isTrial
          ? `¡Hola! Gracias por acompañarnos en la Clase Muestra de ${PROGRAM_META[group.program].label} en Happy English 🐝\nAquí te comparto una probadita de nuestra app HoneySpeak para practicar 3 minutitos en casa:\n${joinUrl}\n\nCódigo: ${group.code}`
          : `¡Hola papás de ${group.name}! 🐝\nPara practicar inglés en HoneySpeak entren a este enlace:\n${joinUrl}\n\nCódigo del grupo: ${group.code}`
        : joinUrl;
    const ok = await copyTextSafely(text);
    if (ok) {
      setCopiedState({ code: group.code, kind });
      setTimeout(() => setCopiedState(null), 2600);
    }
  };

  return (
    <div className="space-y-5">
      {/* Top Action & Filter Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="inline-flex flex-wrap items-center gap-1 p-1 bg-[#F2ECF8] rounded-xl self-start">
          {(
            [
              ['all', `Todos (${groups.length})`],
              ['trial', `Clases Muestra (${trialGroupCount})`],
              ['honeybees', 'HoneyBees'],
              ['explorers', 'Explorers'],
              ['royals', 'Royals'],
            ] as const
          ).map(([val, label]) => (
            <button
              key={val}
              type="button"
              onClick={() => setProgramFilter(val)}
              className={`min-h-[38px] px-3.5 py-1.5 rounded-lg text-xs font-bold transition-colors whitespace-nowrap ${
                programFilter === val
                  ? 'bg-white text-[#2A1442] shadow-xs'
                  : 'text-[#594372] hover:text-[#2A1442]'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {!readOnly && (
          <div className="flex flex-wrap items-center gap-2 self-start sm:self-auto">
            <button
              type="button"
              onClick={openTrialCreatePreset}
              className="min-h-[44px] px-4 py-2 rounded-xl bg-[#FFD600] hover:bg-[#F2CA00] text-[#2A1442] font-display text-sm font-extrabold inline-flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap"
            >
              <Sparkles className="w-4 h-4 text-[#663399]" aria-hidden="true" />
              Nueva Clase Muestra
            </button>

            <button
              type="button"
              onClick={() => {
                setShowCreateForm((prev) => {
                  if (!prev) {
                    setNewTeacherName(preferredTeacherName);
                  }
                  return !prev;
                });
                setFormError(null);
              }}
              className="min-h-[44px] px-4 py-2 rounded-xl bg-[#663399] hover:bg-[#552882] text-white font-display text-sm font-bold inline-flex items-center justify-center gap-2 transition-colors whitespace-nowrap"
            >
              {showCreateForm ? (
                <>
                  <X className="w-4 h-4" aria-hidden="true" />
                  Cerrar formulario
                </>
              ) : (
                <>
                  <Plus className="w-4 h-4 text-[#FFD600]" aria-hidden="true" />
                  Nuevo grupo / horario
                </>
              )}
            </button>
          </div>
        )}
      </div>

      {/* Create New Group Card */}
      {!readOnly && showCreateForm && (
        <form
          onSubmit={handleCreateGroup}
          className="bg-white rounded-3xl border-2 border-[#663399]/20 p-5 sm:p-6 shadow-sm space-y-4"
        >
          <div className="space-y-0.5">
            <h2 className="font-display text-lg font-extrabold text-[#2A1442]">
              Crear nuevo grupo o horario
            </h2>
            <p className="text-xs text-[#594372]">
              Cada horario tiene su propio código, módulo activo y candados del 1 al 12. Las misiones en revisión pedagógica quedan cerradas hasta que decidas abrirlas.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
            <label className="space-y-1 block">
              <span className="text-xs font-bold text-[#2A1442]">
                Nombre / Horario *
              </span>
              <input
                type="text"
                required
                maxLength={60}
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                placeholder="Ej. HoneyBees Lunes 4pm"
                className="w-full min-h-[44px] px-3.5 py-2 rounded-xl bg-[#FDFBF7] border border-[#663399]/20 text-sm text-[#2A1442] focus:outline-none focus:border-[#663399]"
              />
            </label>

            <label className="space-y-1 block">
              <span className="text-xs font-bold text-[#2A1442]">Nivel</span>
              <select
                value={newProgram}
                onChange={(e) => {
                  const prog = e.target.value as AcademyProgram;
                  setNewProgram(prog);
                  if (isTrialModule(newModule) && newName.startsWith('Clase Muestra')) {
                    setNewName(`Clase Muestra · ${PROGRAM_META[prog].label}`);
                  }
                  updateSuggestedCode(prog, newModality, newModule);
                }}
                className="w-full min-h-[44px] px-3.5 py-2 rounded-xl bg-[#FDFBF7] border border-[#663399]/20 text-sm font-semibold text-[#2A1442] focus:outline-none focus:border-[#663399]"
              >
                <option value="honeybees">HoneyBees (4–7 años)</option>
                <option value="explorers">Explorers (7–10 años)</option>
                <option value="royals">Royals (10–13 años)</option>
              </select>
            </label>

            <label className="space-y-1 block">
              <span className="text-xs font-bold text-[#2A1442]">Modalidad</span>
              <select
                value={newModality}
                onChange={(e) => {
                  const mod = e.target.value as ClassModality;
                  setNewModality(mod);
                  updateSuggestedCode(newProgram, mod, newModule);
                }}
                className="w-full min-h-[44px] px-3.5 py-2 rounded-xl bg-[#FDFBF7] border border-[#663399]/20 text-sm font-semibold text-[#2A1442] focus:outline-none focus:border-[#663399]"
              >
                <option value="presencial">Presencial</option>
                <option value="online">Online</option>
              </select>
            </label>

            <label className="space-y-1 block">
              <span className="text-xs font-bold text-[#2A1442]">Tipo / Módulo inicial</span>
              <select
                value={newModule}
                onChange={(e) => {
                  const num = Number(e.target.value);
                  setNewModule(num);
                  updateSuggestedCode(newProgram, newModality, num);
                }}
                className="w-full min-h-[44px] px-3.5 py-2 rounded-xl bg-[#FDFBF7] border border-[#663399]/20 text-sm font-semibold text-[#2A1442] focus:outline-none focus:border-[#663399]"
              >
                {ALL_MODULE_OPTIONS.map((m) => (
                  <option key={m} value={m}>
                    {isTrialModule(m) ? '★ Clase Muestra (aparte de módulos)' : `Módulo ${m} (12 sesiones)`}
                  </option>
                ))}
              </select>
            </label>

            <label className="space-y-1 block">
              <span className="text-xs font-bold text-[#2A1442]">
                Código corto para papás *
              </span>
              <input
                type="text"
                required
                maxLength={24}
                value={newCode}
                onChange={(e) => {
                  setCodeEditedManually(true);
                  setNewCode(sanitizeGroupCodeWhileTyping(e.target.value));
                }}
                placeholder="Ej. BEES-LU4"
                className="w-full min-h-[44px] px-3.5 py-2 rounded-xl bg-[#FDFBF7] border border-[#663399]/20 text-sm font-display font-extrabold tracking-wider uppercase text-[#2A1442] focus:outline-none focus:border-[#663399]"
              />
            </label>

            <label className="space-y-1 block">
              <span className="text-xs font-bold text-[#2A1442]">
                Maestra del grupo
              </span>
              <input
                type="text"
                maxLength={60}
                value={newTeacherName}
                onChange={(e) => setNewTeacherName(e.target.value)}
                placeholder="Ej. Miss Ale"
                className="w-full min-h-[44px] px-3.5 py-2 rounded-xl bg-[#FDFBF7] border border-[#663399]/20 text-sm font-semibold text-[#2A1442] focus:outline-none focus:border-[#663399]"
              />
            </label>
          </div>

          {formError && (
            <p className="text-xs font-semibold text-red-700 bg-red-50 rounded-xl p-3">
              {formError}
            </p>
          )}

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <button
              type="submit"
              disabled={creating}
              className="min-h-[44px] px-5 py-2 rounded-xl bg-[#663399] hover:bg-[#552882] disabled:opacity-60 text-white font-display font-bold text-sm inline-flex items-center gap-2 transition-colors"
            >
              {creating ? (
                <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
              ) : (
                <Check className="w-4 h-4" aria-hidden="true" />
              )}
              Crear grupo
            </button>
            <button
              type="button"
              onClick={() => setShowCreateForm(false)}
              className="min-h-[44px] px-4 py-2 rounded-xl bg-[#FAF5FF] text-[#663399] text-xs font-bold"
            >
              Cancelar
            </button>
          </div>
        </form>
      )}

      {statusError && (
        <p className="text-xs font-semibold text-red-700 bg-red-50 border border-red-200 rounded-xl p-3">
          {statusError}
        </p>
      )}

      {/* Groups Grid */}
      {loading ? (
        <div className="bg-white rounded-3xl border border-[#663399]/14 p-10 text-center text-sm text-[#594372]">
          <Loader2 className="w-6 h-6 animate-spin text-[#663399] mx-auto mb-2" aria-hidden="true" />
          Cargando tus grupos…
        </div>
      ) : groups.length === 0 ? (
        <div className="bg-white rounded-3xl border border-[#663399]/14 p-8 text-center space-y-4">
          <div className="w-14 h-14 rounded-2xl bg-[#FFF7CC] text-[#663399] flex items-center justify-center mx-auto">
            <Users className="w-7 h-7" aria-hidden="true" />
          </div>
          <div className="space-y-1 max-w-md mx-auto">
            <h3 className="font-display text-lg font-extrabold text-[#2A1442]">
              {readOnly ? 'Aún no tienes grupos asignados' : 'Aún no has creado grupos'}
            </h3>
            <p className="text-xs text-[#594372] leading-relaxed">
              {readOnly
                ? 'Pide a la administradora que te asigne tus grupos desde la pestaña Maestras. También puedes entrar desde ya a la pestaña Clase en Vivo (40 min).'
                : 'Crea un grupo por cada horario (online o presencial) de HoneyBees, Explorers o Royals para controlar con candados qué sesiones puede ver cada salón.'}
            </p>
          </div>
          {!readOnly && (
            <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
              <button
                type="button"
                disabled={seeding}
                onClick={() => void handleSeedStarters()}
                className="min-h-[46px] px-5 py-2.5 rounded-xl bg-[#FFD600] hover:bg-[#F2CA00] disabled:opacity-60 text-[#2A1442] font-display font-bold text-sm inline-flex items-center gap-2 transition-colors"
              >
                {seeding ? (
                  <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                ) : (
                  <Sparkles className="w-4 h-4" aria-hidden="true" />
                )}
                Crear 3 grupos de ejemplo (HoneyBees, Explorers, Royals)
              </button>

              <button
                type="button"
                onClick={() => setShowCreateForm(true)}
                className="min-h-[46px] px-5 py-2.5 rounded-xl bg-[#663399] hover:bg-[#552882] text-white font-display font-bold text-sm inline-flex items-center gap-2 transition-colors"
              >
                <Plus className="w-4 h-4" aria-hidden="true" />
                Crear manualmente
              </button>
            </div>
          )}
        </div>
      ) : filteredGroups.length === 0 ? (
        <div className="bg-white rounded-3xl border border-[#663399]/14 p-8 text-center text-sm text-[#594372]">
          No hay grupos creados en este nivel todavía.
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {filteredGroups.map((group) => {
            const meta = PROGRAM_META[group.program];
            const isTrial = isTrialModule(group.activeModule);
            const isBusy = busyCode === group.code;
            const loadedSessions =
              availableLessonsMap[`${group.program}-${group.activeModule}`] ?? {};
            const slotNumbers = isTrial ? TRIAL_SESSION_NUMBERS : SESSION_NUMBERS;
            const nextLocked = slotNumbers.find(
              (n) => !group.unlockedSessions.includes(n),
            );

            return (
              <div
                key={group.code}
                className={`bg-white rounded-3xl p-5 shadow-sm space-y-4 ${
                  isTrial
                    ? 'border-2 border-[#FFD600]'
                    : 'border border-[#663399]/14'
                }`}
              >
                {/* Header */}
                <div className="flex items-start justify-between gap-3">
                  <div className="space-y-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-1.5">
                      {isTrial && (
                        <span className="px-2.5 py-0.5 rounded-lg bg-[#FFD600] text-[#2A1442] font-display text-xs font-extrabold inline-flex items-center gap-1">
                          <Sparkles className="w-3 h-3" aria-hidden="true" />
                          Clase Muestra
                        </span>
                      )}
                      <span
                        className={`px-2.5 py-0.5 rounded-lg font-display text-xs font-extrabold ${meta.badgeBg} ${meta.badgeText}`}
                      >
                        {meta.label}
                      </span>
                      <span className="px-2 py-0.5 rounded-lg bg-[#FAF5FF] text-[#663399] text-[11px] font-bold inline-flex items-center gap-1">
                        {group.modality === 'online' ? (
                          <Globe className="w-3 h-3" aria-hidden="true" />
                        ) : (
                          <MapPin className="w-3 h-3" aria-hidden="true" />
                        )}
                        {MODALITY_META[group.modality].label}
                      </span>
                      <span className="px-2 py-0.5 rounded-lg bg-[#FDFBF7] border border-[#663399]/18 font-mono text-[11px] font-bold text-[#2A1442]">
                        {group.code}
                      </span>
                    </div>
                    <h3 className="font-display text-lg font-extrabold text-[#2A1442] truncate">
                      {group.name}
                    </h3>
                    {!readOnly && editingTeacherCode === group.code ? (
                      <div className="pt-1 space-y-1.5">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <input
                            type="text"
                            maxLength={60}
                            value={teacherNameDraft}
                            onChange={(e) => setTeacherNameDraft(e.target.value)}
                            placeholder="Ej. Miss Ale"
                            aria-label={`Nombre de la maestra para ${group.name}`}
                            className="min-h-[36px] flex-1 min-w-[140px] px-2.5 py-1 rounded-xl bg-[#FDFBF7] border border-[#663399]/30 text-xs font-semibold text-[#2A1442] focus:outline-none focus:border-[#663399]"
                          />
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => void handleSaveTeacherName(group, false)}
                            className="min-h-[36px] px-3 py-1 rounded-xl bg-[#663399] hover:bg-[#552882] disabled:opacity-60 text-white text-xs font-bold inline-flex items-center gap-1 whitespace-nowrap"
                          >
                            {isBusy && !savingTeacherAll ? (
                              <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
                            ) : (
                              <Check className="w-3.5 h-3.5" aria-hidden="true" />
                            )}
                            Guardar
                          </button>
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => setEditingTeacherCode(null)}
                            aria-label="Cancelar edición de maestra"
                            className="min-h-[36px] px-2.5 py-1 rounded-xl bg-[#FAF5FF] text-[#594372] text-xs font-bold"
                          >
                            <X className="w-3.5 h-3.5" aria-hidden="true" />
                          </button>
                        </div>
                        {groups.length > 1 && (
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => void handleSaveTeacherName(group, true)}
                            className="text-[11px] font-bold text-[#663399] hover:text-[#4B2273] underline underline-offset-4 disabled:opacity-60"
                          >
                            {savingTeacherAll
                              ? 'Aplicando a todos los grupos…'
                              : `Aplicar "${teacherNameDraft.trim() || DEFAULT_TEACHER_NAME}" a todos mis grupos (${groups.length})`}
                          </button>
                        )}
                      </div>
                    ) : (
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="text-[11px] font-semibold text-[#594372]">
                          Maestra:{' '}
                          <strong className="text-[#2A1442]">
                            {group.teacherName || DEFAULT_TEACHER_NAME}
                          </strong>
                        </p>
                        {!readOnly && (
                          <button
                            type="button"
                            onClick={() => handleStartEditTeacher(group)}
                            className="text-[11px] font-bold text-[#663399] hover:text-[#4B2273] inline-flex items-center gap-1 underline underline-offset-4"
                          >
                            <Pencil className="w-3 h-3" aria-hidden="true" />
                            Cambiar
                          </button>
                        )}
                      </div>
                    )}
                  </div>

                  {/* Module Switcher */}
                  {readOnly ? (
                    <span className="shrink-0 px-2.5 py-1.5 rounded-xl bg-[#FFFDF2] border border-[#E6BE00]/70 text-xs font-extrabold text-[#2A1442]">
                      {formatModuleLabel(group.activeModule)}
                    </span>
                  ) : (
                    <label className="shrink-0 flex flex-col items-end gap-0.5">
                      <span className="text-[10px] font-bold text-[#594372] uppercase">
                        {isTrial ? 'Sección' : 'Módulo activo'}
                      </span>
                      <select
                        value={group.activeModule}
                        disabled={isBusy}
                        onChange={(e) => void handleChangeModule(group, Number(e.target.value))}
                        aria-label={`Módulo activo de ${group.name}`}
                        className="min-h-[36px] px-2.5 py-1 rounded-xl bg-[#FFFDF2] border border-[#E6BE00]/70 text-xs font-extrabold text-[#2A1442] focus:outline-none focus:border-[#663399]"
                      >
                        {ALL_MODULE_OPTIONS.map((m) => (
                          <option key={m} value={m}>
                            {formatModuleLabel(m)}
                          </option>
                        ))}
                      </select>
                    </label>
                  )}
                </div>

                {/* Modality pacing recommendation (Presencial vs Online LIVE) */}
                {!isTrial && (
                  <p className="text-[11px] text-[#594372] bg-[#FAF5FF] border border-[#663399]/10 rounded-xl px-3 py-2 leading-relaxed">
                    <strong className="text-[#4B2273]">
                      {MODALITY_PACING_GUIDES[group.modality].shortTag}:
                    </strong>{' '}
                    {MODALITY_PACING_GUIDES[group.modality].recommendedFlowEs}
                  </p>
                )}

                {/* Session Lock Buttons (4 trial slots OR 12 regular module slots) */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-xs font-bold text-[#2A1442]">
                      {readOnly
                        ? isTrial
                          ? 'Actividades abiertas en esta Clase Muestra'
                          : 'Sesiones abiertas en este grupo'
                        : isTrial
                          ? 'Actividades de Clase Muestra (toca para abrir o cerrar)'
                          : 'Candados de misiones 1–12 (toca para abrir o cerrar)'}
                    </p>
                    {!readOnly && !isTrial && nextLocked && (
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => void handleUnlockNextSession(group)}
                        className="text-[11px] font-bold text-[#663399] hover:text-[#4B2273] underline underline-offset-4 whitespace-nowrap"
                      >
                        + Abrir Sesión {nextLocked}
                      </button>
                    )}
                  </div>

                  <div className={`grid gap-2 ${isTrial ? 'grid-cols-2 sm:grid-cols-4' : 'grid-cols-4 sm:grid-cols-6'}`}>
                    {slotNumbers.map((num) => {
                      const unlocked = group.unlockedSessions.includes(num);
                      const lessonMeta = loadedSessions[num];
                      const hasContent = Boolean(lessonMeta);
                      const isDraft = lessonMeta?.reviewStatus === 'draft_pending_review';

                      return (
                        <button
                          key={num}
                          type="button"
                          disabled={isBusy || readOnly}
                          onClick={() => {
                            if (!readOnly) void handleToggleSession(group, num);
                          }}
                          title={
                            lessonMeta
                              ? `${isTrial ? 'Muestra' : 'Sesión'} ${num} · ${lessonMeta.shortTitle}${isDraft ? ' (Editable · Pendiente de revisión pedagógica)' : ''} — ${unlocked ? 'Abierta' : 'Bloqueada'}`
                              : unlocked
                                ? `${isTrial ? 'Muestra' : 'Sesión'} ${num} abierta`
                                : `${isTrial ? 'Muestra' : 'Sesión'} ${num} bloqueada`
                          }
                          className={`relative min-h-[54px] px-1.5 py-1.5 rounded-xl border-2 font-display text-sm font-extrabold flex flex-col items-center justify-center gap-0.5 transition-all ${
                            readOnly ? 'cursor-default' : 'active:scale-95'
                          } ${
                            unlocked
                              ? 'bg-[#663399] border-[#663399] text-white shadow-xs'
                              : isDraft
                                ? 'bg-[#FFFDF2] border-amber-300/80 text-[#6F5310]'
                                : 'bg-[#F5F2F8] border-transparent text-[#7E6B94]'
                          }`}
                        >
                          <div className="flex items-center gap-1">
                            {unlocked ? (
                              <LockOpen className="w-3 h-3 text-[#FFD600]" aria-hidden="true" />
                            ) : (
                              <Lock className="w-3 h-3" aria-hidden="true" />
                            )}
                            <span className="tabular-nums">
                              {isTrial ? `Muestra ${num}` : num}
                            </span>
                          </div>
                          {hasContent && (
                            <span
                              className={`text-[9px] font-semibold leading-none line-clamp-1 max-w-full ${
                                unlocked
                                  ? 'text-[#FFD600]'
                                  : isDraft
                                    ? 'text-amber-700'
                                    : 'text-[#663399]'
                              }`}
                            >
                              {isTrial ? lessonMeta.shortTitle : isDraft ? 'Revisión' : 'Oficial'}
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Footer Actions: Preview + Copy WhatsApp Invite + Copy Link + Delete */}
                <div className="pt-3 border-t border-[#663399]/10 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    {onPreviewGroup && (
                      <button
                        type="button"
                        onClick={() => onPreviewGroup(group)}
                        className="min-h-[38px] px-3 py-1.5 rounded-xl bg-[#663399] hover:bg-[#552882] text-white text-xs font-extrabold inline-flex items-center gap-1.5 transition-colors"
                      >
                        <Play className="w-3.5 h-3.5 fill-current text-[#FFD600]" aria-hidden="true" />
                        Probar
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => void handleCopyInvite(group, 'wa')}
                      className="min-h-[38px] px-3 py-1.5 rounded-xl bg-[#FFD600] hover:bg-[#F2CA00] text-[#2A1442] text-xs font-extrabold inline-flex items-center gap-1.5 transition-colors"
                    >
                      {copiedState?.code === group.code && copiedState.kind === 'wa' ? (
                        <>
                          <Check className="w-3.5 h-3.5" aria-hidden="true" />
                          ¡Mensaje copiado!
                        </>
                      ) : (
                        <>
                          <MessageCircle className="w-3.5 h-3.5" aria-hidden="true" />
                          Copiar para WhatsApp
                        </>
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={() => void handleCopyInvite(group, 'link')}
                      className="min-h-[38px] px-3 py-1.5 rounded-xl bg-[#FAF5FF] hover:bg-[#EFE4FA] text-[#663399] text-xs font-bold inline-flex items-center gap-1.5 transition-colors"
                    >
                      {copiedState?.code === group.code && copiedState.kind === 'link' ? (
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

                  {!readOnly &&
                    (confirmDeleteCode === group.code ? (
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => void handleDeleteGroup(group.code)}
                          className="min-h-[34px] px-2.5 py-1 rounded-lg bg-red-600 text-white text-xs font-bold"
                        >
                          Confirmar
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteCode(null)}
                          className="min-h-[34px] px-2.5 py-1 rounded-lg bg-[#FAF5FF] text-[#594372] text-xs font-bold"
                        >
                          No
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteCode(group.code)}
                        aria-label={`Eliminar grupo ${group.name}`}
                        className="min-h-[36px] px-2.5 py-1.5 rounded-xl text-xs font-semibold text-red-700 hover:bg-red-50 inline-flex items-center gap-1 transition-colors"
                      >
                        <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                        Eliminar
                      </button>
                    ))}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

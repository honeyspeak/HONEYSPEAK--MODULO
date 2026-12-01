import { useMemo, useState } from 'react';
import {
  Award,
  Check,
  Gift,
  Loader2,
  MessageSquareHeart,
  Pencil,
  Search,
  Star,
  Trash2,
  TrendingUp,
  Users,
} from 'lucide-react';
import { getRewardLevelForStars } from '../data/lessonRewards';
import {
  deleteStudentProgressDoc,
  keysToCompletedMap,
  updateStudentTeacherComment,
} from '../services/studentProgressService';
import {
  formatModuleLabel,
  isTrialModule,
  PROGRAM_META,
  SESSION_NUMBERS,
  TRIAL_SESSION_NUMBERS,
  type ClassGroupDoc,
  type StudentProgressDoc,
} from '../types/groups';

interface TeacherProgressTabProps {
  items: StudentProgressDoc[];
  groups: ClassGroupDoc[];
  loading: boolean;
  canDelete?: boolean;
}

function formatLastSeen(item: StudentProgressDoc): string {
  if (!item.updatedAt || typeof item.updatedAt.toDate !== 'function') {
    return 'Recién conectado';
  }
  const date = item.updatedAt.toDate();
  return date.toLocaleDateString('es-MX', {
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function TeacherProgressTab({
  items,
  groups,
  loading,
  canDelete = true,
}: TeacherProgressTabProps) {
  const [selectedGroupCode, setSelectedGroupCode] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [editingCommentId, setEditingCommentId] = useState<string | null>(null);
  const [commentDraft, setCommentDraft] = useState('');
  const [savingCommentId, setSavingCommentId] = useState<string | null>(null);
  const [savedCommentId, setSavedCommentId] = useState<string | null>(null);
  const [commentError, setCommentError] = useState<string | null>(null);

  const groupMap = useMemo(() => {
    const map: Record<string, ClassGroupDoc> = {};
    for (const g of groups) {
      map[g.code] = g;
    }
    return map;
  }, [groups]);

  const groupCodesInData = useMemo(() => {
    const set = new Set<string>();
    for (const g of groups) set.add(g.code);
    for (const item of items) {
      if (item.groupCode) set.add(item.groupCode);
    }
    return Array.from(set).sort();
  }, [groups, items]);

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return items.filter((item) => {
      if (selectedGroupCode !== 'ALL' && item.groupCode !== selectedGroupCode) {
        return false;
      }
      if (!q) return true;
      return (
        item.studentName.toLowerCase().includes(q) ||
        item.ownerEmail.toLowerCase().includes(q) ||
        item.groupCode.toLowerCase().includes(q)
      );
    });
  }, [items, selectedGroupCode, searchQuery]);

  const totalBadges = useMemo(
    () => filteredItems.reduce((sum, item) => sum + item.gamesBadges.length, 0),
    [filteredItems],
  );
  const totalCompletedSessions = useMemo(
    () => filteredItems.reduce((sum, item) => sum + item.completedSessionKeys.length, 0),
    [filteredItems],
  );

  const handleDelete = async (progressId: string) => {
    setDeletingId(progressId);
    try {
      await deleteStudentProgressDoc(progressId);
      setConfirmDeleteId(null);
    } finally {
      setDeletingId(null);
    }
  };

  const handleOpenCommentEditor = (item: StudentProgressDoc) => {
    setEditingCommentId(item.progressId);
    setCommentDraft(item.teacherComment || '');
    setCommentError(null);
  };

  const handleSaveTeacherComment = async (progressId: string) => {
    setSavingCommentId(progressId);
    setCommentError(null);
    try {
      await updateStudentTeacherComment(progressId, commentDraft);
      setEditingCommentId(null);
      setSavedCommentId(progressId);
      setTimeout(() => {
        setSavedCommentId((curr) => (curr === progressId ? null : curr));
      }, 2800);
    } catch {
      setCommentError('No se pudo guardar el comentario. Intenta de nuevo.');
    } finally {
      setSavingCommentId(null);
    }
  };

  return (
    <div className="space-y-5">
      {/* Compact Summary Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="bg-white rounded-2xl border border-[#663399]/14 p-4 flex items-center gap-3 shadow-xs">
          <span className="w-11 h-11 rounded-2xl bg-[#FAF5FF] text-[#663399] flex items-center justify-center shrink-0">
            <Users className="w-5 h-5" aria-hidden="true" />
          </span>
          <div>
            <p className="text-xs font-semibold text-[#594372]">Alumnos con cuenta</p>
            <p className="font-display text-2xl font-extrabold text-[#2A1442] tabular-nums">
              {filteredItems.length}
            </p>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-[#663399]/14 p-4 flex items-center gap-3 shadow-xs">
          <span className="w-11 h-11 rounded-2xl bg-[#FFF7CC] text-[#2A1442] flex items-center justify-center shrink-0">
            <Award className="w-5 h-5 text-[#663399]" aria-hidden="true" />
          </span>
          <div>
            <p className="text-xs font-semibold text-[#594372]">Insignias de Juegos</p>
            <p className="font-display text-2xl font-extrabold text-[#2A1442] tabular-nums">
              {totalBadges}
            </p>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-[#663399]/14 p-4 flex items-center gap-3 shadow-xs">
          <span className="w-11 h-11 rounded-2xl bg-emerald-50 text-emerald-700 flex items-center justify-center shrink-0">
            <TrendingUp className="w-5 h-5" aria-hidden="true" />
          </span>
          <div>
            <p className="text-xs font-semibold text-[#594372]">Sesiones completadas</p>
            <p className="font-display text-2xl font-extrabold text-[#2A1442] tabular-nums">
              {totalCompletedSessions}
            </p>
          </div>
        </div>
      </div>

      {/* Filters Row */}
      <div className="bg-white rounded-2xl border border-[#663399]/14 p-4 flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
        <div className="relative flex-1">
          <Search
            className="w-4 h-4 text-[#7E6B94] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Buscar alumno o correo…"
            className="w-full min-h-[44px] pl-10 pr-3.5 py-2 rounded-xl bg-[#FDFBF7] border border-[#663399]/18 text-sm text-[#2A1442] placeholder:text-[#7E6B94] focus:border-[#663399] focus:outline-none"
          />
        </div>

        <select
          value={selectedGroupCode}
          onChange={(e) => setSelectedGroupCode(e.target.value)}
          aria-label="Filtrar por grupo"
          className="min-h-[44px] px-3.5 py-2 rounded-xl bg-[#FDFBF7] border border-[#663399]/18 text-sm font-semibold text-[#2A1442] focus:border-[#663399] focus:outline-none"
        >
          <option value="ALL">Todos los grupos ({items.length})</option>
          {groupCodesInData.map((code) => {
            const g = groupMap[code];
            return (
              <option key={code} value={code}>
                {code}
                {g ? ` · ${g.name}` : ''}
              </option>
            );
          })}
        </select>
      </div>

      {/* Student Progress Cards */}
      {loading ? (
        <div className="bg-white rounded-3xl border border-[#663399]/14 p-10 text-center space-y-2">
          <Loader2 className="w-7 h-7 animate-spin text-[#663399] mx-auto" aria-hidden="true" />
          <p className="text-sm text-[#594372]">Cargando avance de alumnos…</p>
        </div>
      ) : filteredItems.length === 0 ? (
        <div className="bg-white rounded-3xl border border-[#663399]/14 p-8 sm:p-10 text-center space-y-2">
          <p className="font-display text-lg font-extrabold text-[#2A1442]">
            Aún no hay avances guardados en este filtro
          </p>
          <p className="text-sm text-[#594372] max-w-md mx-auto">
            Cuando tus alumnos entren con su correo de Google usando el código de su grupo, aquí aparecerán automáticamente sus sesiones completadas, insignias y estrellas en tiempo real.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredItems.map((item) => {
            const group = groupMap[item.groupCode];
            const programMeta = PROGRAM_META[group?.program ?? item.program];
            const activeMod = group?.activeModule ?? item.activeModule;
            const isTrial = isTrialModule(activeMod);
            const sessionRange = isTrial ? TRIAL_SESSION_NUMBERS : SESSION_NUMBERS;
            const completedMap = keysToCompletedMap(item.completedSessionKeys);
            const modKey = `${group?.program ?? item.program}-m${activeMod}`;
            const completedInActiveMod = completedMap[modKey] || [];
            const unlockedInGroup = group?.unlockedSessions || [];
            const { levelInfo } = getRewardLevelForStars(item.totalStars);
            const claimedChestsCount = (item.claimedRewardIds || []).filter((id) =>
              id.startsWith('chest_'),
            ).length;

            return (
              <article
                key={item.progressId}
                className="bg-white rounded-3xl border border-[#663399]/14 p-5 shadow-xs space-y-4"
              >
                {/* Header: Student Name + Group Badge + Stars */}
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0 space-y-0.5">
                    <h3 className="font-display text-lg font-extrabold text-[#2A1442] truncate">
                      {item.studentName}
                    </h3>
                    <p className="text-xs text-[#594372] truncate">
                      {item.ownerEmail || 'Cuenta Google verificada'}
                    </p>
                    <p className="text-xs font-bold text-[#663399]">
                      {item.groupCode} · {programMeta.label} · {formatModuleLabel(activeMod)}
                    </p>
                    {!isTrial && (
                      <p className="text-[11px] font-bold text-[#7A5E00]">
                        Nivel {levelInfo.level}: {levelInfo.nameEs}
                      </p>
                    )}
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <span className="px-2.5 py-1 rounded-xl bg-[#FFF7CC] text-[#2A1442] text-xs font-extrabold inline-flex items-center gap-1 tabular-nums">
                      <Star className="w-3.5 h-3.5 text-[#D9A700] fill-[#FFD600]" aria-hidden="true" />
                      {item.totalStars}
                    </span>
                  </div>
                </div>

                {/* Visual Sessions Strip for Active Module */}
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-[11px] font-bold text-[#594372]">
                    <span>
                      {isTrial ? 'Actividades Muestra' : `Sesiones ${formatModuleLabel(activeMod)}`}
                    </span>
                    <span className="tabular-nums text-[#2A1442]">
                      {completedInActiveMod.length}/{sessionRange.length} completas
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {sessionRange.map((num) => {
                      const isDone = completedInActiveMod.includes(num);
                      const isOpen = unlockedInGroup.includes(num);
                      return (
                        <span
                          key={num}
                          title={
                            isDone
                              ? `${isTrial ? 'Muestra' : 'Sesión'} ${num}: Completada`
                              : isOpen
                                ? `${isTrial ? 'Muestra' : 'Sesión'} ${num}: Pendiente`
                                : `${isTrial ? 'Muestra' : 'Sesión'} ${num}: Bloqueada`
                          }
                          className={`min-w-[30px] h-8 px-1.5 rounded-lg text-xs font-extrabold inline-flex items-center justify-center gap-0.5 tabular-nums ${
                            isDone
                              ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                              : isOpen
                                ? 'bg-[#FAF5FF] text-[#663399] border border-[#663399]/20'
                                : 'bg-gray-100 text-gray-400 border border-gray-200'
                          }`}
                        >
                          {isDone ? (
                            <>
                              <Check className="w-3 h-3 stroke-[3]" aria-hidden="true" />
                              {num}
                            </>
                          ) : (
                            num
                          )}
                        </span>
                      );
                    })}
                  </div>
                </div>

                {/* Teacher General Comment Editor (visible in student's "Mi Progreso") */}
                <div className="pt-3 border-t border-[#663399]/10 space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-extrabold text-[#663399] inline-flex items-center gap-1.5">
                      <MessageSquareHeart className="w-3.5 h-3.5" aria-hidden="true" />
                      Comentario para el alumno
                    </span>
                    {editingCommentId !== item.progressId && (
                      <button
                        type="button"
                        onClick={() => handleOpenCommentEditor(item)}
                        className="text-[11px] font-bold text-[#663399] hover:text-[#4B2273] inline-flex items-center gap-1"
                      >
                        <Pencil className="w-3 h-3" aria-hidden="true" />
                        {item.teacherComment ? 'Editar' : 'Escribir comentario'}
                      </button>
                    )}
                  </div>

                  {editingCommentId === item.progressId ? (
                    <div className="space-y-2">
                      <textarea
                        rows={3}
                        maxLength={500}
                        value={commentDraft}
                        onChange={(e) => setCommentDraft(e.target.value)}
                        placeholder="Ej. ¡Excelente pronunciación en Feelings! Sigan practicando 'sleepy'."
                        className="w-full px-3 py-2 rounded-xl bg-[#FDFBF7] border border-[#663399]/25 focus:border-[#663399] text-xs text-[#2A1442] focus:outline-none resize-none"
                      />
                      {commentError && (
                        <p className="text-[11px] font-semibold text-red-700">{commentError}</p>
                      )}
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[10px] text-[#7E6B94] tabular-nums">
                          {commentDraft.length}/500
                        </span>
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => setEditingCommentId(null)}
                            className="min-h-[34px] px-3 py-1 rounded-lg bg-[#FAF5FF] text-[#594372] text-xs font-bold"
                          >
                            Cancelar
                          </button>
                          <button
                            type="button"
                            disabled={savingCommentId === item.progressId}
                            onClick={() => void handleSaveTeacherComment(item.progressId)}
                            className="min-h-[34px] px-3.5 py-1 rounded-lg bg-[#663399] hover:bg-[#552882] disabled:opacity-60 text-white text-xs font-bold inline-flex items-center gap-1.5"
                          >
                            {savingCommentId === item.progressId ? (
                              <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
                            ) : (
                              <Check className="w-3.5 h-3.5" aria-hidden="true" />
                            )}
                            Guardar
                          </button>
                        </div>
                      </div>
                    </div>
                  ) : item.teacherComment ? (
                    <p className="text-xs text-[#2A1442] bg-[#FFFDF2] border border-[#FFD600]/65 rounded-xl px-3 py-2 leading-relaxed whitespace-pre-line">
                      “{item.teacherComment}”
                    </p>
                  ) : (
                    <p className="text-[11px] text-[#7E6B94]">
                      Sin comentario general todavía. Lo que escribas aquí aparecerá en su pestaña Mi Progreso.
                    </p>
                  )}

                  {savedCommentId === item.progressId && (
                    <p className="text-[11px] font-bold text-emerald-700">
                      ¡Guardado! El alumno ya puede verlo en Mi Progreso.
                    </p>
                  )}
                </div>

                {/* Badges + Last Activity + Clean Delete */}
                <div className="pt-3 border-t border-[#663399]/10 flex flex-wrap items-center justify-between gap-2 text-xs text-[#594372]">
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                    <span className="font-bold text-[#2A1442] inline-flex items-center gap-1">
                      <Award className="w-3.5 h-3.5 text-[#D9A700]" aria-hidden="true" />
                      {item.gamesBadges.length}{' '}
                      {item.gamesBadges.length === 1 ? 'insignia' : 'insignias'}
                    </span>
                    {!isTrial && claimedChestsCount > 0 && (
                      <span className="font-bold text-[#663399] inline-flex items-center gap-1 tabular-nums">
                        <Gift className="w-3.5 h-3.5 text-[#663399]" aria-hidden="true" />
                        {claimedChestsCount} {claimedChestsCount === 1 ? 'cofre' : 'cofres'}
                      </span>
                    )}
                    <span>· {formatLastSeen(item)}</span>
                  </div>

                  {canDelete &&
                    (confirmDeleteId === item.progressId ? (
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          disabled={deletingId === item.progressId}
                          onClick={() => void handleDelete(item.progressId)}
                          className="px-2.5 py-1 rounded-lg bg-red-600 text-white text-[11px] font-bold hover:bg-red-700"
                        >
                          {deletingId === item.progressId ? 'Borrando…' : 'Sí, borrar'}
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(null)}
                          className="px-2 py-1 rounded-lg bg-[#FAF5FF] text-[#663399] text-[11px] font-bold"
                        >
                          No
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(item.progressId)}
                        aria-label={`Borrar perfil de ${item.studentName}`}
                        className="p-1.5 rounded-lg text-[#7E6B94] hover:text-red-600 hover:bg-red-50 transition-colors"
                      >
                        <Trash2 className="w-4 h-4" aria-hidden="true" />
                      </button>
                    ))}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}

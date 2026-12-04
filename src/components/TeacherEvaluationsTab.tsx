import { useMemo, useState } from 'react';
import {
  CalendarClock,
  Check,
  ClipboardCheck,
  Download,
  Globe,
  Loader2,
  MapPin,
  MessageCircle,
  Pencil,
  Plus,
  Search,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import {
  buildEvaluationWhatsAppSummary,
  createStudentEvaluation,
  deleteStudentEvaluation,
  exportEvaluationsToCsv,
  updateStudentEvaluation,
} from '../services/evaluationsService';
import { copyTextSafely } from '../services/pwaInstallStore';
import {
  EVALUATION_CADENCE_META,
  RUBRIC_AREAS,
  RUBRIC_LEVEL_META,
  type EvaluationCadence,
  type RubricLevel,
  type StudentEvaluationDoc,
} from '../types/evaluations';
import {
  DEFAULT_TEACHER_NAME,
  MODALITY_META,
  PROGRAM_META,
  SESSION_NUMBERS,
  type ClassGroupDoc,
  type ClassModality,
  type StudentProgressDoc,
} from '../types/groups';

interface TeacherEvaluationsTabProps {
  evaluations: StudentEvaluationDoc[];
  students: StudentProgressDoc[];
  groups: ClassGroupDoc[];
  loading: boolean;
  defaultTeacherName?: string;
  canDelete?: boolean;
}

function buildSuggestedPeriodLabel(cadence: EvaluationCadence): string {
  const month = new Date().toLocaleDateString('es-MX', { month: 'long' });
  const capMonth = month.charAt(0).toUpperCase() + month.slice(1);
  return `${EVALUATION_CADENCE_META[cadence].defaultTitlePrefix} · ${capMonth}`;
}

function formatEvalDate(ev: StudentEvaluationDoc): string {
  if (!ev.createdAt || typeof ev.createdAt.toDate !== 'function') return 'Reciente';
  return ev.createdAt.toDate().toLocaleDateString('es-MX', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

export function TeacherEvaluationsTab({
  evaluations,
  students,
  groups,
  loading,
  defaultTeacherName,
  canDelete = false,
}: TeacherEvaluationsTabProps) {
  const teacherLabel = defaultTeacherName?.trim() || DEFAULT_TEACHER_NAME;

  // Filters
  const [searchTerm, setSearchTerm] = useState('');
  const [groupFilter, setGroupFilter] = useState<string>('ALL');
  const [modalityFilter, setModalityFilter] = useState<'all' | ClassModality>('all');
  const [cadenceFilter, setCadenceFilter] = useState<'all' | EvaluationCadence>('all');

  // Create / Edit form state
  const [showForm, setShowForm] = useState(false);
  const [editingEval, setEditingEval] = useState<StudentEvaluationDoc | null>(null);
  const [formGroupFilter, setFormGroupFilter] = useState<string>('ALL');
  const [selectedProgressId, setSelectedProgressId] = useState<string>('');
  const [cadence, setCadence] = useState<EvaluationCadence>('biweekly');
  const [periodLabel, setPeriodLabel] = useState<string>(buildSuggestedPeriodLabel('biweekly'));
  const [periodEditedManually, setPeriodEditedManually] = useState(false);
  const [listeningLevel, setListeningLevel] = useState<RubricLevel>('achieved');
  const [speakingLevel, setSpeakingLevel] = useState<RubricLevel>('achieved');
  const [vocabularyLevel, setVocabularyLevel] = useState<RubricLevel>('achieved');
  const [participationLevel, setParticipationLevel] = useState<RubricLevel>('outstanding');
  const [scoreInput, setScoreInput] = useState<string>('');
  const [recommendedSession, setRecommendedSession] = useState<number>(0);
  const [highlightNote, setHighlightNote] = useState<string>('');
  const [homePracticeNote, setHomePracticeNote] = useState<string>('');
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  // Feedback / actions
  const [lastCreatedEval, setLastCreatedEval] = useState<StudentEvaluationDoc | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const groupMap = useMemo(() => {
    const map: Record<string, ClassGroupDoc> = {};
    for (const g of groups) map[g.code] = g;
    return map;
  }, [groups]);

  const studentsForForm = useMemo(() => {
    const list =
      formGroupFilter === 'ALL'
        ? students
        : students.filter((s) => s.groupCode === formGroupFilter);
    return [...list].sort((a, b) => a.studentName.localeCompare(b.studentName));
  }, [students, formGroupFilter]);

  const selectedStudent = useMemo(
    () => students.find((s) => s.progressId === selectedProgressId) ?? null,
    [students, selectedProgressId],
  );

  const filteredEvaluations = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return evaluations.filter((ev) => {
      if (groupFilter !== 'ALL' && ev.groupCode !== groupFilter) return false;
      if (modalityFilter !== 'all' && ev.modality !== modalityFilter) return false;
      if (cadenceFilter !== 'all' && ev.cadence !== cadenceFilter) return false;
      if (!q) return true;
      return (
        ev.studentName.toLowerCase().includes(q) ||
        ev.groupCode.toLowerCase().includes(q) ||
        ev.periodLabel.toLowerCase().includes(q)
      );
    });
  }, [evaluations, groupFilter, modalityFilter, cadenceFilter, searchTerm]);

  const openCreateForm = () => {
    setEditingEval(null);
    setFormError(null);
    setLastCreatedEval(null);
    setCadence('biweekly');
    setPeriodLabel(buildSuggestedPeriodLabel('biweekly'));
    setPeriodEditedManually(false);
    setListeningLevel('achieved');
    setSpeakingLevel('achieved');
    setVocabularyLevel('achieved');
    setParticipationLevel('outstanding');
    setScoreInput('');
    setRecommendedSession(0);
    setHighlightNote('');
    setHomePracticeNote('');
    if (!selectedProgressId && students.length > 0) {
      setSelectedProgressId(students[0].progressId);
    }
    setShowForm(true);
  };

  const openEditForm = (ev: StudentEvaluationDoc) => {
    setEditingEval(ev);
    setFormError(null);
    setLastCreatedEval(null);
    setSelectedProgressId(ev.progressId);
    setCadence(ev.cadence);
    setPeriodLabel(ev.periodLabel);
    setPeriodEditedManually(true);
    setListeningLevel(ev.listeningLevel);
    setSpeakingLevel(ev.speakingLevel);
    setVocabularyLevel(ev.vocabularyLevel);
    setParticipationLevel(ev.participationLevel);
    setScoreInput(ev.overallScore > 0 ? String(ev.overallScore) : '');
    setRecommendedSession(ev.recommendedSession);
    setHighlightNote(ev.highlightNote);
    setHomePracticeNote(ev.homePracticeNote);
    setShowForm(true);
  };

  const handleCopyWhatsApp = async (ev: StudentEvaluationDoc) => {
    const msg = buildEvaluationWhatsAppSummary(ev);
    const ok = await copyTextSafely(msg);
    if (ok) {
      setCopiedId(ev.evaluationId);
      setTimeout(() => {
        setCopiedId((curr) => (curr === ev.evaluationId ? null : curr));
      }, 2600);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    const parsedScore = scoreInput.trim() === '' ? 0 : Math.min(100, Math.max(0, Math.round(Number(scoreInput))));
    if (Number.isNaN(parsedScore)) {
      setFormError('Escribe un número válido entre 0 y 100, o déjalo vacío.');
      return;
    }

    setSaving(true);
    try {
      if (editingEval) {
        await updateStudentEvaluation(editingEval.evaluationId, {
          cadence,
          periodLabel,
          teacherName: teacherLabel,
          listeningLevel,
          speakingLevel,
          vocabularyLevel,
          participationLevel,
          overallScore: parsedScore,
          highlightNote,
          homePracticeNote,
          recommendedSession,
        });
        setShowForm(false);
        setEditingEval(null);
      } else {
        if (!selectedStudent) {
          setFormError('Selecciona un alumno con perfil en la nube.');
          return;
        }
        const group = groupMap[selectedStudent.groupCode];
        const created = await createStudentEvaluation({
          progressId: selectedStudent.progressId,
          ownerUid: selectedStudent.ownerUid,
          studentName: selectedStudent.studentName,
          groupCode: selectedStudent.groupCode,
          program: group?.program ?? selectedStudent.program,
          modality: group?.modality ?? 'presencial',
          cadence,
          periodLabel,
          teacherName: group?.teacherName?.trim() || teacherLabel,
          assignedTeacherUids: group?.assignedTeacherUids ?? selectedStudent.assignedTeacherUids ?? [],
          listeningLevel,
          speakingLevel,
          vocabularyLevel,
          participationLevel,
          overallScore: parsedScore,
          highlightNote,
          homePracticeNote,
          recommendedSession,
        });
        setLastCreatedEval(created);
        setShowForm(false);
      }
    } catch (err) {
      setFormError(
        err instanceof Error && !err.message.startsWith('{')
          ? err.message
          : 'No se pudo guardar la evaluación. Verifica que el alumno tenga perfil en la nube activo.',
      );
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (evaluationId: string) => {
    setDeletingId(evaluationId);
    try {
      await deleteStudentEvaluation(evaluationId);
      setConfirmDeleteId(null);
    } finally {
      setDeletingId(null);
    }
  };

  const levelValues: Record<
    'listeningLevel' | 'speakingLevel' | 'vocabularyLevel' | 'participationLevel',
    RubricLevel
  > = {
    listeningLevel,
    speakingLevel,
    vocabularyLevel,
    participationLevel,
  };

  const setAreaLevel = (
    key: 'listeningLevel' | 'speakingLevel' | 'vocabularyLevel' | 'participationLevel',
    level: RubricLevel,
  ) => {
    if (key === 'listeningLevel') setListeningLevel(level);
    else if (key === 'speakingLevel') setSpeakingLevel(level);
    else if (key === 'vocabularyLevel') setVocabularyLevel(level);
    else setParticipationLevel(level);
  };

  return (
    <div className="space-y-5">
      {/* Header Banner */}
      <div className="bg-white rounded-3xl border border-[#663399]/16 p-5 sm:p-6 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <p className="text-xs font-bold text-[#663399] inline-flex items-center gap-1.5">
            <CalendarClock className="w-4 h-4" aria-hidden="true" />
            Evaluaciones periódicas · Online y Presencial
          </p>
          <h2 className="font-display text-xl sm:text-2xl font-extrabold text-[#2A1442]">
            Boletas y evaluaciones de {teacherLabel}
          </h2>
          <p className="text-xs sm:text-sm text-[#594372] max-w-2xl">
            Envía evaluaciones semanales, quincenales, mensuales o cuando tú lo decidas. Llegan directo al perfil del alumno en <strong>Mi Avance</strong> y puedes copiar el resumen listo para WhatsApp.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => exportEvaluationsToCsv(filteredEvaluations)}
            disabled={filteredEvaluations.length === 0}
            className="min-h-[44px] px-4 py-2 rounded-xl bg-[#FFFDF2] border border-[#E6BE00]/70 hover:bg-[#FFF7CC] disabled:opacity-45 text-[#2A1442] text-xs font-bold inline-flex items-center gap-1.5 whitespace-nowrap transition-colors"
          >
            <Download className="w-4 h-4 text-[#663399]" aria-hidden="true" />
            Exportar CSV
          </button>

          <button
            type="button"
            onClick={() => (showForm ? setShowForm(false) : openCreateForm())}
            className="min-h-[44px] px-4 py-2 rounded-xl bg-[#663399] hover:bg-[#552882] text-white font-display text-sm font-bold inline-flex items-center gap-2 whitespace-nowrap transition-colors"
          >
            {showForm ? (
              <>
                <X className="w-4 h-4" aria-hidden="true" />
                Cerrar formulario
              </>
            ) : (
              <>
                <Plus className="w-4 h-4 text-[#FFD600]" aria-hidden="true" />
                Nueva evaluación
              </>
            )}
          </button>
        </div>
      </div>

      {/* Immediate WhatsApp Share Banner after creating an evaluation */}
      {lastCreatedEval && (
        <div className="rounded-2xl bg-emerald-50 border border-emerald-200 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="space-y-0.5">
            <p className="text-sm font-extrabold text-emerald-900 inline-flex items-center gap-1.5">
              <Check className="w-4 h-4" aria-hidden="true" />
              ¡Evaluación enviada al perfil de {lastCreatedEval.studentName}!
            </p>
            <p className="text-xs text-emerald-800">
              Ya es visible en la pestaña <strong>Mi Avance</strong> del alumno ({lastCreatedEval.periodLabel}).
            </p>
          </div>
          <button
            type="button"
            onClick={() => void handleCopyWhatsApp(lastCreatedEval)}
            className="min-h-[42px] px-4 py-2 rounded-xl bg-[#FFD600] hover:bg-[#F2CA00] text-[#2A1442] text-xs font-extrabold inline-flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0 transition-colors"
          >
            {copiedId === lastCreatedEval.evaluationId ? (
              <>
                <Check className="w-4 h-4" aria-hidden="true" />
                ¡Copiado para WhatsApp!
              </>
            ) : (
              <>
                <MessageCircle className="w-4 h-4" aria-hidden="true" />
                Copiar resumen para WhatsApp
              </>
            )}
          </button>
        </div>
      )}

      {/* Create / Edit Evaluation Form */}
      {showForm && (
        <form
          onSubmit={handleSubmit}
          className="bg-white rounded-3xl border-2 border-[#663399]/22 p-5 sm:p-6 shadow-sm space-y-5"
        >
          <div className="flex items-start justify-between gap-3">
            <div>
              <h3 className="font-display text-lg font-extrabold text-[#2A1442]">
                {editingEval
                  ? `Editar evaluación de ${editingEval.studentName}`
                  : 'Crear y enviar evaluación'}
              </h3>
              <p className="text-xs text-[#594372]">
                Califica cada área en escala positiva Pre-A1 y agrega recomendaciones claras para casa.
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                setShowForm(false);
                setEditingEval(null);
              }}
              aria-label="Cerrar formulario"
              className="min-w-[36px] min-h-[36px] rounded-xl bg-[#FAF5FF] text-[#663399] flex items-center justify-center shrink-0"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>

          {!editingEval && students.length === 0 ? (
            <div className="rounded-2xl bg-[#FFFDF2] border border-[#FFD600]/80 p-4 text-xs sm:text-sm text-[#42285E] space-y-1">
              <p className="font-bold text-[#2A1442]">
                Todavía no hay alumnos registrados con cuenta de Google
              </p>
              <p>
                Comparte el enlace de tu grupo desde <strong>Grupos y Candados</strong>. En cuanto un alumno entre con su cuenta de Google, aparecerá aquí listo para recibir sus evaluaciones periódicas.
              </p>
            </div>
          ) : (
            <>
              {/* Student & Period Selectors */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
                {!editingEval && (
                  <>
                    <label className="space-y-1 block">
                      <span className="text-xs font-bold text-[#2A1442]">Filtrar por grupo</span>
                      <select
                        value={formGroupFilter}
                        onChange={(e) => {
                          const nextCode = e.target.value;
                          setFormGroupFilter(nextCode);
                          const matching =
                            nextCode === 'ALL'
                              ? students
                              : students.filter((s) => s.groupCode === nextCode);
                          if (matching.length > 0 && !matching.some((s) => s.progressId === selectedProgressId)) {
                            setSelectedProgressId(matching[0].progressId);
                          }
                        }}
                        className="w-full min-h-[44px] px-3 py-2 rounded-xl bg-[#FDFBF7] border border-[#663399]/20 text-sm font-semibold text-[#2A1442] focus:outline-none focus:border-[#663399]"
                      >
                        <option value="ALL">Todos los grupos</option>
                        {groups.map((g) => (
                          <option key={g.code} value={g.code}>
                            {g.code} · {g.name} ({MODALITY_META[g.modality].label})
                          </option>
                        ))}
                      </select>
                    </label>

                    <label className="space-y-1 block">
                      <span className="text-xs font-bold text-[#2A1442]">Alumno *</span>
                      <select
                        required
                        value={selectedProgressId}
                        onChange={(e) => setSelectedProgressId(e.target.value)}
                        className="w-full min-h-[44px] px-3 py-2 rounded-xl bg-[#FDFBF7] border border-[#663399]/20 text-sm font-semibold text-[#2A1442] focus:outline-none focus:border-[#663399]"
                      >
                        {studentsForForm.length === 0 ? (
                          <option value="">Sin alumnos en este grupo</option>
                        ) : (
                          studentsForForm.map((st) => {
                            const g = groupMap[st.groupCode];
                            const modTag = g ? MODALITY_META[g.modality].label : '';
                            return (
                              <option key={st.progressId} value={st.progressId}>
                                {st.studentName} · {st.groupCode}
                                {modTag ? ` (${modTag})` : ''}
                              </option>
                            );
                          })
                        )}
                      </select>
                    </label>
                  </>
                )}

                <label className="space-y-1 block">
                  <span className="text-xs font-bold text-[#2A1442]">Frecuencia</span>
                  <select
                    value={cadence}
                    onChange={(e) => {
                      const next = e.target.value as EvaluationCadence;
                      setCadence(next);
                      if (!periodEditedManually) {
                        setPeriodLabel(buildSuggestedPeriodLabel(next));
                      }
                    }}
                    className="w-full min-h-[44px] px-3 py-2 rounded-xl bg-[#FDFBF7] border border-[#663399]/20 text-sm font-semibold text-[#2A1442] focus:outline-none focus:border-[#663399]"
                  >
                    {(Object.keys(EVALUATION_CADENCE_META) as EvaluationCadence[]).map((key) => (
                      <option key={key} value={key}>
                        {EVALUATION_CADENCE_META[key].labelEs}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="space-y-1 block">
                  <span className="text-xs font-bold text-[#2A1442]">Título / Periodo *</span>
                  <input
                    type="text"
                    required
                    maxLength={80}
                    value={periodLabel}
                    onChange={(e) => {
                      setPeriodEditedManually(true);
                      setPeriodLabel(e.target.value);
                    }}
                    placeholder="Ej. Evaluación Quincenal · Misiones 01–03"
                    className="w-full min-h-[44px] px-3.5 py-2 rounded-xl bg-[#FDFBF7] border border-[#663399]/20 text-sm text-[#2A1442] focus:outline-none focus:border-[#663399]"
                  />
                </label>
              </div>

              {/* 4 Pedagogical Rubric Areas */}
              <div className="space-y-2.5">
                <p className="text-xs font-extrabold text-[#2A1442]">
                  Evaluación por área pedagógica
                </p>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {RUBRIC_AREAS.map((area) => {
                    const current = levelValues[area.key];
                    return (
                      <div
                        key={area.key}
                        className="rounded-2xl bg-[#FDFBF7] border border-[#663399]/14 p-3.5 space-y-2"
                      >
                        <div>
                          <p className="font-display text-sm font-extrabold text-[#2A1442]">
                            {area.labelEs}
                          </p>
                          <p className="text-[11px] text-[#594372]">{area.hintEs}</p>
                        </div>
                        <div className="grid grid-cols-3 gap-1.5">
                          {(['developing', 'achieved', 'outstanding'] as RubricLevel[]).map((lvl) => {
                            const active = current === lvl;
                            const meta = RUBRIC_LEVEL_META[lvl];
                            return (
                              <button
                                key={lvl}
                                type="button"
                                onClick={() => setAreaLevel(area.key, lvl)}
                                className={`min-h-[38px] px-2 py-1.5 rounded-xl text-xs font-bold border-2 transition-all ${
                                  active
                                    ? 'bg-[#663399] border-[#663399] text-white shadow-xs'
                                    : 'bg-white border-[#663399]/14 text-[#594372] hover:border-[#663399]/35'
                                }`}
                              >
                                {meta.labelEs}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Optional Numeric Score & Recommended Practice Mission */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <label className="space-y-1 block">
                  <span className="text-xs font-bold text-[#2A1442]">
                    Calificación numérica opcional (0–100%)
                  </span>
                  <input
                    type="number"
                    min={0}
                    max={100}
                    value={scoreInput}
                    onChange={(e) => setScoreInput(e.target.value)}
                    placeholder="Déjalo vacío si prefieres evaluación solo cualitativa"
                    className="w-full min-h-[44px] px-3.5 py-2 rounded-xl bg-[#FDFBF7] border border-[#663399]/20 text-sm text-[#2A1442] focus:outline-none focus:border-[#663399]"
                  />
                </label>

                <label className="space-y-1 block">
                  <span className="text-xs font-bold text-[#2A1442]">
                    Misión recomendada para repasar en casa (opcional)
                  </span>
                  <select
                    value={recommendedSession}
                    onChange={(e) => setRecommendedSession(Number(e.target.value))}
                    className="w-full min-h-[44px] px-3 py-2 rounded-xl bg-[#FDFBF7] border border-[#663399]/20 text-sm font-semibold text-[#2A1442] focus:outline-none focus:border-[#663399]"
                  >
                    <option value={0}>Sin misión específica</option>
                    {SESSION_NUMBERS.map((num) => (
                      <option key={num} value={num}>
                        Misión {String(num).padStart(2, '0')}
                      </option>
                    ))}
                  </select>
                </label>
              </div>

              {/* Highlights & Home Practice Notes */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                <label className="space-y-1 block">
                  <span className="text-xs font-bold text-[#2A1442]">
                    Logro destacado (visible para papás)
                  </span>
                  <textarea
                    rows={3}
                    maxLength={400}
                    value={highlightNote}
                    onChange={(e) => setHighlightNote(e.target.value)}
                    placeholder="Ej. Ya responde con seguridad 'I'm wearing...' y disfruta muchísimo las canciones en clase."
                    className="w-full rounded-2xl bg-[#FDFBF7] border border-[#663399]/20 px-3.5 py-2.5 text-sm text-[#2A1442] placeholder:text-[#7E6B94] focus:outline-none focus:border-[#663399]"
                  />
                </label>

                <label className="space-y-1 block">
                  <span className="text-xs font-bold text-[#2A1442]">
                    Qué reforzar en casa (visible para papás)
                  </span>
                  <textarea
                    rows={3}
                    maxLength={400}
                    value={homePracticeNote}
                    onChange={(e) => setHomePracticeNote(e.target.value)}
                    placeholder="Ej. Practicar 5 minutitos Listen & Match de la Misión 03 antes de nuestra clase del lunes."
                    className="w-full rounded-2xl bg-[#FDFBF7] border border-[#663399]/20 px-3.5 py-2.5 text-sm text-[#2A1442] placeholder:text-[#7E6B94] focus:outline-none focus:border-[#663399]"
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
                  disabled={saving || (!editingEval && !selectedStudent)}
                  className="min-h-[46px] px-5 py-2.5 rounded-xl bg-[#663399] hover:bg-[#552882] disabled:opacity-55 text-white font-display font-bold text-sm inline-flex items-center gap-2 transition-colors"
                >
                  {saving ? (
                    <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                  ) : (
                    <ClipboardCheck className="w-4 h-4 text-[#FFD600]" aria-hidden="true" />
                  )}
                  {editingEval ? 'Guardar cambios' : 'Enviar evaluación al perfil'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowForm(false);
                    setEditingEval(null);
                  }}
                  className="min-h-[46px] px-4 py-2 rounded-xl bg-[#FAF5FF] text-[#663399] text-xs font-bold"
                >
                  Cancelar
                </button>
              </div>
            </>
          )}
        </form>
      )}

      {/* Filter Row */}
      <div className="bg-white rounded-2xl border border-[#663399]/14 p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="relative">
          <Search
            className="w-4 h-4 text-[#7E6B94] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Buscar alumno o periodo…"
            className="w-full min-h-[42px] pl-10 pr-3 py-2 rounded-xl bg-[#FDFBF7] border border-[#663399]/18 text-sm text-[#2A1442] placeholder:text-[#7E6B94] focus:outline-none focus:border-[#663399]"
          />
        </div>

        <select
          value={groupFilter}
          onChange={(e) => setGroupFilter(e.target.value)}
          aria-label="Filtrar por grupo"
          className="min-h-[42px] px-3 py-2 rounded-xl bg-[#FDFBF7] border border-[#663399]/18 text-sm font-semibold text-[#2A1442] focus:outline-none focus:border-[#663399]"
        >
          <option value="ALL">Todos los grupos</option>
          {groups.map((g) => (
            <option key={g.code} value={g.code}>
              {g.code} · {g.name}
            </option>
          ))}
        </select>

        <select
          value={modalityFilter}
          onChange={(e) => setModalityFilter(e.target.value as 'all' | ClassModality)}
          aria-label="Filtrar por modalidad"
          className="min-h-[42px] px-3 py-2 rounded-xl bg-[#FDFBF7] border border-[#663399]/18 text-sm font-semibold text-[#2A1442] focus:outline-none focus:border-[#663399]"
        >
          <option value="all">Online y Presencial</option>
          <option value="presencial">Solo Presencial</option>
          <option value="online">Solo Online</option>
        </select>

        <select
          value={cadenceFilter}
          onChange={(e) => setCadenceFilter(e.target.value as 'all' | EvaluationCadence)}
          aria-label="Filtrar por frecuencia"
          className="min-h-[42px] px-3 py-2 rounded-xl bg-[#FDFBF7] border border-[#663399]/18 text-sm font-semibold text-[#2A1442] focus:outline-none focus:border-[#663399]"
        >
          <option value="all">Todas las frecuencias</option>
          {(Object.keys(EVALUATION_CADENCE_META) as EvaluationCadence[]).map((key) => (
            <option key={key} value={key}>
              {EVALUATION_CADENCE_META[key].labelEs}
            </option>
          ))}
        </select>
      </div>

      {/* Evaluations History List */}
      {loading ? (
        <div className="bg-white rounded-3xl border border-[#663399]/14 p-10 text-center text-sm text-[#594372]">
          <Loader2 className="w-6 h-6 animate-spin text-[#663399] mx-auto mb-2" aria-hidden="true" />
          Cargando evaluaciones…
        </div>
      ) : filteredEvaluations.length === 0 ? (
        <div className="bg-white rounded-3xl border border-[#663399]/14 p-8 sm:p-10 text-center space-y-3">
          <div className="w-14 h-14 rounded-2xl bg-[#FFF7CC] text-[#663399] flex items-center justify-center mx-auto">
            <ClipboardCheck className="w-7 h-7" aria-hidden="true" />
          </div>
          <div className="space-y-1 max-w-md mx-auto">
            <h3 className="font-display text-lg font-extrabold text-[#2A1442]">
              Aún no has enviado evaluaciones periódicas
            </h3>
            <p className="text-xs sm:text-sm text-[#594372] leading-relaxed">
              Cuando lo consideres necesario (semanal, cada 2 semanas o mensual), toca <strong>Nueva evaluación</strong> para calificar a un alumno y enviarle su reporte directo a su perfil y por WhatsApp.
            </p>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {filteredEvaluations.map((ev) => {
            const progMeta = PROGRAM_META[ev.program];
            return (
              <article
                key={ev.evaluationId}
                className="bg-white rounded-3xl border border-[#663399]/14 p-5 shadow-sm flex flex-col justify-between gap-4"
              >
                <div className="space-y-3">
                  {/* Top metadata */}
                  <div className="flex items-start justify-between gap-3">
                    <div className="space-y-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span
                          className={`px-2.5 py-0.5 rounded-lg font-display text-[11px] font-extrabold ${progMeta.badgeBg} ${progMeta.badgeText}`}
                        >
                          {progMeta.label}
                        </span>
                        <span className="px-2 py-0.5 rounded-lg bg-[#FAF5FF] text-[#663399] text-[11px] font-bold inline-flex items-center gap-1">
                          {ev.modality === 'online' ? (
                            <Globe className="w-3 h-3" aria-hidden="true" />
                          ) : (
                            <MapPin className="w-3 h-3" aria-hidden="true" />
                          )}
                          {MODALITY_META[ev.modality].label}
                        </span>
                        <span className="px-2 py-0.5 rounded-lg bg-[#FFF7CC] text-[#7A5E00] text-[11px] font-bold">
                          {EVALUATION_CADENCE_META[ev.cadence].shortEs}
                        </span>
                      </div>

                      <h3 className="font-display text-lg font-extrabold text-[#2A1442] truncate">
                        {ev.studentName}
                        <span className="font-mono text-xs font-semibold text-[#594372] ml-2">
                          · {ev.groupCode}
                        </span>
                      </h3>
                      <p className="text-xs font-semibold text-[#663399]">
                        {ev.periodLabel} · {formatEvalDate(ev)}
                      </p>
                    </div>

                    {ev.overallScore > 0 && (
                      <div className="shrink-0 px-3 py-1.5 rounded-2xl bg-[#FAF5FF] border border-[#663399]/18 text-center">
                        <p className="font-display text-xl font-extrabold text-[#663399] tabular-nums leading-none">
                          {ev.overallScore}%
                        </p>
                        <p className="text-[10px] font-bold text-[#594372] mt-0.5">General</p>
                      </div>
                    )}
                  </div>

                  {/* 4 Rubric Areas */}
                  <div className="grid grid-cols-2 gap-2">
                    {RUBRIC_AREAS.map((area) => {
                      const lvl = ev[area.key];
                      const meta = RUBRIC_LEVEL_META[lvl];
                      return (
                        <div
                          key={area.key}
                          className="rounded-xl bg-[#FDFBF7] border border-[#663399]/10 px-3 py-2 flex flex-col gap-1"
                        >
                          <span className="text-[11px] font-semibold text-[#594372] leading-tight">
                            {area.labelEs}
                          </span>
                          <span
                            className={`self-start px-2 py-0.5 rounded-md text-[11px] font-extrabold ${meta.badgeBg} ${meta.badgeText}`}
                          >
                            {meta.labelEs}
                          </span>
                        </div>
                      );
                    })}
                  </div>

                  {/* Notes */}
                  {(ev.highlightNote || ev.homePracticeNote || ev.recommendedSession > 0) && (
                    <div className="rounded-2xl bg-[#FFFDF2] border border-[#FFD600]/60 p-3.5 space-y-1.5 text-xs text-[#42285E]">
                      {ev.highlightNote && (
                        <p>
                          <strong className="text-[#2A1442]">Logro destacado:</strong>{' '}
                          {ev.highlightNote}
                        </p>
                      )}
                      {ev.homePracticeNote && (
                        <p>
                          <strong className="text-[#2A1442]">Refuerzo en casa:</strong>{' '}
                          {ev.homePracticeNote}
                        </p>
                      )}
                      {ev.recommendedSession > 0 && (
                        <p className="font-bold text-[#663399] inline-flex items-center gap-1">
                          <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
                          Misión sugerida: Misión {String(ev.recommendedSession).padStart(2, '0')}
                        </p>
                      )}
                    </div>
                  )}
                </div>

                {/* Footer Actions */}
                <div className="pt-3 border-t border-[#663399]/10 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => void handleCopyWhatsApp(ev)}
                      className="min-h-[38px] px-3 py-1.5 rounded-xl bg-[#FFD600] hover:bg-[#F2CA00] text-[#2A1442] text-xs font-extrabold inline-flex items-center gap-1.5 transition-colors"
                    >
                      {copiedId === ev.evaluationId ? (
                        <>
                          <Check className="w-3.5 h-3.5" aria-hidden="true" />
                          ¡Copiado!
                        </>
                      ) : (
                        <>
                          <MessageCircle className="w-3.5 h-3.5" aria-hidden="true" />
                          WhatsApp
                        </>
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={() => openEditForm(ev)}
                      className="min-h-[38px] px-3 py-1.5 rounded-xl bg-[#FAF5FF] hover:bg-[#EFE4FA] text-[#663399] text-xs font-bold inline-flex items-center gap-1.5 transition-colors"
                    >
                      <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
                      Editar
                    </button>
                  </div>

                  {canDelete &&
                    (confirmDeleteId === ev.evaluationId ? (
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          disabled={deletingId === ev.evaluationId}
                          onClick={() => void handleDelete(ev.evaluationId)}
                          className="min-h-[34px] px-2.5 py-1 rounded-lg bg-red-600 text-white text-xs font-bold"
                        >
                          {deletingId === ev.evaluationId ? 'Borrando…' : 'Sí, borrar'}
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(null)}
                          className="min-h-[34px] px-2.5 py-1 rounded-lg bg-[#FAF5FF] text-[#594372] text-xs font-bold"
                        >
                          No
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(ev.evaluationId)}
                        className="min-h-[36px] px-2.5 py-1.5 rounded-xl text-xs font-semibold text-red-700 hover:bg-red-50 inline-flex items-center gap-1 transition-colors"
                      >
                        <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                        Eliminar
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

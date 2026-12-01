import { ArrowRight, CheckCircle2, Compass } from 'lucide-react';
import {
  DEFAULT_TEACHER_NAME,
  PROGRAM_META,
  type AcademyProgram,
} from '../types/groups';

interface TrialWhatsNextCardProps {
  program: AcademyProgram;
  studentName?: string;
  teacherName?: string;
  completedTrialLesson?: boolean;
  onGoToProgress?: () => void;
}

interface NextStepItem {
  num: string;
  title: string;
  detail: string;
}

const ROADMAP_BY_PROGRAM: Record<
  AcademyProgram,
  {
    headline: string;
    subtitle: string;
    steps: NextStepItem[];
    previewTopics: string[];
  }
> = {
  royals: {
    headline: 'Lo que viene en el curso completo Royals',
    subtitle:
      'Hoy probaron solo la primera muestra. Así avanzará semana a semana al inscribirse:',
    steps: [
      {
        num: '01',
        title: 'De frases cortas a conversaciones reales',
        detail:
          'Hablará con seguridad sobre su día, gustos (I like / I don’t like), rutina y preguntas reales sin miedo a equivocarse.',
      },
      {
        num: '02',
        title: 'Práctica interactiva en casa (5 a 10 min)',
        detail:
          'Cada clase en vivo se refuerza en HoneySpeak con juegos visuales, completar espacios y práctica de voz guiada.',
      },
      {
        num: '03',
        title: 'Seguimiento personalizado de su maestra',
        detail:
          'Cada semana su maestra escucha sus audios y deja notas de pronunciación directamente en la pestaña Mi Progreso.',
      },
      {
        num: '04',
        title: 'Módulo 1 completo · 10 sesiones paso a paso',
        detail:
          'Cada tema se desbloquea al ritmo del grupo con estrellas, insignias y evidencia clara de todo lo que ya sabe decir.',
      },
    ],
    previewTopics: [
      'Sesión 1: This Is Me & Favorites',
      'Sesión 2: Daily Routines & Time',
      'Sesión 3: Food, Likes & Dislikes',
      'Sesión 4: School & Free Time',
      'Sesión 5–10: Real Questions & Mini-Projects',
    ],
  },
  explorers: {
    headline: 'Lo que viene en el curso completo Explorers',
    subtitle:
      'Hoy probaron la clase muestra. Esto es lo que desbloquearán al iniciar el Módulo 1:',
    steps: [
      {
        num: '01',
        title: 'Vocabulario útil y oraciones completas',
        detail:
          'Aprenderá a hablar sobre emociones, favoritos, ropa, rutina y acciones con estructuras claras desde el primer mes.',
      },
      {
        num: '02',
        title: 'Juegos guiados antes de hablar',
        detail:
          'Escucha, asocia imágenes, juega y luego graba su voz con confianza usando HoneyBot en casa.',
      },
      {
        num: '03',
        title: 'Retroalimentación directa en Mi Progreso',
        detail:
          'Su maestra escucha sus prácticas y te comparte notas claras sobre su avance cada semana.',
      },
      {
        num: '04',
        title: '10 sesiones progresivas por módulo',
        detail:
          'Mapa visual de progreso para que tanto papás como alumnos celebren cada nuevo logro.',
      },
    ],
    previewTopics: [
      'Sesión 1: About Me & Favorites',
      'Sesión 2: My Morning Routine',
      'Sesión 3: Clothes & Colors',
      'Sesión 4–10: Everyday Speaking Challenges',
    ],
  },
  honeybees: {
    headline: 'Lo que viene en el curso completo HoneyBees',
    subtitle:
      'Hoy probaron la primera actividad muestra. Así aprenderá jugando en el Módulo 1:',
    steps: [
      {
        num: '01',
        title: 'Inglés natural sin necesidad de leer',
        detail:
          'Todo está guiado por voz, canciones e ilustraciones grandes para que tu peque entienda y repita jugando.',
      },
      {
        num: '02',
        title: 'Canciones, mini-historias y 3 juegos por tema',
        detail:
          'Cada semana desbloquea videos cortos, juegos de escucha y su reto de hablar con HoneyBot.',
      },
      {
        num: '03',
        title: 'Avance visible para papás en Mi Progreso',
        detail:
          'Ve exactamente qué frases ya dice tu peque y lee los comentarios semanales de su maestra.',
      },
      {
        num: '04',
        title: '10 sesiones diseñadas para 4 a 7 años',
        detail:
          'Emociones, rutinas, ropa, comida, acciones y saludos con metas cortas y celebraciones constantes.',
      },
    ],
    previewTopics: [
      'Sesión 1: Survival English',
      'Sesión 2: Morning Routines',
      'Sesión 3: I Am Wearing',
      'Sesión 4–10: Songs, Stories & Speaking',
    ],
  },
};

/**
 * Exclusive Trial-Class ("Clase Muestra") preview showing parents clearly
 * what their child unlocks in the full Happy English course.
 */
export function TrialWhatsNextCard({
  program,
  studentName = '',
  teacherName = DEFAULT_TEACHER_NAME,
  completedTrialLesson = false,
  onGoToProgress,
}: TrialWhatsNextCardProps) {
  const progMeta = PROGRAM_META[program];
  const content = ROADMAP_BY_PROGRAM[program];
  const cleanName = studentName.trim();

  return (
    <section className="bg-white rounded-3xl border border-[#663399]/16 p-6 sm:p-8 shadow-sm space-y-6">
      {/* Clean Unboxed Header */}
      <div className="space-y-2">
        <p className="text-xs font-bold text-[#663399] inline-flex items-center gap-1.5">
          <Compass className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>
            Exclusivo Clase Muestra · {progMeta.label} ({progMeta.ageRange})
          </span>
        </p>
        <h3 className="font-display text-2xl sm:text-3xl font-extrabold text-[#2A1442] text-balance">
          {content.headline}
        </h3>
        <p className="text-sm text-[#594372] leading-relaxed max-w-2xl">
          {cleanName
            ? `¡Excelente primer paso, ${cleanName}! ${content.subtitle}`
            : content.subtitle}
        </p>
      </div>

      {/* 4-Step Editorial Roadmap with Hairline Dividers (No Nested Cards-in-Cards) */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-5 pt-2 border-t border-[#663399]/10">
        {content.steps.map((step) => (
          <div key={step.num} className="flex items-start gap-3.5 pt-2">
            <span className="font-display text-lg font-extrabold text-[#663399] tabular-nums leading-none pt-0.5 shrink-0">
              {step.num}
            </span>
            <div className="space-y-1">
              <h4 className="font-display text-base font-extrabold text-[#2A1442] leading-snug">
                {step.title}
              </h4>
              <p className="text-xs sm:text-sm text-[#594372] leading-relaxed">
                {step.detail}
              </p>
            </div>
          </div>
        ))}
      </div>

      {/* Upcoming Module 1 Topics Strip */}
      <div className="pt-5 border-t border-[#663399]/10 space-y-2.5">
        <p className="text-xs font-bold text-[#2A1442]">
          Vista previa del Módulo 1 ({progMeta.label} · 10 sesiones)
        </p>
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs sm:text-sm font-semibold text-[#594372]">
          {content.previewTopics.map((topic, idx) => (
            <span key={topic} className="inline-flex items-center gap-1.5">
              {idx === 0 && completedTrialLesson ? (
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" aria-hidden="true" />
              ) : null}
              <span className={idx === 0 && completedTrialLesson ? 'text-emerald-800 font-bold' : ''}>
                {topic}
              </span>
              {idx < content.previewTopics.length - 1 && (
                <span aria-hidden="true" className="text-[#663399]/35 pl-1.5">
                  ·
                </span>
              )}
            </span>
          ))}
        </div>
      </div>

      {/* Clear Action Footer */}
      <div className="pt-4 border-t border-[#663399]/10 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <p className="text-xs sm:text-sm text-[#594372]">
          ¿Te gustó la experiencia? Pregunta a{' '}
          <strong className="text-[#2A1442]">{teacherName}</strong> por horarios e inscripción a{' '}
          <strong className="text-[#663399]">Happy English</strong>.
        </p>

        {onGoToProgress && (
          <button
            type="button"
            onClick={onGoToProgress}
            className="min-h-[46px] px-5 py-2.5 rounded-2xl bg-[#FFD600] hover:bg-[#F2CA00] active:scale-[0.98] text-[#2A1442] font-display text-sm font-extrabold inline-flex items-center justify-center gap-2 transition-transform whitespace-nowrap shrink-0"
          >
            <span>Ver Mi Progreso</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>
        )}
      </div>
    </section>
  );
}

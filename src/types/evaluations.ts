import type { Timestamp } from 'firebase/firestore';
import type { AcademyProgram, ClassModality } from './groups';

export type EvaluationCadence = 'weekly' | 'biweekly' | 'monthly' | 'custom';

export type RubricLevel = 'developing' | 'achieved' | 'outstanding';

export interface StudentEvaluationDoc {
  evaluationId: string;
  progressId: string;
  ownerUid: string;
  studentName: string;
  groupCode: string;
  program: AcademyProgram;
  modality: ClassModality;
  cadence: EvaluationCadence;
  periodLabel: string;
  teacherName: string;
  assignedTeacherUids?: string[];
  listeningLevel: RubricLevel;
  speakingLevel: RubricLevel;
  vocabularyLevel: RubricLevel;
  participationLevel: RubricLevel;
  /** 0 means qualitative-only report (no numeric grade shown); 1..100 shows numeric percentage. */
  overallScore: number;
  highlightNote: string;
  homePracticeNote: string;
  /** 0 means no specific mission recommended; 1..12 points to a module mission to practice. */
  recommendedSession: number;
  createdAt: Timestamp | null;
  updatedAt: Timestamp | null;
}

export const EVALUATION_CADENCE_META: Record<
  EvaluationCadence,
  { labelEs: string; shortEs: string; defaultTitlePrefix: string }
> = {
  weekly: {
    labelEs: 'Semanal',
    shortEs: 'Semanal',
    defaultTitlePrefix: 'Evaluación Semanal',
  },
  biweekly: {
    labelEs: 'Quincenal (cada 2 semanas)',
    shortEs: 'Quincenal',
    defaultTitlePrefix: 'Evaluación Quincenal',
  },
  monthly: {
    labelEs: 'Mensual',
    shortEs: 'Mensual',
    defaultTitlePrefix: 'Evaluación Mensual',
  },
  custom: {
    labelEs: 'Especial / A demanda',
    shortEs: 'Especial',
    defaultTitlePrefix: 'Evaluación de Avance',
  },
};

export const RUBRIC_LEVEL_META: Record<
  RubricLevel,
  { labelEs: string; badgeBg: string; badgeText: string; stars: number }
> = {
  developing: {
    labelEs: 'En proceso',
    badgeBg: 'bg-amber-100',
    badgeText: 'text-amber-900',
    stars: 1,
  },
  achieved: {
    labelEs: 'Logrado',
    badgeBg: 'bg-[#EDE4F7]',
    badgeText: 'text-[#4B2273]',
    stars: 2,
  },
  outstanding: {
    labelEs: 'Sobresaliente',
    badgeBg: 'bg-emerald-100',
    badgeText: 'text-emerald-900',
    stars: 3,
  },
};

export const RUBRIC_AREAS: ReadonlyArray<{
  key: 'listeningLevel' | 'speakingLevel' | 'vocabularyLevel' | 'participationLevel';
  labelEs: string;
  hintEs: string;
}> = [
  {
    key: 'listeningLevel',
    labelEs: 'Comprensión auditiva',
    hintEs: 'Entiende consignas, audios e historias',
  },
  {
    key: 'speakingLevel',
    labelEs: 'Expresión oral y chunks',
    hintEs: 'Produce frases comunicativas en inglés',
  },
  {
    key: 'vocabularyLevel',
    labelEs: 'Vocabulario en contexto',
    hintEs: 'Reconoce y usa palabras clave de la misión',
  },
  {
    key: 'participationLevel',
    labelEs: 'Participación y actitud',
    hintEs: 'Disposición y constancia en clase y casa',
  },
];

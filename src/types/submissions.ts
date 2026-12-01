import type { Timestamp } from 'firebase/firestore';

export type AnswerCaptureMode = 'voice' | 'parent_assisted' | 'skipped';

export interface SessionAnswerCapture {
  questionId: string;
  questionOrder: number;
  promptText: string;
  matched: boolean;
  mode: AnswerCaptureMode;
  transcript: string;
  feedbackText: string;
  audioDataUrl: string;
  audioDurationSec: number;
}

export type TeacherReviewStatus = 'pending' | 'reviewed';

export interface StudentSubmissionDoc {
  id: string;
  submitterUid: string;
  studentName: string;
  groupName: string;
  groupCode?: string;
  assignedTeacherUids?: string[];
  lessonId: string;
  lessonTitle: string;
  completedCount: number;
  totalQuestions: number;
  scorePercent: number;
  voiceAnswerCount: number;
  parentAssistedCount: number;
  audioClipCount: number;
  parentConsent: boolean;
  teacherStatus: TeacherReviewStatus;
  teacherNote: string;
  createdAt: Timestamp | null;
  updatedAt: Timestamp | null;
}

export interface SubmissionAnswerDoc {
  id: string;
  submissionId: string;
  submitterUid: string;
  assignedTeacherUids?: string[];
  questionId: string;
  questionOrder: number;
  promptText: string;
  matched: boolean;
  mode: AnswerCaptureMode;
  transcript: string;
  feedbackText: string;
  audioDataUrl: string;
  audioDurationSec: number;
  createdAt: Timestamp | null;
}

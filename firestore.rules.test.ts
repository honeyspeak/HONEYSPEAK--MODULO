/**
 * Phase 0 Security Rules Verification Specification for HoneyBot — Honey Speak.
 * Run against Firebase Emulator Suite with @firebase/rules-unit-testing to assert
 * all adversarial payloads return PERMISSION_DENIED.
 */

export interface DirtyDozenCase {
  id: number;
  name: string;
  actor:
    | 'anonymous'
    | 'unverified_admin_spoof'
    | 'parent_a'
    | 'parent_b'
    | 'invited_teacher_active'
    | 'invited_teacher_revoked'
    | 'teacher_admin';
  operation: 'create' | 'update' | 'get' | 'list' | 'delete';
  path: string;
  payload?: Record<string, unknown>;
  expected: 'DENY' | 'ALLOW';
}

export const DIRTY_DOZEN_CASES: DirtyDozenCase[] = [
  {
    id: 1,
    name: 'Unauthenticated submission creation',
    actor: 'anonymous',
    operation: 'create',
    path: '/submissions/sub_01',
    payload: { studentName: 'Sofi', parentConsent: true },
    expected: 'DENY',
  },
  {
    id: 2,
    name: 'Unverified email spoofing bootstrapped admin',
    actor: 'unverified_admin_spoof',
    operation: 'list',
    path: '/submissions',
    expected: 'DENY',
  },
  {
    id: 3,
    name: 'Identity spoofing submitterUid',
    actor: 'parent_a',
    operation: 'create',
    path: '/submissions/sub_03',
    payload: { submitterUid: 'parent_b', studentName: 'Leo', parentConsent: true },
    expected: 'DENY',
  },
  {
    id: 4,
    name: 'Missing parental consent',
    actor: 'parent_a',
    operation: 'create',
    path: '/submissions/sub_04',
    payload: { submitterUid: 'parent_a', studentName: 'Leo', parentConsent: false },
    expected: 'DENY',
  },
  {
    id: 5,
    name: 'Shadow / ghost field injection',
    actor: 'parent_a',
    operation: 'create',
    path: '/submissions/sub_05',
    payload: { submitterUid: 'parent_a', studentName: 'Leo', parentConsent: true, isAdmin: true },
    expected: 'DENY',
  },
  {
    id: 6,
    name: 'Pre-approved teacherStatus shortcutting',
    actor: 'parent_a',
    operation: 'create',
    path: '/submissions/sub_06',
    payload: { submitterUid: 'parent_a', teacherStatus: 'reviewed', teacherNote: 'A+' },
    expected: 'DENY',
  },
  {
    id: 7,
    name: 'Cross-family audio snooping',
    actor: 'parent_a',
    operation: 'get',
    path: '/submissions/sub_of_b/answers/q1_how_are_you',
    expected: 'DENY',
  },
  {
    id: 8,
    name: 'Unfiltered list scraping by non-teacher',
    actor: 'parent_a',
    operation: 'list',
    path: '/submissions',
    expected: 'DENY',
  },
  {
    id: 9,
    name: 'Parent tampering with scorePercent after submission',
    actor: 'parent_a',
    operation: 'update',
    path: '/submissions/sub_of_a',
    payload: { scorePercent: 100 },
    expected: 'DENY',
  },
  {
    id: 10,
    name: 'ID poisoning with invalid characters',
    actor: 'parent_a',
    operation: 'create',
    path: '/submissions/bad$id!attack',
    payload: { submitterUid: 'parent_a' },
    expected: 'DENY',
  },
  {
    id: 11,
    name: 'Oversized audioDataUrl payload poisoning',
    actor: 'parent_a',
    operation: 'create',
    path: '/submissions/sub_of_a/answers/q1_how_are_you',
    payload: { audioDataUrl: 'data:audio/wav;base64,' + 'A'.repeat(160000) },
    expected: 'DENY',
  },
  {
    id: 12,
    name: 'Self-assigned teacher privilege escalation',
    actor: 'parent_a',
    operation: 'create',
    path: '/teachers/attacker_example_com',
    payload: { uid: 'parent_a', role: 'admin', email: 'attacker@example.com' },
    expected: 'DENY',
  },
  {
    id: 13,
    name: 'Cross-family studentProgress read snooping',
    actor: 'parent_a',
    operation: 'get',
    path: '/studentProgress/parent_b_sofia',
    expected: 'DENY',
  },
  {
    id: 14,
    name: 'StudentProgress ownerUid spoofing on create',
    actor: 'parent_a',
    operation: 'create',
    path: '/studentProgress/parent_b_mateo',
    payload: { ownerUid: 'parent_b', studentName: 'Mateo', groupCode: 'BEES-MUESTRA' },
    expected: 'DENY',
  },
  {
    id: 15,
    name: 'StudentProgress shadow field and oversized array poisoning',
    actor: 'parent_a',
    operation: 'update',
    path: '/studentProgress/parent_a_mateo',
    payload: { ownerUid: 'parent_a', isAdmin: true, completedSessionKeys: Array(90).fill('x') },
    expected: 'DENY',
  },
  {
    id: 16,
    name: 'Parent forging teacherComment on own studentProgress',
    actor: 'parent_a',
    operation: 'update',
    path: '/studentProgress/parent_a_mateo',
    payload: { teacherComment: 'Excelente 100/100!' },
    expected: 'DENY',
  },
  {
    id: 17,
    name: 'Invited teacher attempting to self-promote role or expand assignedGroupCodes',
    actor: 'invited_teacher_active',
    operation: 'update',
    path: '/teachers/miss_sofia_gmail_com',
    payload: { role: 'admin', assignedGroupCodes: ['BEES-M1-PR', 'ROY-MUESTRA'] },
    expected: 'DENY',
  },
  {
    id: 18,
    name: 'Invited teacher reading or grading unassigned group submission',
    actor: 'invited_teacher_active',
    operation: 'update',
    path: '/submissions/sub_of_unassigned_group',
    payload: { teacherStatus: 'reviewed', teacherNote: 'Good job' },
    expected: 'DENY',
  },
  {
    id: 19,
    name: 'Revoked invited teacher attempting to grade assigned group submission',
    actor: 'invited_teacher_revoked',
    operation: 'update',
    path: '/submissions/sub_of_assigned_group',
    payload: { teacherStatus: 'reviewed', teacherNote: 'Revoked attempt' },
    expected: 'DENY',
  },
  {
    id: 20,
    name: 'Invited teacher attempting admin-only group delete or video edit',
    actor: 'invited_teacher_active',
    operation: 'delete',
    path: '/classGroups/ROY-MUESTRA',
    expected: 'DENY',
  },
];

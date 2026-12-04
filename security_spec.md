# HoneyBot — Honey Speak Firestore Security Specification

## 1. Data Invariants
1. **Tiered Admin vs. Assigned-Teacher Isolation**:
   - The Primary Admin (`ale._.bai@hotmail.com`, verified email) retains full administrative control across all groups, videos, student progress, submissions, and teacher invitations (`/teachers/{teacherId}`).
   - Invited teachers are stored in `/teachers/{teacherId}` keyed by deterministic normalized email ID (`currentTeacherDocId()`), with `active: true` and `assignedGroupCodes` (max 30).
   - Invited teachers can ONLY list, read, comment on, and grade students/submissions belonging to their assigned groups (routed via zero-PII opaque `assignedTeacherUids` arrays with ZERO `get()`/`exists()` inside `allow list`), and live `get()` checks confirm `active == true` on every read/grade update.
   - Invited teachers CANNOT create/delete groups, toggle group locks, edit global videos (`/lessonSettings`), manage `/teachers`, or delete submissions/student progress.
2. **Explicit Parental Consent Mandate**: No `StudentSubmission` can be created unless `parentConsent == true`, `submitterUid == request.auth.uid`, and `request.auth.token.email_verified == true`.
3. **Immutable Student Records & Action-Based Teacher Review**: Once submitted, a student submission cannot be altered by the submitter. Only Primary Admin or an active assigned teacher may update `teacherStatus`, `teacherNote`, and `updatedAt`. Only Primary Admin may delete submissions or sync `assignedTeacherUids`.
4. **Master Gate & Atomic Subcollection Creation**: Every `/submissions/{submissionId}/answers/{answerId}` document MUST belong to an existing (or atomically created via `existsAfter` / `getAfter`) parent submission with matching `submitterUid` and `submissionId`.
5. **Bounded Payload & Audio Clip Caps**: Every string (including `audioDataUrl <= 150000` chars), array (`assignedGroupCodes <= 30`, `assignedTeacherUids <= 10`, `unlockedSessions <= 12`, `completedSessionKeys <= 80`, `claimedRewardIds <= 40`), enum (`equippedAccessory` strict allowlist `<= 32` chars), and document ID (`isValidId`) is strictly size- and regex-validated.
6. **Strict Server Timestamps**: `createdAt == request.time` on creation and `updatedAt == request.time` on creation and updates.
7. **No Self-Assigned Teacher Privileges**: Users cannot create or delete `/teachers/{teacherId}` or edit `role`, `active`, or `assignedGroupCodes`. Only an already-invited active teacher may claim their own `uid` field (`['uid', 'updatedAt']`) on first sign-in.
8. **Non-PII Group Lookup & Admin-Only Unlock Control**: `/classGroups/{groupCode}` contains zero PII (using only opaque random UIDs in `assignedTeacherUids`) and allows single-document `get` by exact valid code. Only Primary Admin may create, delete, or edit group locks/modules.
9. **Admin-Only Lesson Media**: `/lessonSettings/{lessonId}` allows public single-document `get` and restricts all writes strictly to Primary Admin.

## 2. Adversarial Payloads ("Dirty Dozen" + Multi-Teacher RBAC)
1. **Unauthenticated Submission Creation**: Creating `/submissions/sub_1` with `auth: null`. Expected: `PERMISSION_DENIED`.
2. **Unverified Email Spoofing Admin**: Reading `/submissions` with `{ email: 'ale._.bai@hotmail.com', email_verified: false }`. Expected: `PERMISSION_DENIED`.
3. **Identity Spoofing on Create**: Parent A (`uid_a`) creates `/submissions/sub_2` with `submitterUid: 'uid_b'`. Expected: `PERMISSION_DENIED`.
4. **Missing Parental Consent**: Creating `/submissions/sub_3` with `parentConsent: false`. Expected: `PERMISSION_DENIED`.
5. **Shadow / Ghost Field Injection**: Creating `/submissions/sub_4` with an extra field `isAdmin: true`. Expected: `PERMISSION_DENIED`.
6. **Pre-Approved Status Shortcutting**: Parent creates `/submissions/sub_5` with `teacherStatus: 'reviewed'` or non-empty `teacherNote`. Expected: `PERMISSION_DENIED`.
7. **Cross-Family Audio Snooping**: Parent A (`uid_a`) calls `get` or `list` on `/submissions/sub_of_b/answers/q1`. Expected: `PERMISSION_DENIED`.
8. **Blanket List Query Scraping**: Non-teacher runs an unfiltered `list` query on `/submissions` or `/classGroups`. Expected: `PERMISSION_DENIED`.
9. **Parent Tampering After Submission**: Parent A attempts to update `scorePercent: 100` on their own submission. Expected: `PERMISSION_DENIED`.
10. **ID Poisoning Attack**: Creating a document with invalid characters like `/submissions/bad$id!...` or `/classGroups/bad$code`. Expected: `PERMISSION_DENIED`.
11. **Oversized Audio Payload Poisoning**: Uploading an `audioDataUrl` exceeding `150000` characters or invalid non-audio scheme. Expected: `PERMISSION_DENIED`.
12. **Self-Assigned Teacher Privilege Escalation**: Non-admin creates `/teachers/{docId}` or invited teacher modifies own `role: 'admin'` or `assignedGroupCodes`. Expected: `PERMISSION_DENIED`.
13. **Cross-Family Progress Snooping & Orphaned Group Injection**: Parent A tries to read/list Parent B's `/studentProgress`, spoof `ownerUid`, or inject shadow fields. Expected: `PERMISSION_DENIED`.
14. **Parent Forging Teacher Comment on Progress**: Parent A attempts to set `teacherComment` on own `/studentProgress`. Expected: `PERMISSION_DENIED`.
15. **Invited Teacher Accessing Unassigned Group**: Teacher B (assigned only to `ROY-MUESTRA`) tries to `get` or `update` a submission/progress belonging to `BEES-M1-PR` (where Teacher B's UID is not in `assignedTeacherUids`). Expected: `PERMISSION_DENIED`.
16. **Revoked Invited Teacher Grading Attempt**: Teacher B with `active: false` in `/teachers/{docId}` tries to grade a submission or comment on student progress. Expected: `PERMISSION_DENIED`.
17. **Invited Teacher Escalation to Admin Operations**: Active Teacher B tries to create/delete a `/classGroups` doc, toggle `unlockedSessions`, edit `/lessonSettings`, or delete a submission. Expected: `PERMISSION_DENIED`.

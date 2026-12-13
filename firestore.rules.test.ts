/**
 * Security Rules Verification Spec — Sidi Marouf Actualité
 * Verifies the "Dirty Dozen" adversarial payloads against firestore.rules.
 */

export interface DirtyDozenCase {
  id: string;
  title: string;
  operation: 'create' | 'update' | 'delete' | 'get' | 'list';
  path: string;
  auth: { uid?: string; email?: string; email_verified?: boolean } | null;
  payload?: Record<string, unknown>;
  expectedResult: 'PERMISSION_DENIED';
}

export const dirtyDozenCases: DirtyDozenCase[] = [
  {
    id: 'DD-01',
    title: 'Unauthenticated article creation rejected',
    operation: 'create',
    path: '/articles/hack-1',
    auth: null,
    payload: { title: 'Unauthorized Article', status: 'published' },
    expectedResult: 'PERMISSION_DENIED',
  },
  {
    id: 'DD-02',
    title: 'Non-owner authenticated write rejected',
    operation: 'create',
    path: '/articles/hack-2',
    auth: { uid: 'attacker-uid', email: 'attacker@gmail.com', email_verified: true },
    payload: { title: 'Attacker Article', authorUid: 'attacker-uid', status: 'published' },
    expectedResult: 'PERMISSION_DENIED',
  },
  {
    id: 'DD-03',
    title: 'Unverified owner email spoofing rejected',
    operation: 'create',
    path: '/articles/spoof-1',
    auth: { uid: 'spoof-uid', email: 'hananeradio25@gmail.com', email_verified: false },
    payload: { title: 'Spoofed Write', authorUid: 'spoof-uid', status: 'published' },
    expectedResult: 'PERMISSION_DENIED',
  },
  {
    id: 'DD-04',
    title: 'Shadow field injection rejected',
    operation: 'create',
    path: '/articles/shadow-1',
    auth: { uid: 'owner-uid', email: 'hananeradio25@gmail.com', email_verified: true },
    payload: { title: 'Valid Title', isAdminApproved: true },
    expectedResult: 'PERMISSION_DENIED',
  },
  {
    id: 'DD-05',
    title: 'Client-forged backdated timestamp rejected',
    operation: 'create',
    path: '/articles/time-1',
    auth: { uid: 'owner-uid', email: 'hananeradio25@gmail.com', email_verified: true },
    payload: { title: 'Backdated Article', createdAt: '2020-01-01T00:00:00Z' },
    expectedResult: 'PERMISSION_DENIED',
  },
  {
    id: 'DD-06',
    title: 'Author UID spoofing rejected',
    operation: 'create',
    path: '/articles/uid-1',
    auth: { uid: 'owner-uid', email: 'hananeradio25@gmail.com', email_verified: true },
    payload: { title: 'Impersonated Author', authorUid: 'other-uid' },
    expectedResult: 'PERMISSION_DENIED',
  },
  {
    id: 'DD-07',
    title: 'Immutable createdAt / authorUid tampering on update rejected',
    operation: 'update',
    path: '/articles/existing-1',
    auth: { uid: 'owner-uid', email: 'hananeradio25@gmail.com', email_verified: true },
    payload: { authorUid: 'new-uid' },
    expectedResult: 'PERMISSION_DENIED',
  },
  {
    id: 'DD-08',
    title: 'Document ID poisoning rejected',
    operation: 'create',
    path: '/articles/invalid$id*bad',
    auth: { uid: 'owner-uid', email: 'hananeradio25@gmail.com', email_verified: true },
    payload: { title: 'Bad ID' },
    expectedResult: 'PERMISSION_DENIED',
  },
  {
    id: 'DD-09',
    title: 'Oversized content payload rejected',
    operation: 'create',
    path: '/articles/large-1',
    auth: { uid: 'owner-uid', email: 'hananeradio25@gmail.com', email_verified: true },
    payload: { title: 'Large Content', content: 'A'.repeat(30000) },
    expectedResult: 'PERMISSION_DENIED',
  },
  {
    id: 'DD-10',
    title: 'Invalid category or status enum rejected',
    operation: 'create',
    path: '/articles/enum-1',
    auth: { uid: 'owner-uid', email: 'hananeradio25@gmail.com', email_verified: true },
    payload: { title: 'Bad Enum', category: 'invalid-cat', status: 'archived' },
    expectedResult: 'PERMISSION_DENIED',
  },
  {
    id: 'DD-11',
    title: 'Unfiltered draft scraping list query rejected',
    operation: 'list',
    path: '/articles',
    auth: null,
    expectedResult: 'PERMISSION_DENIED',
  },
  {
    id: 'DD-12',
    title: 'Self-admin privilege escalation rejected',
    operation: 'create',
    path: '/admins/attacker-uid',
    auth: { uid: 'attacker-uid', email: 'attacker@gmail.com', email_verified: true },
    payload: { role: 'owner' },
    expectedResult: 'PERMISSION_DENIED',
  },
];

/**
 * SmartPay Firestore Security Rules Test Suite (Dirty Dozen Adversarial Verification)
 * Intended for execution with @firebase/rules-unit-testing against the Firestore Emulator.
 */
import { serverTimestamp } from 'firebase/firestore';

export const DIRTY_DOZEN_CASES = [
  {
    name: '1. Cross-user profile read is denied',
    actorUid: 'user_b',
    emailVerified: true,
    operation: 'GET /users/user_a',
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '2. Unverified email user write is denied',
    actorUid: 'user_a',
    emailVerified: false,
    operation: 'CREATE /users/user_a',
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '3. Shadow ghost field injection is denied',
    actorUid: 'user_a',
    emailVerified: true,
    operation: 'CREATE /users/user_a with { isAdmin: true }',
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '4. UID spoofing in transaction is denied',
    actorUid: 'user_a',
    emailVerified: true,
    operation: 'CREATE /users/user_a/transactions/SP-100001 with uid: user_b',
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '5. Negative wallet balance update is denied',
    actorUid: 'user_a',
    emailVerified: true,
    operation: 'UPDATE /users/user_a with { walletBalance: -500 }',
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '6. Non-positive transaction amount is denied',
    actorUid: 'user_a',
    emailVerified: true,
    operation: 'CREATE /users/user_a/transactions/SP-100002 with amount: -100',
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '7. Terminal transaction update tampering is denied',
    actorUid: 'user_a',
    emailVerified: true,
    operation: 'UPDATE /users/user_a/transactions/SP-100001 with { amount: 99999 }',
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '8. Client-spoofed timestamp is denied',
    actorUid: 'user_a',
    emailVerified: true,
    operation: 'CREATE transaction with fixed past Date instead of serverTimestamp()',
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '9. Path ID poisoning is denied',
    actorUid: 'user_a',
    emailVerified: true,
    operation: 'CREATE /users/user_a/transactions/bad.id$1',
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '10. Immutable createdAt/email overwrite is denied',
    actorUid: 'user_a',
    emailVerified: true,
    operation: 'UPDATE /users/user_a altering email or createdAt',
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '11. Orphaned transaction write without parent user doc is denied',
    actorUid: 'user_new',
    emailVerified: true,
    operation: 'CREATE /users/user_new/transactions/SP-100003 before /users/user_new exists',
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '12. Blanket users collection listing without uid filter is denied',
    actorUid: 'user_a',
    emailVerified: true,
    operation: 'LIST /users without where("uid", "==", "user_a")',
    expected: 'PERMISSION_DENIED',
  },
];

export function buildValidDemoProfilePayload(uid: string, email: string) {
  return {
    uid,
    displayName: 'Aarav Sharma',
    email,
    phone: '+91 98765 43210',
    smartPayId: 'aarav.demo@smartpay',
    walletBalance: 10000,
    accountTier: 'student',
    dailyLimit: 25000,
    biometricLock: true,
    notificationsEnabled: true,
    darkMode: false,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };
}

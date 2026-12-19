import { User } from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import {
  AccountTier,
  Beneficiary,
  BLUEPRINT_LIMITS,
  DemoPersona,
  TransactionDirection,
  TransactionRecord,
  TransactionType,
  UserProfile,
} from '../types/smartpay';
import { db, handleFirestoreError, OperationType } from './firebase';

export function generateTransactionId(): string {
  const stamp = Date.now().toString(36).toUpperCase();
  const rand = Math.random().toString(36).substring(2, 6).toUpperCase();
  return `SP-${stamp}-${rand}`;
}

export function sanitizeSmartPayId(input: string): string {
  const base = input
    .toLowerCase()
    .replace(/@smartpay$/i, '')
    .replace(/[^a-z0-9._-]/g, '')
    .slice(0, 48);
  const safeBase = base.length >= 2 ? base : `user${Math.floor(100 + Math.random() * 900)}`;
  return `${safeBase}@smartpay`;
}

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 2,
  }).format(amount);
}

function tsToMs(value: unknown): number {
  if (value instanceof Timestamp) {
    return value.toMillis();
  }
  if (typeof value === 'object' && value !== null && 'seconds' in value) {
    return Number((value as { seconds: number }).seconds) * 1000;
  }
  return Date.now();
}

function buildSampleTransactions(uid: string, currentBalance: number) {
  const samples: Array<{
    txId: string;
    type: TransactionType;
    direction: TransactionDirection;
    amount: number;
    counterpartyName: string;
    counterpartyHandle: string;
    category: string;
    note: string;
    status: 'success' | 'failed';
    failureReason: string;
    balanceAfter: number;
  }> = [
    {
      txId: `SP-SEED-${uid.slice(0, 4).toUpperCase()}-01`,
      type: 'topup',
      direction: 'credit',
      amount: 10000,
      counterpartyName: 'SmartPay Demo Faucet',
      counterpartyHandle: 'faucet.demo@smartpay',
      category: 'Wallet Top-up',
      note: 'Initial simulated wallet allocation',
      status: 'success',
      failureReason: '',
      balanceAfter: currentBalance + 1249,
    },
    {
      txId: `SP-SEED-${uid.slice(0, 4).toUpperCase()}-02`,
      type: 'electricity',
      direction: 'debit',
      amount: 840,
      counterpartyName: 'Metro Grid Electricity',
      counterpartyHandle: 'ELEC-10492011',
      category: 'Electricity Bill',
      note: 'Monthly simulated power bill',
      status: 'success',
      failureReason: '',
      balanceAfter: currentBalance + 409,
    },
    {
      txId: `SP-SEED-${uid.slice(0, 4).toUpperCase()}-03`,
      type: 'recharge',
      direction: 'debit',
      amount: 299,
      counterpartyName: 'TelcoNet Prepaid Demo',
      counterpartyHandle: '9810011223',
      category: 'Mobile Recharge',
      note: '28-day demo data & talktime pack',
      status: 'success',
      failureReason: '',
      balanceAfter: currentBalance + 110,
    },
    {
      txId: `SP-SEED-${uid.slice(0, 4).toUpperCase()}-04`,
      type: 'qr_pay',
      direction: 'debit',
      amount: 110,
      counterpartyName: 'Campus Coffee Bar',
      counterpartyHandle: 'coffee.campus@smartpay',
      category: 'QR Payment',
      note: 'Cold brew & sandwich',
      status: 'success',
      failureReason: '',
      balanceAfter: currentBalance,
    },
    {
      txId: `SP-SEED-${uid.slice(0, 4).toUpperCase()}-05`,
      type: 'send',
      direction: 'debit',
      amount: 45000,
      counterpartyName: 'Hostel Desk Demo',
      counterpartyHandle: 'hostel.desk@smartpay',
      category: 'Peer Transfer',
      note: 'Simulated limit check test',
      status: 'failed',
      failureReason: 'Exceeded configured daily simulation limit.',
      balanceAfter: currentBalance,
    },
  ];
  return samples;
}

function buildSampleBeneficiaries(uid: string) {
  return [
    {
      id: `ben_${uid.slice(0, 4)}_riya`,
      name: 'Riya Patel',
      handle: 'riya.patel@smartpay',
      category: 'peer' as const,
    },
    {
      id: `ben_${uid.slice(0, 4)}_canteen`,
      name: 'Campus Coffee Bar',
      handle: 'coffee.campus@smartpay',
      category: 'merchant' as const,
    },
    {
      id: `ben_${uid.slice(0, 4)}_power`,
      name: 'Metro Grid Electricity',
      handle: 'ELEC-10492011',
      category: 'utility' as const,
    },
    {
      id: `ben_${uid.slice(0, 4)}_water`,
      name: 'City Water Works',
      handle: 'WTR-8840291',
      category: 'utility' as const,
    },
  ];
}

export interface RegistrationOverrides {
  displayName?: string;
  phone?: string;
  smartPayId?: string;
  walletBalance?: number;
  accountTier?: AccountTier;
  dailyLimit?: number;
}

export async function ensureOrCreateUserProfile(
  user: User,
  overrides?: RegistrationOverrides
): Promise<UserProfile> {
  const userPath = `users/${user.uid}`;
  const userRef = doc(db, 'users', user.uid);
  try {
    const snap = await getDoc(userRef);
    if (snap.exists() && !overrides) {
      const d = snap.data();
      return {
        uid: String(d.uid),
        displayName: String(d.displayName),
        email: String(d.email),
        phone: String(d.phone),
        smartPayId: String(d.smartPayId),
        walletBalance: Number(d.walletBalance ?? 0),
        accountTier: (d.accountTier as AccountTier) || 'student',
        dailyLimit: Number(d.dailyLimit ?? 25000),
        biometricLock: Boolean(d.biometricLock),
        notificationsEnabled: Boolean(d.notificationsEnabled),
        darkMode: Boolean(d.darkMode),
        createdAtMs: tsToMs(d.createdAt),
        updatedAtMs: tsToMs(d.updatedAt),
      };
    }

    const displayName = (overrides?.displayName || user.displayName || 'SmartPay Student')
      .trim()
      .slice(0, BLUEPRINT_LIMITS.MAX_NAME_LEN);
    const email = (user.email || 'demo.user@example.com').trim().slice(0, BLUEPRINT_LIMITS.MAX_EMAIL_LEN);
    const phone = (overrides?.phone || '+91 98100 11223').trim().slice(0, BLUEPRINT_LIMITS.MAX_PHONE_LEN);
    const smartPayId = sanitizeSmartPayId(
      overrides?.smartPayId || displayName || email.split('@')[0] || user.uid.slice(0, 8)
    );
    const walletBalance = Math.min(
      Math.max(Number(overrides?.walletBalance ?? 12500), 0),
      BLUEPRINT_LIMITS.MAX_WALLET_BALANCE
    );
    const accountTier: AccountTier = overrides?.accountTier || 'student';
    const dailyLimit = Math.min(
      Math.max(Number(overrides?.dailyLimit ?? 25000), BLUEPRINT_LIMITS.MIN_DAILY_LIMIT),
      BLUEPRINT_LIMITS.MAX_DAILY_LIMIT
    );

    if (snap.exists() && overrides) {
      await updateDoc(userRef, {
        displayName,
        phone,
        smartPayId,
        walletBalance,
        accountTier,
        dailyLimit,
        updatedAt: serverTimestamp(),
      });
      const refreshed = await getDoc(userRef);
      const d = refreshed.data()!;
      return {
        uid: String(d.uid),
        displayName: String(d.displayName),
        email: String(d.email),
        phone: String(d.phone),
        smartPayId: String(d.smartPayId),
        walletBalance: Number(d.walletBalance ?? 0),
        accountTier: (d.accountTier as AccountTier) || 'student',
        dailyLimit: Number(d.dailyLimit ?? 25000),
        biometricLock: Boolean(d.biometricLock),
        notificationsEnabled: Boolean(d.notificationsEnabled),
        darkMode: Boolean(d.darkMode),
        createdAtMs: tsToMs(d.createdAt),
        updatedAtMs: tsToMs(d.updatedAt),
      };
    }

    const newProfilePayload = {
      uid: user.uid,
      displayName,
      email,
      phone,
      smartPayId,
      walletBalance,
      accountTier,
      dailyLimit,
      biometricLock: true,
      notificationsEnabled: true,
      darkMode: false,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };

    // Create parent user document first so Master Gate exists() passes for subcollection writes
    await setDoc(userRef, newProfilePayload);

    const seedBatch = writeBatch(db);
    for (const sample of buildSampleTransactions(user.uid, walletBalance)) {
      const txRef = doc(db, 'users', user.uid, 'transactions', sample.txId);
      seedBatch.set(txRef, {
        ...sample,
        uid: user.uid,
        createdAt: serverTimestamp(),
      });
    }
    for (const ben of buildSampleBeneficiaries(user.uid)) {
      const benRef = doc(db, 'users', user.uid, 'beneficiaries', ben.id);
      seedBatch.set(benRef, {
        ...ben,
        uid: user.uid,
        createdAt: serverTimestamp(),
      });
    }
    await seedBatch.commit();

    return {
      uid: user.uid,
      displayName,
      email,
      phone,
      smartPayId,
      walletBalance,
      accountTier,
      dailyLimit,
      biometricLock: true,
      notificationsEnabled: true,
      darkMode: false,
      createdAtMs: Date.now(),
      updatedAtMs: Date.now(),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, userPath);
  }
}

export function subscribeUserProfile(
  uid: string,
  onData: (profile: UserProfile | null) => void
) {
  const path = `users/${uid}`;
  return onSnapshot(
    doc(db, 'users', uid),
    (snap) => {
      if (!snap.exists()) {
        onData(null);
        return;
      }
      const d = snap.data();
      onData({
        uid: String(d.uid),
        displayName: String(d.displayName),
        email: String(d.email),
        phone: String(d.phone),
        smartPayId: String(d.smartPayId),
        walletBalance: Number(d.walletBalance ?? 0),
        accountTier: (d.accountTier as AccountTier) || 'student',
        dailyLimit: Number(d.dailyLimit ?? 25000),
        biometricLock: Boolean(d.biometricLock),
        notificationsEnabled: Boolean(d.notificationsEnabled),
        darkMode: Boolean(d.darkMode),
        createdAtMs: tsToMs(d.createdAt),
        updatedAtMs: tsToMs(d.updatedAt),
      });
    },
    (error) => {
      handleFirestoreError(error, OperationType.GET, path);
    }
  );
}

export function subscribeTransactions(
  uid: string,
  onData: (transactions: TransactionRecord[]) => void
) {
  const path = `users/${uid}/transactions`;
  const q = query(
    collection(db, 'users', uid, 'transactions'),
    where('uid', '==', uid),
    limit(50)
  );
  return onSnapshot(
    q,
    (snapshot) => {
      const items: TransactionRecord[] = snapshot.docs.map((docSnap) => {
        const d = docSnap.data();
        return {
          txId: String(d.txId),
          uid: String(d.uid),
          type: d.type as TransactionType,
          direction: d.direction as TransactionDirection,
          amount: Number(d.amount ?? 0),
          counterpartyName: String(d.counterpartyName),
          counterpartyHandle: String(d.counterpartyHandle),
          category: String(d.category),
          note: String(d.note ?? ''),
          status: (d.status as 'success' | 'failed') || 'success',
          failureReason: String(d.failureReason ?? ''),
          balanceAfter: Number(d.balanceAfter ?? 0),
          createdAtMs: tsToMs(d.createdAt),
        };
      });
      items.sort((a, b) => b.createdAtMs - a.createdAtMs);
      onData(items);
    },
    (error) => {
      handleFirestoreError(error, OperationType.LIST, path);
    }
  );
}

export function subscribeBeneficiaries(
  uid: string,
  onData: (beneficiaries: Beneficiary[]) => void
) {
  const path = `users/${uid}/beneficiaries`;
  const q = query(
    collection(db, 'users', uid, 'beneficiaries'),
    where('uid', '==', uid),
    limit(25)
  );
  return onSnapshot(
    q,
    (snapshot) => {
      const items: Beneficiary[] = snapshot.docs.map((docSnap) => {
        const d = docSnap.data();
        return {
          id: String(d.id),
          uid: String(d.uid),
          name: String(d.name),
          handle: String(d.handle),
          category: (d.category as 'peer' | 'merchant' | 'utility') || 'peer',
          createdAtMs: tsToMs(d.createdAt),
        };
      });
      onData(items);
    },
    (error) => {
      handleFirestoreError(error, OperationType.LIST, path);
    }
  );
}

export interface SimulatePaymentInput {
  profile: UserProfile;
  type: TransactionType;
  direction: TransactionDirection;
  amount: number;
  counterpartyName: string;
  counterpartyHandle: string;
  category: string;
  note?: string;
  forceFailure?: boolean;
}

export interface SimulatePaymentResult {
  ok: boolean;
  transaction: TransactionRecord;
  message: string;
}

export async function executeSimulatedPayment(
  input: SimulatePaymentInput
): Promise<SimulatePaymentResult> {
  const { profile, type, direction, counterpartyName, counterpartyHandle, category } = input;
  const amount = Math.round(Number(input.amount) * 100) / 100;
  const note = (input.note || '').trim().slice(0, BLUEPRINT_LIMITS.MAX_NOTE_LEN);
  const safeName = counterpartyName.trim().slice(0, BLUEPRINT_LIMITS.MAX_COUNTERPARTY_LEN) || 'Demo Recipient';
  const safeHandle = counterpartyHandle.trim().slice(0, BLUEPRINT_LIMITS.MAX_COUNTERPARTY_LEN) || 'demo@smartpay';

  if (!Number.isFinite(amount) || amount <= 0 || amount > BLUEPRINT_LIMITS.MAX_TX_AMOUNT) {
    throw new Error(`Amount must be between Rs 1 and Rs ${BLUEPRINT_LIMITS.MAX_TX_AMOUNT.toLocaleString('en-IN')}.`);
  }

  const txId = generateTransactionId();
  let failureReason = '';

  if (input.forceFailure) {
    failureReason = 'Simulated gateway decline triggered for prototype testing.';
  } else if (direction === 'debit' && amount > profile.walletBalance) {
    failureReason = `Insufficient demo wallet balance (available: ${formatCurrency(profile.walletBalance)}).`;
  } else if (direction === 'debit' && amount > profile.dailyLimit) {
    failureReason = `Amount exceeds your configured daily limit of ${formatCurrency(profile.dailyLimit)}.`;
  } else if (direction === 'credit' && profile.walletBalance + amount > BLUEPRINT_LIMITS.MAX_WALLET_BALANCE) {
    failureReason = 'Maximum demo wallet cap reached.';
  }

  const isSuccess = failureReason.length === 0;
  const newBalance = isSuccess
    ? direction === 'debit'
      ? Math.round((profile.walletBalance - amount) * 100) / 100
      : Math.round((profile.walletBalance + amount) * 100) / 100
    : profile.walletBalance;

  const txPath = `users/${profile.uid}/transactions/${txId}`;
  const txPayload = {
    txId,
    uid: profile.uid,
    type,
    direction,
    amount,
    counterpartyName: safeName,
    counterpartyHandle: safeHandle,
    category: category.slice(0, 40),
    note,
    status: isSuccess ? ('success' as const) : ('failed' as const),
    failureReason: failureReason.slice(0, BLUEPRINT_LIMITS.MAX_NOTE_LEN),
    balanceAfter: newBalance,
    createdAt: serverTimestamp(),
  };

  try {
    const batch = writeBatch(db);
    const txRef = doc(db, 'users', profile.uid, 'transactions', txId);
    batch.set(txRef, txPayload);

    if (isSuccess) {
      const userRef = doc(db, 'users', profile.uid);
      batch.update(userRef, {
        walletBalance: newBalance,
        updatedAt: serverTimestamp(),
      });
    }

    await batch.commit();

    const record: TransactionRecord = {
      ...txPayload,
      createdAtMs: Date.now(),
    };

    return {
      ok: isSuccess,
      transaction: record,
      message: isSuccess
        ? `${direction === 'credit' ? 'Added' : 'Paid'} ${formatCurrency(amount)} (${txId})`
        : failureReason,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, txPath);
  }
}

export async function updateProfileAndSettings(
  uid: string,
  updates: {
    displayName: string;
    phone: string;
    smartPayId: string;
    accountTier: AccountTier;
    dailyLimit: number;
    biometricLock: boolean;
    notificationsEnabled: boolean;
    darkMode: boolean;
  }
): Promise<void> {
  const path = `users/${uid}`;
  try {
    await updateDoc(doc(db, 'users', uid), {
      displayName: updates.displayName.trim().slice(0, BLUEPRINT_LIMITS.MAX_NAME_LEN),
      phone: updates.phone.trim().slice(0, BLUEPRINT_LIMITS.MAX_PHONE_LEN),
      smartPayId: sanitizeSmartPayId(updates.smartPayId),
      accountTier: updates.accountTier,
      dailyLimit: Math.min(
        Math.max(Math.round(updates.dailyLimit), BLUEPRINT_LIMITS.MIN_DAILY_LIMIT),
        BLUEPRINT_LIMITS.MAX_DAILY_LIMIT
      ),
      biometricLock: Boolean(updates.biometricLock),
      notificationsEnabled: Boolean(updates.notificationsEnabled),
      darkMode: Boolean(updates.darkMode),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function addBeneficiary(
  uid: string,
  input: { name: string; handle: string; category: 'peer' | 'merchant' | 'utility' }
): Promise<void> {
  const id = `ben_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;
  const path = `users/${uid}/beneficiaries/${id}`;
  try {
    await setDoc(doc(db, 'users', uid, 'beneficiaries', id), {
      id,
      uid,
      name: input.name.trim().slice(0, BLUEPRINT_LIMITS.MAX_NAME_LEN),
      handle: input.handle.trim().slice(0, BLUEPRINT_LIMITS.MAX_NAME_LEN),
      category: input.category,
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function removeBeneficiary(uid: string, beneficiaryId: string): Promise<void> {
  const path = `users/${uid}/beneficiaries/${beneficiaryId}`;
  try {
    await deleteDoc(doc(db, 'users', uid, 'beneficiaries', beneficiaryId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function resetDemoAccount(uid: string, persona: DemoPersona): Promise<void> {
  const userPath = `users/${uid}`;
  try {
    const txSnap = await getDocs(
      query(collection(db, 'users', uid, 'transactions'), where('uid', '==', uid), limit(50))
    );
    const batch = writeBatch(db);
    txSnap.docs.forEach((docItem) => {
      batch.delete(docItem.ref);
    });

    batch.update(doc(db, 'users', uid), {
      displayName: persona.displayName,
      phone: persona.phone,
      smartPayId: persona.smartPayId,
      accountTier: persona.accountTier,
      walletBalance: persona.walletBalance,
      dailyLimit: persona.dailyLimit,
      updatedAt: serverTimestamp(),
    });

    for (const sample of buildSampleTransactions(uid, persona.walletBalance)) {
      const txRef = doc(db, 'users', uid, 'transactions', sample.txId);
      batch.set(txRef, {
        ...sample,
        uid,
        createdAt: serverTimestamp(),
      });
    }

    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, userPath);
  }
}

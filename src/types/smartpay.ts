export type PageId =
  | 'dashboard'
  | 'wallet'
  | 'send'
  | 'bank_transfer'
  | 'receive'
  | 'scanner'
  | 'recharge'
  | 'dth'
  | 'bills'
  | 'history'
  | 'offers'
  | 'profile'
  | 'settings'
  | 'support';

export type TransactionType =
  | 'send'
  | 'receive'
  | 'recharge'
  | 'dth'
  | 'bank_transfer'
  | 'electricity'
  | 'water'
  | 'qr_pay'
  | 'topup'
  | 'cashback';

export type TransactionDirection = 'debit' | 'credit';
export type TransactionStatus = 'success' | 'failed';
export type AccountTier = 'student' | 'standard' | 'merchant_demo';

export interface UserProfile {
  uid: string;
  displayName: string;
  email: string;
  phone: string;
  smartPayId: string;
  walletBalance: number;
  accountTier: AccountTier;
  dailyLimit: number;
  biometricLock: boolean;
  notificationsEnabled: boolean;
  darkMode: boolean;
  createdAtMs: number;
  updatedAtMs: number;
}

export interface TransactionRecord {
  txId: string;
  uid: string;
  type: TransactionType;
  direction: TransactionDirection;
  amount: number;
  counterpartyName: string;
  counterpartyHandle: string;
  category: string;
  note: string;
  status: TransactionStatus;
  failureReason: string;
  balanceAfter: number;
  createdAtMs: number;
}

export interface Beneficiary {
  id: string;
  uid: string;
  name: string;
  handle: string;
  category: 'peer' | 'merchant' | 'utility';
  createdAtMs: number;
}

export interface DemoPersona {
  id: string;
  label: string;
  displayName: string;
  phone: string;
  smartPayId: string;
  accountTier: AccountTier;
  walletBalance: number;
  dailyLimit: number;
  description: string;
}

export const BLUEPRINT_LIMITS = {
  MAX_ID_LEN: 128,
  MAX_NAME_LEN: 80,
  MAX_EMAIL_LEN: 120,
  MAX_PHONE_LEN: 20,
  MIN_HANDLE_LEN: 10,
  MAX_HANDLE_LEN: 64,
  SMARTPAY_ID_REGEX: /^[a-zA-Z0-9._-]+@smartpay$/,
  TX_ID_REGEX: /^[a-zA-Z0-9_-]+$/,
  MAX_WALLET_BALANCE: 10000000,
  MIN_DAILY_LIMIT: 500,
  MAX_DAILY_LIMIT: 500000,
  MAX_TX_AMOUNT: 500000,
  MAX_NOTE_LEN: 160,
  MAX_COUNTERPARTY_LEN: 100,
} as const;

export const DEMO_PERSONAS: DemoPersona[] = [
  {
    id: 'student_starter',
    label: 'Student Demo',
    displayName: 'Ananya Verma',
    phone: '+91 98100 11223',
    smartPayId: 'ananya.demo@smartpay',
    accountTier: 'student',
    walletBalance: 12500,
    dailyLimit: 25000,
    description: 'College starter wallet with Rs 12,500 simulated balance.',
  },
  {
    id: 'standard_everyday',
    label: 'Everyday User',
    displayName: 'Karan Kapoor',
    phone: '+91 98200 44556',
    smartPayId: 'karan.demo@smartpay',
    accountTier: 'standard',
    walletBalance: 42800,
    dailyLimit: 75000,
    description: 'Standard demo account for utility bill and recharge testing.',
  },
  {
    id: 'merchant_campus',
    label: 'Campus Store',
    displayName: 'Campus Books Demo',
    phone: '+91 98300 77889',
    smartPayId: 'campus.books@smartpay',
    accountTier: 'merchant_demo',
    walletBalance: 85000,
    dailyLimit: 200000,
    description: 'Merchant demo account with high simulated settlement limit.',
  },
];

export const HERO_CARD_IMAGE = '/src/assets/images/smartpay_hero_card_1797590960367.jpg';
export const DEMO_AVATAR_IMAGE = '/src/assets/images/avatar_demo_user_1797590963555.jpg';
export const QR_STANDEE_IMAGE = '/src/assets/images/qr_merchant_standee_1797590964062.jpg';

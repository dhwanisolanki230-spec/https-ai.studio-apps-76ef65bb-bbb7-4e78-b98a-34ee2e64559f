import React from 'react';
import {
  ArrowDownLeft,
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  CheckCircle2,
  Droplets,
  Gift,
  HelpCircle,
  Landmark,
  PlusCircle,
  QrCode,
  Settings,
  Smartphone,
  Tv,
  Wallet,
  XCircle,
  Zap,
} from 'lucide-react';
import { formatCurrency } from '../lib/smartpayService';
import {
  Beneficiary,
  HERO_CARD_IMAGE,
  PageId,
  QR_STANDEE_IMAGE,
  TransactionRecord,
  UserProfile,
} from '../types/smartpay';

interface Props {
  profile: UserProfile;
  transactions: TransactionRecord[];
  beneficiaries: Beneficiary[];
  onNavigate: (page: PageId) => void;
  onQuickSend: (recipient: { name: string; handle: string; amount?: number }) => void;
  onInspectTransaction: (tx: TransactionRecord) => void;
}

export const DashboardPage: React.FC<Props> = ({
  profile,
  transactions,
  beneficiaries,
  onNavigate,
  onQuickSend,
  onInspectTransaction,
}) => {
  const [heroImgErr, setHeroImgErr] = React.useState(false);
  const [promoImgErr, setPromoImgErr] = React.useState(false);

  const todaySpend = transactions
    .filter((t) => {
      if (t.status !== 'success' || t.direction !== 'debit') return false;
      const now = new Date();
      const d = new Date(t.createdAtMs);
      return (
        d.getFullYear() === now.getFullYear() &&
        d.getMonth() === now.getMonth() &&
        d.getDate() === now.getDate()
      );
    })
    .reduce((sum, t) => sum + t.amount, 0);

  const limitPercent = Math.min(
    100,
    Math.round((todaySpend / Math.max(profile.dailyLimit, 1)) * 100)
  );

  const moneyTransfers: Array<{
    label: string;
    subtitle: string;
    page: PageId;
    icon: React.ComponentType<{ className?: string }>;
    accent?: boolean;
  }> = [
    {
      label: 'Scan QR',
      subtitle: 'Any merchant',
      page: 'scanner',
      icon: QrCode,
      accent: true,
    },
    {
      label: 'Send Money',
      subtitle: 'To SmartPay ID',
      page: 'send',
      icon: ArrowUpRight,
    },
    {
      label: 'Receive Money',
      subtitle: 'My QR code',
      page: 'receive',
      icon: ArrowDownLeft,
    },
    {
      label: 'Bank Transfer',
      subtitle: 'Simulation only',
      page: 'bank_transfer',
      icon: Landmark,
    },
  ];

  const rechargeAndBills: Array<{
    label: string;
    subtitle: string;
    page: PageId;
    icon: React.ComponentType<{ className?: string }>;
  }> = [
    {
      label: 'Mobile Recharge',
      subtitle: 'Prepaid plans',
      page: 'recharge',
      icon: Smartphone,
    },
    {
      label: 'Electricity Bill',
      subtitle: 'Power boards',
      page: 'bills',
      icon: Zap,
    },
    {
      label: 'DTH Recharge',
      subtitle: 'TV & HD packs',
      page: 'dth',
      icon: Tv,
    },
    {
      label: 'Water & More',
      subtitle: 'Utility bills',
      page: 'bills',
      icon: Droplets,
    },
  ];

  return (
    <div className="space-y-6">
      {/* Row 1: Paytm-Inspired Demo Wallet Hero & Scan QR Card */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div className="lg:col-span-8 bg-gradient-to-br from-[#0046B8] via-[#003594] to-[#0A2540] text-white rounded-3xl p-6 sm:p-8 flex flex-col justify-between">
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
            <div>
              <p className="text-xs font-medium text-blue-100">
                SmartPay Demo Wallet · {profile.displayName}
              </p>
              <h1 className="text-3xl sm:text-4xl font-extrabold font-display tracking-tight mt-2 tabular-nums">
                {formatCurrency(profile.walletBalance)}
              </h1>
              <p className="text-xs font-mono text-blue-100/80 mt-1.5">
                {profile.smartPayId} · Educational Simulation Balance
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={() => onNavigate('scanner')}
                className="min-h-[42px] px-4 py-2 rounded-xl bg-white text-[#0046B8] hover:bg-blue-50 text-xs font-bold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors"
              >
                <QrCode className="w-4 h-4" />
                <span>Scan QR</span>
              </button>
              <button
                type="button"
                onClick={() => onNavigate('wallet')}
                className="min-h-[42px] px-4 py-2 rounded-xl bg-white/15 hover:bg-white/25 text-white text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors"
              >
                <PlusCircle className="w-4 h-4" />
                <span>Add Funds</span>
              </button>
            </div>
          </div>

          <div className="mt-7 pt-5 border-t border-white/15 grid grid-cols-1 sm:grid-cols-3 gap-4 items-center">
            <button
              type="button"
              onClick={() => onNavigate('history')}
              className="text-left hover:opacity-90 transition-opacity"
            >
              <div className="text-xs text-blue-100/80 flex items-center gap-1.5">
                <BookOpen className="w-3.5 h-3.5" />
                <span>Passbook Entries</span>
              </div>
              <div className="text-base font-bold mt-0.5 tabular-nums">
                {transactions.length} Recorded
              </div>
            </button>

            <div>
              <div className="text-xs text-blue-100/80">Today&apos;s Demo Spend</div>
              <div className="text-base font-bold mt-0.5 tabular-nums">
                {formatCurrency(todaySpend)}
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between text-xs text-blue-100/80">
                <span>Daily Limit</span>
                <span className="tabular-nums">{limitPercent}%</span>
              </div>
              <div className="w-full h-2 rounded-full bg-white/15 mt-1.5 overflow-hidden">
                <div
                  className="h-full rounded-full bg-sky-300 transition-all"
                  style={{ width: `${limitPercent}%` }}
                />
              </div>
            </div>
          </div>
        </div>

        <div className="lg:col-span-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl overflow-hidden flex flex-col">
          <div className="aspect-[16/9] lg:flex-1 bg-slate-100 dark:bg-slate-800 overflow-hidden">
            {!heroImgErr ? (
              <img
                src={HERO_CARD_IMAGE}
                alt="SmartPay blue and white digital wallet card"
                referrerPolicy="no-referrer"
                onError={() => setHeroImgErr(true)}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-blue-600 to-blue-900 text-white">
                <Wallet className="w-10 h-10" />
              </div>
            )}
          </div>
          <div className="p-4 sm:p-5 flex items-center justify-between gap-3 border-t border-slate-100 dark:border-slate-800">
            <div className="min-w-0">
              <div className="text-sm font-semibold text-slate-900 dark:text-white truncate">
                Need Help or Settings?
              </div>
              <div className="text-xs text-slate-500 dark:text-slate-400 truncate">
                AI FAQ assistant &amp; demo controls
              </div>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => onNavigate('settings')}
                className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:border-blue-600 hover:text-blue-600 transition-colors"
                aria-label="Open Settings"
              >
                <Settings className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => onNavigate('support')}
                className="min-h-[40px] px-3.5 py-2 rounded-xl bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 hover:bg-blue-100 text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap transition-colors"
              >
                <HelpCircle className="w-4 h-4" />
                <span>AI FAQ</span>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Row 2: Money Transfers & Recharge/Bills (Paytm-style Dual Grid Sections) */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Money Transfers */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-5 sm:p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold font-display text-slate-900 dark:text-white">
              Money Transfers
            </h2>
            <span className="text-xs text-slate-500 dark:text-slate-400">
              Instant simulation
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {moneyTransfers.map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.label}
                  type="button"
                  onClick={() => onNavigate(item.page)}
                  className="min-h-[100px] p-3.5 rounded-2xl border border-slate-100 dark:border-slate-800 hover:border-blue-500 dark:hover:border-blue-500 bg-slate-50/70 dark:bg-slate-950/60 flex flex-col items-center justify-center text-center gap-2 transition-colors"
                >
                  <div
                    className={`w-11 h-11 rounded-2xl flex items-center justify-center ${
                      item.accent
                        ? 'bg-[#0046B8] text-white'
                        : 'bg-blue-50 dark:bg-blue-950/70 text-[#0046B8] dark:text-blue-400'
                    }`}
                  >
                    <Icon className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="text-xs font-semibold text-slate-900 dark:text-white leading-tight">
                      {item.label}
                    </div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                      {item.subtitle}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Recharge & Bill Payments */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-5 sm:p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold font-display text-slate-900 dark:text-white">
              Recharge &amp; Bill Payments
            </h2>
            <span className="text-xs text-slate-500 dark:text-slate-400">
              Demo utilities
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {rechargeAndBills.map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.label}
                  type="button"
                  onClick={() => onNavigate(item.page)}
                  className="min-h-[100px] p-3.5 rounded-2xl border border-slate-100 dark:border-slate-800 hover:border-blue-500 dark:hover:border-blue-500 bg-slate-50/70 dark:bg-slate-950/60 flex flex-col items-center justify-center text-center gap-2 transition-colors"
                >
                  <div className="w-11 h-11 rounded-2xl bg-sky-50 dark:bg-blue-950/70 text-[#0046B8] dark:text-sky-400 flex items-center justify-center">
                    <Icon className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="text-xs font-semibold text-slate-900 dark:text-white leading-tight">
                      {item.label}
                    </div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                      {item.subtitle}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Row 3: Promotional Banner */}
      <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl overflow-hidden grid grid-cols-1 md:grid-cols-12 items-stretch">
        <div className="md:col-span-8 p-6 sm:p-8 flex flex-col justify-between space-y-4">
          <div className="space-y-2">
            <p className="text-xs font-semibold text-[#0046B8] dark:text-blue-400">
              SmartPay Rewards · Zero-Fee Educational Sandbox
            </p>
            <h2 className="text-xl sm:text-2xl font-bold font-display text-slate-900 dark:text-white text-balance">
              Earn up to {formatCurrency(350)} in simulated cashback when you test QR, DTH, and utility bill flows.
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-400 max-w-2xl">
              Try scanning a merchant standee, recharging a prepaid DTH pack, or paying a simulated electricity bill—then claim demo cashback directly into your wallet.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3 pt-1">
            <button
              type="button"
              onClick={() => onNavigate('offers')}
              className="px-4 py-2.5 rounded-xl bg-[#0046B8] hover:bg-blue-700 text-white text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap transition-colors"
            >
              <Gift className="w-4 h-4" />
              <span>Explore Offers</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigate('scanner')}
              className="px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 hover:border-blue-600 text-xs font-semibold text-slate-800 dark:text-slate-200 inline-flex items-center gap-1.5 whitespace-nowrap transition-colors"
            >
              <span>Try Scan &amp; Pay</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        <div className="md:col-span-4 bg-slate-100 dark:bg-slate-800 min-h-[180px] overflow-hidden">
          {!promoImgErr ? (
            <img
              src={QR_STANDEE_IMAGE}
              alt="SmartPay contactless QR payment standee promotion"
              referrerPolicy="no-referrer"
              onError={() => setPromoImgErr(true)}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center bg-blue-50 dark:bg-blue-950/50 text-[#0046B8]">
              <Gift className="w-10 h-10" />
            </div>
          )}
        </div>
      </section>

      {/* Row 4: Quick Demo Contacts + Recent Transactions */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold font-display text-slate-900 dark:text-white">
              Quick Send
            </h2>
            <button
              type="button"
              onClick={() => onNavigate('send')}
              className="text-xs font-semibold text-[#0046B8] dark:text-blue-400 hover:underline"
            >
              New Payee
            </button>
          </div>

          {beneficiaries.length === 0 ? (
            <p className="text-sm text-slate-500 dark:text-slate-400 py-4">
              No saved demo contacts yet.
            </p>
          ) : (
            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              {beneficiaries.slice(0, 4).map((ben) => (
                <button
                  key={ben.id}
                  type="button"
                  onClick={() =>
                    onQuickSend({
                      name: ben.name,
                      handle: ben.handle,
                      amount: ben.category === 'merchant' ? 150 : 500,
                    })
                  }
                  className="w-full py-3 flex items-center justify-between gap-3 text-left hover:bg-slate-50 dark:hover:bg-slate-800/40 -mx-2 px-2 rounded-xl transition-colors"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-9 h-9 rounded-full bg-blue-50 dark:bg-blue-950/60 text-[#0046B8] dark:text-blue-400 text-xs font-bold flex items-center justify-center shrink-0">
                      {ben.name.slice(0, 2).toUpperCase()}
                    </div>
                    <div className="min-w-0">
                      <div className="text-sm font-medium text-slate-900 dark:text-white truncate">
                        {ben.name}
                      </div>
                      <div className="text-xs font-mono text-slate-500 dark:text-slate-400 truncate">
                        {ben.handle}
                      </div>
                    </div>
                  </div>
                  <span className="text-xs font-semibold text-[#0046B8] dark:text-blue-400 shrink-0">
                    Pay
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="lg:col-span-8 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold font-display text-slate-900 dark:text-white">
              Recent Transactions
            </h2>
            <button
              type="button"
              onClick={() => onNavigate('history')}
              className="text-xs font-semibold text-[#0046B8] dark:text-blue-400 hover:underline inline-flex items-center gap-1"
            >
              <BookOpen className="w-3.5 h-3.5" />
              <span>Open Passbook</span>
            </button>
          </div>

          {transactions.length === 0 ? (
            <div className="py-8 text-center space-y-3">
              <p className="text-sm text-slate-500 dark:text-slate-400">
                No simulated transactions yet.
              </p>
              <button
                type="button"
                onClick={() => onNavigate('send')}
                className="px-4 py-2 rounded-xl bg-[#0046B8] text-white text-xs font-semibold"
              >
                Simulate Transfer
              </button>
            </div>
          ) : (
            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              {transactions.slice(0, 5).map((tx) => {
                const isSuccess = tx.status === 'success';
                const isCredit = tx.direction === 'credit';
                return (
                  <button
                    key={tx.txId}
                    type="button"
                    onClick={() => onInspectTransaction(tx)}
                    className="w-full py-3.5 flex items-center justify-between gap-4 text-left hover:bg-slate-50 dark:hover:bg-slate-800/40 -mx-2 px-2 rounded-xl transition-colors"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div
                        className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                          !isSuccess
                            ? 'bg-rose-50 dark:bg-rose-950/50 text-rose-600 dark:text-rose-400'
                            : isCredit
                            ? 'bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600 dark:text-emerald-400'
                            : 'bg-blue-50 dark:bg-blue-950/50 text-[#0046B8] dark:text-blue-400'
                        }`}
                      >
                        {!isSuccess ? (
                          <XCircle className="w-5 h-5" />
                        ) : isCredit ? (
                          <ArrowDownLeft className="w-5 h-5" />
                        ) : (
                          <ArrowUpRight className="w-5 h-5" />
                        )}
                      </div>
                      <div className="min-w-0">
                        <div className="text-sm font-semibold text-slate-900 dark:text-white truncate">
                          {tx.counterpartyName}
                        </div>
                        <div className="text-xs text-slate-500 dark:text-slate-400 truncate">
                          {tx.category} · {isSuccess ? 'Success' : 'Failed'} ·{' '}
                          <span className="font-mono">{tx.txId}</span>
                        </div>
                      </div>
                    </div>

                    <div className="text-right shrink-0">
                      <div
                        className={`text-sm font-bold tabular-nums ${
                          !isSuccess
                            ? 'text-rose-600 dark:text-rose-400 line-through'
                            : isCredit
                            ? 'text-emerald-600 dark:text-emerald-400'
                            : 'text-slate-900 dark:text-white'
                        }`}
                      >
                        {isCredit ? '+' : '-'}
                        {formatCurrency(tx.amount)}
                      </div>
                      <div className="text-xs text-slate-400 inline-flex items-center gap-1 justify-end">
                        {isSuccess ? (
                          <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                        ) : (
                          <XCircle className="w-3 h-3 text-rose-600" />
                        )}
                        <span>{isSuccess ? 'Completed' : 'Declined'}</span>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </section>
    </div>
  );
};

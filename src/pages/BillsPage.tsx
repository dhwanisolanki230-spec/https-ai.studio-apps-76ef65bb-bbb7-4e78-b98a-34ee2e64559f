import React from 'react';
import { Droplets, Receipt, Search, Zap } from 'lucide-react';
import { executeSimulatedPayment, formatCurrency } from '../lib/smartpayService';
import { TransactionRecord, UserProfile } from '../types/smartpay';

interface Props {
  profile: UserProfile;
  onTransactionResult: (tx: TransactionRecord) => void;
}

interface FetchedBill {
  consumerName: string;
  consumerId: string;
  provider: string;
  billingCycle: string;
  dueDate: string;
  amount: number;
}

const ELECTRICITY_BOARDS = [
  'Metro Grid Electricity (Demo)',
  'State Power Distribution Co. (Demo)',
  'North City Electric Supply (Demo)',
];

const WATER_BOARDS = [
  'City Water Works (Demo)',
  'Municipal Jal Board (Demo)',
  'Regional Water Supply (Demo)',
];

export const BillsPage: React.FC<Props> = ({ profile, onTransactionResult }) => {
  const [billType, setBillType] = React.useState<'electricity' | 'water'>('electricity');
  const [provider, setProvider] = React.useState(ELECTRICITY_BOARDS[0]);
  const [consumerId, setConsumerId] = React.useState('ELEC-10492011');
  const [fetchedBill, setFetchedBill] = React.useState<FetchedBill | null>(null);
  const [paying, setPaying] = React.useState(false);
  const [error, setError] = React.useState('');

  const handleSwitchType = (next: 'electricity' | 'water') => {
    setBillType(next);
    setFetchedBill(null);
    setError('');
    if (next === 'electricity') {
      setProvider(ELECTRICITY_BOARDS[0]);
      setConsumerId('ELEC-10492011');
    } else {
      setProvider(WATER_BOARDS[0]);
      setConsumerId('WTR-8840291');
    }
  };

  const handleFetchBill = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    const trimmed = consumerId.trim();
    if (trimmed.length < 4) {
      setError('Enter a valid demo consumer number (at least 4 characters).');
      return;
    }

    // Deterministic simulated amount from consumerId hash
    let hash = 0;
    for (let i = 0; i < trimmed.length; i += 1) {
      hash = (hash * 31 + trimmed.charCodeAt(i)) % 2400;
    }
    const simulatedAmount = billType === 'electricity' ? 480 + hash : 220 + Math.round(hash / 3);

    setFetchedBill({
      consumerName: profile.displayName,
      consumerId: trimmed.toUpperCase(),
      provider,
      billingCycle: 'Nov – Dec 2026 (Simulated)',
      dueDate: '28 Dec 2026',
      amount: simulatedAmount,
    });
  };

  const handlePayBill = async () => {
    if (!fetchedBill) return;
    setPaying(true);
    try {
      const res = await executeSimulatedPayment({
        profile,
        type: billType,
        direction: 'debit',
        amount: fetchedBill.amount,
        counterpartyName: fetchedBill.provider,
        counterpartyHandle: fetchedBill.consumerId,
        category: billType === 'electricity' ? 'Electricity Bill' : 'Water Bill',
        note: `Simulated ${billType} bill (${fetchedBill.billingCycle})`,
      });
      onTransactionResult(res.transaction);
      if (res.ok) {
        setFetchedBill(null);
      }
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Unable to pay simulated bill.');
    } finally {
      setPaying(false);
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold font-display text-slate-900 dark:text-white">
            Electricity &amp; Water Bills
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
            Look up a simulated utility bill by consumer number and settle it from your demo wallet.
          </p>
        </div>

        <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-xl w-fit">
          <button
            type="button"
            onClick={() => handleSwitchType('electricity')}
            className={`px-4 py-2 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 transition-colors ${
              billType === 'electricity'
                ? 'bg-white dark:bg-slate-900 text-blue-600 dark:text-blue-400 shadow-sm'
                : 'text-slate-600 dark:text-slate-300'
            }`}
          >
            <Zap className="w-3.5 h-3.5" />
            <span>Electricity</span>
          </button>
          <button
            type="button"
            onClick={() => handleSwitchType('water')}
            className={`px-4 py-2 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 transition-colors ${
              billType === 'water'
                ? 'bg-white dark:bg-slate-900 text-blue-600 dark:text-blue-400 shadow-sm'
                : 'text-slate-600 dark:text-slate-300'
            }`}
          >
            <Droplets className="w-3.5 h-3.5" />
            <span>Water</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <section className="lg:col-span-6 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6">
          <form onSubmit={handleFetchBill} className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                {billType === 'electricity' ? 'Electricity Board (Demo)' : 'Water Utility Board (Demo)'}
              </label>
              <select
                value={provider}
                onChange={(e) => {
                  setProvider(e.target.value);
                  setFetchedBill(null);
                }}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm focus:outline-none focus:ring-2 focus:ring-blue-600"
              >
                {(billType === 'electricity' ? ELECTRICITY_BOARDS : WATER_BOARDS).map((board) => (
                  <option key={board} value={board}>
                    {board}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                  Demo Consumer Number
                </label>
                <button
                  type="button"
                  onClick={() =>
                    setConsumerId(billType === 'electricity' ? 'ELEC-10492011' : 'WTR-8840291')
                  }
                  className="text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline"
                >
                  Use Sample ID
                </button>
              </div>
              <input
                type="text"
                maxLength={32}
                value={consumerId}
                onChange={(e) => setConsumerId(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 font-mono text-sm focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
            </div>

            {error && (
              <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900 text-xs text-rose-700 dark:text-rose-300">
                {error}
              </div>
            )}

            <button
              type="submit"
              className="w-full py-3 px-4 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors"
            >
              <Search className="w-4 h-4" />
              <span>Fetch Demo Bill</span>
            </button>
          </form>
        </section>

        <section className="lg:col-span-6 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 flex flex-col justify-between">
          {fetchedBill ? (
            <div className="space-y-6">
              <div className="flex items-start justify-between gap-4 pb-4 border-b border-slate-100 dark:border-slate-800">
                <div>
                  <span className="text-xs text-slate-500 dark:text-slate-400">
                    Simulated Bill Statement
                  </span>
                  <h2 className="text-lg font-bold font-display text-slate-900 dark:text-white mt-0.5">
                    {fetchedBill.provider}
                  </h2>
                </div>
                <div className="text-right">
                  <div className="text-xs text-slate-500">Bill Due</div>
                  <div className="text-2xl font-extrabold font-display text-blue-600 dark:text-blue-400 tabular-nums">
                    {formatCurrency(fetchedBill.amount)}
                  </div>
                </div>
              </div>

              <div className="divide-y divide-slate-100 dark:divide-slate-800 text-sm">
                <div className="py-2.5 flex justify-between">
                  <span className="text-slate-500">Consumer Name</span>
                  <span className="font-medium">{fetchedBill.consumerName}</span>
                </div>
                <div className="py-2.5 flex justify-between">
                  <span className="text-slate-500">Consumer ID</span>
                  <span className="font-mono text-xs">{fetchedBill.consumerId}</span>
                </div>
                <div className="py-2.5 flex justify-between">
                  <span className="text-slate-500">Billing Cycle</span>
                  <span>{fetchedBill.billingCycle}</span>
                </div>
                <div className="py-2.5 flex justify-between">
                  <span className="text-slate-500">Due Date</span>
                  <span className="tabular-nums">{fetchedBill.dueDate}</span>
                </div>
              </div>

              <button
                type="button"
                disabled={paying}
                onClick={handlePayBill}
                className="w-full py-3.5 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 text-white text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors"
              >
                <Receipt className="w-4 h-4" />
                <span>
                  {paying
                    ? 'Settling Demo Bill...'
                    : `Pay ${formatCurrency(fetchedBill.amount)}`}
                </span>
              </button>
            </div>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center text-center py-10 space-y-3">
              <div className="w-12 h-12 rounded-2xl bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 flex items-center justify-center">
                {billType === 'electricity' ? (
                  <Zap className="w-6 h-6" />
                ) : (
                  <Droplets className="w-6 h-6" />
                )}
              </div>
              <p className="text-sm font-semibold text-slate-900 dark:text-white">
                Fetch a Simulated {billType === 'electricity' ? 'Electricity' : 'Water'} Bill
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400 max-w-xs">
                Enter any demo consumer number and click "Fetch Demo Bill" to generate an instant simulated statement.
              </p>
            </div>
          )}
        </section>
      </div>
    </div>
  );
};

import React from 'react';
import { Check, Tv } from 'lucide-react';
import { executeSimulatedPayment, formatCurrency } from '../lib/smartpayService';
import { TransactionRecord, UserProfile } from '../types/smartpay';

interface Props {
  profile: UserProfile;
  onTransactionResult: (tx: TransactionRecord) => void;
}

interface DthPack {
  id: string;
  price: number;
  duration: string;
  channels: string;
  description: string;
}

const DTH_OPERATORS = [
  'SkyPlay HD (Demo)',
  'DishView Digital (Demo)',
  'SunDirect Plus (Demo)',
  'CableNet Fiber TV (Demo)',
];

const DTH_PACKS: DthPack[] = [
  {
    id: 'dth_basic',
    price: 289,
    duration: '1 Month',
    channels: '140+ Channels',
    description: 'Essential news, regional, and educational channels pack',
  },
  {
    id: 'dth_family',
    price: 449,
    duration: '1 Month',
    channels: '240+ HD Channels',
    description: 'Family HD sports, cinema, and science documentary bundle',
  },
  {
    id: 'dth_quarter',
    price: 1249,
    duration: '3 Months',
    channels: '240+ HD Channels',
    description: 'Quarterly HD value pack with multi-room demo access',
  },
  {
    id: 'dth_annual',
    price: 4499,
    duration: '12 Months',
    channels: '300+ HD & 4K Channels',
    description: 'Full-year all-access HD demo entertainment pack',
  },
];

export const DthRechargePage: React.FC<Props> = ({ profile, onTransactionResult }) => {
  const [operator, setOperator] = React.useState(DTH_OPERATORS[0]);
  const [subscriberId, setSubscriberId] = React.useState('1094827512');
  const [selectedPack, setSelectedPack] = React.useState<DthPack>(DTH_PACKS[1]);
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState('');

  const handleRecharge = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    const cleanSub = subscriberId.trim();
    if (cleanSub.length < 6) {
      setError('Enter a valid demo DTH Subscriber ID (at least 6 characters).');
      return;
    }

    setLoading(true);
    try {
      const res = await executeSimulatedPayment({
        profile,
        type: 'dth',
        direction: 'debit',
        amount: selectedPack.price,
        counterpartyName: operator,
        counterpartyHandle: cleanSub,
        category: 'DTH Recharge',
        note: `${selectedPack.channels} · ${selectedPack.duration}`,
      });
      onTransactionResult(res.transaction);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Unable to process DTH recharge simulation.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold font-display text-slate-900 dark:text-white">
          DTH Recharge Demo
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
          Select a simulated DTH operator, enter your Subscriber ID, and recharge a demo channel pack.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <section className="lg:col-span-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6">
          <form onSubmit={handleRecharge} className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                Demo DTH Operator
              </label>
              <select
                value={operator}
                onChange={(e) => setOperator(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm focus:outline-none focus:ring-2 focus:ring-blue-600"
              >
                {DTH_OPERATORS.map((op) => (
                  <option key={op} value={op}>
                    {op}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                  Subscriber / Customer ID
                </label>
                <button
                  type="button"
                  onClick={() => setSubscriberId('1094827512')}
                  className="text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline"
                >
                  Use Sample ID
                </button>
              </div>
              <input
                type="text"
                maxLength={20}
                value={subscriberId}
                onChange={(e) => setSubscriberId(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 font-mono text-sm tabular-nums focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
            </div>

            <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 space-y-1.5">
              <div className="flex items-center justify-between text-xs text-slate-500">
                <span>Selected DTH Pack</span>
                <span className="font-semibold text-blue-600 dark:text-blue-400 tabular-nums">
                  {formatCurrency(selectedPack.price)}
                </span>
              </div>
              <div className="text-sm font-semibold text-slate-900 dark:text-white">
                {selectedPack.channels} · {selectedPack.duration}
              </div>
              <div className="text-xs text-slate-500 dark:text-slate-400">
                {selectedPack.description}
              </div>
            </div>

            {error && (
              <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900 text-xs text-rose-700 dark:text-rose-300">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 px-4 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white text-sm font-semibold flex items-center justify-center gap-2 transition-colors"
            >
              <Tv className="w-4 h-4" />
              <span>
                {loading
                  ? 'Simulating DTH Recharge...'
                  : `Recharge ${formatCurrency(selectedPack.price)}`}
              </span>
            </button>
          </form>
        </section>

        <section className="lg:col-span-7 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-4">
          <h2 className="text-base font-bold font-display text-slate-900 dark:text-white">
            Available Demo Channel Packs
          </h2>
          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {DTH_PACKS.map((pack) => {
              const active = selectedPack.id === pack.id;
              return (
                <button
                  key={pack.id}
                  type="button"
                  onClick={() => setSelectedPack(pack)}
                  className={`w-full py-4 px-3 -mx-3 rounded-xl flex items-center justify-between gap-4 text-left transition-colors ${
                    active
                      ? 'bg-blue-50/70 dark:bg-blue-950/40'
                      : 'hover:bg-slate-50 dark:hover:bg-slate-800/40'
                  }`}
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="text-lg font-bold font-display text-slate-900 dark:text-white tabular-nums">
                        {formatCurrency(pack.price)}
                      </span>
                      <span className="text-xs text-slate-500 dark:text-slate-400">
                        · {pack.duration} · {pack.channels}
                      </span>
                    </div>
                    <p className="text-xs text-slate-600 dark:text-slate-400">
                      {pack.description}
                    </p>
                  </div>

                  <div
                    className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 ${
                      active
                        ? 'bg-blue-600 text-white'
                        : 'border border-slate-200 dark:border-slate-700 text-slate-400'
                    }`}
                  >
                    <Check className="w-4 h-4" />
                  </div>
                </button>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
};

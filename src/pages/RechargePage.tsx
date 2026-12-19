import React from 'react';
import { Check, Smartphone } from 'lucide-react';
import { executeSimulatedPayment, formatCurrency } from '../lib/smartpayService';
import { TransactionRecord, UserProfile } from '../types/smartpay';

interface Props {
  profile: UserProfile;
  onTransactionResult: (tx: TransactionRecord) => void;
}

interface RechargePlan {
  id: string;
  price: number;
  validity: string;
  data: string;
  description: string;
  tab: 'popular' | 'data' | 'annual';
}

const DEMO_OPERATORS = [
  'TelcoNet Prepaid (Demo)',
  'AirWave Digital (Demo)',
  'VeloCell 5G (Demo)',
  'UniLink Campus (Demo)',
];

const PLANS: RechargePlan[] = [
  {
    id: 'p1',
    price: 239,
    validity: '28 Days',
    data: '1.5 GB/day',
    description: 'Unlimited demo calls + 100 SMS/day',
    tab: 'popular',
  },
  {
    id: 'p2',
    price: 299,
    validity: '28 Days',
    data: '2 GB/day',
    description: 'High-speed 5G demo pack + weekend rollover',
    tab: 'popular',
  },
  {
    id: 'p3',
    price: 666,
    validity: '84 Days',
    data: '1.5 GB/day',
    description: 'Semester-length student prepaid bundle',
    tab: 'popular',
  },
  {
    id: 'd1',
    price: 49,
    validity: '1 Day',
    data: '6 GB',
    description: 'Quick lecture download booster pack',
    tab: 'data',
  },
  {
    id: 'd2',
    price: 181,
    validity: '30 Days',
    data: '30 GB',
    description: 'Standalone 30GB study data add-on',
    tab: 'data',
  },
  {
    id: 'a1',
    price: 2999,
    validity: '365 Days',
    data: '2.5 GB/day',
    description: 'Annual demo value plan with zero throttling',
    tab: 'annual',
  },
];

export const RechargePage: React.FC<Props> = ({ profile, onTransactionResult }) => {
  const [mobileNumber, setMobileNumber] = React.useState('9810011223');
  const [operator, setOperator] = React.useState(DEMO_OPERATORS[0]);
  const [circle, setCircle] = React.useState('Metro / Campus Zone');
  const [activeTab, setActiveTab] = React.useState<'popular' | 'data' | 'annual'>('popular');
  const [selectedPlan, setSelectedPlan] = React.useState<RechargePlan>(PLANS[1]);
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState('');

  const filteredPlans = PLANS.filter((p) => p.tab === activeTab);

  const handleRecharge = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    const cleanDigits = mobileNumber.replace(/\D/g, '');
    if (cleanDigits.length !== 10) {
      setError('Enter a 10-digit demo mobile number (e.g., 9810011223).');
      return;
    }

    setLoading(true);
    try {
      const res = await executeSimulatedPayment({
        profile,
        type: 'recharge',
        direction: 'debit',
        amount: selectedPlan.price,
        counterpartyName: operator,
        counterpartyHandle: cleanDigits,
        category: 'Mobile Recharge',
        note: `${selectedPlan.data} · ${selectedPlan.validity} (${circle})`,
      });
      onTransactionResult(res.transaction);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Unable to process simulated recharge.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold font-display text-slate-900 dark:text-white">
          Mobile Recharge Demo
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
          Test prepaid mobile recharge flows using simulated demo operators and wallet deduction.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <section className="lg:col-span-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6">
          <form onSubmit={handleRecharge} className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                10-Digit Demo Mobile Number
              </label>
              <input
                type="tel"
                maxLength={10}
                value={mobileNumber}
                onChange={(e) => setMobileNumber(e.target.value.replace(/\D/g, ''))}
                placeholder="9810011223"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 font-mono text-base tabular-nums focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                Demo Operator
              </label>
              <select
                value={operator}
                onChange={(e) => setOperator(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm focus:outline-none focus:ring-2 focus:ring-blue-600"
              >
                {DEMO_OPERATORS.map((op) => (
                  <option key={op} value={op}>
                    {op}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                Telecom Circle
              </label>
              <select
                value={circle}
                onChange={(e) => setCircle(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm focus:outline-none focus:ring-2 focus:ring-blue-600"
              >
                <option value="Metro / Campus Zone">Metro / Campus Zone</option>
                <option value="Delhi NCR">Delhi NCR</option>
                <option value="Maharashtra & Goa">Maharashtra &amp; Goa</option>
                <option value="Karnataka">Karnataka</option>
              </select>
            </div>

            <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 space-y-1.5">
              <div className="flex items-center justify-between text-xs text-slate-500">
                <span>Selected Plan</span>
                <span className="font-semibold text-blue-600 dark:text-blue-400 tabular-nums">
                  {formatCurrency(selectedPlan.price)}
                </span>
              </div>
              <div className="text-sm font-semibold text-slate-900 dark:text-white">
                {selectedPlan.data} · {selectedPlan.validity}
              </div>
              <div className="text-xs text-slate-500 dark:text-slate-400">
                {selectedPlan.description}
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
              <Smartphone className="w-4 h-4" />
              <span>
                {loading
                  ? 'Simulating Recharge...'
                  : `Simulate Recharge ${formatCurrency(selectedPlan.price)}`}
              </span>
            </button>
          </form>
        </section>

        <section className="lg:col-span-7 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-base font-bold font-display text-slate-900 dark:text-white">
              Browse Demo Plans
            </h2>
            <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-xl">
              {(
                [
                  { id: 'popular', label: 'Popular' },
                  { id: 'data', label: 'Data Add-ons' },
                  { id: 'annual', label: 'Annual' },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                    activeTab === tab.id
                      ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm'
                      : 'text-slate-600 dark:text-slate-300'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {filteredPlans.map((plan) => {
              const active = selectedPlan.id === plan.id;
              return (
                <button
                  key={plan.id}
                  type="button"
                  onClick={() => setSelectedPlan(plan)}
                  className={`w-full py-4 px-3 -mx-3 rounded-xl flex items-center justify-between gap-4 text-left transition-colors ${
                    active
                      ? 'bg-blue-50/70 dark:bg-blue-950/40'
                      : 'hover:bg-slate-50 dark:hover:bg-slate-800/40'
                  }`}
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="text-lg font-bold font-display text-slate-900 dark:text-white tabular-nums">
                        {formatCurrency(plan.price)}
                      </span>
                      <span className="text-xs text-slate-500 dark:text-slate-400">
                        · {plan.validity} · {plan.data}
                      </span>
                    </div>
                    <p className="text-xs text-slate-600 dark:text-slate-400">
                      {plan.description}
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

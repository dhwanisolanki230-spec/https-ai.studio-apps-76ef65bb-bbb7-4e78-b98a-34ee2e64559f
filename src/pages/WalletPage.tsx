import React from 'react';
import { PlusCircle, RefreshCw, ShieldAlert, Wallet } from 'lucide-react';
import {
  executeSimulatedPayment,
  formatCurrency,
  resetDemoAccount,
} from '../lib/smartpayService';
import {
  BLUEPRINT_LIMITS,
  DEMO_PERSONAS,
  DemoPersona,
  TransactionRecord,
  UserProfile,
} from '../types/smartpay';

interface Props {
  profile: UserProfile;
  onTransactionResult: (tx: TransactionRecord) => void;
}

export const WalletPage: React.FC<Props> = ({ profile, onTransactionResult }) => {
  const [amountInput, setAmountInput] = React.useState('1000');
  const [loading, setLoading] = React.useState(false);
  const [resettingId, setResettingId] = React.useState<string | null>(null);
  const [feedback, setFeedback] = React.useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  const handleTopUp = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);
    const amount = Number(amountInput);
    if (!Number.isFinite(amount) || amount <= 0 || amount > BLUEPRINT_LIMITS.MAX_TX_AMOUNT) {
      setFeedback({
        type: 'err',
        text: `Enter a valid simulated top-up between Rs 1 and Rs ${BLUEPRINT_LIMITS.MAX_TX_AMOUNT.toLocaleString('en-IN')}.`,
      });
      return;
    }

    setLoading(true);
    try {
      const result = await executeSimulatedPayment({
        profile,
        type: 'topup',
        direction: 'credit',
        amount,
        counterpartyName: 'SmartPay Demo Faucet',
        counterpartyHandle: 'faucet.demo@smartpay',
        category: 'Wallet Top-up',
        note: 'Simulated demo wallet credit',
      });
      setFeedback({
        type: result.ok ? 'ok' : 'err',
        text: result.message,
      });
      onTransactionResult(result.transaction);
    } catch (err: unknown) {
      setFeedback({
        type: 'err',
        text: err instanceof Error ? err.message : 'Unable to add simulated funds.',
      });
    } finally {
      setLoading(false);
    }
  };

  const handleSwitchPersona = async (persona: DemoPersona) => {
    setFeedback(null);
    setResettingId(persona.id);
    try {
      await resetDemoAccount(profile.uid, persona);
      setFeedback({
        type: 'ok',
        text: `Switched demo wallet to "${persona.label}" with ${formatCurrency(persona.walletBalance)}.`,
      });
    } catch (err: unknown) {
      setFeedback({
        type: 'err',
        text: err instanceof Error ? err.message : 'Failed to reset demo persona.',
      });
    } finally {
      setResettingId(null);
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold font-display text-slate-900 dark:text-white">
            Demo Wallet Balance
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
            Manage your simulated balance, top up test funds, or switch demo account presets.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <section className="lg:col-span-6 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-6">
          <div className="flex items-start justify-between gap-4 pb-6 border-b border-slate-100 dark:border-slate-800">
            <div>
              <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                Available Simulated Balance
              </span>
              <div className="text-4xl font-extrabold font-display text-blue-600 dark:text-blue-400 mt-1 tabular-nums">
                {formatCurrency(profile.walletBalance)}
              </div>
              <div className="text-xs font-mono text-slate-500 dark:text-slate-400 mt-2">
                {profile.smartPayId} · Daily Limit {formatCurrency(profile.dailyLimit)}
              </div>
            </div>
            <div className="w-12 h-12 rounded-2xl bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 flex items-center justify-center shrink-0">
              <Wallet className="w-6 h-6" />
            </div>
          </div>

          <form onSubmit={handleTopUp} className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-2">
                Add Simulated Funds (INR)
              </label>
              <div className="flex flex-wrap gap-2 mb-3">
                {[500, 1000, 2500, 5000, 10000].map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => setAmountInput(String(preset))}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold tabular-nums border transition-colors ${
                      amountInput === String(preset)
                        ? 'bg-blue-600 border-blue-600 text-white'
                        : 'border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:border-blue-500'
                    }`}
                  >
                    +Rs {preset.toLocaleString('en-IN')}
                  </button>
                ))}
              </div>
              <input
                type="number"
                min={1}
                max={BLUEPRINT_LIMITS.MAX_TX_AMOUNT}
                step="1"
                value={amountInput}
                onChange={(e) => setAmountInput(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-base font-semibold tabular-nums focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
            </div>

            {feedback && (
              <div
                className={`p-3.5 rounded-xl text-xs border ${
                  feedback.type === 'ok'
                    ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-900 text-emerald-700 dark:text-emerald-300'
                    : 'bg-rose-50 dark:bg-rose-950/40 border-rose-200 dark:border-rose-900 text-rose-700 dark:text-rose-300'
                }`}
              >
                {feedback.text}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 px-4 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white text-sm font-semibold flex items-center justify-center gap-2 transition-colors"
            >
              <PlusCircle className="w-4 h-4" />
              <span>{loading ? 'Crediting Demo Wallet...' : 'Add Simulated Funds'}</span>
            </button>
          </form>

          <div className="flex items-start gap-2.5 text-xs text-slate-500 dark:text-slate-400 pt-2">
            <ShieldAlert className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0 mt-0.5" />
            <span>
              Simulated top-ups only modify your educational Firestore balance. No bank card or UPI account is charged.
            </span>
          </div>
        </section>

        <section className="lg:col-span-6 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-5">
          <div>
            <h2 className="text-base font-bold font-display text-slate-900 dark:text-white">
              Demo Account Presets
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              Load a pre-configured student, standard, or merchant sandbox profile with fresh sample transactions.
            </p>
          </div>

          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {DEMO_PERSONAS.map((persona) => {
              const isBusy = resettingId === persona.id;
              return (
                <div
                  key={persona.id}
                  className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div className="space-y-1">
                    <div className="text-sm font-semibold text-slate-900 dark:text-white">
                      {persona.label} · {persona.displayName}
                    </div>
                    <div className="text-xs text-slate-500 dark:text-slate-400">
                      {persona.description}
                    </div>
                    <div className="text-xs font-mono text-blue-600 dark:text-blue-400 tabular-nums">
                      {persona.smartPayId} · Starting Balance {formatCurrency(persona.walletBalance)}
                    </div>
                  </div>
                  <button
                    type="button"
                    disabled={Boolean(resettingId)}
                    onClick={() => handleSwitchPersona(persona)}
                    className="px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 hover:border-blue-600 hover:text-blue-600 dark:hover:text-blue-400 text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors"
                  >
                    <RefreshCw className={`w-3.5 h-3.5 ${isBusy ? 'animate-spin' : ''}`} />
                    <span>{isBusy ? 'Loading...' : 'Load Preset'}</span>
                  </button>
                </div>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
};

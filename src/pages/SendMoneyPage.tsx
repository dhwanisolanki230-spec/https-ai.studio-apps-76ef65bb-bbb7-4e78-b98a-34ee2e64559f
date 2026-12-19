import React from 'react';
import { ArrowUpRight, Lock, Plus, Trash2, UserCheck } from 'lucide-react';
import {
  addBeneficiary,
  executeSimulatedPayment,
  formatCurrency,
  removeBeneficiary,
} from '../lib/smartpayService';
import {
  Beneficiary,
  BLUEPRINT_LIMITS,
  TransactionRecord,
  UserProfile,
} from '../types/smartpay';

interface Props {
  profile: UserProfile;
  beneficiaries: Beneficiary[];
  initialRecipient?: { name: string; handle: string; amount?: number } | null;
  onClearInitial: () => void;
  onTransactionResult: (tx: TransactionRecord) => void;
}

export const SendMoneyPage: React.FC<Props> = ({
  profile,
  beneficiaries,
  initialRecipient,
  onClearInitial,
  onTransactionResult,
}) => {
  const [recipientName, setRecipientName] = React.useState(initialRecipient?.name || '');
  const [recipientHandle, setRecipientHandle] = React.useState(initialRecipient?.handle || '');
  const [amount, setAmount] = React.useState(
    initialRecipient?.amount ? String(initialRecipient.amount) : '500'
  );
  const [note, setNote] = React.useState('');
  const [forceFailure, setForceFailure] = React.useState(false);
  const [saveContact, setSaveContact] = React.useState(false);
  const [pinModalOpen, setPinModalOpen] = React.useState(false);
  const [demoPin, setDemoPin] = React.useState('1234');
  const [pinError, setPinError] = React.useState('');
  const [submitting, setSubmitting] = React.useState(false);
  const [error, setError] = React.useState('');

  React.useEffect(() => {
    if (initialRecipient) {
      setRecipientName(initialRecipient.name);
      setRecipientHandle(initialRecipient.handle);
      if (initialRecipient.amount) {
        setAmount(String(initialRecipient.amount));
      }
      onClearInitial();
    }
  }, [initialRecipient, onClearInitial]);

  const validateForm = (): number | null => {
    setError('');
    if (!recipientName.trim()) {
      setError('Enter a recipient name.');
      return null;
    }
    if (recipientHandle.trim().length < 3) {
      setError('Enter a valid SmartPay handle or demo mobile number.');
      return null;
    }
    const numericAmount = Number(amount);
    if (!Number.isFinite(numericAmount) || numericAmount <= 0 || numericAmount > BLUEPRINT_LIMITS.MAX_TX_AMOUNT) {
      setError(`Enter an amount between Rs 1 and Rs ${BLUEPRINT_LIMITS.MAX_TX_AMOUNT.toLocaleString('en-IN')}.`);
      return null;
    }
    return numericAmount;
  };

  const runPayment = async () => {
    const numericAmount = validateForm();
    if (numericAmount === null) return;

    setSubmitting(true);
    try {
      const result = await executeSimulatedPayment({
        profile,
        type: 'send',
        direction: 'debit',
        amount: numericAmount,
        counterpartyName: recipientName,
        counterpartyHandle: recipientHandle,
        category: 'Peer Transfer',
        note,
        forceFailure,
      });

      if (saveContact && recipientName.trim() && recipientHandle.trim()) {
        await addBeneficiary(profile.uid, {
          name: recipientName,
          handle: recipientHandle,
          category: 'peer',
        });
        setSaveContact(false);
      }

      onTransactionResult(result.transaction);
      if (result.ok) {
        setNote('');
      }
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Unable to execute simulated transfer.');
    } finally {
      setSubmitting(false);
      setPinModalOpen(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const numericAmount = validateForm();
    if (numericAmount === null) return;

    if (profile.biometricLock) {
      setPinError('');
      setPinModalOpen(true);
    } else {
      void runPayment();
    }
  };

  const handleConfirmPin = () => {
    if (demoPin !== '1234') {
      setPinError('Demo PIN is 1234 (configurable in educational prototype mode).');
      return;
    }
    void runPayment();
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold font-display text-slate-900 dark:text-white">
          Send Money
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
          Simulate an instant peer-to-peer transfer and generate a unique Firestore transaction ID.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <section className="lg:col-span-7 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6">
          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 pb-4 border-b border-slate-100 dark:border-slate-800">
              <span>Available Demo Balance</span>
              <span className="font-bold text-slate-900 dark:text-white tabular-nums">
                {formatCurrency(profile.walletBalance)}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                  Recipient Name
                </label>
                <input
                  type="text"
                  maxLength={BLUEPRINT_LIMITS.MAX_COUNTERPARTY_LEN}
                  value={recipientName}
                  onChange={(e) => setRecipientName(e.target.value)}
                  placeholder="e.g., Riya Patel"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm focus:outline-none focus:ring-2 focus:ring-blue-600"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                  SmartPay Handle or Demo Mobile
                </label>
                <input
                  type="text"
                  maxLength={BLUEPRINT_LIMITS.MAX_COUNTERPARTY_LEN}
                  value={recipientHandle}
                  onChange={(e) => setRecipientHandle(e.target.value)}
                  placeholder="e.g., riya.patel@smartpay"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-blue-600"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                Amount (INR)
              </label>
              <div className="flex flex-wrap gap-2 mb-2.5">
                {[100, 250, 500, 1000, 2000].map((val) => (
                  <button
                    key={val}
                    type="button"
                    onClick={() => setAmount(String(val))}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold tabular-nums border transition-colors ${
                      amount === String(val)
                        ? 'bg-blue-600 border-blue-600 text-white'
                        : 'border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:border-blue-500'
                    }`}
                  >
                    Rs {val}
                  </button>
                ))}
              </div>
              <input
                type="number"
                min={1}
                max={BLUEPRINT_LIMITS.MAX_TX_AMOUNT}
                step="0.01"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-xl font-bold tabular-nums focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                Note (Optional)
              </label>
              <input
                type="text"
                maxLength={BLUEPRINT_LIMITS.MAX_NOTE_LEN}
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="Lunch split, project printouts, etc."
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
            </div>

            <div className="space-y-2.5 pt-2 border-t border-slate-100 dark:border-slate-800">
              <label className="flex items-center gap-2.5 text-xs text-slate-700 dark:text-slate-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={saveContact}
                  onChange={(e) => setSaveContact(e.target.checked)}
                  className="rounded border-slate-300 text-blue-600 focus:ring-blue-600"
                />
                <span>Save this recipient to Quick Demo Contacts</span>
              </label>

              <label className="flex items-center gap-2.5 text-xs text-slate-700 dark:text-slate-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={forceFailure}
                  onChange={(e) => setForceFailure(e.target.checked)}
                  className="rounded border-slate-300 text-rose-600 focus:ring-rose-600"
                />
                <span>Simulate gateway decline (test failed transaction handling)</span>
              </label>
            </div>

            {error && (
              <div className="p-3.5 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900 text-xs text-rose-700 dark:text-rose-300">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3.5 px-5 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white text-sm font-semibold flex items-center justify-center gap-2 transition-colors"
            >
              <ArrowUpRight className="w-4 h-4" />
              <span>{submitting ? 'Recording Simulation...' : 'Simulate Send Money'}</span>
            </button>
          </form>
        </section>

        <section className="lg:col-span-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold font-display text-slate-900 dark:text-white">
              Saved Demo Contacts
            </h2>
            <span className="text-xs text-slate-500 dark:text-slate-400">Tap to autofill</span>
          </div>

          {beneficiaries.length === 0 ? (
            <p className="text-sm text-slate-500 dark:text-slate-400 py-6">
              No saved recipients. Check "Save this recipient" on the form to add one.
            </p>
          ) : (
            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              {beneficiaries.map((ben) => (
                <div
                  key={ben.id}
                  className="py-3 flex items-center justify-between gap-3"
                >
                  <button
                    type="button"
                    onClick={() => {
                      setRecipientName(ben.name);
                      setRecipientHandle(ben.handle);
                    }}
                    className="flex items-center gap-3 text-left min-w-0 flex-1 hover:opacity-80"
                  >
                    <div className="w-9 h-9 rounded-full bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 flex items-center justify-center shrink-0">
                      <UserCheck className="w-4 h-4" />
                    </div>
                    <div className="min-w-0">
                      <div className="text-sm font-medium text-slate-900 dark:text-white truncate">
                        {ben.name}
                      </div>
                      <div className="text-xs font-mono text-slate-500 dark:text-slate-400 truncate">
                        {ben.handle}
                      </div>
                    </div>
                  </button>
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => {
                        setRecipientName(ben.name);
                        setRecipientHandle(ben.handle);
                      }}
                      className="p-2 rounded-lg text-blue-600 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-950/40"
                      aria-label={`Use ${ben.name}`}
                    >
                      <Plus className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => void removeBeneficiary(profile.uid, ben.id)}
                      className="p-2 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40"
                      aria-label={`Remove ${ben.name}`}
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>

      {/* Simulated Demo Lock Confirmation Modal */}
      {pinModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 backdrop-blur-sm p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-sm bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-5 shadow-xl">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 flex items-center justify-center">
                <Lock className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-bold font-display text-slate-900 dark:text-white">
                  Demo Confirmation Lock
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Simulated verification (default demo PIN: 1234)
                </p>
              </div>
            </div>

            <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-xs space-y-1">
              <div className="flex justify-between">
                <span className="text-slate-500">To</span>
                <span className="font-semibold text-slate-900 dark:text-white">{recipientName}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Amount</span>
                <span className="font-bold text-blue-600 tabular-nums">
                  {formatCurrency(Number(amount || 0))}
                </span>
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                Enter Simulated 4-Digit Demo PIN
              </label>
              <input
                type="password"
                maxLength={4}
                value={demoPin}
                onChange={(e) => setDemoPin(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-center font-mono text-lg tracking-widest focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
            </div>

            {pinError && <p className="text-xs text-rose-600 dark:text-rose-400">{pinError}</p>}

            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => setPinModalOpen(false)}
                className="flex-1 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-300"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={submitting}
                onClick={handleConfirmPin}
                className="flex-1 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold"
              >
                {submitting ? 'Sending...' : 'Confirm'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

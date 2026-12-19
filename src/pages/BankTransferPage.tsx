import React from 'react';
import { Building2, Landmark, ShieldAlert } from 'lucide-react';
import { executeSimulatedPayment, formatCurrency } from '../lib/smartpayService';
import { BLUEPRINT_LIMITS, TransactionRecord, UserProfile } from '../types/smartpay';

interface Props {
  profile: UserProfile;
  onTransactionResult: (tx: TransactionRecord) => void;
}

const DEMO_BANKS = [
  { name: 'National Demo Bank', ifsc: 'NDBK0001042', account: '402910008812' },
  { name: 'State Student Bank (Demo)', ifsc: 'SSBD0004501', account: '918200451120' },
  { name: 'Metro Cooperative Demo', ifsc: 'MCBD0000319', account: '771002938411' },
];

export const BankTransferPage: React.FC<Props> = ({ profile, onTransactionResult }) => {
  const [beneficiaryName, setBeneficiaryName] = React.useState('Academic Hostel Account (Demo)');
  const [accountNumber, setAccountNumber] = React.useState('402910008812');
  const [ifscCode, setIfscCode] = React.useState('NDBK0001042');
  const [amount, setAmount] = React.useState('1500');
  const [remark, setRemark] = React.useState('Simulated bank transfer demo');
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!beneficiaryName.trim()) {
      setError('Enter a demo account holder name.');
      return;
    }
    if (accountNumber.trim().length < 6) {
      setError('Enter a simulated account number (at least 6 characters).');
      return;
    }
    if (ifscCode.trim().length < 6) {
      setError('Enter a simulated IFSC code (e.g., NDBK0001042).');
      return;
    }
    const numericAmount = Number(amount);
    if (!Number.isFinite(numericAmount) || numericAmount <= 0 || numericAmount > BLUEPRINT_LIMITS.MAX_TX_AMOUNT) {
      setError(`Enter a valid amount between Rs 1 and Rs ${BLUEPRINT_LIMITS.MAX_TX_AMOUNT.toLocaleString('en-IN')}.`);
      return;
    }

    setLoading(true);
    try {
      const maskedAcct = `ACCT-${accountNumber.trim().slice(-4)} (${ifscCode.trim().toUpperCase()})`;
      const res = await executeSimulatedPayment({
        profile,
        type: 'bank_transfer',
        direction: 'debit',
        amount: numericAmount,
        counterpartyName: beneficiaryName.trim(),
        counterpartyHandle: maskedAcct,
        category: 'Bank Transfer (Sim)',
        note: remark,
      });
      onTransactionResult(res.transaction);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Unable to execute simulated bank transfer.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold font-display text-slate-900 dark:text-white">
          Bank Transfer (Simulation Only)
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
          Test simulated NEFT/IMPS-style account transfers using dummy IFSC details and your Firestore wallet balance.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <section className="lg:col-span-7 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 pb-4 border-b border-slate-100 dark:border-slate-800">
              <span>Available Demo Balance</span>
              <span className="font-bold text-slate-900 dark:text-white tabular-nums">
                {formatCurrency(profile.walletBalance)}
              </span>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                Demo Account Holder Name
              </label>
              <input
                type="text"
                maxLength={BLUEPRINT_LIMITS.MAX_COUNTERPARTY_LEN}
                value={beneficiaryName}
                onChange={(e) => setBeneficiaryName(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                  Simulated Account Number
                </label>
                <input
                  type="text"
                  maxLength={24}
                  value={accountNumber}
                  onChange={(e) => setAccountNumber(e.target.value.replace(/[^a-zA-Z0-9]/g, ''))}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 font-mono text-sm tabular-nums focus:outline-none focus:ring-2 focus:ring-blue-600"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                  Demo IFSC Code
                </label>
                <input
                  type="text"
                  maxLength={15}
                  value={ifscCode}
                  onChange={(e) => setIfscCode(e.target.value.toUpperCase())}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 font-mono text-sm uppercase focus:outline-none focus:ring-2 focus:ring-blue-600"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                Transfer Amount (INR)
              </label>
              <input
                type="number"
                min={1}
                max={BLUEPRINT_LIMITS.MAX_TX_AMOUNT}
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-xl font-bold tabular-nums focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                Remark (Optional)
              </label>
              <input
                type="text"
                maxLength={BLUEPRINT_LIMITS.MAX_NOTE_LEN}
                value={remark}
                onChange={(e) => setRemark(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
            </div>

            {error && (
              <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900 text-xs text-rose-700 dark:text-rose-300">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 px-5 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white text-sm font-semibold flex items-center justify-center gap-2 transition-colors"
            >
              <Landmark className="w-4 h-4" />
              <span>
                {loading
                  ? 'Simulating Bank Transfer...'
                  : `Simulate Transfer ${formatCurrency(Number(amount || 0))}`}
              </span>
            </button>
          </form>
        </section>

        <section className="lg:col-span-5 space-y-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-4">
            <h2 className="text-base font-bold font-display text-slate-900 dark:text-white">
              Sample Demo Bank Accounts
            </h2>
            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              {DEMO_BANKS.map((bank) => (
                <button
                  key={bank.ifsc}
                  type="button"
                  onClick={() => {
                    setBeneficiaryName(bank.name);
                    setAccountNumber(bank.account);
                    setIfscCode(bank.ifsc);
                  }}
                  className="w-full py-3.5 flex items-center justify-between gap-3 text-left hover:bg-slate-50 dark:hover:bg-slate-800/40 -mx-2 px-2 rounded-xl transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-xl bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 flex items-center justify-center shrink-0">
                      <Building2 className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="text-sm font-medium text-slate-900 dark:text-white">
                        {bank.name}
                      </div>
                      <div className="text-xs font-mono text-slate-500 dark:text-slate-400">
                        {bank.account} · {bank.ifsc}
                      </div>
                    </div>
                  </div>
                  <span className="text-xs font-semibold text-blue-600 dark:text-blue-400">
                    Use
                  </span>
                </button>
              ))}
            </div>
          </div>

          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 flex items-start gap-3 text-xs text-slate-500 dark:text-slate-400">
            <ShieldAlert className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0 mt-0.5" />
            <p className="leading-relaxed">
              Simulation only: Do not enter real bank account numbers. SmartPay does not connect to NEFT, IMPS, RTGS, or real banking systems.
            </p>
          </div>
        </section>
      </div>
    </div>
  );
};

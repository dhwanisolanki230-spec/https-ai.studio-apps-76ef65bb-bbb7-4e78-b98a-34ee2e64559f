import React from 'react';
import { CheckCircle2, Copy, X, XCircle } from 'lucide-react';
import { formatCurrency } from '../lib/smartpayService';
import { TransactionRecord } from '../types/smartpay';

interface Props {
  transaction: TransactionRecord | null;
  onClose: () => void;
}

export const TransactionReceiptModal: React.FC<Props> = ({ transaction, onClose }) => {
  const [copied, setCopied] = React.useState(false);

  if (!transaction) return null;

  const isSuccess = transaction.status === 'success';
  const isCredit = transaction.direction === 'credit';
  const dateText = new Date(transaction.createdAtMs).toLocaleString('en-IN', {
    dateStyle: 'medium',
    timeStyle: 'short',
  });

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(transaction.txId);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // clipboard blocked
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-950/50 backdrop-blur-sm p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="receipt-title"
    >
      <div className="w-full sm:max-w-md bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-t-3xl sm:rounded-2xl overflow-hidden shadow-xl">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 dark:border-slate-800">
          <span className="text-sm font-semibold text-slate-900 dark:text-slate-100">
            Simulated Payment Receipt
          </span>
          <button
            type="button"
            onClick={onClose}
            className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl text-slate-500 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            aria-label="Close receipt"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-6">
          <div className="flex flex-col items-center text-center space-y-2">
            {isSuccess ? (
              <div className="w-12 h-12 rounded-2xl bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
                <CheckCircle2 className="w-7 h-7" />
              </div>
            ) : (
              <div className="w-12 h-12 rounded-2xl bg-rose-50 dark:bg-rose-950/50 text-rose-600 dark:text-rose-400 flex items-center justify-center">
                <XCircle className="w-7 h-7" />
              </div>
            )}

            <p
              id="receipt-title"
              className={`text-sm font-semibold ${
                isSuccess
                  ? 'text-emerald-700 dark:text-emerald-400'
                  : 'text-rose-700 dark:text-rose-400'
              }`}
            >
              {isSuccess
                ? isCredit
                  ? 'Simulated Credit Completed'
                  : 'Simulated Payment Successful'
                : 'Simulated Transaction Failed'}
            </p>

            <p className="text-3xl font-bold font-display text-slate-900 dark:text-white tabular-nums">
              {isCredit ? '+' : '-'}
              {formatCurrency(transaction.amount)}
            </p>

            <p className="text-xs text-slate-500 dark:text-slate-400">
              {transaction.category} · {dateText}
            </p>
          </div>

          {!isSuccess && transaction.failureReason && (
            <div className="p-3.5 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900/60 text-xs text-rose-700 dark:text-rose-300">
              Reason: {transaction.failureReason}
            </div>
          )}

          <div className="divide-y divide-slate-100 dark:divide-slate-800 border-t border-b border-slate-100 dark:border-slate-800 text-sm">
            <div className="py-3 flex items-center justify-between gap-4">
              <span className="text-slate-500 dark:text-slate-400">Counterparty</span>
              <span className="font-medium text-slate-900 dark:text-slate-100 text-right truncate">
                {transaction.counterpartyName}
              </span>
            </div>
            <div className="py-3 flex items-center justify-between gap-4">
              <span className="text-slate-500 dark:text-slate-400">Handle / ID</span>
              <span className="font-mono text-xs text-slate-700 dark:text-slate-300 text-right truncate">
                {transaction.counterpartyHandle}
              </span>
            </div>
            <div className="py-3 flex items-center justify-between gap-4">
              <span className="text-slate-500 dark:text-slate-400">Transaction ID</span>
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex items-center gap-1.5 font-mono text-xs text-blue-600 dark:text-blue-400 hover:underline"
              >
                {transaction.txId}
                <Copy className="w-3.5 h-3.5" />
                <span>{copied ? 'Copied' : ''}</span>
              </button>
            </div>
            <div className="py-3 flex items-center justify-between gap-4">
              <span className="text-slate-500 dark:text-slate-400">Demo Balance After</span>
              <span className="font-semibold text-slate-900 dark:text-slate-100 tabular-nums">
                {formatCurrency(transaction.balanceAfter)}
              </span>
            </div>
            {transaction.note && (
              <div className="py-3 flex items-center justify-between gap-4">
                <span className="text-slate-500 dark:text-slate-400">Remark</span>
                <span className="text-slate-700 dark:text-slate-300 text-right truncate max-w-[220px]">
                  {transaction.note}
                </span>
              </div>
            )}
          </div>

          <p className="text-xs text-slate-500 dark:text-slate-400 text-center">
            Educational simulation record stored in Cloud Firestore. No real money moved.
          </p>

          <button
            type="button"
            onClick={onClose}
            className="w-full py-3 px-4 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold transition-colors"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
};

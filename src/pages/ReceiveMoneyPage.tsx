import React from 'react';
import { ArrowDownLeft, Check, Copy, Download } from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import { executeSimulatedPayment, formatCurrency } from '../lib/smartpayService';
import { TransactionRecord, UserProfile } from '../types/smartpay';

interface Props {
  profile: UserProfile;
  onTransactionResult: (tx: TransactionRecord) => void;
}

export const ReceiveMoneyPage: React.FC<Props> = ({ profile, onTransactionResult }) => {
  const [requestAmount, setRequestAmount] = React.useState('');
  const [copied, setCopied] = React.useState(false);
  const [simulating, setSimulating] = React.useState(false);
  const [senderName, setSenderName] = React.useState('Riya Patel');
  const [simAmount, setSimAmount] = React.useState('750');
  const qrContainerRef = React.useRef<HTMLDivElement>(null);

  const numericReq = Number(requestAmount);
  const qrPayload =
    numericReq > 0
      ? `smartpay://pay?pa=${encodeURIComponent(profile.smartPayId)}&pn=${encodeURIComponent(profile.displayName)}&am=${numericReq}`
      : `smartpay://pay?pa=${encodeURIComponent(profile.smartPayId)}&pn=${encodeURIComponent(profile.displayName)}`;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(profile.smartPayId);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // ignore
    }
  };

  const handleDownloadSvg = () => {
    const svg = qrContainerRef.current?.querySelector('svg');
    if (!svg) return;
    const serializer = new XMLSerializer();
    const blob = new Blob([serializer.serializeToString(svg)], {
      type: 'image/svg+xml;charset=utf-8',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${profile.smartPayId}-qr.svg`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const handleSimulateIncoming = async (e: React.FormEvent) => {
    e.preventDefault();
    const amt = Number(simAmount);
    if (!Number.isFinite(amt) || amt <= 0) return;

    setSimulating(true);
    try {
      const res = await executeSimulatedPayment({
        profile,
        type: 'receive',
        direction: 'credit',
        amount: amt,
        counterpartyName: senderName.trim() || 'Demo Peer',
        counterpartyHandle: 'peer.sender@smartpay',
        category: 'Received Payment',
        note: 'Simulated incoming QR collection',
      });
      onTransactionResult(res.transaction);
    } finally {
      setSimulating(false);
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold font-display text-slate-900 dark:text-white">
          Receive Money
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
          Share your dynamic SmartPay demo QR code or test an incoming simulated credit.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <section className="lg:col-span-6 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 sm:p-8 flex flex-col items-center text-center space-y-6">
          <div>
            <div className="text-base font-bold text-slate-900 dark:text-white">
              {profile.displayName}
            </div>
            <div className="text-xs font-mono text-blue-600 dark:text-blue-400 mt-0.5">
              {profile.smartPayId}
            </div>
          </div>

          <div
            ref={qrContainerRef}
            className="p-5 bg-white rounded-2xl border border-slate-200 shadow-sm"
          >
            <QRCodeSVG
              value={qrPayload}
              size={208}
              level="M"
              fgColor="#0f172a"
              bgColor="#ffffff"
            />
          </div>

          <div className="w-full max-w-xs space-y-2 text-left">
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
              Optional Request Amount (INR)
            </label>
            <input
              type="number"
              min={0}
              max={100000}
              value={requestAmount}
              onChange={(e) => setRequestAmount(e.target.value)}
              placeholder="Any amount"
              className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm tabular-nums focus:outline-none focus:ring-2 focus:ring-blue-600"
            />
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3 w-full">
            <button
              type="button"
              onClick={handleCopy}
              className="px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold inline-flex items-center gap-2 transition-colors"
            >
              {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
              <span>{copied ? 'Handle Copied' : 'Copy SmartPay ID'}</span>
            </button>
            <button
              type="button"
              onClick={handleDownloadSvg}
              className="px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 hover:border-blue-600 text-xs font-semibold inline-flex items-center gap-2 transition-colors"
            >
              <Download className="w-4 h-4" />
              <span>Save QR SVG</span>
            </button>
          </div>

          <p className="text-xs font-mono text-slate-400 break-all max-w-sm">
            {qrPayload}
          </p>
        </section>

        <section className="lg:col-span-6 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-5 flex flex-col justify-between">
          <div className="space-y-4">
            <div>
              <h2 className="text-base font-bold font-display text-slate-900 dark:text-white">
                Simulate Incoming Payment
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                Demonstrate receiving a peer transfer into your Cloud Firestore wallet without needing a second device.
              </p>
            </div>

            <form onSubmit={handleSimulateIncoming} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                  Demo Sender Name
                </label>
                <input
                  type="text"
                  maxLength={80}
                  value={senderName}
                  onChange={(e) => setSenderName(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm focus:outline-none focus:ring-2 focus:ring-blue-600"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                  Amount to Receive (INR)
                </label>
                <input
                  type="number"
                  min={1}
                  max={50000}
                  value={simAmount}
                  onChange={(e) => setSimAmount(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-base font-semibold tabular-nums focus:outline-none focus:ring-2 focus:ring-blue-600"
                />
              </div>

              <button
                type="submit"
                disabled={simulating}
                className="w-full py-3 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 text-white text-sm font-semibold flex items-center justify-center gap-2 transition-colors"
              >
                <ArrowDownLeft className="w-4 h-4" />
                <span>
                  {simulating
                    ? 'Receiving...'
                    : `Simulate Receive ${formatCurrency(Number(simAmount || 0))}`}
                </span>
              </button>
            </form>
          </div>

          <div className="pt-4 border-t border-slate-100 dark:border-slate-800 text-xs text-slate-500 dark:text-slate-400">
            Current Demo Balance:{' '}
            <span className="font-semibold text-slate-900 dark:text-white tabular-nums">
              {formatCurrency(profile.walletBalance)}
            </span>
          </div>
        </section>
      </div>
    </div>
  );
};

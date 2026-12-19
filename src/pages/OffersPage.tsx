import React from 'react';
import { ArrowRight, CheckCircle2, Gift, QrCode, Smartphone, Tv, Zap } from 'lucide-react';
import { executeSimulatedPayment, formatCurrency } from '../lib/smartpayService';
import { PageId, TransactionRecord, UserProfile } from '../types/smartpay';

interface Props {
  profile: UserProfile;
  transactions: TransactionRecord[];
  onNavigate: (page: PageId) => void;
  onTransactionResult: (tx: TransactionRecord) => void;
}

interface OfferItem {
  id: string;
  title: string;
  description: string;
  rewardAmount: number;
  targetPage: PageId;
  ctaLabel: string;
  icon: React.ComponentType<{ className?: string }>;
}

const DEMO_OFFERS: OfferItem[] = [
  {
    id: 'offer_qr_cashback',
    title: 'Scan & Pay Welcome Bonus',
    description: 'Claim a simulated Rs 75 cashback reward for testing SmartPay QR merchant checkout.',
    rewardAmount: 75,
    targetPage: 'scanner',
    ctaLabel: 'Open QR Scanner',
    icon: QrCode,
  },
  {
    id: 'offer_recharge_bonus',
    title: 'Prepaid Mobile & DTH Cashback',
    description: 'Earn a simulated Rs 50 reward when exploring Mobile or DTH recharge flows.',
    rewardAmount: 50,
    targetPage: 'recharge',
    ctaLabel: 'Try Mobile Recharge',
    icon: Smartphone,
  },
  {
    id: 'offer_dth_bonus',
    title: 'DTH Entertainment Pack Bonus',
    description: 'Claim Rs 100 in simulated demo cashback for trying the DTH HD channel pack demo.',
    rewardAmount: 100,
    targetPage: 'dth',
    ctaLabel: 'Try DTH Recharge',
    icon: Tv,
  },
  {
    id: 'offer_utility_bonus',
    title: 'Zero-Fee Utility Bill Credit',
    description: 'Get Rs 125 simulated cashback after testing an Electricity or Water bill lookup.',
    rewardAmount: 125,
    targetPage: 'bills',
    ctaLabel: 'Pay Utility Bill',
    icon: Zap,
  },
];

export const OffersPage: React.FC<Props> = ({
  profile,
  transactions,
  onNavigate,
  onTransactionResult,
}) => {
  const [claimingId, setClaimingId] = React.useState<string | null>(null);

  const claimedHandles = new Set(
    transactions
      .filter((t) => t.type === 'cashback' && t.status === 'success')
      .map((t) => t.counterpartyHandle)
  );

  const handleClaim = async (offer: OfferItem) => {
    setClaimingId(offer.id);
    try {
      const res = await executeSimulatedPayment({
        profile,
        type: 'cashback',
        direction: 'credit',
        amount: offer.rewardAmount,
        counterpartyName: `SmartPay Offer: ${offer.title}`,
        counterpartyHandle: offer.id,
        category: 'Cashback Reward',
        note: 'Simulated promotional cashback credit',
      });
      onTransactionResult(res.transaction);
    } finally {
      setClaimingId(null);
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold font-display text-slate-900 dark:text-white">
          Offers &amp; Demo Rewards
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
          Claim simulated educational cashback vouchers to test wallet credits and promotional flows.
        </p>
      </div>

      <section className="bg-blue-950 text-white rounded-3xl p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 text-xs font-medium text-blue-200">
            <Gift className="w-4 h-4" />
            <span>SmartPay Sandbox Rewards</span>
          </div>
          <h2 className="text-2xl font-bold font-display">
            Up to {formatCurrency(350)} in Simulated Cashback
          </h2>
          <p className="text-sm text-blue-100/90 max-w-xl">
            Every claimed demo reward writes a live cashback transaction into your Cloud Firestore passbook and increments your wallet balance.
          </p>
        </div>
        <button
          type="button"
          onClick={() => onNavigate('history')}
          className="px-4 py-2.5 rounded-xl bg-white text-blue-950 hover:bg-blue-50 text-xs font-semibold whitespace-nowrap shrink-0 transition-colors"
        >
          View Passbook
        </button>
      </section>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {DEMO_OFFERS.map((offer) => {
          const Icon = offer.icon;
          const isClaimed = claimedHandles.has(offer.id);
          const isClaiming = claimingId === offer.id;

          return (
            <div
              key={offer.id}
              className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 flex flex-col justify-between space-y-5"
            >
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-4">
                  <div className="w-11 h-11 rounded-2xl bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 flex items-center justify-center shrink-0">
                    <Icon className="w-5 h-5" />
                  </div>
                  <div className="text-right">
                    <div className="text-xs text-slate-500 dark:text-slate-400">Simulated Reward</div>
                    <div className="text-lg font-extrabold font-display text-emerald-600 dark:text-emerald-400 tabular-nums">
                      +{formatCurrency(offer.rewardAmount)}
                    </div>
                  </div>
                </div>

                <div>
                  <h3 className="text-base font-bold font-display text-slate-900 dark:text-white">
                    {offer.title}
                  </h3>
                  <p className="text-sm text-slate-600 dark:text-slate-400 mt-1 leading-relaxed">
                    {offer.description}
                  </p>
                </div>
              </div>

              <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={() => onNavigate(offer.targetPage)}
                  className="text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline inline-flex items-center gap-1"
                >
                  <span>{offer.ctaLabel}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>

                <button
                  type="button"
                  disabled={isClaimed || isClaiming}
                  onClick={() => handleClaim(offer)}
                  className={`px-4 py-2 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 ${
                    isClaimed
                      ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300'
                      : 'bg-blue-600 hover:bg-blue-700 text-white disabled:opacity-60'
                  }`}
                >
                  {isClaimed ? (
                    <>
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>Claimed</span>
                    </>
                  ) : (
                    <span>{isClaiming ? 'Crediting...' : 'Claim Demo Reward'}</span>
                  )}
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

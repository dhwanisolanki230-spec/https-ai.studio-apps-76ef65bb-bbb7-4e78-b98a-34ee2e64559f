import React from 'react';
import { ArrowRight, ShieldCheck, Smartphone, UserPlus, Wallet } from 'lucide-react';
import { signInWithPopup } from 'firebase/auth';
import { auth, googleProvider } from '../lib/firebase';
import { ensureOrCreateUserProfile, sanitizeSmartPayId } from '../lib/smartpayService';
import {
  AccountTier,
  BLUEPRINT_LIMITS,
  DEMO_PERSONAS,
  HERO_CARD_IMAGE,
  UserProfile,
} from '../types/smartpay';

interface Props {
  onAuthenticated: (profile: UserProfile) => void;
}

export const AuthScreen: React.FC<Props> = ({ onAuthenticated }) => {
  const [mode, setMode] = React.useState<'signin' | 'register'>('signin');
  const [displayName, setDisplayName] = React.useState('Ananya Verma');
  const [phone, setPhone] = React.useState('+91 98100 11223');
  const [handleInput, setHandleInput] = React.useState('ananya.demo');
  const [startingBalance, setStartingBalance] = React.useState(12500);
  const [accountTier, setAccountTier] = React.useState<AccountTier>('student');
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState('');
  const [imageError, setImageError] = React.useState(false);

  const handleGoogleSignIn = async () => {
    setError('');
    setLoading(true);
    try {
      const cred = await signInWithPopup(auth, googleProvider);
      const profile = await ensureOrCreateUserProfile(
        cred.user,
        mode === 'register'
          ? {
              displayName: displayName.trim() || cred.user.displayName || 'SmartPay Student',
              phone: phone.trim() || '+91 98100 11223',
              smartPayId: sanitizeSmartPayId(handleInput),
              walletBalance: startingBalance,
              accountTier,
              dailyLimit: accountTier === 'merchant_demo' ? 100000 : 25000,
            }
          : undefined
      );
      onAuthenticated(profile);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Unable to sign in.';
      if (msg.includes('popup-closed-by-user')) {
        setError('Google sign-in window was closed before completing.');
      } else {
        setError(msg);
      }
    } finally {
      setLoading(false);
    }
  };

  const applyPersona = (personaId: string) => {
    const persona = DEMO_PERSONAS.find((p) => p.id === personaId);
    if (!persona) return;
    setMode('register');
    setDisplayName(persona.displayName);
    setPhone(persona.phone);
    setHandleInput(persona.smartPayId.replace(/@smartpay$/, ''));
    setStartingBalance(persona.walletBalance);
    setAccountTier(persona.accountTier);
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex flex-col">
      <header className="w-full max-w-6xl mx-auto px-6 py-5 flex items-center justify-between gap-8">
        <div className="text-xl font-extrabold font-display tracking-tight text-blue-600 dark:text-blue-400 whitespace-nowrap shrink-0">
          SmartPay
        </div>
        <nav className="hidden md:flex items-center gap-6 text-sm text-slate-600 dark:text-slate-300">
          <span className="whitespace-nowrap shrink-0">Simulated Wallet</span>
          <span className="whitespace-nowrap shrink-0">QR &amp; Bills Demo</span>
          <span className="whitespace-nowrap shrink-0">Firebase Sync</span>
          <span className="whitespace-nowrap shrink-0">Kotlin Compose Ready</span>
        </nav>
        <button
          type="button"
          onClick={() => setMode(mode === 'signin' ? 'register' : 'signin')}
          className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold whitespace-nowrap shrink-0 transition-colors"
        >
          {mode === 'signin' ? 'Register Demo Account' : 'Back to Sign In'}
        </button>
      </header>

      <main className="flex-1 w-full max-w-6xl mx-auto px-6 py-8 grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
        <section className="lg:col-span-6 flex flex-col justify-between bg-blue-950 text-white rounded-3xl p-8 lg:p-10 overflow-hidden">
          <div className="space-y-4">
            <p className="text-xs font-medium text-blue-200 tracking-wide">
              Educational Fintech Prototype · React + Firebase + Android Compose
            </p>
            <h1 className="text-3xl sm:text-4xl font-bold font-display leading-tight text-balance">
              Fast, transparent digital payments built for learning.
            </h1>
            <p className="text-sm sm:text-base text-blue-100/90 leading-relaxed max-w-lg">
              Test peer transfers, scannable QR checkout, prepaid mobile recharges, electricity and water bill simulations, and an AI-powered FAQ assistant backed by Cloud Firestore.
            </p>
          </div>

          <div className="my-8 rounded-2xl overflow-hidden border border-blue-800/70 bg-blue-900/40 aspect-[4/3]">
            {!imageError ? (
              <img
                src={HERO_CARD_IMAGE}
                alt="SmartPay blue and white contactless demo wallet card"
                referrerPolicy="no-referrer"
                onError={() => setImageError(true)}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center bg-gradient-to-br from-blue-600 to-blue-900">
                <Wallet className="w-12 h-12 text-white mb-3" />
                <p className="text-base font-semibold">SmartPay Demo Wallet</p>
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-4 border-t border-blue-800/70 text-xs text-blue-100">
            <div className="space-y-1">
              <div className="font-semibold text-white">12 Connected Views</div>
              <div className="text-blue-200/80">Wallet, QR, Bills &amp; History</div>
            </div>
            <div className="space-y-1">
              <div className="font-semibold text-white">Firestore Ledger</div>
              <div className="text-blue-200/80">Unique IDs &amp; real-time sync</div>
            </div>
            <div className="space-y-1">
              <div className="font-semibold text-white">Zero Real Money</div>
              <div className="text-blue-200/80">No bank, UPI, or OTP access</div>
            </div>
          </div>
        </section>

        <section className="lg:col-span-6 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-8 lg:p-10 flex flex-col justify-between">
          <div className="space-y-6">
            <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-xl w-fit">
              <button
                type="button"
                onClick={() => setMode('signin')}
                className={`px-4 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                  mode === 'signin'
                    ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm'
                    : 'text-slate-600 dark:text-slate-300 hover:text-slate-900'
                }`}
              >
                Sign In
              </button>
              <button
                type="button"
                onClick={() => setMode('register')}
                className={`px-4 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                  mode === 'register'
                    ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm'
                    : 'text-slate-600 dark:text-slate-300 hover:text-slate-900'
                }`}
              >
                Create Demo Account
              </button>
            </div>

            <div>
              <h2 className="text-2xl font-bold font-display text-slate-900 dark:text-white">
                {mode === 'signin' ? 'Sign in to SmartPay' : 'Register a Demo Account'}
              </h2>
              <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
                {mode === 'signin'
                  ? 'Authenticate with Google to restore or initialize your simulated wallet in Cloud Firestore.'
                  : 'Customize your simulated wallet profile, SmartPay ID, and starting balance before linking Google Auth.'}
              </p>
            </div>

            {mode === 'register' ? (
              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                    Full Name
                  </label>
                  <input
                    type="text"
                    maxLength={BLUEPRINT_LIMITS.MAX_NAME_LEN}
                    value={displayName}
                    onChange={(e) => setDisplayName(e.target.value)}
                    placeholder="Enter demo account name"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-600"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                      SmartPay Handle
                    </label>
                    <div className="flex items-center rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 overflow-hidden focus-within:ring-2 focus-within:ring-blue-600">
                      <input
                        type="text"
                        maxLength={40}
                        value={handleInput}
                        onChange={(e) => setHandleInput(e.target.value)}
                        className="w-full px-3.5 py-2.5 text-sm bg-transparent text-slate-900 dark:text-slate-100 focus:outline-none"
                      />
                      <span className="pr-3 text-xs font-mono text-slate-500 whitespace-nowrap">
                        @smartpay
                      </span>
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                      Demo Mobile Number
                    </label>
                    <input
                      type="text"
                      maxLength={BLUEPRINT_LIMITS.MAX_PHONE_LEN}
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-600 tabular-nums"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                      Starting Demo Balance (INR)
                    </label>
                    <select
                      value={startingBalance}
                      onChange={(e) => setStartingBalance(Number(e.target.value))}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-600"
                    >
                      <option value={5000}>Rs 5,000 (Starter)</option>
                      <option value={12500}>Rs 12,500 (Student)</option>
                      <option value={25000}>Rs 25,000 (Standard)</option>
                      <option value={50000}>Rs 50,000 (Merchant Test)</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                      Demo Tier
                    </label>
                    <select
                      value={accountTier}
                      onChange={(e) => setAccountTier(e.target.value as AccountTier)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-600"
                    >
                      <option value="student">Student</option>
                      <option value="standard">Standard</option>
                      <option value="merchant_demo">Merchant Demo</option>
                    </select>
                  </div>
                </div>
              </div>
            ) : (
              <div className="space-y-3">
                <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
                  Quick-fill a sample registration preset:
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  {DEMO_PERSONAS.map((persona) => (
                    <button
                      key={persona.id}
                      type="button"
                      onClick={() => applyPersona(persona.id)}
                      className="text-left p-3 rounded-xl border border-slate-200 dark:border-slate-800 hover:border-blue-500 dark:hover:border-blue-500 hover:bg-blue-50/40 dark:hover:bg-blue-950/30 transition-colors"
                    >
                      <div className="text-xs font-semibold text-slate-900 dark:text-white">
                        {persona.label}
                      </div>
                      <div className="text-xs text-slate-500 dark:text-slate-400 truncate mt-0.5">
                        {persona.displayName}
                      </div>
                      <div className="text-xs font-mono text-blue-600 dark:text-blue-400 mt-1 tabular-nums">
                        Rs {persona.walletBalance.toLocaleString('en-IN')}
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {error && (
              <div className="p-3.5 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900 text-xs text-rose-700 dark:text-rose-300">
                {error}
              </div>
            )}

            <button
              type="button"
              disabled={loading}
              onClick={handleGoogleSignIn}
              className="w-full py-3.5 px-5 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white text-sm font-semibold flex items-center justify-center gap-2.5 transition-colors"
            >
              {mode === 'register' ? (
                <UserPlus className="w-4 h-4" />
              ) : (
                <Smartphone className="w-4 h-4" />
              )}
              <span>
                {loading
                  ? 'Connecting to Firebase...'
                  : mode === 'register'
                  ? 'Create Demo Account with Google'
                  : 'Continue with Google'}
              </span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="pt-6 mt-6 border-t border-slate-100 dark:border-slate-800 flex items-start gap-3 text-xs text-slate-500 dark:text-slate-400">
            <ShieldCheck className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0 mt-0.5" />
            <p className="leading-relaxed">
              Educational college prototype disclaimer: SmartPay does not connect to real bank accounts, process real UPI payments, collect real OTPs, or store payment cards.
            </p>
          </div>
        </section>
      </main>
    </div>
  );
};

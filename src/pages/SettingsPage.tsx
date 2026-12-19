import React from 'react';
import { Bell, Lock, LogOut, Moon, RefreshCw, Save, Sun } from 'lucide-react';
import {
  formatCurrency,
  resetDemoAccount,
  updateProfileAndSettings,
} from '../lib/smartpayService';
import { BLUEPRINT_LIMITS, DEMO_PERSONAS, UserProfile } from '../types/smartpay';

interface Props {
  profile: UserProfile;
  onSignOut: () => void;
}

export const SettingsPage: React.FC<Props> = ({ profile, onSignOut }) => {
  const [dailyLimit, setDailyLimit] = React.useState(profile.dailyLimit);
  const [biometricLock, setBiometricLock] = React.useState(profile.biometricLock);
  const [notificationsEnabled, setNotificationsEnabled] = React.useState(
    profile.notificationsEnabled
  );
  const [darkMode, setDarkMode] = React.useState(profile.darkMode);
  const [saving, setSaving] = React.useState(false);
  const [resetting, setResetting] = React.useState(false);
  const [notice, setNotice] = React.useState('');

  React.useEffect(() => {
    setDailyLimit(profile.dailyLimit);
    setBiometricLock(profile.biometricLock);
    setNotificationsEnabled(profile.notificationsEnabled);
    setDarkMode(profile.darkMode);
  }, [profile]);

  const handleSave = async (nextDark = darkMode) => {
    setSaving(true);
    setNotice('');
    try {
      await updateProfileAndSettings(profile.uid, {
        displayName: profile.displayName,
        phone: profile.phone,
        smartPayId: profile.smartPayId,
        accountTier: profile.accountTier,
        dailyLimit,
        biometricLock,
        notificationsEnabled,
        darkMode: nextDark,
      });
      setNotice('Settings saved to Cloud Firestore.');
    } finally {
      setSaving(false);
    }
  };

  const handleToggleDark = () => {
    const next = !darkMode;
    setDarkMode(next);
    document.documentElement.classList.toggle('dark', next);
    void handleSave(next);
  };

  const handleResetDemo = async () => {
    setResetting(true);
    setNotice('');
    try {
      await resetDemoAccount(profile.uid, DEMO_PERSONAS[0]);
      setNotice('Demo wallet and sample transactions restored to default starter state.');
    } finally {
      setResetting(false);
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold font-display text-slate-900 dark:text-white">
          Settings
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
          Configure simulated spending limits, confirmation lock, appearance, and demo reset controls.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <section className="lg:col-span-7 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-6">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <label className="text-sm font-semibold text-slate-900 dark:text-white">
                Daily Simulated Spend Limit
              </label>
              <span className="text-sm font-bold text-blue-600 dark:text-blue-400 tabular-nums">
                {formatCurrency(dailyLimit)}
              </span>
            </div>
            <input
              type="range"
              min={BLUEPRINT_LIMITS.MIN_DAILY_LIMIT}
              max={BLUEPRINT_LIMITS.MAX_DAILY_LIMIT}
              step={500}
              value={dailyLimit}
              onChange={(e) => setDailyLimit(Number(e.target.value))}
              className="w-full accent-blue-600"
            />
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Any simulated debit above this threshold triggers a failed transaction demo message.
            </p>
          </div>

          <div className="divide-y divide-slate-100 dark:divide-slate-800 border-t border-b border-slate-100 dark:border-slate-800">
            <div className="py-4 flex items-center justify-between gap-4">
              <div className="flex items-start gap-3">
                <Lock className="w-5 h-5 text-blue-600 dark:text-blue-400 mt-0.5 shrink-0" />
                <div>
                  <div className="text-sm font-semibold text-slate-900 dark:text-white">
                    Simulated Confirmation Lock (Demo PIN)
                  </div>
                  <div className="text-xs text-slate-500 dark:text-slate-400">
                    Requires entering demo PIN 1234 before peer transfers.
                  </div>
                </div>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={biometricLock}
                onClick={() => setBiometricLock(!biometricLock)}
                className={`w-11 h-6 rounded-full transition-colors p-0.5 shrink-0 ${
                  biometricLock ? 'bg-blue-600' : 'bg-slate-300 dark:bg-slate-700'
                }`}
              >
                <span
                  className={`block w-5 h-5 rounded-full bg-white transition-transform ${
                    biometricLock ? 'translate-x-5' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>

            <div className="py-4 flex items-center justify-between gap-4">
              <div className="flex items-start gap-3">
                <Bell className="w-5 h-5 text-blue-600 dark:text-blue-400 mt-0.5 shrink-0" />
                <div>
                  <div className="text-sm font-semibold text-slate-900 dark:text-white">
                    In-App Receipt Popups
                  </div>
                  <div className="text-xs text-slate-500 dark:text-slate-400">
                    Show instant simulated confirmation receipts after payments.
                  </div>
                </div>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={notificationsEnabled}
                onClick={() => setNotificationsEnabled(!notificationsEnabled)}
                className={`w-11 h-6 rounded-full transition-colors p-0.5 shrink-0 ${
                  notificationsEnabled ? 'bg-blue-600' : 'bg-slate-300 dark:bg-slate-700'
                }`}
              >
                <span
                  className={`block w-5 h-5 rounded-full bg-white transition-transform ${
                    notificationsEnabled ? 'translate-x-5' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>

            <div className="py-4 flex items-center justify-between gap-4">
              <div className="flex items-start gap-3">
                {darkMode ? (
                  <Moon className="w-5 h-5 text-blue-400 mt-0.5 shrink-0" />
                ) : (
                  <Sun className="w-5 h-5 text-blue-600 mt-0.5 shrink-0" />
                )}
                <div>
                  <div className="text-sm font-semibold text-slate-900 dark:text-white">
                    Dark Appearance
                  </div>
                  <div className="text-xs text-slate-500 dark:text-slate-400">
                    Switch between light fintech white and deep slate dark mode.
                  </div>
                </div>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={darkMode}
                onClick={handleToggleDark}
                className={`w-11 h-6 rounded-full transition-colors p-0.5 shrink-0 ${
                  darkMode ? 'bg-blue-600' : 'bg-slate-300 dark:bg-slate-700'
                }`}
              >
                <span
                  className={`block w-5 h-5 rounded-full bg-white transition-transform ${
                    darkMode ? 'translate-x-5' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>
          </div>

          {notice && (
            <div className="p-3.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-900 text-xs text-emerald-700 dark:text-emerald-300">
              {notice}
            </div>
          )}

          <button
            type="button"
            disabled={saving}
            onClick={() => void handleSave()}
            className="px-5 py-3 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white text-sm font-semibold inline-flex items-center gap-2 transition-colors"
          >
            <Save className="w-4 h-4" />
            <span>{saving ? 'Saving...' : 'Save Preferences'}</span>
          </button>
        </section>

        <section className="lg:col-span-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-5 flex flex-col justify-between">
          <div className="space-y-4">
            <h2 className="text-base font-bold font-display text-slate-900 dark:text-white">
              Sandbox &amp; Account Controls
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
              Resetting clears your simulated Firestore transaction ledger and restores the default Rs 12,500 student starter wallet with fresh sample records.
            </p>
            <button
              type="button"
              disabled={resetting}
              onClick={handleResetDemo}
              className="w-full py-3 px-4 rounded-xl border border-slate-200 dark:border-slate-700 hover:border-blue-600 text-xs font-semibold inline-flex items-center justify-center gap-2 transition-colors"
            >
              <RefreshCw className={`w-4 h-4 ${resetting ? 'animate-spin' : ''}`} />
              <span>{resetting ? 'Resetting Demo Data...' : 'Reset Demo Wallet & Sample History'}</span>
            </button>
          </div>

          <div className="pt-6 border-t border-slate-100 dark:border-slate-800 space-y-3">
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Signed in as <span className="font-semibold text-slate-900 dark:text-white">{profile.email}</span>
            </p>
            <button
              type="button"
              onClick={onSignOut}
              className="w-full py-3 px-4 rounded-xl bg-rose-50 dark:bg-rose-950/40 hover:bg-rose-100 dark:hover:bg-rose-950/70 text-rose-700 dark:text-rose-300 text-xs font-semibold inline-flex items-center justify-center gap-2 transition-colors"
            >
              <LogOut className="w-4 h-4" />
              <span>Sign Out of SmartPay</span>
            </button>
          </div>
        </section>
      </div>
    </div>
  );
};

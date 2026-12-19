import React from 'react';
import { CheckCircle2, HelpCircle, Save, Settings, User } from 'lucide-react';
import {
  formatCurrency,
  sanitizeSmartPayId,
  updateProfileAndSettings,
} from '../lib/smartpayService';
import {
  AccountTier,
  BLUEPRINT_LIMITS,
  DEMO_AVATAR_IMAGE,
  PageId,
  UserProfile,
} from '../types/smartpay';

interface Props {
  profile: UserProfile;
  onNavigate?: (page: PageId) => void;
}

export const ProfilePage: React.FC<Props> = ({ profile, onNavigate }) => {
  const [displayName, setDisplayName] = React.useState(profile.displayName);
  const [phone, setPhone] = React.useState(profile.phone);
  const [smartPayId, setSmartPayId] = React.useState(profile.smartPayId);
  const [accountTier, setAccountTier] = React.useState<AccountTier>(profile.accountTier);
  const [saving, setSaving] = React.useState(false);
  const [statusMsg, setStatusMsg] = React.useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const [avatarErr, setAvatarErr] = React.useState(false);

  React.useEffect(() => {
    setDisplayName(profile.displayName);
    setPhone(profile.phone);
    setSmartPayId(profile.smartPayId);
    setAccountTier(profile.accountTier);
  }, [profile]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatusMsg(null);
    if (!displayName.trim()) {
      setStatusMsg({ type: 'err', text: 'Display name cannot be empty.' });
      return;
    }

    setSaving(true);
    try {
      const normalizedHandle = sanitizeSmartPayId(smartPayId);
      await updateProfileAndSettings(profile.uid, {
        displayName,
        phone,
        smartPayId: normalizedHandle,
        accountTier,
        dailyLimit: profile.dailyLimit,
        biometricLock: profile.biometricLock,
        notificationsEnabled: profile.notificationsEnabled,
        darkMode: profile.darkMode,
      });
      setSmartPayId(normalizedHandle);
      setStatusMsg({ type: 'ok', text: 'Profile updated in Cloud Firestore.' });
    } catch (err: unknown) {
      setStatusMsg({
        type: 'err',
        text: err instanceof Error ? err.message : 'Unable to save profile.',
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold font-display text-slate-900 dark:text-white">
          User Profile
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
          View and customize your simulated SmartPay identity stored in Cloud Firestore.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <section className="lg:col-span-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 flex flex-col items-center text-center space-y-4">
          {!avatarErr ? (
            <img
              src={DEMO_AVATAR_IMAGE}
              alt={profile.displayName}
              referrerPolicy="no-referrer"
              onError={() => setAvatarErr(true)}
              className="w-24 h-24 rounded-full object-cover border border-slate-200 dark:border-slate-700"
            />
          ) : (
            <div className="w-24 h-24 rounded-full bg-blue-600 text-white flex items-center justify-center">
              <User className="w-10 h-10" />
            </div>
          )}

          <div>
            <h2 className="text-lg font-bold font-display text-slate-900 dark:text-white">
              {profile.displayName}
            </h2>
            <p className="text-xs font-mono text-blue-600 dark:text-blue-400 mt-0.5">
              {profile.smartPayId}
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              {profile.email}
            </p>
          </div>

          <div className="w-full pt-4 border-t border-slate-100 dark:border-slate-800 space-y-2.5 text-xs">
            <div className="flex justify-between">
              <span className="text-slate-500">Demo Tier</span>
              <span className="font-semibold capitalize text-slate-900 dark:text-white">
                {profile.accountTier.replace('_', ' ')}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Simulated Balance</span>
              <span className="font-semibold tabular-nums text-slate-900 dark:text-white">
                {formatCurrency(profile.walletBalance)}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Member Since</span>
              <span className="tabular-nums text-slate-900 dark:text-white">
                {new Date(profile.createdAtMs).toLocaleDateString('en-IN')}
              </span>
            </div>
          </div>

          {onNavigate && (
            <div className="w-full pt-4 border-t border-slate-100 dark:border-slate-800 grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => onNavigate('settings')}
                className="px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 hover:border-blue-600 text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-colors"
              >
                <Settings className="w-3.5 h-3.5" />
                <span>Settings</span>
              </button>
              <button
                type="button"
                onClick={() => onNavigate('support')}
                className="px-3 py-2.5 rounded-xl bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 hover:bg-blue-100 text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-colors"
              >
                <HelpCircle className="w-3.5 h-3.5" />
                <span>AI FAQ</span>
              </button>
            </div>
          )}
        </section>

        <section className="lg:col-span-8 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6">
          <form onSubmit={handleSave} className="space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                  Display Name
                </label>
                <input
                  type="text"
                  maxLength={BLUEPRINT_LIMITS.MAX_NAME_LEN}
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm focus:outline-none focus:ring-2 focus:ring-blue-600"
                />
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
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm tabular-nums focus:outline-none focus:ring-2 focus:ring-blue-600"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                  SmartPay Handle
                </label>
                <input
                  type="text"
                  maxLength={BLUEPRINT_LIMITS.MAX_HANDLE_LEN}
                  value={smartPayId}
                  onChange={(e) => setSmartPayId(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 font-mono text-sm focus:outline-none focus:ring-2 focus:ring-blue-600"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                  Demo Account Tier
                </label>
                <select
                  value={accountTier}
                  onChange={(e) => setAccountTier(e.target.value as AccountTier)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm focus:outline-none focus:ring-2 focus:ring-blue-600"
                >
                  <option value="student">Student</option>
                  <option value="standard">Standard</option>
                  <option value="merchant_demo">Merchant Demo</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                Verified Google Account Email (Read-only)
              </label>
              <input
                type="email"
                readOnly
                value={profile.email}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-sm text-slate-500 cursor-not-allowed"
              />
            </div>

            {statusMsg && (
              <div
                className={`p-3.5 rounded-xl text-xs border flex items-center gap-2 ${
                  statusMsg.type === 'ok'
                    ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-900 text-emerald-700 dark:text-emerald-300'
                    : 'bg-rose-50 dark:bg-rose-950/40 border-rose-200 dark:border-rose-900 text-rose-700 dark:text-rose-300'
                }`}
              >
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>{statusMsg.text}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={saving}
              className="px-5 py-3 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white text-sm font-semibold inline-flex items-center gap-2 transition-colors"
            >
              <Save className="w-4 h-4" />
              <span>{saving ? 'Saving...' : 'Save Profile Changes'}</span>
            </button>
          </form>
        </section>
      </div>
    </div>
  );
};

import React from 'react';
import {
  ArrowDownLeft,
  ArrowUpRight,
  BookOpen,
  Gift,
  HelpCircle,
  Home,
  Landmark,
  LogOut,
  QrCode,
  Receipt,
  Settings,
  Smartphone,
  Tv,
  User,
  Wallet,
} from 'lucide-react';
import { formatCurrency } from '../lib/smartpayService';
import { DEMO_AVATAR_IMAGE, PageId, UserProfile } from '../types/smartpay';

interface Props {
  profile: UserProfile;
  activePage: PageId;
  onNavigate: (page: PageId) => void;
  onSignOut: () => void;
  children: React.ReactNode;
}

const SIDEBAR_ITEMS: Array<{
  id: PageId;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { id: 'dashboard', label: 'Home', icon: Home },
  { id: 'wallet', label: 'Demo Wallet', icon: Wallet },
  { id: 'scanner', label: 'Scan QR', icon: QrCode },
  { id: 'send', label: 'Send Money', icon: ArrowUpRight },
  { id: 'receive', label: 'Receive Money', icon: ArrowDownLeft },
  { id: 'bank_transfer', label: 'Bank Transfer (Sim)', icon: Landmark },
  { id: 'recharge', label: 'Mobile Recharge', icon: Smartphone },
  { id: 'dth', label: 'DTH Recharge', icon: Tv },
  { id: 'bills', label: 'Electricity & Water', icon: Receipt },
  { id: 'history', label: 'Passbook', icon: BookOpen },
  { id: 'offers', label: 'Offers', icon: Gift },
  { id: 'profile', label: 'Profile', icon: User },
  { id: 'settings', label: 'Settings', icon: Settings },
  { id: 'support', label: 'Help & AI FAQ', icon: HelpCircle },
];

export const SmartPayLogo: React.FC<{ className?: string }> = ({ className = '' }) => (
  <span className={`inline-flex items-center gap-2.5 whitespace-nowrap shrink-0 ${className}`}>
    <svg
      width="28"
      height="28"
      viewBox="0 0 28 28"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className="shrink-0"
    >
      <rect width="28" height="28" rx="8" fill="#FFFFFF" fillOpacity="0.16" />
      <rect x="0.75" y="0.75" width="26.5" height="26.5" rx="7.25" stroke="#FFFFFF" strokeOpacity="0.35" strokeWidth="1.5" />
      <path
        d="M15.8 6.5L9.5 15.1H14.1L12.2 21.5L18.5 12.9H13.9L15.8 6.5Z"
        fill="#FFFFFF"
      />
    </svg>
    <span className="text-lg font-extrabold font-display tracking-tight text-white">
      SmartPay
    </span>
  </span>
);

export const AppShell: React.FC<Props> = ({
  profile,
  activePage,
  onNavigate,
  onSignOut,
  children,
}) => {
  const [avatarFailed, setAvatarFailed] = React.useState(false);

  const activeTitle =
    SIDEBAR_ITEMS.find((i) => i.id === activePage)?.label ?? 'Home';

  const bottomTabs: Array<{
    id: PageId;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
  }> = [
    { id: 'dashboard', label: 'Home', icon: Home },
    { id: 'history', label: 'Passbook', icon: BookOpen },
    { id: 'offers', label: 'Offers', icon: Gift },
    { id: 'profile', label: 'Profile', icon: User },
  ];

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:w-64 lg:flex-col lg:fixed lg:inset-y-0 bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800 z-30">
        <div className="h-16 px-5 flex items-center justify-between bg-[#0046B8] dark:bg-slate-900 border-b border-blue-700/40 dark:border-slate-800">
          <button
            type="button"
            onClick={() => onNavigate('dashboard')}
            className="text-left focus:outline-none"
          >
            <SmartPayLogo />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
          {SIDEBAR_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activePage === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate(item.id)}
                className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors whitespace-nowrap ${
                  isActive
                    ? 'bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 font-semibold'
                    : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/70 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="p-4 border-t border-slate-100 dark:border-slate-800 space-y-3">
          <button
            type="button"
            onClick={() => onNavigate('profile')}
            className="w-full flex items-center gap-3 text-left p-2 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800/60 transition-colors"
          >
            {!avatarFailed ? (
              <img
                src={DEMO_AVATAR_IMAGE}
                alt={profile.displayName}
                referrerPolicy="no-referrer"
                onError={() => setAvatarFailed(true)}
                className="w-9 h-9 rounded-full object-cover shrink-0 border border-slate-200 dark:border-slate-700"
              />
            ) : (
              <div className="w-9 h-9 rounded-full bg-blue-600 text-white text-xs font-bold flex items-center justify-center shrink-0">
                {profile.displayName.slice(0, 2).toUpperCase()}
              </div>
            )}
            <div className="min-w-0">
              <div className="text-xs font-semibold text-slate-900 dark:text-white truncate">
                {profile.displayName}
              </div>
              <div className="text-xs font-mono text-slate-500 dark:text-slate-400 truncate">
                {profile.smartPayId}
              </div>
            </div>
          </button>

          <button
            type="button"
            onClick={onSignOut}
            className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Main Viewport */}
      <div className="flex-1 lg:pl-64 flex flex-col min-w-0">
        {/* Paytm-inspired Blue Header */}
        <header className="sticky top-0 z-20 h-14 lg:h-16 bg-[#0046B8] dark:bg-slate-900 text-white border-b border-blue-700/40 dark:border-slate-800 px-4 lg:px-8 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => onNavigate('dashboard')}
              className="lg:hidden focus:outline-none"
              aria-label="SmartPay Home"
            >
              <SmartPayLogo />
            </button>
            <span className="hidden lg:inline text-sm font-semibold text-white truncate">
              {activeTitle}
            </span>
            <span className="hidden md:inline text-xs text-blue-200/70" aria-hidden="true">
              /
            </span>
            <span className="hidden md:inline text-xs font-mono text-blue-100/90 truncate">
              {profile.smartPayId}
            </span>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => onNavigate('wallet')}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/15 hover:bg-white/25 text-xs font-semibold text-white tabular-nums whitespace-nowrap shrink-0 transition-colors"
            >
              <Wallet className="w-3.5 h-3.5" />
              <span>{formatCurrency(profile.walletBalance)}</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigate('scanner')}
              className="px-3.5 py-2 rounded-xl bg-white text-[#0046B8] hover:bg-blue-50 text-xs font-bold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors"
            >
              <QrCode className="w-3.5 h-3.5" />
              <span>Scan QR</span>
            </button>
          </div>
        </header>

        <main className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6 pb-24 lg:pb-10">
          {children}
        </main>

        <footer className="hidden lg:block border-t border-slate-200 dark:border-slate-800 px-8 py-4 text-xs text-slate-500 dark:text-slate-400">
          <div className="max-w-6xl mx-auto flex items-center justify-between gap-4">
            <span>
              SmartPay Educational Prototype · Simulated wallet, recharges, bank transfers &amp; Cloud Firestore passbook
            </span>
            <div className="flex items-center gap-5 whitespace-nowrap">
              <button
                type="button"
                onClick={() => onNavigate('settings')}
                className="hover:text-slate-900 dark:hover:text-white"
              >
                Settings
              </button>
              <button
                type="button"
                onClick={() => onNavigate('support')}
                className="text-blue-600 dark:text-blue-400 hover:underline"
              >
                Help &amp; AI FAQ
              </button>
            </div>
          </div>
        </footer>
      </div>

      {/* Mobile Fixed Bottom Navigation: Home, Passbook, Offers, Profile */}
      <nav
        aria-label="Mobile bottom navigation"
        className="lg:hidden fixed bottom-0 left-0 right-0 z-30 h-16 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-t border-slate-200 dark:border-slate-800 grid grid-cols-4 items-center"
      >
        {bottomTabs.map((tab) => {
          const Icon = tab.icon;
          const isActive =
            activePage === tab.id ||
            (tab.id === 'profile' && (activePage === 'settings' || activePage === 'support'));
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => onNavigate(tab.id)}
              className={`min-h-[48px] flex flex-col items-center justify-center gap-1 text-[11px] font-medium transition-colors ${
                isActive
                  ? 'text-[#0046B8] dark:text-blue-400 font-semibold'
                  : 'text-slate-500 dark:text-slate-400'
              }`}
            >
              <Icon className="w-5 h-5" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </nav>
    </div>
  );
};

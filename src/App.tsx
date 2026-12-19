import React from 'react';
import { onAuthStateChanged, signOut, User } from 'firebase/auth';
import { AppShell } from './components/AppShell';
import { AuthScreen } from './components/AuthScreen';
import { ErrorBoundary } from './components/ErrorBoundary';
import { TransactionReceiptModal } from './components/TransactionReceiptModal';
import { auth } from './lib/firebase';
import {
  ensureOrCreateUserProfile,
  subscribeBeneficiaries,
  subscribeTransactions,
  subscribeUserProfile,
} from './lib/smartpayService';
import { BankTransferPage } from './pages/BankTransferPage';
import { BillsPage } from './pages/BillsPage';
import { DashboardPage } from './pages/DashboardPage';
import { DthRechargePage } from './pages/DthRechargePage';
import { HistoryPage } from './pages/HistoryPage';
import { OffersPage } from './pages/OffersPage';
import { ProfilePage } from './pages/ProfilePage';
import { ReceiveMoneyPage } from './pages/ReceiveMoneyPage';
import { RechargePage } from './pages/RechargePage';
import { ScannerPage } from './pages/ScannerPage';
import { SendMoneyPage } from './pages/SendMoneyPage';
import { SettingsPage } from './pages/SettingsPage';
import { SupportPage } from './pages/SupportPage';
import { WalletPage } from './pages/WalletPage';
import {
  Beneficiary,
  PageId,
  TransactionRecord,
  UserProfile,
} from './types/smartpay';

function SmartPayApp() {
  const [authReady, setAuthReady] = React.useState(false);
  const [firebaseUser, setFirebaseUser] = React.useState<User | null>(null);
  const [profile, setProfile] = React.useState<UserProfile | null>(null);
  const [transactions, setTransactions] = React.useState<TransactionRecord[]>([]);
  const [beneficiaries, setBeneficiaries] = React.useState<Beneficiary[]>([]);
  const [activePage, setActivePage] = React.useState<PageId>('dashboard');
  const [selectedReceipt, setSelectedReceipt] = React.useState<TransactionRecord | null>(null);
  const [quickRecipient, setQuickRecipient] = React.useState<{
    name: string;
    handle: string;
    amount?: number;
  } | null>(null);
  const [bootError, setBootError] = React.useState('');

  React.useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setFirebaseUser(user);
      if (!user) {
        setProfile(null);
        setTransactions([]);
        setBeneficiaries([]);
        document.documentElement.classList.remove('dark');
        setAuthReady(true);
        return;
      }

      try {
        const ensured = await ensureOrCreateUserProfile(user);
        setProfile(ensured);
      } catch (err: unknown) {
        setBootError(err instanceof Error ? err.message : 'Unable to load SmartPay profile.');
      } finally {
        setAuthReady(true);
      }
    });
    return unsubscribe;
  }, []);

  const uid = firebaseUser?.uid;

  React.useEffect(() => {
    if (!authReady || !uid) return;

    const unsubProfile = subscribeUserProfile(uid, (next) => {
      if (next) {
        setProfile(next);
        document.documentElement.classList.toggle('dark', next.darkMode);
      }
    });
    const unsubTx = subscribeTransactions(uid, setTransactions);
    const unsubBen = subscribeBeneficiaries(uid, setBeneficiaries);

    return () => {
      unsubProfile();
      unsubTx();
      unsubBen();
    };
  }, [authReady, uid]);

  const handleSignOut = async () => {
    await signOut(auth);
    setActivePage('dashboard');
  };

  const handleTransactionResult = (tx: TransactionRecord) => {
    if (!profile || profile.notificationsEnabled) {
      setSelectedReceipt(tx);
    }
  };

  if (!authReady) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex items-center justify-center p-6">
        <div className="text-center space-y-2">
          <div className="text-xl font-extrabold font-display text-[#0046B8]">SmartPay</div>
          <div className="text-xs text-slate-500">Connecting to Firebase...</div>
        </div>
      </div>
    );
  }

  if (bootError) {
    throw new Error(bootError);
  }

  if (!firebaseUser || !profile) {
    return (
      <AuthScreen
        onAuthenticated={(createdProfile) => {
          setProfile(createdProfile);
          setActivePage('dashboard');
        }}
      />
    );
  }

  return (
    <AppShell
      profile={profile}
      activePage={activePage}
      onNavigate={setActivePage}
      onSignOut={handleSignOut}
    >
      {activePage === 'dashboard' && (
        <DashboardPage
          profile={profile}
          transactions={transactions}
          beneficiaries={beneficiaries}
          onNavigate={setActivePage}
          onQuickSend={(recipient) => {
            setQuickRecipient(recipient);
            setActivePage('send');
          }}
          onInspectTransaction={setSelectedReceipt}
        />
      )}

      {activePage === 'wallet' && (
        <WalletPage
          profile={profile}
          onTransactionResult={handleTransactionResult}
        />
      )}

      {activePage === 'send' && (
        <SendMoneyPage
          profile={profile}
          beneficiaries={beneficiaries}
          initialRecipient={quickRecipient}
          onClearInitial={() => setQuickRecipient(null)}
          onTransactionResult={handleTransactionResult}
        />
      )}

      {activePage === 'bank_transfer' && (
        <BankTransferPage
          profile={profile}
          onTransactionResult={handleTransactionResult}
        />
      )}

      {activePage === 'receive' && (
        <ReceiveMoneyPage
          profile={profile}
          onTransactionResult={handleTransactionResult}
        />
      )}

      {activePage === 'scanner' && (
        <ScannerPage
          profile={profile}
          onTransactionResult={handleTransactionResult}
        />
      )}

      {activePage === 'recharge' && (
        <RechargePage
          profile={profile}
          onTransactionResult={handleTransactionResult}
        />
      )}

      {activePage === 'dth' && (
        <DthRechargePage
          profile={profile}
          onTransactionResult={handleTransactionResult}
        />
      )}

      {activePage === 'bills' && (
        <BillsPage
          profile={profile}
          onTransactionResult={handleTransactionResult}
        />
      )}

      {activePage === 'history' && (
        <HistoryPage
          transactions={transactions}
          onInspectTransaction={setSelectedReceipt}
        />
      )}

      {activePage === 'offers' && (
        <OffersPage
          profile={profile}
          transactions={transactions}
          onNavigate={setActivePage}
          onTransactionResult={handleTransactionResult}
        />
      )}

      {activePage === 'profile' && (
        <ProfilePage profile={profile} onNavigate={setActivePage} />
      )}

      {activePage === 'settings' && (
        <SettingsPage profile={profile} onSignOut={handleSignOut} />
      )}

      {activePage === 'support' && <SupportPage profile={profile} />}

      <TransactionReceiptModal
        transaction={selectedReceipt}
        onClose={() => setSelectedReceipt(null)}
      />
    </AppShell>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <SmartPayApp />
    </ErrorBoundary>
  );
}

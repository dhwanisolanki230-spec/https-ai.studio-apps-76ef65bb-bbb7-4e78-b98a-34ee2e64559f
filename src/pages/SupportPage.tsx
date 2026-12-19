import React from 'react';
import {
  Bot,
  ChevronDown,
  Code2,
  Send,
  ShieldCheck,
  Smartphone,
} from 'lucide-react';
import { UserProfile } from '../types/smartpay';

interface Props {
  profile: UserProfile;
}

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
}

const STATIC_FAQS = [
  {
    q: 'Are SmartPay balances and transactions real money?',
    a: 'No. SmartPay is strictly an educational college prototype. All INR balances, QR payments, mobile recharges, and utility bills are simulated in Cloud Firestore with zero bank or UPI integration.',
  },
  {
    q: 'Why did my simulated transaction fail?',
    a: 'Simulated transactions fail if the transfer exceeds your demo wallet balance, exceeds your configured Daily Spend Limit in Settings, or if "Simulate gateway decline" is checked on Send Money.',
  },
  {
    q: 'What is the default PIN when Demo Confirmation Lock is enabled?',
    a: 'When Simulated Confirmation Lock is enabled in Settings, enter 1234 to authorize simulated transfers. No real OTPs or bank PINs are ever collected.',
  },
  {
    q: 'Where is the native Android (Kotlin + Jetpack Compose) implementation?',
    a: 'Switch to the "Android & Architecture" tab on this page to view the full Kotlin + Jetpack Compose project structure located in the /android directory of this repository.',
  },
];

const QUICK_PROMPTS = [
  'How do I test a failed transaction?',
  'Is SmartPay connected to real UPI?',
  'How do I reset my demo balance?',
  'Explain the Kotlin Jetpack Compose files.',
];

export const SupportPage: React.FC<Props> = ({ profile }) => {
  const [tab, setTab] = React.useState<'ai' | 'faqs' | 'architecture'>('ai');
  const [openFaq, setOpenFaq] = React.useState<number | null>(0);
  const [input, setInput] = React.useState('');
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState('');
  const [messages, setMessages] = React.useState<ChatMessage[]>([
    {
      id: 'welcome',
      role: 'assistant',
      text: `Hi ${profile.displayName}! Ask me anything about SmartPay's simulated wallet, QR scanner demo, utility bills, transaction IDs, or the Android Jetpack Compose codebase.`,
    },
  ]);

  const askAssistant = async (questionText: string) => {
    const trimmed = questionText.trim();
    if (!trimmed || loading) return;

    setError('');
    const userMsg: ChatMessage = {
      id: `u_${Date.now()}`,
      role: 'user',
      text: trimmed,
    };
    const nextHistory = [...messages, userMsg];
    setMessages(nextHistory);
    setInput('');
    setLoading(true);

    try {
      const response = await fetch('/api/faq/ask', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          question: trimmed,
          history: messages.slice(-6).map((m) => ({ role: m.role, text: m.text })),
          userContext: {
            smartPayId: profile.smartPayId,
            walletBalance: profile.walletBalance,
            dailyLimit: profile.dailyLimit,
            accountTier: profile.accountTier,
          },
        }),
      });
      const data = (await response.json()) as { answer?: string; error?: string };
      if (!response.ok || !data.answer) {
        throw new Error(data.error || 'Failed to get response from AI FAQ assistant.');
      }

      setMessages((prev) => [
        ...prev,
        {
          id: `a_${Date.now()}`,
          role: 'assistant',
          text: data.answer!,
        },
      ]);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Unable to reach AI FAQ assistant.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold font-display text-slate-900 dark:text-white">
            Help &amp; Support
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
            AI-powered FAQ assistant, prototype documentation, and Android Compose project map.
          </p>
        </div>

        <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-xl w-fit">
          <button
            type="button"
            onClick={() => setTab('ai')}
            className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
              tab === 'ai'
                ? 'bg-white dark:bg-slate-900 text-blue-600 dark:text-blue-400 shadow-sm'
                : 'text-slate-600 dark:text-slate-300'
            }`}
          >
            AI FAQ Assistant
          </button>
          <button
            type="button"
            onClick={() => setTab('faqs')}
            className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
              tab === 'faqs'
                ? 'bg-white dark:bg-slate-900 text-blue-600 dark:text-blue-400 shadow-sm'
                : 'text-slate-600 dark:text-slate-300'
            }`}
          >
            Common FAQs
          </button>
          <button
            type="button"
            onClick={() => setTab('architecture')}
            className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
              tab === 'architecture'
                ? 'bg-white dark:bg-slate-900 text-blue-600 dark:text-blue-400 shadow-sm'
                : 'text-slate-600 dark:text-slate-300'
            }`}
          >
            Android &amp; Docs
          </button>
        </div>
      </div>

      {tab === 'ai' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <section className="lg:col-span-8 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl flex flex-col h-[540px] overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-100 dark:border-slate-800 flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 flex items-center justify-center">
                <Bot className="w-5 h-5" />
              </div>
              <div>
                <div className="text-sm font-bold text-slate-900 dark:text-white">
                  SmartPay AI Support Assistant
                </div>
                <div className="text-xs text-slate-500 dark:text-slate-400">
                  Answers questions about simulated features and troubleshooting
                </div>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-6 space-y-4">
              {messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-relaxed whitespace-pre-wrap ${
                      msg.role === 'user'
                        ? 'bg-blue-600 text-white'
                        : 'bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-100'
                    }`}
                  >
                    {msg.text}
                  </div>
                </div>
              ))}
              {loading && (
                <div className="flex justify-start">
                  <div className="rounded-2xl px-4 py-3 text-xs bg-slate-100 dark:bg-slate-800 text-slate-500">
                    Thinking...
                  </div>
                </div>
              )}
            </div>

            {error && (
              <div className="mx-6 mb-2 p-3 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900 text-xs text-rose-700 dark:text-rose-300">
                {error}
              </div>
            )}

            <form
              onSubmit={(e) => {
                e.preventDefault();
                void askAssistant(input);
              }}
              className="p-4 border-t border-slate-100 dark:border-slate-800 flex items-center gap-3"
            >
              <input
                type="text"
                maxLength={500}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask a question about SmartPay..."
                className="flex-1 px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-sm focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
              <button
                type="submit"
                disabled={loading || !input.trim()}
                className="px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors"
              >
                <Send className="w-4 h-4" />
                <span>Ask</span>
              </button>
            </form>
          </section>

          <aside className="lg:col-span-4 space-y-4">
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-3">
              <h2 className="text-sm font-bold font-display text-slate-900 dark:text-white">
                Suggested Questions
              </h2>
              <div className="space-y-2">
                {QUICK_PROMPTS.map((q) => (
                  <button
                    key={q}
                    type="button"
                    disabled={loading}
                    onClick={() => void askAssistant(q)}
                    className="w-full text-left p-3 rounded-xl border border-slate-200 dark:border-slate-800 hover:border-blue-500 text-xs text-slate-700 dark:text-slate-300 transition-colors"
                  >
                    {q}
                  </button>
                ))}
              </div>
            </div>

            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-2">
              <div className="flex items-center gap-2 text-xs font-semibold text-slate-900 dark:text-white">
                <ShieldCheck className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                <span>Educational Prototype Notice</span>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                SmartPay never connects to real banking rails, UPI servers, or payment cards. All ledger updates occur strictly inside your demo Firestore database.
              </p>
            </div>
          </aside>
        </div>
      )}

      {tab === 'faqs' && (
        <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl divide-y divide-slate-100 dark:divide-slate-800">
          {STATIC_FAQS.map((item, idx) => {
            const isOpen = openFaq === idx;
            return (
              <div key={item.q} className="p-5">
                <button
                  type="button"
                  onClick={() => setOpenFaq(isOpen ? null : idx)}
                  className="w-full flex items-center justify-between gap-4 text-left"
                >
                  <span className="text-sm font-semibold text-slate-900 dark:text-white">
                    {item.q}
                  </span>
                  <ChevronDown
                    className={`w-4 h-4 text-slate-400 shrink-0 transition-transform ${
                      isOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>
                {isOpen && (
                  <p className="text-sm text-slate-600 dark:text-slate-300 mt-3 leading-relaxed">
                    {item.a}
                  </p>
                )}
              </div>
            );
          })}
        </section>
      )}

      {tab === 'architecture' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-4">
            <div className="flex items-center gap-2.5">
              <Code2 className="w-5 h-5 text-blue-600 dark:text-blue-400" />
              <h2 className="text-base font-bold font-display text-slate-900 dark:text-white">
                Web + Backend Structure
              </h2>
            </div>
            <pre className="p-4 rounded-xl bg-slate-950 text-slate-100 text-xs font-mono overflow-x-auto leading-relaxed">
{`server.ts                # Express + Gemini Interactions FAQ API
firebase-blueprint.json  # Firestore schema & size/regex rules
firestore.rules          # Hardened security rules (deployed)
src/
  lib/firebase.ts        # Auth & Firestore initialization
  lib/smartpayService.ts # Atomic wallet & ledger mutations
  components/            # AuthScreen, AppShell, ReceiptModal
  pages/                 # Dashboard, Wallet, Send, Receive,
                         # Scanner, Recharge, Bills, History,
                         # Profile, Settings, Support`}
            </pre>
          </section>

          <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-4">
            <div className="flex items-center gap-2.5">
              <Smartphone className="w-5 h-5 text-blue-600 dark:text-blue-400" />
              <h2 className="text-base font-bold font-display text-slate-900 dark:text-white">
                Native Android (Kotlin + Jetpack Compose)
              </h2>
            </div>
            <pre className="p-4 rounded-xl bg-slate-950 text-slate-100 text-xs font-mono overflow-x-auto leading-relaxed">
{`android/
  build.gradle.kts
  app/build.gradle.kts   # Compose Material 3, Firebase Auth/Firestore
  app/src/main/java/com/smartpay/app/
    MainActivity.kt      # Compose Navigation across 12 screens
    model/Models.kt      # UserProfile & Transaction models
    data/FirebaseRepo.kt # Auth, Firestore & simulated batch writes
    ui/theme/Theme.kt    # Modern blue & white Material 3 palette
    ui/screens/          # Auth, Dashboard, Wallet, Send, Receive,
                         # Scanner, Recharge, Bills, History,
                         # Profile, Settings, Support`}
            </pre>
          </section>
        </div>
      )}
    </div>
  );
};

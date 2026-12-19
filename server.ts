import 'dotenv/config';
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = 3000;

app.use(express.json({ limit: '1mb' }));

const SYSTEM_INSTRUCTION = `You are SmartPay Support Assistant, a helpful, concise FAQ assistant for SmartPay — an educational college prototype of a Paytm-inspired digital payment application.

CRITICAL CONTEXT & BOUNDARIES:
- SmartPay is strictly an educational simulation built with React + TypeScript, Kotlin + Jetpack Compose, Firebase Authentication, and Cloud Firestore.
- NO real bank accounts, NO real UPI rails, NO real OTPs, NO card storage, and NO actual money transfers take place. All balances (INR), transaction IDs (e.g., SP-XXXXXX), QR codes, mobile recharges, and electricity/water bill payments are simulated.
- Features available in the app:
  1. Login & Registration (Google Sign-In + Demo Account Creation)
  2. Home Dashboard (Wallet summary, quick actions, recent activity, spending insights)
  3. Demo Wallet Balance (View simulated balance, add simulated top-up funds, reset demo wallet)
  4. Send Money (Peer-to-peer simulated transfer with unique TX IDs, success/failure simulation)
  5. Receive Money (Personal SmartPay QR code generator and copyable handle)
  6. QR Code Scanner Demo (Camera or sample merchant QR scan simulation to auto-fill payments)
  7. Mobile Recharge (Simulated prepaid plans for major demo carriers)
  8. Electricity & Water Bill Payments (Simulated utility consumer number lookup and bill settlement)
  9. Transaction History (Searchable, filterable ledger stored in Cloud Firestore)
  10. User Profile (SmartPay ID, demo account tier, profile editing)
  11. Settings (Daily spending limit, simulated biometric confirmation lock, alerts, light/dark mode, demo data reset)
  12. Help & Support (Interactive FAQs, AI FAQ Assistant, Android Kotlin Compose code explorer)

RESPONSE STYLE:
- Answer clearly in 2–5 short sentences or concise bullet points.
- Never claim simulated transactions are real money or real UPI payments.
- If asked why a simulated transaction failed, explain common simulation reasons (insufficient simulated wallet balance, exceeding the user's configured daily spending limit, or choosing "Simulate Failure" in testing mode).`;

function getAiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY_MISSING');
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
  });
}

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', service: 'smartpay-api' });
});

interface FaqTurn {
  role: 'user' | 'assistant';
  text: string;
}

app.post('/api/faq/ask', async (req, res) => {
  try {
    const body = req.body as {
      question?: unknown;
      history?: unknown;
      userContext?: {
        smartPayId?: string;
        walletBalance?: number;
        dailyLimit?: number;
        accountTier?: string;
      };
    };

    if (typeof body.question !== 'string' || body.question.trim().length === 0) {
      res.status(400).json({ error: 'Please enter a valid question.' });
      return;
    }

    const question = body.question.trim().slice(0, 600);
    const history: FaqTurn[] = Array.isArray(body.history)
      ? body.history
          .filter(
            (item): item is FaqTurn =>
              Boolean(item) &&
              typeof item === 'object' &&
              (item.role === 'user' || item.role === 'assistant') &&
              typeof item.text === 'string'
          )
          .slice(-6)
      : [];

    const contextSummary = body.userContext
      ? `Current user demo context: SmartPay ID=${body.userContext.smartPayId ?? 'demo@smartpay'}, Tier=${body.userContext.accountTier ?? 'student'}, Simulated Balance=INR ${body.userContext.walletBalance ?? 0}, Daily Limit=INR ${body.userContext.dailyLimit ?? 25000}.`
      : '';

    const transcript = history
      .map((turn) => `${turn.role === 'user' ? 'User' : 'Assistant'}: ${turn.text.slice(0, 400)}`)
      .join('\n');

    const promptInput = [
      contextSummary,
      transcript ? `Recent conversation:\n${transcript}` : '',
      `User question: ${question}`,
    ]
      .filter(Boolean)
      .join('\n\n');

    const ai = getAiClient();
    const interaction = await ai.interactions.create({
      model: 'gemini-4-hydrogen',
      input: promptInput,
      system_instruction: SYSTEM_INSTRUCTION,
      generation_config: {
        thinking_level: 'low',
      },
      store: false,
    });

    const answer = interaction.output_text?.trim();
    if (!answer) {
      res.status(502).json({
        error: 'The AI assistant returned an empty response. Please try asking again.',
      });
      return;
    }

    res.json({ answer });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : String(error);
    console.error('FAQ assistant error:', message);

    if (message === 'GEMINI_API_KEY_MISSING') {
      res.status(503).json({
        error: 'Gemini API key is not configured in Settings > Secrets.',
      });
      return;
    }
    if (message.includes('403') || message.includes('PERMISSION_DENIED') || message.includes('API_KEY_INVALID')) {
      res.status(403).json({
        error: 'Gemini API key permission error. Please verify your API key in Settings > Secrets.',
      });
      return;
    }
    if (message.includes('429') || message.includes('RESOURCE_EXHAUSTED')) {
      res.status(429).json({
        error: 'AI request quota temporarily reached. Please wait a moment and try again.',
      });
      return;
    }

    res.status(500).json({
      error: 'Unable to reach the AI FAQ assistant right now. Please try again shortly.',
    });
  }
});

async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`SmartPay server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();

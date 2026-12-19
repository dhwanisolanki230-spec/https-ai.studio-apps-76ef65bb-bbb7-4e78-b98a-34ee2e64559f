import React from 'react';
import { Camera, CameraOff, CheckCircle2, QrCode, ScanLine } from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import { executeSimulatedPayment, formatCurrency } from '../lib/smartpayService';
import { QR_STANDEE_IMAGE, TransactionRecord, UserProfile } from '../types/smartpay';

interface Props {
  profile: UserProfile;
  onTransactionResult: (tx: TransactionRecord) => void;
}

interface ScannedPayload {
  name: string;
  handle: string;
  amount: number;
  note: string;
}

const SAMPLE_MERCHANTS = [
  {
    id: 'qr_cafe',
    name: 'Campus Coffee Bar',
    handle: 'coffee.campus@smartpay',
    amount: 145,
    note: 'Iced Latte & Bagel',
    payload: 'smartpay://pay?pa=coffee.campus@smartpay&pn=Campus%20Coffee%20Bar&am=145',
  },
  {
    id: 'qr_books',
    name: 'University Book Depot',
    handle: 'books.depot@smartpay',
    amount: 420,
    note: 'Lab Manual & Notebook',
    payload: 'smartpay://pay?pa=books.depot@smartpay&pn=University%20Book%20Depot&am=420',
  },
  {
    id: 'qr_transit',
    name: 'Metro Transit Pass',
    handle: 'metro.demo@smartpay',
    amount: 200,
    note: 'Daily Student Pass',
    payload: 'smartpay://pay?pa=metro.demo@smartpay&pn=Metro%20Transit%20Pass&am=200',
  },
];

export const ScannerPage: React.FC<Props> = ({ profile, onTransactionResult }) => {
  const videoRef = React.useRef<HTMLVideoElement>(null);
  const streamRef = React.useRef<MediaStream | null>(null);
  const [cameraActive, setCameraActive] = React.useState(false);
  const [cameraStatus, setCameraStatus] = React.useState(
    'Camera inactive. Start camera preview or tap any sample merchant QR standee below.'
  );
  const [rawInput, setRawInput] = React.useState(SAMPLE_MERCHANTS[0].payload);
  const [scanned, setScanned] = React.useState<ScannedPayload>({
    name: SAMPLE_MERCHANTS[0].name,
    handle: SAMPLE_MERCHANTS[0].handle,
    amount: SAMPLE_MERCHANTS[0].amount,
    note: SAMPLE_MERCHANTS[0].note,
  });
  const [standeeErr, setStandeeErr] = React.useState(false);
  const [paying, setPaying] = React.useState(false);

  const stopCamera = React.useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    setCameraActive(false);
  }, []);

  React.useEffect(() => {
    return () => {
      stopCamera();
    };
  }, [stopCamera]);

  const startCamera = async () => {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setCameraStatus('Browser camera API unavailable here. Use the interactive merchant QR simulator below.');
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment' },
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
      setCameraActive(true);
      setCameraStatus('Live camera demo active. Point at a QR or tap "Capture Demo Scan" to simulate decoding.');
    } catch {
      setCameraActive(false);
      setCameraStatus(
        'Camera permission declined or unavailable on this device. Tap a sample QR code below to simulate scanning.'
      );
    }
  };

  const parseQrString = (uri: string) => {
    setRawInput(uri);
    try {
      const normalized = uri.replace('smartpay://pay', 'https://smartpay.demo/pay');
      const url = new URL(normalized);
      const pa = url.searchParams.get('pa') || 'merchant.demo@smartpay';
      const pn = url.searchParams.get('pn') || 'Scanned Merchant';
      const am = Number(url.searchParams.get('am') || '150');
      setScanned({
        name: pn,
        handle: pa,
        amount: Number.isFinite(am) && am > 0 ? am : 150,
        note: 'QR code scan payment',
      });
    } catch {
      setScanned({
        name: 'Custom QR Merchant',
        handle: uri.slice(0, 40) || 'custom.qr@smartpay',
        amount: 150,
        note: 'Decoded QR payload',
      });
    }
  };

  const handleConfirmQrPay = async () => {
    if (scanned.amount <= 0) return;
    setPaying(true);
    try {
      const res = await executeSimulatedPayment({
        profile,
        type: 'qr_pay',
        direction: 'debit',
        amount: scanned.amount,
        counterpartyName: scanned.name,
        counterpartyHandle: scanned.handle,
        category: 'QR Payment',
        note: scanned.note,
      });
      onTransactionResult(res.transaction);
    } finally {
      setPaying(false);
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold font-display text-slate-900 dark:text-white">
          QR Code Scanner Demo
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
          Preview live camera framing or decode sample merchant QR standees to simulate contactless checkout.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Camera & Scanner Viewfinder */}
        <section className="lg:col-span-6 bg-slate-950 text-white rounded-3xl p-6 flex flex-col justify-between space-y-5">
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-2 text-sm font-semibold">
              <ScanLine className="w-4 h-4 text-blue-400" />
              <span>Scanner Viewfinder</span>
            </div>
            <button
              type="button"
              onClick={cameraActive ? stopCamera : startCamera}
              className="px-3.5 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors"
            >
              {cameraActive ? <CameraOff className="w-3.5 h-3.5" /> : <Camera className="w-3.5 h-3.5" />}
              <span>{cameraActive ? 'Stop Camera' : 'Start Camera Demo'}</span>
            </button>
          </div>

          <div className="relative rounded-2xl overflow-hidden bg-slate-900 border border-slate-800 aspect-[4/3] flex items-center justify-center">
            <video
              ref={videoRef}
              autoPlay
              playsInline
              muted
              className={`w-full h-full object-cover ${cameraActive ? 'block' : 'hidden'}`}
            />
            {!cameraActive && !standeeErr && (
              <img
                src={QR_STANDEE_IMAGE}
                alt="Sample blue and white contactless QR payment standee"
                referrerPolicy="no-referrer"
                onError={() => setStandeeErr(true)}
                className="w-full h-full object-cover opacity-80"
              />
            )}
            {!cameraActive && standeeErr && (
              <QrCode className="w-16 h-16 text-blue-400" />
            )}

            {/* Viewfinder Frame Overlay */}
            <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
              <div className="w-44 h-44 rounded-2xl border-2 border-blue-400/90 shadow-lg" />
            </div>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2">
            <p className="text-xs text-slate-300 leading-relaxed">{cameraStatus}</p>
            <button
              type="button"
              onClick={() => {
                const pick =
                  SAMPLE_MERCHANTS[Math.floor(Math.random() * SAMPLE_MERCHANTS.length)];
                parseQrString(pick.payload);
              }}
              className="px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-semibold whitespace-nowrap shrink-0 transition-colors"
            >
              Capture Demo Scan
            </button>
          </div>
        </section>

        {/* Decoded Checkout & Sample QR Cards */}
        <section className="lg:col-span-6 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 space-y-6 flex flex-col justify-between">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold font-display text-slate-900 dark:text-white">
                Sample Merchant QR Codes
              </h2>
              <span className="text-xs text-slate-500 dark:text-slate-400">Tap to scan</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {SAMPLE_MERCHANTS.map((m) => {
                const selected = scanned.handle === m.handle;
                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => parseQrString(m.payload)}
                    className={`p-3 rounded-2xl border text-left flex flex-col items-center gap-2 transition-colors ${
                      selected
                        ? 'border-blue-600 bg-blue-50/60 dark:bg-blue-950/40'
                        : 'border-slate-200 dark:border-slate-800 hover:border-blue-400'
                    }`}
                  >
                    <div className="p-2 bg-white rounded-xl border border-slate-100">
                      <QRCodeSVG value={m.payload} size={68} />
                    </div>
                    <div className="text-center">
                      <div className="text-xs font-semibold text-slate-900 dark:text-white">
                        {m.name}
                      </div>
                      <div className="text-xs font-mono text-blue-600 dark:text-blue-400 tabular-nums">
                        Rs {m.amount}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                Decoded QR URI Payload
              </label>
              <input
                type="text"
                value={rawInput}
                onChange={(e) => parseQrString(e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs font-mono focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
            </div>

            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 space-y-3">
              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-500 dark:text-slate-400">Merchant</span>
                <span className="font-semibold text-slate-900 dark:text-white">{scanned.name}</span>
              </div>
              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-500 dark:text-slate-400">SmartPay ID</span>
                <span className="font-mono text-slate-700 dark:text-slate-300">{scanned.handle}</span>
              </div>
              <div className="flex items-center justify-between gap-4">
                <span className="text-xs text-slate-500 dark:text-slate-400">Amount (INR)</span>
                <input
                  type="number"
                  min={1}
                  max={100000}
                  value={scanned.amount}
                  onChange={(e) =>
                    setScanned((prev) => ({ ...prev, amount: Number(e.target.value) || 0 }))
                  }
                  className="w-32 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-right text-sm font-bold tabular-nums focus:outline-none focus:ring-2 focus:ring-blue-600"
                />
              </div>
            </div>
          </div>

          <button
            type="button"
            disabled={paying || scanned.amount <= 0}
            onClick={handleConfirmQrPay}
            className="w-full py-3.5 px-5 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white text-sm font-semibold flex items-center justify-center gap-2 transition-colors"
          >
            <CheckCircle2 className="w-4 h-4" />
            <span>
              {paying
                ? 'Processing QR Simulation...'
                : `Pay ${formatCurrency(scanned.amount)} via QR`}
            </span>
          </button>
        </section>
      </div>
    </div>
  );
};

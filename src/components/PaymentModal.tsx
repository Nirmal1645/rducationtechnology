import React, { useState } from 'react';
import { CheckCircle2, CreditCard, Lock, ShieldCheck, Smartphone, Wallet, X } from 'lucide-react';
import { PaymentModel } from '../types/EduTech';

interface PaymentModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  subtitle: string;
  expertPrice: number;
  durationLabel: string;
  platformFee: number;
  totalAmount: number;
  paymentModel: PaymentModel;
  onConfirmPayment: (methodLabel: string) => void;
}

export const PaymentModal: React.FC<PaymentModalProps> = ({
  isOpen,
  onClose,
  title,
  subtitle,
  expertPrice,
  durationLabel,
  platformFee,
  totalAmount,
  onConfirmPayment
}) => {
  const [channel, setChannel] = useState<'upi' | 'card' | 'wallet'>('upi');
  const [processing, setProcessing] = useState(false);

  if (!isOpen) return null;

  const handlePay = () => {
    setProcessing(true);
    setTimeout(() => {
      setProcessing(false);
      const label =
        channel === 'upi'
          ? 'UPI (GPay/PhonePe) • Razorpay Demo'
          : channel === 'card'
          ? 'Visa/RuPay Card • Razorpay Demo'
          : 'EduTech Wallet • Demo';
      onConfirmPayment(label);
    }, 900);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-slate-900/55 p-0 backdrop-blur-xs sm:items-center sm:p-4">
      <div className="animate-slide-up w-full max-w-md rounded-t-3xl bg-white p-6 shadow-2xl sm:rounded-3xl">
        <div className="flex items-start justify-between">
          <div>
            <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-0.5 text-[11px] font-bold text-amber-800 border border-amber-200">
              Demo Payment Gateway • Razorpay Ready
            </span>
            <h3 className="mt-2 font-display text-lg font-extrabold text-slate-900">{title}</h3>
            <p className="text-xs text-slate-500">{subtitle}</p>
          </div>
          <button
            onClick={onClose}
            className="rounded-full p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Fee Breakdown */}
        <div className="mt-4 space-y-2 rounded-2xl border border-slate-200 bg-slate-50 p-4 text-sm">
          <div className="flex justify-between text-slate-600">
            <span>Consultation Fee ({durationLabel})</span>
            <span className="font-semibold text-slate-900">₹{expertPrice}</span>
          </div>
          <div className="flex justify-between text-slate-600">
            <span>Platform & Verification Fee (10%)</span>
            <span className="font-semibold text-slate-900">₹{platformFee}</span>
          </div>
          <div className="flex justify-between border-t border-slate-200 pt-2 text-base font-extrabold text-blue-950">
            <span>Total Payable</span>
            <span>₹{totalAmount}</span>
          </div>
        </div>

        {/* Payment Method Selector */}
        <div className="mt-4">
          <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
            Select Demo Payment Method
          </p>
          <div className="mt-2 grid grid-cols-3 gap-2">
            {[
              { id: 'upi' as const, label: 'UPI / QR', icon: <Smartphone className="h-4 w-4" /> },
              { id: 'card' as const, label: 'Card', icon: <CreditCard className="h-4 w-4" /> },
              { id: 'wallet' as const, label: 'Wallet', icon: <Wallet className="h-4 w-4" /> }
            ].map((item) => (
              <button
                key={item.id}
                onClick={() => setChannel(item.id)}
                className={`flex flex-col items-center gap-1 rounded-xl border p-3 text-xs font-semibold transition ${
                  channel === item.id
                    ? 'border-blue-800 bg-blue-50 text-blue-900 ring-1 ring-blue-800'
                    : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                }`}
              >
                {item.icon}
                {item.label}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-4 flex items-center gap-2 rounded-xl bg-emerald-50 px-3 py-2 text-xs text-emerald-800">
          <ShieldCheck className="h-4 w-4 shrink-0 text-emerald-600" />
          <span>100% refundable if the expert does not accept your request.</span>
        </div>

        <button
          onClick={handlePay}
          disabled={processing}
          className="mt-5 flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-blue-900 to-purple-700 py-3.5 text-sm font-bold text-white shadow-lg shadow-blue-900/20 hover:opacity-95 disabled:opacity-70 transition"
        >
          {processing ? (
            <span>Authorizing Demo Payment...</span>
          ) : (
            <>
              <Lock className="h-4 w-4" />
              <span>Pay ₹{totalAmount} & Send Request</span>
              <CheckCircle2 className="h-4 w-4" />
            </>
          )}
        </button>
      </div>
    </div>
  );
};

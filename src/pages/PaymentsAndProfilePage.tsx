import React, { useState } from 'react';
import { Award, CheckCircle2, CreditCard, MapPin, RefreshCw, ShieldCheck, Sparkles, User } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { PaymentModal } from '../components/PaymentModal';
import { StudentProfile } from '../types/EduTech';

export const PaymentsPage: React.FC = () => {
  const { currentUser, students, payments, upgradeSubscription } = useApp();
  const student = students.find((s) => s.id === currentUser?.id) ?? students[0];

  const [checkoutPlan, setCheckoutPlan] = useState<{
    plan: StudentProfile['subscriptionPlan'];
    price: number;
    desc: string;
  } | null>(null);

  const plans: {
    name: StudentProfile['subscriptionPlan'];
    price: number;
    period: string;
    badge: string;
    features: string[];
    accent: string;
  }[] = [
    {
      name: 'Pay-As-You-Go',
      price: 0,
      period: 'Per consultation',
      badge: 'Flexible',
      features: ['Per-minute rates starting ₹14/min', 'Fixed 30-min deep dive sessions', 'Zero monthly commitment'],
      accent: 'border-slate-200 bg-white'
    },
    {
      name: 'EduTech Plus (Monthly)',
      price: 499,
      period: '/ month',
      badge: 'Most Popular',
      features: ['25% off all per-minute expert sessions', 'Unlimited Gemini AI Doubt SOS scans', 'Priority ~60s expert matching'],
      accent: 'border-blue-800 bg-blue-50/40 ring-1 ring-blue-800'
    },
    {
      name: 'Premium Academic Mentorship',
      price: 2499,
      period: '/ month',
      badge: '1-on-1 Mentor',
      features: ['Dedicated PhD / IIT academic mentor', '4 scheduled 45-min video reviews/mo', 'Personalized exam & research roadmap'],
      accent: 'border-purple-700 bg-purple-50/40 ring-1 ring-purple-700'
    }
  ];

  return (
    <div className="mx-auto max-w-5xl px-4 pb-24 pt-6 sm:px-6 md:pb-12">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h1 className="font-display text-2xl font-extrabold text-slate-900">
            Plans & Payment History
          </h1>
          <p className="text-xs text-slate-500">
            Transparent INR (₹) pricing • Demo Checkout ready for Razorpay integration
          </p>
        </div>
        <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-800 border border-emerald-200">
          Active Plan: {student.subscriptionPlan}
        </span>
      </div>

      {/* Subscription Cards */}
      <div className="mt-6 grid gap-4 md:grid-cols-3">
        {plans.map((p) => {
          const isCurrent = student.subscriptionPlan === p.name;
          return (
            <div key={p.name} className={`flex flex-col justify-between rounded-3xl border p-5 shadow-xs ${p.accent}`}>
              <div>
                <div className="flex items-center justify-between">
                  <span className="rounded-full bg-slate-900 px-2.5 py-0.5 text-[10px] font-bold text-white">
                    {p.badge}
                  </span>
                  {isCurrent && (
                    <span className="flex items-center gap-1 text-xs font-bold text-emerald-700">
                      <CheckCircle2 className="h-4 w-4" /> Current
                    </span>
                  )}
                </div>
                <h2 className="mt-3 font-display text-lg font-extrabold text-slate-900">{p.name}</h2>
                <div className="mt-2 flex items-baseline gap-1">
                  <span className="font-display text-3xl font-extrabold text-blue-950">
                    ₹{p.price}
                  </span>
                  <span className="text-xs text-slate-500">{p.period}</span>
                </div>
                <ul className="mt-4 space-y-2 text-xs text-slate-700">
                  {p.features.map((f) => (
                    <li key={f} className="flex items-start gap-2">
                      <Sparkles className="mt-0.5 h-3.5 w-3.5 shrink-0 text-purple-600" />
                      <span>{f}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <button
                disabled={isCurrent || p.price === 0}
                onClick={() =>
                  setCheckoutPlan({
                    plan: p.name,
                    price: p.price,
                    desc: `${p.name} Monthly Subscription`
                  })
                }
                className={`mt-5 w-full rounded-xl py-2.5 text-xs font-bold transition ${
                  isCurrent
                    ? 'bg-emerald-100 text-emerald-800 cursor-default'
                    : p.price === 0
                    ? 'bg-slate-100 text-slate-500 cursor-default'
                    : 'bg-blue-900 text-white hover:bg-blue-800'
                }`}
              >
                {isCurrent ? 'Active Plan' : p.price === 0 ? 'Default Tier' : `Upgrade for ₹${p.price}`}
              </button>
            </div>
          );
        })}
      </div>

      {/* Transaction History */}
      <div className="mt-8 rounded-3xl border border-slate-200 bg-white p-5 shadow-xs">
        <h3 className="flex items-center gap-2 font-display text-base font-extrabold text-slate-900">
          <CreditCard className="h-4 w-4 text-blue-800" />
          Recent Transactions (INR)
        </h3>
        <div className="mt-3 divide-y divide-slate-100">
          {payments.map((pay) => (
            <div key={pay.id} className="flex flex-wrap items-center justify-between gap-2 py-3 text-xs">
              <div>
                <p className="font-bold text-slate-900">{pay.description}</p>
                <p className="text-slate-500">
                  {pay.orderId} • {pay.method} • {new Date(pay.createdAt).toLocaleDateString()}
                </p>
              </div>
              <div className="text-right">
                <p className="font-display text-sm font-extrabold text-slate-900">₹{pay.amountInr}</p>
                <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-bold uppercase text-emerald-700">
                  {pay.status}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {checkoutPlan && (
        <PaymentModal
          isOpen={true}
          onClose={() => setCheckoutPlan(null)}
          title={checkoutPlan.plan}
          subtitle={checkoutPlan.desc}
          expertPrice={checkoutPlan.price}
          durationLabel="30 days access"
          platformFee={Math.round(checkoutPlan.price * 0.05)}
          totalAmount={checkoutPlan.price + Math.round(checkoutPlan.price * 0.05)}
          paymentModel="subscription"
          onConfirmPayment={(methodLabel) => {
            upgradeSubscription(
              checkoutPlan.plan,
              checkoutPlan.price + Math.round(checkoutPlan.price * 0.05),
              methodLabel
            );
            setCheckoutPlan(null);
          }}
        />
      )}
    </div>
  );
};

export const StudentProfilePage: React.FC = () => {
  const { currentUser, students, studentLocation, resetDemoData, setActiveScreen } = useApp();
  const stu = students.find((s) => s.id === currentUser?.id) ?? students[0];

  return (
    <div className="mx-auto max-w-2xl px-4 pb-24 pt-6 sm:px-6 md:pb-12">
      <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex items-center gap-4">
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-900 to-purple-700 text-white">
            <User className="h-8 w-8" />
          </div>
          <div>
            <h1 className="font-display text-xl font-extrabold text-slate-900">{stu.name}</h1>
            <p className="text-xs text-slate-500">{stu.email} • {stu.phone}</p>
            <span className="mt-1 inline-flex items-center gap-1 rounded-full bg-blue-50 px-2.5 py-0.5 text-[11px] font-bold text-blue-900">
              <Award className="h-3 w-3" /> {stu.grade}
            </span>
          </div>
        </div>

        <div className="mt-6 grid gap-3 sm:grid-cols-2">
          <div className="rounded-2xl bg-slate-50 p-3.5 text-xs">
            <p className="font-bold text-slate-500 uppercase">Discovery Location</p>
            <p className="mt-1 flex items-center gap-1 font-semibold text-slate-900">
              <MapPin className="h-3.5 w-3.5 text-emerald-600" />
              {studentLocation.area}
            </p>
          </div>
          <div className="rounded-2xl bg-slate-50 p-3.5 text-xs">
            <p className="font-bold text-slate-500 uppercase">Active Membership</p>
            <p className="mt-1 flex items-center gap-1 font-semibold text-purple-800">
              <ShieldCheck className="h-3.5 w-3.5" />
              {stu.subscriptionPlan}
            </p>
          </div>
        </div>

        <div className="mt-6 flex flex-wrap gap-2">
          <button
            onClick={() => setActiveScreen('payments')}
            className="rounded-xl bg-blue-900 px-4 py-2.5 text-xs font-bold text-white hover:bg-blue-800"
          >
            Manage Subscription
          </button>
          <button
            onClick={resetDemoData}
            className="flex items-center gap-1.5 rounded-xl border border-slate-200 px-4 py-2.5 text-xs font-bold text-slate-700 hover:bg-slate-50"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Reset Demo Data
          </button>
        </div>
      </div>
    </div>
  );
};

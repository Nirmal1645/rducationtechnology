import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  BadgeCheck,
  CheckCircle2,
  List,
  Map as MapIcon,
  MapPin,
  MessageSquare,
  Phone,
  Sparkles,
  UserCheck,
  Video
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { SUBJECT_CATEGORIES } from '../data/seedData';
import { rankExperts } from '../services/matchingEngine';
import { ConnectionMethod, Expert, PaymentModel, SubjectCategory } from '../types/EduTech';
import { InteractiveMap } from '../components/InteractiveMap';
import { ExpertCard } from '../components/ExpertCard';
import { ExpertProfileModal } from '../components/ExpertProfileModal';
import { PaymentModal } from '../components/PaymentModal';

export const FindExpertFlow: React.FC = () => {
  const {
    experts,
    students,
    currentUser,
    consultations,
    activeConsultationId,
    studentLocation,
    setStudentLocation,
    preselectedSubject,
    preselectedExpertId,
    setActiveScreen,
    setActiveConsultationId,
    toggleFavorite,
    createConsultation,
    updateConsultationStatus,
    switchDemoRole
  } = useApp();

  const [step, setStep] = useState<1 | 2 | 3>(preselectedExpertId ? 2 : 1);
  const [subject, setSubject] = useState<SubjectCategory>(preselectedSubject || 'Mathematics');
  const [topic, setTopic] = useState('Calculus & Integration');
  const [description, setDescription] = useState(
    'Need help solving a definite integration problem using substitution and boundary properties.'
  );
  const [method, setMethod] = useState<ConnectionMethod>('video');
  const [viewMode, setViewMode] = useState<'map' | 'list'>('map');

  // Step 2 filters
  const [onlyOnline, setOnlyOnline] = useState(false);
  const [maxPrice, setMaxPrice] = useState(50);

  // Selected expert & payment modal
  const [selectedExpert, setSelectedExpert] = useState<Expert | null>(
    experts.find((e) => e.id === preselectedExpertId) ?? null
  );
  const [profileExpert, setProfileExpert] = useState<Expert | null>(null);
  const [paymentModalExpert, setPaymentModalExpert] = useState<Expert | null>(null);
  const [paymentModel, setPaymentModel] = useState<PaymentModel>('per-minute');
  const [durationMinutes, setDurationMinutes] = useState<number>(15);

  // Matching status tracking
  const [matchingPhase, setMatchingPhase] = useState<'searching' | 'reviewing' | 'accepted'>('searching');

  const studentProfile = students.find((s) => s.id === currentUser?.id) ?? students[0];
  const favorites = studentProfile?.favorites ?? [];

  const rankedExperts = useMemo(() => {
    return rankExperts({
      experts,
      subject,
      topic,
      method,
      studentLocation,
      onlyVerified: true
    }).filter((e) => {
      if (onlyOnline && e.availability !== 'online') return false;
      if (e.pricePerMin > maxPrice) return false;
      return true;
    });
  }, [experts, subject, topic, method, studentLocation, onlyOnline, maxPrice]);

  const activeConsultation = consultations.find((c) => c.id === activeConsultationId) ?? null;

  // Rapido-like matching progression & sync with Expert acceptance
  useEffect(() => {
    if (step !== 3 || !activeConsultation) return;

    if (activeConsultation.status === 'accepted' || activeConsultation.status === 'active') {
      setMatchingPhase('accepted');
      return;
    }

    setMatchingPhase('searching');
    const t1 = setTimeout(() => setMatchingPhase('reviewing'), 1400);
    const t2 = setTimeout(() => {
      updateConsultationStatus(activeConsultation.id, 'accepted');
      setMatchingPhase('accepted');
    }, 3400);

    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, [step, activeConsultation?.id, activeConsultation?.status]);

  const calcPricing = (exp: Expert) => {
    const expertPrice =
      paymentModel === 'fixed' ? exp.fixedSessionPrice : exp.pricePerMin * durationMinutes;
    const platformFee = Math.round(expertPrice * 0.1);
    return {
      expertPrice,
      platformFee,
      totalAmount: expertPrice + platformFee
    };
  };

  const handleConfirmBooking = (methodLabel: string) => {
    if (!paymentModalExpert) return;
    const { expertPrice, platformFee, totalAmount } = calcPricing(paymentModalExpert);
    createConsultation({
      expertId: paymentModalExpert.id,
      subject,
      topic,
      description,
      method,
      paymentModel,
      durationMinutes: paymentModel === 'fixed' ? 30 : durationMinutes,
      expertAmount: expertPrice,
      platformFee,
      totalAmount,
      paymentMethodLabel: methodLabel
    });
    setSelectedExpert(paymentModalExpert);
    setPaymentModalExpert(null);
    setStep(3);
  };

  return (
    <div className="mx-auto max-w-6xl px-4 pb-24 pt-5 sm:px-6 md:pb-12">
      {/* Top Progress Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <button
            onClick={() => {
              if (step === 2) setStep(1);
              else setActiveScreen('student-home');
            }}
            className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
          >
            <ArrowLeft className="h-4 w-4" />
          </button>
          <div>
            <h1 className="font-display text-xl font-extrabold text-slate-900">
              Find an Academic Expert
            </h1>
            <p className="text-xs text-slate-500">
              {step === 1
                ? 'Step 1 of 3 • Describe your doubt & preferred mode'
                : step === 2
                ? 'Step 2 of 3 • Select a nearby verified expert'
                : 'Step 3 of 3 • Live matching & confirmation'}
            </p>
          </div>
        </div>

        {/* Step Indicator Pills */}
        <div className="flex items-center gap-1.5">
          {[1, 2, 3].map((s) => (
            <span
              key={s}
              className={`h-2 rounded-full transition-all ${
                step === s
                  ? 'w-8 bg-blue-900'
                  : step > s
                  ? 'w-4 bg-emerald-500'
                  : 'w-4 bg-slate-200'
              }`}
            />
          ))}
        </div>
      </div>

      {/* STEP 1: Doubt Details & Method */}
      {step === 1 && (
        <div className="animate-slide-up mx-auto mt-6 max-w-2xl rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="space-y-5">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-500">
                1. Select Subject
              </label>
              <div className="mt-2 flex flex-wrap gap-2">
                {SUBJECT_CATEGORIES.map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => setSubject(s)}
                    className={`rounded-xl border px-3 py-1.5 text-xs font-bold transition ${
                      subject === s
                        ? 'border-blue-900 bg-blue-900 text-white shadow-xs'
                        : 'border-slate-200 bg-slate-50 text-slate-700 hover:border-blue-300'
                    }`}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-500">
                2. Specific Topic
              </label>
              <input
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                placeholder="e.g. Eigenvalues, Organic SN1 vs SN2, Dynamic Programming..."
                className="mt-1.5 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm font-medium focus:border-blue-700 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-500">
                3. Describe Your Doubt
              </label>
              <textarea
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Briefly explain where you are stuck..."
                className="mt-1.5 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-blue-700 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-500">
                4. Preferred Connection Method
              </label>
              <div className="mt-2 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                {[
                  { id: 'video' as const, label: 'Video Call', icon: <Video className="h-4 w-4" />, sub: 'Face-to-face + Board' },
                  { id: 'audio' as const, label: 'Audio Call', icon: <Phone className="h-4 w-4" />, sub: 'Low bandwidth' },
                  { id: 'chat' as const, label: 'Live Chat', icon: <MessageSquare className="h-4 w-4" />, sub: 'Text + Images' },
                  { id: 'in-person' as const, label: 'In-Person', icon: <MapPin className="h-4 w-4" />, sub: 'Nearby campus/hub' }
                ].map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setMethod(m.id)}
                    className={`flex flex-col items-start rounded-2xl border p-3 text-left transition ${
                      method === m.id
                        ? 'border-blue-900 bg-blue-50 text-blue-950 ring-1 ring-blue-900'
                        : 'border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    <div className={method === m.id ? 'text-blue-900' : 'text-slate-500'}>
                      {m.icon}
                    </div>
                    <p className="mt-1.5 text-xs font-bold">{m.label}</p>
                    <p className="text-[10px] text-slate-500">{m.sub}</p>
                  </button>
                ))}
              </div>
            </div>

            <button
              onClick={() => setStep(2)}
              className="flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-blue-900 to-purple-700 py-3.5 text-sm font-bold text-white shadow-lg shadow-blue-900/20 hover:opacity-95 transition"
            >
              <Sparkles className="h-4 w-4" />
              <span>Discover Nearby {subject} Experts</span>
            </button>
          </div>
        </div>
      )}

      {/* STEP 2: Map & List Expert Discovery */}
      {step === 2 && (
        <div className="animate-slide-up mt-5 space-y-4">
          {/* Context Banner + View Toggle */}
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-blue-100 bg-blue-50/70 p-3.5">
            <div className="min-w-0">
              <p className="text-xs font-bold text-blue-950">
                {subject} • {topic || 'General Doubt'} ({method.toUpperCase()})
              </p>
              <p className="truncate text-[11px] text-slate-600">{description}</p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <label className="flex items-center gap-1.5 rounded-xl bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 border border-slate-200">
                <input
                  type="checkbox"
                  checked={onlyOnline}
                  onChange={(e) => setOnlyOnline(e.target.checked)}
                  className="accent-emerald-600"
                />
                Online only
              </label>

              <div className="flex items-center gap-1.5 rounded-xl bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 border border-slate-200">
                <span>Max ₹{maxPrice}/m</span>
                <input
                  type="range"
                  min={15}
                  max={50}
                  value={maxPrice}
                  onChange={(e) => setMaxPrice(Number(e.target.value))}
                  className="w-16 accent-blue-900"
                />
              </div>

              <div className="flex rounded-xl border border-slate-200 bg-white p-0.5">
                <button
                  onClick={() => setViewMode('map')}
                  className={`flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-bold ${
                    viewMode === 'map' ? 'bg-blue-900 text-white' : 'text-slate-600'
                  }`}
                >
                  <MapIcon className="h-3.5 w-3.5" />
                  Map
                </button>
                <button
                  onClick={() => setViewMode('list')}
                  className={`flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-bold ${
                    viewMode === 'list' ? 'bg-blue-900 text-white' : 'text-slate-600'
                  }`}
                >
                  <List className="h-3.5 w-3.5" />
                  List ({rankedExperts.length})
                </button>
              </div>
            </div>
          </div>

          {viewMode === 'map' && (
            <InteractiveMap
              experts={rankedExperts}
              studentLocation={studentLocation}
              onUpdateLocation={setStudentLocation}
              selectedExpertId={selectedExpert?.id ?? null}
              onSelectExpert={(exp) => setSelectedExpert(exp)}
              onBookExpert={(exp) => setPaymentModalExpert(exp)}
            />
          )}

          {/* Expert Cards Grid */}
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {rankedExperts.map((exp) => (
              <ExpertCard
                key={exp.id}
                expert={exp}
                showMatchBadge
                isFavorite={favorites.includes(exp.id)}
                onToggleFavorite={toggleFavorite}
                onSelectProfile={setProfileExpert}
                onBookExpert={(e) => setPaymentModalExpert(e)}
              />
            ))}
          </div>
        </div>
      )}

      {/* STEP 3: Rapido-Style Animated Matching & Confirmation */}
      {step === 3 && activeConsultation && (
        <div className="animate-slide-up mx-auto mt-8 max-w-lg">
          {matchingPhase !== 'accepted' ? (
            <div className="rounded-3xl border border-slate-200 bg-white p-8 text-center shadow-xl">
              <div className="relative mx-auto flex h-36 w-36 items-center justify-center">
                <span className="animate-radar absolute h-32 w-32 rounded-full bg-blue-500/20" />
                <span className="animate-radar-delayed absolute h-32 w-32 rounded-full bg-purple-500/20" />
                <img
                  src={activeConsultation.expertAvatar}
                  alt={activeConsultation.expertName}
                  className="relative z-10 h-20 w-20 rounded-3xl object-cover ring-4 ring-white shadow-lg"
                />
              </div>

              <span className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-purple-50 px-3 py-1 text-xs font-bold text-purple-700">
                <Sparkles className="h-3.5 w-3.5 animate-pulse" />
                {matchingPhase === 'searching'
                  ? 'Sending instant request...'
                  : 'Expert reviewing your doubt...'}
              </span>

              <h2 className="mt-3 font-display text-xl font-extrabold text-slate-900">
                Finding the best academic expert for your doubt...
              </h2>
              <p className="mt-1.5 text-sm text-slate-500">
                Connecting with <span className="font-bold text-slate-800">{activeConsultation.expertName}</span> ({activeConsultation.expertQualification})
              </p>

              <div className="mt-5 rounded-2xl bg-slate-50 p-3.5 text-left text-xs text-slate-600">
                <p>
                  <span className="font-bold text-slate-800">Topic:</span> {activeConsultation.topic}
                </p>
                <p className="mt-1">
                  <span className="font-bold text-slate-800">Mode:</span>{' '}
                  <span className="uppercase font-semibold text-blue-800">{activeConsultation.method}</span> • Paid ₹{activeConsultation.totalAmount} (Escrow Demo)
                </p>
              </div>

              <div className="mt-5 flex flex-wrap justify-center gap-2">
                <button
                  onClick={() => {
                    updateConsultationStatus(activeConsultation.id, 'accepted');
                    setMatchingPhase('accepted');
                  }}
                  className="rounded-xl bg-emerald-600 px-4 py-2 text-xs font-bold text-white hover:bg-emerald-700"
                >
                  Accept Immediately (Demo)
                </button>
                <button
                  onClick={() => switchDemoRole('expert')}
                  className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                >
                  Switch to Expert View to Accept
                </button>
              </div>
            </div>
          ) : (
            <div className="animate-slide-up rounded-3xl border border-emerald-200 bg-white p-7 text-center shadow-xl">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-700">
                <CheckCircle2 className="h-9 w-9" />
              </div>

              <span className="mt-3 inline-flex items-center gap-1 rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700">
                <UserCheck className="h-3.5 w-3.5" />
                Request Accepted!
              </span>

              <h2 className="mt-2 font-display text-2xl font-extrabold text-slate-900">
                You&apos;re Matched with {activeConsultation.expertName}
              </h2>
              <p className="mt-1 text-xs text-slate-500">
                Your live {activeConsultation.method} consultation room is ready.
              </p>

              <div className="mt-5 flex items-center gap-3 rounded-2xl border border-slate-200 bg-slate-50 p-3.5 text-left">
                <img
                  src={activeConsultation.expertAvatar}
                  alt={activeConsultation.expertName}
                  className="h-14 w-14 rounded-2xl object-cover"
                />
                <div>
                  <div className="flex items-center gap-1">
                    <p className="font-display text-sm font-bold text-slate-900">
                      {activeConsultation.expertName}
                    </p>
                    <BadgeCheck className="h-4 w-4 text-blue-700" />
                  </div>
                  <p className="text-xs font-medium text-purple-700">
                    {activeConsultation.expertQualification}
                  </p>
                  <p className="text-[11px] text-slate-500">
                    Topic: {activeConsultation.topic}
                  </p>
                </div>
              </div>

              <button
                onClick={() => {
                  updateConsultationStatus(activeConsultation.id, 'active');
                  setActiveScreen('consultation-room');
                }}
                className="mt-6 flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-blue-900 to-emerald-600 py-3.5 text-sm font-bold text-white shadow-lg hover:opacity-95 transition"
              >
                <Video className="h-4 w-4" />
                <span>Start Live Consultation</span>
              </button>
            </div>
          )}
        </div>
      )}

      {/* Booking Configuration & Razorpay Demo Checkout Modal */}
      {paymentModalExpert && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-slate-900/50 p-0 backdrop-blur-xs sm:items-center sm:p-4">
          <div className="animate-slide-up w-full max-w-md rounded-t-3xl bg-white p-6 shadow-2xl sm:rounded-3xl">
            <h3 className="font-display text-lg font-extrabold text-slate-900">
              Choose Consultation Plan
            </h3>
            <p className="text-xs text-slate-500">
              Booking {paymentModalExpert.name} for {topic || subject}
            </p>

            <div className="mt-4 grid grid-cols-2 gap-2.5">
              <button
                onClick={() => setPaymentModel('per-minute')}
                className={`rounded-2xl border p-3 text-left transition ${
                  paymentModel === 'per-minute'
                    ? 'border-blue-900 bg-blue-50 ring-1 ring-blue-900'
                    : 'border-slate-200'
                }`}
              >
                <p className="text-xs font-bold text-blue-950">Per-Minute</p>
                <p className="font-display text-lg font-extrabold text-slate-900">
                  ₹{paymentModalExpert.pricePerMin}/min
                </p>
                <p className="text-[11px] text-slate-500">Pay for exact time</p>
              </button>

              <button
                onClick={() => setPaymentModel('fixed')}
                className={`rounded-2xl border p-3 text-left transition ${
                  paymentModel === 'fixed'
                    ? 'border-purple-700 bg-purple-50 ring-1 ring-purple-700'
                    : 'border-slate-200'
                }`}
              >
                <p className="text-xs font-bold text-purple-800">Fixed Session</p>
                <p className="font-display text-lg font-extrabold text-slate-900">
                  ₹{paymentModalExpert.fixedSessionPrice}
                </p>
                <p className="text-[11px] text-slate-500">30 mins full deep-dive</p>
              </button>
            </div>

            {paymentModel === 'per-minute' && (
              <div className="mt-3">
                <label className="text-xs font-semibold text-slate-700">
                  Estimated Session Duration: {durationMinutes} mins
                </label>
                <div className="mt-1.5 flex gap-2">
                  {[10, 15, 20, 30].map((m) => (
                    <button
                      key={m}
                      onClick={() => setDurationMinutes(m)}
                      className={`flex-1 rounded-xl border py-1.5 text-xs font-bold ${
                        durationMinutes === m
                          ? 'border-blue-900 bg-blue-900 text-white'
                          : 'border-slate-200 text-slate-700'
                      }`}
                    >
                      {m}m
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div className="mt-4">
              <PaymentModal
                isOpen={true}
                onClose={() => setPaymentModalExpert(null)}
                title={`Confirm ${paymentModalExpert.name}`}
                subtitle={`${subject} • ${method.toUpperCase()} Consultation`}
                expertPrice={calcPricing(paymentModalExpert).expertPrice}
                durationLabel={paymentModel === 'fixed' ? '30 min fixed' : `${durationMinutes} mins`}
                platformFee={calcPricing(paymentModalExpert).platformFee}
                totalAmount={calcPricing(paymentModalExpert).totalAmount}
                paymentModel={paymentModel}
                onConfirmPayment={handleConfirmBooking}
              />
            </div>
          </div>
        </div>
      )}

      <ExpertProfileModal
        expert={profileExpert}
        isFavorite={profileExpert ? favorites.includes(profileExpert.id) : false}
        onToggleFavorite={toggleFavorite}
        onClose={() => setProfileExpert(null)}
        onBook={(exp) => setPaymentModalExpert(exp)}
      />
    </div>
  );
};

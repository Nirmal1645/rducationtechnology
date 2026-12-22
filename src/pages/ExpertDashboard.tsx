import React from 'react';
import {
  AlertCircle,
  BadgeCheck,
  Check,
  Clock,
  IndianRupee,
  MessageSquare,
  Plus,
  Star,
  TrendingUp,
  Users,
  Video,
  X
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { AvailabilityStatus } from '../types/EduTech';

export const ExpertDashboard: React.FC = () => {
  const {
    currentUser,
    experts,
    consultations,
    toggleExpertAvailability,
    updateConsultationStatus,
    setActiveConsultationId,
    setActiveScreen,
    simulateIncomingExpertRequest,
    showToast
  } = useApp();

  const expert = experts.find((e) => e.id === currentUser?.id) ?? experts[0];

  const myConsultations = consultations.filter((c) => c.expertId === expert.id);
  const incomingRequests = myConsultations.filter((c) => c.status === 'pending');
  const activeSessions = myConsultations.filter(
    (c) => c.status === 'accepted' || c.status === 'active' || c.status === 'upcoming'
  );
  const pastSessions = myConsultations.filter((c) => c.status === 'completed');

  const weeklyEarnings = [
    { day: 'Mon', amt: 1450 },
    { day: 'Tue', amt: 2100 },
    { day: 'Wed', amt: 1750 },
    { day: 'Thu', amt: 2680 },
    { day: 'Fri', amt: 3120 },
    { day: 'Sat', amt: 3890 },
    { day: 'Sun', amt: 2400 }
  ];
  const maxBar = Math.max(...weeklyEarnings.map((d) => d.amt));

  return (
    <div className="mx-auto max-w-7xl px-4 pb-16 pt-6 sm:px-6">
      {/* Verification Status Banner */}
      {expert.verificationStatus !== 'Verified' && (
        <div
          className={`mb-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border p-4 ${
            expert.verificationStatus === 'Pending Verification'
              ? 'border-amber-200 bg-amber-50 text-amber-900'
              : 'border-rose-200 bg-rose-50 text-rose-900'
          }`}
        >
          <div className="flex items-center gap-2.5 text-xs">
            <AlertCircle className="h-5 w-5 shrink-0" />
            <div>
              <p className="font-bold">Status: {expert.verificationStatus}</p>
              <p>
                {expert.verificationStatus === 'Pending Verification'
                  ? 'Your qualification documents are under administrator review. Your Verified badge will appear once approved.'
                  : `Application rejected: ${expert.verificationNote || 'Please re-upload valid credentials.'}`}
              </p>
            </div>
          </div>
          <button
            onClick={() => setActiveScreen('expert-onboarding')}
            className="rounded-xl bg-white px-3 py-1.5 text-xs font-bold shadow-2xs border border-amber-300"
          >
            Update Documents
          </button>
        </div>
      )}

      {/* Profile Overview & Availability Toggle */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-slate-200 bg-white p-5 shadow-xs">
        <div className="flex items-center gap-4">
          <img
            src={expert.avatar}
            alt={expert.name}
            className="h-16 w-16 rounded-2xl object-cover ring-2 ring-blue-100"
          />
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="font-display text-xl font-extrabold text-slate-900">
                {expert.name}
              </h1>
              {expert.verificationStatus === 'Verified' ? (
                <span className="inline-flex items-center gap-1 rounded-full bg-blue-50 px-2.5 py-0.5 text-xs font-bold text-blue-800 border border-blue-200">
                  <BadgeCheck className="h-3.5 w-3.5 text-blue-700" />
                  Verified Expert
                </span>
              ) : (
                <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-bold text-amber-800">
                  {expert.verificationStatus}
                </span>
              )}
            </div>
            <p className="text-xs font-semibold text-purple-700">
              {expert.qualification} • {expert.institution}
            </p>
            <p className="text-xs text-slate-500">
              ₹{expert.pricePerMin}/min • {expert.specializations.join(', ')}
            </p>
          </div>
        </div>

        {/* Online / Busy / Offline Toggle */}
        <div className="flex flex-col items-start gap-2 sm:items-end">
          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
            Consultation Availability
          </span>
          <div className="flex rounded-2xl border border-slate-200 bg-slate-50 p-1">
            {(['online', 'busy', 'offline'] as AvailabilityStatus[]).map((status) => (
              <button
                key={status}
                onClick={() => toggleExpertAvailability(expert.id, status)}
                className={`rounded-xl px-3.5 py-1.5 text-xs font-bold capitalize transition ${
                  expert.availability === status
                    ? status === 'online'
                      ? 'bg-emerald-600 text-white shadow-xs'
                      : status === 'busy'
                      ? 'bg-amber-500 text-white shadow-xs'
                      : 'bg-slate-700 text-white shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {status}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="mt-5 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
            <span>Total Earnings</span>
            <IndianRupee className="h-4 w-4 text-emerald-600" />
          </div>
          <p className="mt-2 font-display text-2xl font-extrabold text-slate-900">
            ₹{expert.totalEarnings.toLocaleString('en-IN')}
          </p>
          <p className="mt-0.5 text-[11px] font-semibold text-emerald-600">+18% this month</p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
            <span>Completed Sessions</span>
            <Users className="h-4 w-4 text-blue-700" />
          </div>
          <p className="mt-2 font-display text-2xl font-extrabold text-slate-900">
            {expert.completedSessions}
          </p>
          <p className="mt-0.5 text-[11px] text-slate-500">Across {expert.specializations.length} subjects</p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
            <span>Student Rating</span>
            <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
          </div>
          <p className="mt-2 font-display text-2xl font-extrabold text-slate-900">
            {expert.rating > 0 ? expert.rating.toFixed(1) : 'New'}
          </p>
          <p className="mt-0.5 text-[11px] text-slate-500">{expert.reviewCount} verified reviews</p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
            <span>Avg Response</span>
            <Clock className="h-4 w-4 text-purple-700" />
          </div>
          <p className="mt-2 font-display text-2xl font-extrabold text-slate-900">
            ~{expert.responseTimeMins} mins
          </p>
          <p className="mt-0.5 text-[11px] text-purple-700 font-semibold">Top 5% Fast Responder</p>
        </div>
      </div>

      {/* Main Grid: Requests + Active Sessions + Earnings Chart */}
      <div className="mt-6 grid gap-6 lg:grid-cols-12">
        {/* Incoming Requests & Current Sessions */}
        <div className="space-y-6 lg:col-span-7">
          <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-xs">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-display text-lg font-extrabold text-slate-900">
                Incoming Consultation Requests ({incomingRequests.length})
              </h2>
              <button
                onClick={() => simulateIncomingExpertRequest(expert.id)}
                className="inline-flex items-center gap-1 rounded-xl bg-purple-50 px-3 py-1.5 text-xs font-bold text-purple-800 border border-purple-200 hover:bg-purple-100"
              >
                <Plus className="h-3.5 w-3.5" />
                Simulate New Request
              </button>
            </div>

            {incomingRequests.length === 0 ? (
              <p className="mt-4 rounded-2xl bg-slate-50 p-4 text-center text-xs text-slate-500">
                No pending requests right now. Toggle Online or click &ldquo;Simulate New Request&rdquo; to test.
              </p>
            ) : (
              <div className="mt-4 space-y-3">
                {incomingRequests.map((req) => (
                  <div
                    key={req.id}
                    className="rounded-2xl border border-blue-100 bg-blue-50/40 p-4"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-display text-sm font-extrabold text-slate-900">
                            {req.studentName}
                          </span>
                          <span className="rounded-full bg-purple-100 px-2 py-0.5 text-[10px] font-bold uppercase text-purple-800">
                            {req.method}
                          </span>
                        </div>
                        <p className="mt-0.5 text-xs font-bold text-blue-900">
                          {req.subject} • {req.topic}
                        </p>
                        <p className="mt-1 text-xs text-slate-600">{req.description}</p>
                        <p className="mt-1.5 text-[11px] font-semibold text-emerald-700">
                          Est. Payout: ₹{req.expertAmount} ({req.durationMinutes} mins)
                        </p>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => {
                            updateConsultationStatus(req.id, 'rejected');
                            showToast('Request declined.');
                          }}
                          className="flex items-center gap-1 rounded-xl border border-rose-200 bg-white px-3 py-2 text-xs font-bold text-rose-600 hover:bg-rose-50"
                        >
                          <X className="h-3.5 w-3.5" />
                          Reject
                        </button>
                        <button
                          onClick={() => {
                            updateConsultationStatus(req.id, 'active');
                            setActiveConsultationId(req.id);
                            showToast('Request accepted! Opening session room...');
                          }}
                          className="flex items-center gap-1 rounded-xl bg-emerald-600 px-3.5 py-2 text-xs font-bold text-white hover:bg-emerald-700"
                        >
                          <Check className="h-3.5 w-3.5" />
                          Accept
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* Current Active Sessions */}
          <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-xs">
            <h2 className="font-display text-lg font-extrabold text-slate-900">
              Current & Accepted Sessions ({activeSessions.length})
            </h2>
            {activeSessions.length === 0 ? (
              <p className="mt-3 text-xs text-slate-500">
                Accept an incoming request above to start a live session.
              </p>
            ) : (
              <div className="mt-3 space-y-2.5">
                {activeSessions.map((sess) => (
                  <div
                    key={sess.id}
                    className="flex items-center justify-between rounded-2xl border border-emerald-200 bg-emerald-50/50 p-3.5"
                  >
                    <div>
                      <p className="font-display text-sm font-bold text-slate-900">
                        {sess.studentName} — {sess.topic}
                      </p>
                      <p className="text-xs text-slate-600">
                        {sess.subject} • <span className="uppercase">{sess.method}</span> • ₹{sess.expertAmount}
                      </p>
                    </div>
                    <button
                      onClick={() => {
                        setActiveConsultationId(sess.id);
                        setActiveScreen('consultation-room');
                      }}
                      className="flex items-center gap-1.5 rounded-xl bg-blue-900 px-3.5 py-2 text-xs font-bold text-white hover:bg-blue-800"
                    >
                      <Video className="h-3.5 w-3.5" />
                      Join Room
                    </button>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>

        {/* Right Column: Earnings Chart & Student Reviews */}
        <div className="space-y-6 lg:col-span-5">
          <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-xs">
            <div className="flex items-center justify-between">
              <h2 className="flex items-center gap-2 font-display text-base font-extrabold text-slate-900">
                <TrendingUp className="h-4 w-4 text-emerald-600" />
                Weekly Earnings Breakdown
              </h2>
              <span className="text-xs font-bold text-emerald-700">₹17,390 this week</span>
            </div>
            <div className="mt-5 flex h-40 items-end justify-between gap-2">
              {weeklyEarnings.map((bar) => (
                <div key={bar.day} className="flex flex-1 flex-col items-center gap-1.5">
                  <span className="text-[10px] font-bold text-slate-500">₹{bar.amt}</span>
                  <div className="w-full rounded-t-xl bg-slate-100 h-28 flex items-end overflow-hidden">
                    <div
                      style={{ height: `${Math.round((bar.amt / maxBar) * 100)}%` }}
                      className="w-full rounded-t-xl bg-gradient-to-t from-blue-900 to-purple-600 transition-all"
                    />
                  </div>
                  <span className="text-[11px] font-semibold text-slate-600">{bar.day}</span>
                </div>
              ))}
            </div>
          </section>

          <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-xs">
            <h2 className="flex items-center gap-2 font-display text-base font-extrabold text-slate-900">
              <MessageSquare className="h-4 w-4 text-purple-700" />
              Recent Student Feedback & History
            </h2>
            <div className="mt-3 space-y-2.5">
              {expert.reviews.map((r) => (
                <div key={r.id} className="rounded-2xl bg-slate-50 p-3 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-slate-900">{r.studentName}</span>
                    <span className="flex items-center gap-0.5 font-bold text-amber-600">
                      <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
                      {r.rating}.0
                    </span>
                  </div>
                  <p className="mt-1 text-slate-600">{r.comment}</p>
                </div>
              ))}
              {pastSessions.map((ps) => (
                <div key={ps.id} className="rounded-2xl border border-slate-100 p-3 text-xs">
                  <div className="flex justify-between font-bold text-slate-800">
                    <span>{ps.topic}</span>
                    <span className="text-emerald-700">+₹{ps.expertAmount}</span>
                  </div>
                  <p className="text-slate-500">
                    Student: {ps.studentName} • {ps.durationMinutes} mins
                  </p>
                </div>
              ))}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
};

import React, { useState } from 'react';
import {
  AlertTriangle,
  BadgeCheck,
  CheckCircle2,
  FileText,
  IndianRupee,
  Search,
  ShieldCheck,
  Users,
  XCircle
} from 'lucide-react';
import { useApp } from '../context/AppContext';

export const AdminDashboard: React.FC = () => {
  const {
    experts,
    students,
    consultations,
    payments,
    reports,
    verifyExpert,
    updateReportStatus,
    toggleStudentStatus
  } = useApp();

  const [tab, setTab] = useState<'verifications' | 'users' | 'reports'>('verifications');
  const [userSearch, setUserSearch] = useState('');

  const pendingExperts = experts.filter((e) => e.verificationStatus === 'Pending Verification');
  const verifiedExperts = experts.filter((e) => e.verificationStatus === 'Verified');
  const totalConsultationsCount =
    consultations.length + experts.reduce((acc, e) => acc + e.completedSessions, 0);
  const platformRevenue =
    payments.reduce((acc, p) => acc + p.platformFee, 0) +
    experts.reduce((acc, e) => acc + Math.round(e.totalEarnings * 0.1), 0);

  return (
    <div className="mx-auto max-w-7xl px-4 pb-16 pt-6 sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <span className="inline-flex items-center gap-1 rounded-full bg-purple-100 px-3 py-1 text-[11px] font-bold text-purple-800">
            <ShieldCheck className="h-3.5 w-3.5" />
            EduTech Governance Console
          </span>
          <h1 className="mt-1 font-display text-2xl font-extrabold text-slate-900">
            Administrator Dashboard
          </h1>
        </div>
      </div>

      {/* 6 Required KPI Metrics */}
      <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
          <p className="text-[11px] font-bold uppercase text-slate-400">Students</p>
          <p className="mt-1 font-display text-2xl font-extrabold text-blue-950">
            {students.length + 1240}
          </p>
          <p className="text-[11px] text-slate-500">{students.length} active demo profiles</p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
          <p className="text-[11px] font-bold uppercase text-slate-400">Total Experts</p>
          <p className="mt-1 font-display text-2xl font-extrabold text-slate-900">
            {experts.length}
          </p>
          <p className="text-[11px] text-slate-500">Across 14 subjects</p>
        </div>
        <div className="rounded-2xl border border-amber-200 bg-amber-50/70 p-4 shadow-xs">
          <p className="text-[11px] font-bold uppercase text-amber-800">Pending Review</p>
          <p className="mt-1 font-display text-2xl font-extrabold text-amber-900">
            {pendingExperts.length}
          </p>
          <p className="text-[11px] text-amber-700">Needs approval</p>
        </div>
        <div className="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-4 shadow-xs">
          <p className="text-[11px] font-bold uppercase text-emerald-800">Verified Experts</p>
          <p className="mt-1 font-display text-2xl font-extrabold text-emerald-900">
            {verifiedExperts.length}
          </p>
          <p className="text-[11px] text-emerald-700">Credential checked</p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
          <p className="text-[11px] font-bold uppercase text-slate-400">Consultations</p>
          <p className="mt-1 font-display text-2xl font-extrabold text-purple-800">
            {totalConsultationsCount.toLocaleString('en-IN')}
          </p>
          <p className="text-[11px] text-slate-500">Completed & live</p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
          <p className="text-[11px] font-bold uppercase text-slate-400">Platform Revenue</p>
          <p className="mt-1 flex items-center font-display text-2xl font-extrabold text-emerald-700">
            <IndianRupee className="h-5 w-5" />
            {platformRevenue.toLocaleString('en-IN')}
          </p>
          <p className="text-[11px] text-slate-500">10% fee share</p>
        </div>
      </div>

      {/* Section Tabs */}
      <div className="mt-6 flex flex-wrap gap-2 border-b border-slate-200 pb-3">
        <button
          onClick={() => setTab('verifications')}
          className={`rounded-xl px-4 py-2 text-xs font-bold transition ${
            tab === 'verifications'
              ? 'bg-blue-900 text-white'
              : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
          }`}
        >
          Expert Verification ({pendingExperts.length} Pending)
        </button>
        <button
          onClick={() => setTab('users')}
          className={`rounded-xl px-4 py-2 text-xs font-bold transition ${
            tab === 'users'
              ? 'bg-blue-900 text-white'
              : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
          }`}
        >
          User Management ({students.length + experts.length})
        </button>
        <button
          onClick={() => setTab('reports')}
          className={`rounded-xl px-4 py-2 text-xs font-bold transition ${
            tab === 'reports'
              ? 'bg-blue-900 text-white'
              : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
          }`}
        >
          Reported Users & Complaints ({reports.filter((r) => r.status === 'Open').length} Open)
        </button>
      </div>

      {/* TAB 1: Expert Verification Queue */}
      {tab === 'verifications' && (
        <div className="mt-5 space-y-4">
          {experts
            .slice()
            .sort((a, b) =>
              a.verificationStatus === 'Pending Verification'
                ? -1
                : b.verificationStatus === 'Pending Verification'
                ? 1
                : 0
            )
            .map((exp) => (
              <div
                key={exp.id}
                className="rounded-3xl border border-slate-200 bg-white p-5 shadow-xs"
              >
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div className="flex items-start gap-3.5">
                    <img
                      src={exp.avatar}
                      alt={exp.name}
                      className="h-14 w-14 rounded-2xl object-cover"
                    />
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="font-display text-base font-bold text-slate-900">
                          {exp.name}
                        </h3>
                        <span
                          className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                            exp.verificationStatus === 'Verified'
                              ? 'bg-emerald-50 text-emerald-700'
                              : exp.verificationStatus === 'Pending Verification'
                              ? 'bg-amber-100 text-amber-800'
                              : 'bg-rose-100 text-rose-800'
                          }`}
                        >
                          {exp.verificationStatus === 'Verified' && (
                            <BadgeCheck className="h-3.5 w-3.5" />
                          )}
                          {exp.verificationStatus}
                        </span>
                      </div>
                      <p className="text-xs font-semibold text-purple-700">
                        {exp.qualification} • {exp.institution}
                      </p>
                      <p className="text-xs text-slate-500">
                        {exp.degreeDetails} • {exp.yearsExperience} yrs exp • ₹{exp.pricePerMin}/min
                      </p>

                      {/* Documents */}
                      <div className="mt-2.5 flex flex-wrap gap-2">
                        {exp.documents.map((doc) => (
                          <span
                            key={doc.name}
                            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-700"
                          >
                            <FileText className="h-3.5 w-3.5 text-blue-700" />
                            {doc.type}: {doc.name}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    {exp.verificationStatus !== 'Verified' && (
                      <button
                        onClick={() => verifyExpert(exp.id, 'Verified')}
                        className="flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-bold text-white hover:bg-emerald-700"
                      >
                        <CheckCircle2 className="h-4 w-4" />
                        Approve & Verify
                      </button>
                    )}
                    {exp.verificationStatus !== 'Rejected' && (
                      <button
                        onClick={() =>
                          verifyExpert(exp.id, 'Rejected', 'Document clarity check failed')
                        }
                        className="flex items-center gap-1.5 rounded-xl border border-rose-200 bg-white px-4 py-2 text-xs font-bold text-rose-600 hover:bg-rose-50"
                      >
                        <XCircle className="h-4 w-4" />
                        Reject
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))}
        </div>
      )}

      {/* TAB 2: User Management */}
      {tab === 'users' && (
        <div className="mt-5 space-y-4">
          <div className="flex items-center gap-2 rounded-2xl border border-slate-200 bg-white px-3.5 py-2.5 max-w-md">
            <Search className="h-4 w-4 text-slate-400" />
            <input
              value={userSearch}
              onChange={(e) => setUserSearch(e.target.value)}
              placeholder="Search students or experts..."
              className="w-full text-sm focus:outline-none"
            />
          </div>

          <div className="grid gap-5 lg:grid-cols-2">
            <div className="rounded-3xl border border-slate-200 bg-white p-5">
              <h3 className="flex items-center gap-2 font-display text-base font-extrabold text-slate-900">
                <Users className="h-4 w-4 text-blue-800" />
                Registered Students ({students.length})
              </h3>
              <div className="mt-3 divide-y divide-slate-100">
                {students
                  .filter((s) => s.name.toLowerCase().includes(userSearch.toLowerCase()))
                  .map((s) => (
                    <div key={s.id} className="flex items-center justify-between py-3 text-xs">
                      <div>
                        <p className="font-bold text-slate-900">{s.name}</p>
                        <p className="text-slate-500">
                          {s.email} • {s.grade}
                        </p>
                      </div>
                      <button
                        onClick={() => toggleStudentStatus(s.id)}
                        className={`rounded-lg px-3 py-1 font-bold ${
                          s.status === 'active'
                            ? 'bg-emerald-50 text-emerald-700 hover:bg-rose-50 hover:text-rose-700'
                            : 'bg-rose-100 text-rose-700'
                        }`}
                      >
                        {s.status === 'active' ? 'Active' : 'Suspended'}
                      </button>
                    </div>
                  ))}
              </div>
            </div>

            <div className="rounded-3xl border border-slate-200 bg-white p-5">
              <h3 className="flex items-center gap-2 font-display text-base font-extrabold text-slate-900">
                <BadgeCheck className="h-4 w-4 text-purple-700" />
                Academic Experts ({experts.length})
              </h3>
              <div className="mt-3 max-h-96 divide-y divide-slate-100 overflow-y-auto">
                {experts
                  .filter((e) => e.name.toLowerCase().includes(userSearch.toLowerCase()))
                  .map((e) => (
                    <div key={e.id} className="flex items-center justify-between py-3 text-xs">
                      <div>
                        <p className="font-bold text-slate-900">{e.name}</p>
                        <p className="text-slate-500">
                          {e.primarySubject} • {e.completedSessions} sessions
                        </p>
                      </div>
                      <span
                        className={`rounded-lg px-2.5 py-1 font-bold ${
                          e.verificationStatus === 'Verified'
                            ? 'bg-blue-50 text-blue-800'
                            : 'bg-amber-50 text-amber-800'
                        }`}
                      >
                        {e.verificationStatus}
                      </span>
                    </div>
                  ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: Reports & Complaints */}
      {tab === 'reports' && (
        <div className="mt-5 space-y-3">
          {reports.map((rep) => (
            <div
              key={rep.id}
              className="flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-slate-200 bg-white p-5 shadow-xs"
            >
              <div className="max-w-2xl">
                <div className="flex items-center gap-2">
                  <AlertTriangle
                    className={`h-4 w-4 ${
                      rep.status === 'Open' ? 'text-rose-600' : 'text-emerald-600'
                    }`}
                  />
                  <span className="font-display text-sm font-bold text-slate-900">
                    {rep.reason}
                  </span>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase ${
                      rep.status === 'Open'
                        ? 'bg-rose-100 text-rose-700'
                        : 'bg-emerald-100 text-emerald-700'
                    }`}
                  >
                    {rep.status}
                  </span>
                </div>
                <p className="mt-1 text-xs text-slate-600">{rep.details}</p>
                <p className="mt-1.5 text-[11px] text-slate-400">
                  Reported by {rep.reporterName} ({rep.reporterRole}) against{' '}
                  <span className="font-semibold text-slate-700">{rep.reportedUserName}</span> •{' '}
                  {rep.createdAt}
                </p>
              </div>

              {rep.status === 'Open' && (
                <div className="flex gap-2">
                  <button
                    onClick={() => updateReportStatus(rep.id, 'Dismissed')}
                    className="rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-bold text-slate-600 hover:bg-slate-50"
                  >
                    Dismiss
                  </button>
                  <button
                    onClick={() => updateReportStatus(rep.id, 'Resolved')}
                    className="rounded-xl bg-emerald-600 px-3.5 py-1.5 text-xs font-bold text-white hover:bg-emerald-700"
                  >
                    Mark Resolved
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

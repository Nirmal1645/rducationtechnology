import React from 'react';
import { Calendar, CheckCircle2, Clock, Sparkles, Star, Video } from 'lucide-react';
import { useApp } from '../context/AppContext';

export const StudentSessionsPage: React.FC = () => {
  const {
    currentUser,
    students,
    consultations,
    setActiveConsultationId,
    setActiveScreen
  } = useApp();

  const stu = students.find((s) => s.id === currentUser?.id) ?? students[0];
  const mySessions = consultations.filter((c) => c.studentId === stu.id);

  return (
    <div className="mx-auto max-w-4xl px-4 pb-24 pt-6 sm:px-6 md:pb-12">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-2xl font-extrabold text-slate-900">
            My Consultations & History
          </h1>
          <p className="text-xs text-slate-500">
            Revisit AI session notes, join upcoming calls, or rate past sessions.
          </p>
        </div>
        <button
          onClick={() => setActiveScreen('find-expert')}
          className="rounded-xl bg-blue-900 px-4 py-2 text-xs font-bold text-white hover:bg-blue-800"
        >
          + Book New
        </button>
      </div>

      <div className="mt-5 space-y-3">
        {mySessions.map((sess) => (
          <div
            key={sess.id}
            className="rounded-3xl border border-slate-200 bg-white p-4 shadow-xs transition hover:border-blue-200"
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <img
                  src={sess.expertAvatar}
                  alt={sess.expertName}
                  className="h-12 w-12 rounded-2xl object-cover"
                />
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="font-display text-base font-bold text-slate-900">
                      {sess.topic}
                    </h3>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase ${
                        sess.status === 'completed'
                          ? 'bg-emerald-50 text-emerald-700'
                          : sess.status === 'rejected'
                          ? 'bg-rose-50 text-rose-700'
                          : 'bg-blue-50 text-blue-800'
                      }`}
                    >
                      {sess.status}
                    </span>
                  </div>
                  <p className="text-xs text-slate-600">
                    {sess.expertName} • {sess.subject} •{' '}
                    <span className="uppercase">{sess.method}</span>
                  </p>
                  <div className="mt-1 flex items-center gap-3 text-[11px] text-slate-500">
                    <span className="flex items-center gap-1">
                      <Clock className="h-3 w-3" /> {sess.durationMinutes} mins
                    </span>
                    <span className="flex items-center gap-1">
                      <Calendar className="h-3 w-3" />{' '}
                      {sess.scheduledFor || new Date(sess.createdAt).toLocaleDateString()}
                    </span>
                    <span className="font-bold text-slate-800">₹{sess.totalAmount}</span>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2">
                {sess.rating && (
                  <span className="inline-flex items-center gap-1 rounded-xl bg-amber-50 px-2.5 py-1 text-xs font-bold text-amber-700">
                    <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                    {sess.rating}.0
                  </span>
                )}
                <button
                  onClick={() => {
                    setActiveConsultationId(sess.id);
                    setActiveScreen('consultation-room');
                  }}
                  className="flex items-center gap-1.5 rounded-xl bg-blue-900 px-3.5 py-2 text-xs font-bold text-white hover:bg-blue-800"
                >
                  {sess.status === 'completed' ? (
                    <>
                      <Sparkles className="h-3.5 w-3.5" />
                      View Summary
                    </>
                  ) : (
                    <>
                      <Video className="h-3.5 w-3.5" />
                      Open Room
                    </>
                  )}
                </button>
              </div>
            </div>

            {sess.summary && (
              <div className="mt-3 rounded-2xl bg-slate-50 p-3 text-xs text-slate-600">
                <span className="inline-flex items-center gap-1 font-bold text-purple-800">
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                  AI Summary:
                </span>{' '}
                {sess.summary.notes}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

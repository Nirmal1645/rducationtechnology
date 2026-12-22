import React from 'react';
import {
  Award,
  BadgeCheck,
  BookOpen,
  Clock,
  FileCheck2,
  Heart,
  Languages,
  MapPin,
  MessageSquare,
  Phone,
  Star,
  Users,
  Video,
  X
} from 'lucide-react';
import { Expert } from '../types/EduTech';

interface ExpertProfileModalProps {
  expert: Expert | null;
  isFavorite: boolean;
  onToggleFavorite: (id: string) => void;
  onClose: () => void;
  onBook: (expert: Expert) => void;
}

export const ExpertProfileModal: React.FC<ExpertProfileModalProps> = ({
  expert,
  isFavorite,
  onToggleFavorite,
  onClose,
  onBook
}) => {
  if (!expert) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-slate-900/50 p-0 backdrop-blur-xs sm:items-center sm:p-4">
      <div className="animate-slide-up relative max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-t-3xl bg-white shadow-2xl sm:rounded-3xl">
        {/* Header Gradient Banner */}
        <div className="relative h-28 bg-gradient-to-r from-blue-950 via-blue-800 to-purple-700 px-6 pt-5">
          <button
            onClick={onClose}
            className="absolute right-4 top-4 flex h-9 w-9 items-center justify-center rounded-full bg-white/15 text-white backdrop-blur-md hover:bg-white/25"
            aria-label="Close modal"
          >
            <X className="h-5 w-5" />
          </button>
          <span className="inline-flex items-center gap-1 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold text-white backdrop-blur-md">
            <MapPin className="h-3.5 w-3.5 text-emerald-300" />
            {expert.location.area} ({expert.distanceKm ?? 1.8} km away)
          </span>
        </div>

        <div className="px-6 pb-6">
          {/* Avatar + Primary Info */}
          <div className="-mt-12 flex flex-wrap items-end justify-between gap-4">
            <div className="flex items-end gap-4">
              <img
                src={expert.avatar}
                alt={expert.name}
                className="h-24 w-24 rounded-3xl object-cover ring-4 ring-white shadow-md"
              />
              <div className="pb-1">
                <div className="flex items-center gap-2">
                  <h2 className="font-display text-xl font-extrabold text-slate-900">
                    {expert.name}
                  </h2>
                  {expert.verificationStatus === 'Verified' && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-blue-50 px-2.5 py-0.5 text-xs font-bold text-blue-800 border border-blue-200">
                      <BadgeCheck className="h-3.5 w-3.5 text-blue-700" />
                      Verified
                    </span>
                  )}
                </div>
                <p className="text-sm font-semibold text-purple-700">{expert.qualification}</p>
                <p className="text-xs text-slate-500">{expert.degreeDetails}</p>
              </div>
            </div>

            <button
              onClick={() => onToggleFavorite(expert.id)}
              className={`flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-semibold transition ${
                isFavorite
                  ? 'border-rose-200 bg-rose-50 text-rose-600'
                  : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
              }`}
            >
              <Heart className={`h-4 w-4 ${isFavorite ? 'fill-rose-500 text-rose-500' : ''}`} />
              {isFavorite ? 'Saved' : 'Save'}
            </button>
          </div>

          {/* Stats Grid */}
          <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div className="rounded-2xl border border-slate-100 bg-slate-50 p-3 text-center">
              <div className="flex items-center justify-center gap-1 text-base font-extrabold text-slate-900">
                <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
                {expert.rating > 0 ? expert.rating.toFixed(1) : 'New'}
              </div>
              <p className="text-[11px] text-slate-500">{expert.reviewCount} reviews</p>
            </div>
            <div className="rounded-2xl border border-slate-100 bg-slate-50 p-3 text-center">
              <div className="flex items-center justify-center gap-1 text-base font-extrabold text-slate-900">
                <Users className="h-4 w-4 text-blue-700" />
                {expert.completedSessions}
              </div>
              <p className="text-[11px] text-slate-500">Sessions done</p>
            </div>
            <div className="rounded-2xl border border-slate-100 bg-slate-50 p-3 text-center">
              <div className="flex items-center justify-center gap-1 text-base font-extrabold text-slate-900">
                <Award className="h-4 w-4 text-purple-700" />
                {expert.yearsExperience} yrs
              </div>
              <p className="text-[11px] text-slate-500">Teaching exp</p>
            </div>
            <div className="rounded-2xl border border-slate-100 bg-slate-50 p-3 text-center">
              <div className="flex items-center justify-center gap-1 text-base font-extrabold text-emerald-700">
                <Clock className="h-4 w-4" />
                ~{expert.responseTimeMins} min
              </div>
              <p className="text-[11px] text-slate-500">Avg response</p>
            </div>
          </div>

          {/* About & Specializations */}
          <div className="mt-5 space-y-4">
            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">About Expert</h3>
              <p className="mt-1 text-sm leading-relaxed text-slate-700">{expert.bio}</p>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div className="rounded-2xl border border-slate-200 p-3.5">
                <h4 className="flex items-center gap-1.5 text-xs font-bold text-slate-800">
                  <BookOpen className="h-4 w-4 text-blue-700" />
                  Subjects & Topics
                </h4>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {expert.specializations.map((s) => (
                    <span
                      key={s}
                      className="rounded-lg bg-blue-50 px-2 py-0.5 text-xs font-semibold text-blue-900"
                    >
                      {s}
                    </span>
                  ))}
                  {expert.topics.map((t) => (
                    <span
                      key={t}
                      className="rounded-lg bg-slate-100 px-2 py-0.5 text-xs text-slate-700"
                    >
                      {t}
                    </span>
                  ))}
                </div>
              </div>

              <div className="rounded-2xl border border-slate-200 p-3.5">
                <h4 className="flex items-center gap-1.5 text-xs font-bold text-slate-800">
                  <Languages className="h-4 w-4 text-purple-700" />
                  Languages & Modes
                </h4>
                <p className="mt-1.5 text-xs text-slate-600">
                  Speaks: <span className="font-semibold text-slate-900">{expert.languages.join(', ')}</span>
                </p>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {expert.methods.map((m) => (
                    <span
                      key={m}
                      className="inline-flex items-center gap-1 rounded-lg bg-emerald-50 px-2 py-0.5 text-xs font-semibold capitalize text-emerald-800"
                    >
                      {m === 'video' && <Video className="h-3 w-3" />}
                      {m === 'audio' && <Phone className="h-3 w-3" />}
                      {m === 'chat' && <MessageSquare className="h-3 w-3" />}
                      {m === 'in-person' && <MapPin className="h-3 w-3" />}
                      {m}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {/* Verified Credentials */}
            {expert.documents.length > 0 && (
              <div className="rounded-2xl border border-emerald-200 bg-emerald-50/60 p-3.5">
                <h4 className="flex items-center gap-1.5 text-xs font-bold text-emerald-900">
                  <FileCheck2 className="h-4 w-4 text-emerald-700" />
                  Submitted Credentials ({expert.verificationStatus})
                </h4>
                <div className="mt-1.5 flex flex-wrap gap-2">
                  {expert.documents.map((doc) => (
                    <span
                      key={doc.name}
                      className="rounded-lg bg-white px-2.5 py-1 text-xs font-medium text-slate-700 shadow-2xs border border-emerald-100"
                    >
                      {doc.type}: {doc.name}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Reviews */}
            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                Recent Student Feedback
              </h3>
              {expert.reviews.length === 0 ? (
                <p className="mt-1.5 text-xs text-slate-500">
                  Verified academic profile. Be among the first students to review a session!
                </p>
              ) : (
                <div className="mt-2 space-y-2">
                  {expert.reviews.map((rev) => (
                    <div key={rev.id} className="rounded-xl border border-slate-100 bg-slate-50 p-3">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-slate-900">{rev.studentName}</span>
                        <span className="flex items-center gap-1 text-xs font-bold text-amber-600">
                          <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                          {rev.rating}.0
                        </span>
                      </div>
                      <p className="mt-1 text-xs text-slate-600">{rev.comment}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Sticky Booking Footer */}
          <div className="mt-6 flex items-center justify-between gap-3 rounded-2xl border border-blue-100 bg-blue-50/70 p-4">
            <div>
              <p className="text-xs font-semibold text-blue-900">Consultation Rate</p>
              <p className="font-display text-xl font-extrabold text-blue-950">
                ₹{expert.pricePerMin}/min{' '}
                <span className="text-xs font-medium text-slate-600">
                  or ₹{expert.fixedSessionPrice} fixed
                </span>
              </p>
            </div>
            <button
              onClick={() => {
                onClose();
                onBook(expert);
              }}
              disabled={expert.availability === 'offline'}
              className={`rounded-xl px-5 py-3 text-sm font-bold text-white shadow-md transition ${
                expert.availability === 'offline'
                  ? 'cursor-not-allowed bg-slate-400'
                  : 'bg-gradient-to-r from-blue-900 to-purple-700 hover:opacity-95 active:scale-[0.98]'
              }`}
            >
              {expert.availability === 'offline' ? 'Currently Offline' : 'Request Consultation'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

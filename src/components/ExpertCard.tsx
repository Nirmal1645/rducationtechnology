import React from 'react';
import {
  BadgeCheck,
  Clock,
  Heart,
  MapPin,
  MessageSquare,
  Phone,
  Sparkles,
  Star,
  Users,
  Video
} from 'lucide-react';
import { Expert } from '../types/EduTech';

interface ExpertCardProps {
  expert: Expert;
  isFavorite?: boolean;
  onToggleFavorite?: (id: string) => void;
  onSelectProfile: (expert: Expert) => void;
  onBookExpert?: (expert: Expert) => void;
  compact?: boolean;
  showMatchBadge?: boolean;
}

export const ExpertCard: React.FC<ExpertCardProps> = ({
  expert,
  isFavorite = false,
  onToggleFavorite,
  onSelectProfile,
  onBookExpert,
  compact = false,
  showMatchBadge = false
}) => {
  const statusStyles = {
    online: {
      dot: 'bg-emerald-500',
      badge: 'bg-emerald-50 text-emerald-700 border-emerald-200',
      label: 'Online'
    },
    busy: {
      dot: 'bg-amber-500',
      badge: 'bg-amber-50 text-amber-700 border-amber-200',
      label: 'In Session'
    },
    offline: {
      dot: 'bg-slate-400',
      badge: 'bg-slate-100 text-slate-600 border-slate-200',
      label: 'Offline'
    }
  }[expert.availability];

  return (
    <div className="group relative flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-4 shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:border-blue-300 hover:shadow-md">
      <div>
        {/* Top Row: Avatar, Name, Verification, Favorite */}
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-start gap-3">
            <div className="relative shrink-0">
              <img
                src={expert.avatar}
                alt={expert.name}
                className="h-14 w-14 rounded-2xl object-cover ring-2 ring-slate-100"
              />
              <span
                className={`absolute -bottom-0.5 -right-0.5 h-3.5 w-3.5 rounded-full ring-2 ring-white ${statusStyles.dot}`}
                title={statusStyles.label}
              />
            </div>

            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-1.5">
                <h3
                  onClick={() => onSelectProfile(expert)}
                  className="cursor-pointer truncate font-display text-base font-bold text-slate-900 group-hover:text-blue-900"
                >
                  {expert.name}
                </h3>
                {expert.verificationStatus === 'Verified' && (
                  <BadgeCheck
                    className="h-4 w-4 shrink-0 text-blue-700"
                    aria-label="Verified Expert"
                  />
                )}
              </div>
              <p className="truncate text-xs font-semibold text-purple-700">
                {expert.qualification}
              </p>
              <p className="truncate text-[11px] text-slate-500">
                {expert.institution} • {expert.yearsExperience} yrs exp
              </p>
            </div>
          </div>

          <div className="flex flex-col items-end gap-1.5">
            {onToggleFavorite && (
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onToggleFavorite(expert.id);
                }}
                className={`rounded-full p-1.5 transition ${
                  isFavorite
                    ? 'bg-rose-50 text-rose-500'
                    : 'text-slate-400 hover:bg-slate-100 hover:text-rose-500'
                }`}
                aria-label="Toggle favorite"
              >
                <Heart className={`h-4 w-4 ${isFavorite ? 'fill-rose-500' : ''}`} />
              </button>
            )}
            <span
              className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-semibold ${statusStyles.badge}`}
            >
              <span className={`h-1.5 w-1.5 rounded-full ${statusStyles.dot}`} />
              {statusStyles.label}
            </span>
          </div>
        </div>

        {/* AI Match Score & Credentials Chips */}
        <div className="mt-3 flex flex-wrap items-center gap-1.5">
          {showMatchBadge && expert.matchScore && (
            <span className="inline-flex items-center gap-1 rounded-lg bg-gradient-to-r from-purple-600 to-blue-700 px-2 py-0.5 text-[11px] font-bold text-white">
              <Sparkles className="h-3 w-3" />
              {expert.matchScore}% Match
            </span>
          )}
          <span className="rounded-lg bg-blue-50 px-2 py-0.5 text-[11px] font-semibold text-blue-900">
            {expert.degreeLevel}
          </span>
          <span className="rounded-lg bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-700">
            {expert.primarySubject}
          </span>
          {!compact &&
            expert.topics.slice(0, 2).map((t) => (
              <span
                key={t}
                className="rounded-lg border border-slate-200 bg-white px-2 py-0.5 text-[11px] text-slate-600"
              >
                {t}
              </span>
            ))}
        </div>

        {/* Metrics Row: Rating, Sessions, Distance, Response time */}
        <div className="mt-3 grid grid-cols-2 gap-2 rounded-xl bg-slate-50 p-2.5 text-xs text-slate-700 sm:grid-cols-4">
          <div className="flex items-center gap-1">
            <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
            <span className="font-bold text-slate-900">
              {expert.rating > 0 ? expert.rating.toFixed(1) : 'New'}
            </span>
            <span className="text-[11px] text-slate-500">({expert.reviewCount})</span>
          </div>
          <div className="flex items-center gap-1">
            <Users className="h-3.5 w-3.5 text-blue-700" />
            <span className="font-semibold">{expert.completedSessions}</span>
            <span className="text-[11px] text-slate-500">sessions</span>
          </div>
          <div className="flex items-center gap-1">
            <MapPin className="h-3.5 w-3.5 text-emerald-600" />
            <span className="font-semibold">{expert.distanceKm ?? 1.8} km</span>
          </div>
          <div className="flex items-center gap-1">
            <Clock className="h-3.5 w-3.5 text-purple-600" />
            <span className="font-semibold">~{expert.responseTimeMins}m</span>
            <span className="text-[11px] text-slate-500">reply</span>
          </div>
        </div>
      </div>

      {/* Bottom Row: Price, Methods & CTA */}
      <div className="mt-3.5 flex items-center justify-between gap-2 border-t border-slate-100 pt-3">
        <div>
          <div className="flex items-baseline gap-1">
            <span className="font-display text-lg font-extrabold text-blue-950">
              ₹{expert.pricePerMin}
            </span>
            <span className="text-xs font-medium text-slate-500">/min</span>
          </div>
          <div className="flex items-center gap-1.5 text-[11px] text-slate-500">
            <span>or ₹{expert.fixedSessionPrice}/session</span>
            <span className="flex items-center gap-0.5 text-slate-400">
              {expert.methods.includes('video') && <Video className="h-3 w-3" />}
              {expert.methods.includes('audio') && <Phone className="h-3 w-3" />}
              {expert.methods.includes('chat') && <MessageSquare className="h-3 w-3" />}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => onSelectProfile(expert)}
            className="rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition"
          >
            Profile
          </button>
          {onBookExpert && (
            <button
              onClick={() => onBookExpert(expert)}
              disabled={expert.availability === 'offline'}
              className={`rounded-xl px-3.5 py-2 text-xs font-bold text-white shadow-xs transition ${
                expert.availability === 'offline'
                  ? 'cursor-not-allowed bg-slate-300'
                  : 'bg-blue-900 hover:bg-blue-800 active:scale-[0.98]'
              }`}
            >
              {expert.availability === 'offline' ? 'Offline' : 'Connect'}
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

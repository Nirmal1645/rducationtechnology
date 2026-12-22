import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  CalendarClock,
  Compass,
  Filter,
  Heart,
  History,
  MapPin,
  Search,
  Sparkles,
  Video,
  Zap
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { SUBJECT_CATEGORIES, SUBJECT_META } from '../data/seedData';
import { rankExperts } from '../services/matchingEngine';
import { Expert, SubjectCategory } from '../types/EduTech';
import { ExpertCard } from '../components/ExpertCard';
import { ExpertProfileModal } from '../components/ExpertProfileModal';

export const StudentDashboard: React.FC = () => {
  const {
    currentUser,
    experts,
    students,
    consultations,
    studentLocation,
    setActiveScreen,
    setPreselectedSubject,
    setPreselectedExpertId,
    setActiveConsultationId,
    toggleFavorite
  } = useApp();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedSubject, setSelectedSubject] = useState<SubjectCategory | ''>('');
  const [qualFilter, setQualFilter] = useState<string>('');
  const [maxPrice, setMaxPrice] = useState<number>(50);
  const [minRating, setMinRating] = useState<number>(0);
  const [onlyOnline, setOnlyOnline] = useState<boolean>(false);
  const [showFilters, setShowFilters] = useState<boolean>(false);
  const [profileModalExpert, setProfileModalExpert] = useState<Expert | null>(null);

  const studentProfile =
    students.find((s) => s.id === currentUser?.id) ?? students[0];
  const favorites = studentProfile?.favorites ?? [];

  const filteredExperts = useMemo(() => {
    const ranked = rankExperts({
      experts,
      subject: selectedSubject,
      topic: searchQuery,
      studentLocation,
      onlyVerified: true
    });

    return ranked.filter((exp) => {
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const hit =
          exp.name.toLowerCase().includes(q) ||
          exp.primarySubject.toLowerCase().includes(q) ||
          exp.qualification.toLowerCase().includes(q) ||
          exp.institution.toLowerCase().includes(q) ||
          exp.topics.some((t) => t.toLowerCase().includes(q)) ||
          exp.specializations.some((s) => s.toLowerCase().includes(q));
        if (!hit) return false;
      }
      if (qualFilter && exp.degreeLevel !== qualFilter) return false;
      if (exp.pricePerMin > maxPrice) return false;
      if (exp.rating < minRating) return false;
      if (onlyOnline && exp.availability !== 'online') return false;
      return true;
    });
  }, [experts, selectedSubject, searchQuery, studentLocation, qualFilter, maxPrice, minRating, onlyOnline]);

  const upcomingSessions = consultations.filter(
    (c) =>
      c.studentId === studentProfile.id &&
      (c.status === 'upcoming' || c.status === 'accepted' || c.status === 'active')
  );

  const recentExpertIds = Array.from(
    new Set(
      consultations
        .filter((c) => c.studentId === studentProfile.id && c.status === 'completed')
        .map((c) => c.expertId)
    )
  );
  const recentExperts = experts.filter((e) => recentExpertIds.includes(e.id));
  const favoriteExperts = experts.filter((e) => favorites.includes(e.id));

  const handleBookFromDashboard = (expert: Expert) => {
    setPreselectedSubject(expert.primarySubject);
    setPreselectedExpertId(expert.id);
    setActiveScreen('find-expert');
  };

  return (
    <div className="mx-auto max-w-7xl px-4 pb-24 pt-5 sm:px-6 md:pb-12">
      {/* Greeting & Location Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-purple-700">
            Welcome back, Scholar
          </p>
          <h1 className="font-display text-2xl font-extrabold text-slate-900 sm:text-3xl">
            Hello, {currentUser?.name.split(' ')[0] || 'Aarav'} 👋
          </h1>
        </div>
        <button
          onClick={() => setActiveScreen('find-expert')}
          className="inline-flex items-center gap-1.5 rounded-2xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100"
        >
          <MapPin className="h-4 w-4 text-emerald-600" />
          <span>{studentLocation.area}</span>
        </button>
      </div>

      {/* Prominent Search Bar */}
      <div className="mt-4">
        <div className="flex items-center gap-2 rounded-2xl border border-slate-200 bg-white p-2 shadow-sm focus-within:border-blue-700 focus-within:ring-2 focus-within:ring-blue-100">
          <Search className="ml-2 h-5 w-5 shrink-0 text-slate-400" />
          <input
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="What subject do you need help with?"
            className="w-full bg-transparent py-2 text-sm font-medium text-slate-900 placeholder:text-slate-400 focus:outline-none"
          />
          <button
            onClick={() => setShowFilters((v) => !v)}
            className={`flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-bold transition ${
              showFilters
                ? 'bg-blue-900 text-white'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            <Filter className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Filters</span>
          </button>
        </div>

        {/* Expandable Search Filters */}
        {showFilters && (
          <div className="animate-slide-up mt-3 grid gap-3 rounded-2xl border border-slate-200 bg-slate-50 p-4 sm:grid-cols-4">
            <div>
              <label className="text-[11px] font-bold uppercase text-slate-500">Qualification</label>
              <select
                value={qualFilter}
                onChange={(e) => setQualFilter(e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold"
              >
                <option value="">All Credentials</option>
                <option value="PhD">PhD / Doctorate</option>
                <option value="Professor">Professor</option>
                <option value="Master's">Master&apos;s / CA / CFA</option>
                <option value="Bachelor's">Bachelor&apos;s</option>
              </select>
            </div>
            <div>
              <label className="text-[11px] font-bold uppercase text-slate-500">
                Max Price: ₹{maxPrice}/min
              </label>
              <input
                type="range"
                min={14}
                max={50}
                value={maxPrice}
                onChange={(e) => setMaxPrice(Number(e.target.value))}
                className="mt-2.5 w-full accent-blue-900"
              />
            </div>
            <div>
              <label className="text-[11px] font-bold uppercase text-slate-500">Min Rating</label>
              <select
                value={minRating}
                onChange={(e) => setMinRating(Number(e.target.value))}
                className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold"
              >
                <option value={0}>Any Rating</option>
                <option value={4.5}>4.5★ & above</option>
                <option value={4.8}>4.8★ & above</option>
              </select>
            </div>
            <div className="flex items-end justify-between gap-2">
              <label className="flex cursor-pointer items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 w-full">
                <input
                  type="checkbox"
                  checked={onlyOnline}
                  onChange={(e) => setOnlyOnline(e.target.checked)}
                  className="accent-emerald-600"
                />
                Online Now Only
              </label>
            </div>
          </div>
        )}
      </div>

      {/* Rapido-Style Hero Action Cards: Find an Expert & Instant Doubt SOS */}
      <div className="mt-5 grid gap-4 sm:grid-cols-2">
        <button
          onClick={() => {
            setPreselectedSubject(selectedSubject);
            setPreselectedExpertId(null);
            setActiveScreen('find-expert');
          }}
          className="group relative overflow-hidden rounded-3xl bg-gradient-to-br from-blue-950 via-blue-900 to-blue-700 p-5 text-left text-white shadow-lg shadow-blue-900/20 transition hover:-translate-y-0.5"
        >
          <div className="flex items-start justify-between">
            <div>
              <span className="inline-flex items-center gap-1 rounded-full bg-white/15 px-2.5 py-1 text-[11px] font-bold text-emerald-300">
                <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
                {experts.filter((e) => e.availability === 'online' && e.verificationStatus === 'Verified').length} Experts Online Near You
              </span>
              <h2 className="mt-3 font-display text-xl font-extrabold">Find an Expert</h2>
              <p className="mt-1 text-xs text-blue-100">
                Discover nearby tutors on map, compare credentials & connect in under 2 mins.
              </p>
            </div>
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-white/15 backdrop-blur-md group-hover:scale-105 transition">
              <Compass className="h-6 w-6 text-white" />
            </div>
          </div>
          <div className="mt-4 inline-flex items-center gap-1.5 text-xs font-bold text-emerald-300">
            <span>Book an Academic Expert</span>
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
          </div>
        </button>

        <button
          onClick={() => setActiveScreen('instant-sos')}
          className="group relative overflow-hidden rounded-3xl bg-gradient-to-br from-purple-800 via-purple-700 to-indigo-700 p-5 text-left text-white shadow-lg shadow-purple-900/20 transition hover:-translate-y-0.5"
        >
          <div className="flex items-start justify-between">
            <div>
              <span className="inline-flex items-center gap-1 rounded-full bg-white/15 px-2.5 py-1 text-[11px] font-bold text-purple-100">
                <Sparkles className="h-3.5 w-3.5 text-amber-300" />
                Powered by Gemini AI Matching
              </span>
              <h2 className="mt-3 font-display text-xl font-extrabold">Instant Doubt SOS</h2>
              <p className="mt-1 text-xs text-purple-100">
                Snap a question photo, upload a PDF, or speak your doubt for instant expert pairing.
              </p>
            </div>
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-white/15 backdrop-blur-md group-hover:scale-105 transition">
              <Zap className="h-6 w-6 text-amber-300" />
            </div>
          </div>
          <div className="mt-4 inline-flex items-center gap-1.5 text-xs font-bold text-amber-200">
            <span>Upload Question Now</span>
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
          </div>
        </button>
      </div>

      {/* Upcoming / Active Sessions */}
      {upcomingSessions.length > 0 && (
        <section className="mt-7">
          <div className="flex items-center justify-between">
            <h2 className="flex items-center gap-2 font-display text-lg font-extrabold text-slate-900">
              <CalendarClock className="h-5 w-5 text-blue-800" />
              Upcoming & Active Sessions
            </h2>
            <button
              onClick={() => setActiveScreen('student-sessions')}
              className="text-xs font-bold text-blue-800 hover:underline"
            >
              View all
            </button>
          </div>
          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            {upcomingSessions.map((sess) => (
              <div
                key={sess.id}
                className="flex items-center justify-between gap-3 rounded-2xl border border-blue-200 bg-blue-50/50 p-4"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <img
                    src={sess.expertAvatar}
                    alt={sess.expertName}
                    className="h-12 w-12 rounded-xl object-cover"
                  />
                  <div className="min-w-0">
                    <span className="inline-block rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-bold uppercase text-emerald-800">
                      {sess.scheduledFor || sess.status}
                    </span>
                    <p className="truncate font-display text-sm font-bold text-slate-900 mt-0.5">
                      {sess.topic}
                    </p>
                    <p className="truncate text-xs text-slate-600">
                      with {sess.expertName} • {sess.subject}
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => {
                    setActiveConsultationId(sess.id);
                    setActiveScreen('consultation-room');
                  }}
                  className="flex shrink-0 items-center gap-1.5 rounded-xl bg-blue-900 px-3.5 py-2 text-xs font-bold text-white hover:bg-blue-800"
                >
                  <Video className="h-3.5 w-3.5" />
                  Join
                </button>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Popular Subjects (All 14 categories) */}
      <section className="mt-8">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-lg font-extrabold text-slate-900">Popular Subjects</h2>
          {selectedSubject && (
            <button
              onClick={() => setSelectedSubject('')}
              className="text-xs font-bold text-purple-700 hover:underline"
            >
              Clear Subject ({selectedSubject})
            </button>
          )}
        </div>
        <div className="no-scrollbar mt-3 flex gap-2.5 overflow-x-auto pb-2 sm:grid sm:grid-cols-4 md:grid-cols-7">
          {SUBJECT_CATEGORIES.map((subj) => {
            const meta = SUBJECT_META[subj];
            const active = selectedSubject === subj;
            return (
              <button
                key={subj}
                onClick={() => setSelectedSubject(active ? '' : subj)}
                className={`shrink-0 rounded-2xl border px-3.5 py-3 text-left transition ${
                  active
                    ? 'border-blue-900 bg-blue-900 text-white shadow-sm'
                    : `${meta.bg} hover:border-blue-300`
                }`}
              >
                <p className={`text-xs font-extrabold ${active ? 'text-white' : meta.color}`}>
                  {subj}
                </p>
                <p
                  className={`mt-0.5 line-clamp-1 text-[10px] ${
                    active ? 'text-blue-100' : 'text-slate-500'
                  }`}
                >
                  {meta.shortDesc}
                </p>
              </button>
            );
          })}
        </div>
      </section>

      {/* Nearby Available Experts */}
      <section className="mt-8">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="font-display text-lg font-extrabold text-slate-900">
              {selectedSubject ? `${selectedSubject} Experts Nearby` : 'Nearby Available Experts'}
            </h2>
            <p className="text-xs text-slate-500">
              Showing {filteredExperts.length} verified academic specialists sorted by match & distance
            </p>
          </div>
          <button
            onClick={() => setActiveScreen('find-expert')}
            className="text-xs font-bold text-blue-800 hover:underline"
          >
            Open Live Map →
          </button>
        </div>

        {filteredExperts.length === 0 ? (
          <div className="mt-4 rounded-2xl border border-dashed border-slate-300 p-8 text-center">
            <p className="text-sm font-semibold text-slate-700">No experts match your current filters.</p>
            <button
              onClick={() => {
                setSearchQuery('');
                setSelectedSubject('');
                setQualFilter('');
                setMaxPrice(50);
                setMinRating(0);
                setOnlyOnline(false);
              }}
              className="mt-2 rounded-xl bg-blue-900 px-4 py-2 text-xs font-bold text-white"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="mt-4 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {filteredExperts.slice(0, 6).map((exp) => (
              <ExpertCard
                key={exp.id}
                expert={exp}
                isFavorite={favorites.includes(exp.id)}
                onToggleFavorite={toggleFavorite}
                onSelectProfile={setProfileModalExpert}
                onBookExpert={handleBookFromDashboard}
              />
            ))}
          </div>
        )}
      </section>

      {/* Favourite & Recently Consulted Experts */}
      <div className="mt-9 grid gap-6 lg:grid-cols-2">
        <section className="rounded-3xl border border-slate-200 bg-slate-50/70 p-5">
          <h3 className="flex items-center gap-2 font-display text-base font-extrabold text-slate-900">
            <Heart className="h-4 w-4 fill-rose-500 text-rose-500" />
            Favourite Experts ({favoriteExperts.length})
          </h3>
          {favoriteExperts.length === 0 ? (
            <p className="mt-2 text-xs text-slate-500">
              Tap the heart icon on any expert card to save them for quick 1-tap booking.
            </p>
          ) : (
            <div className="mt-3 space-y-2.5">
              {favoriteExperts.map((exp) => (
                <div
                  key={exp.id}
                  className="flex items-center justify-between rounded-2xl border border-slate-200 bg-white p-3"
                >
                  <div className="flex items-center gap-3">
                    <img src={exp.avatar} alt={exp.name} className="h-10 w-10 rounded-xl object-cover" />
                    <div>
                      <p className="text-sm font-bold text-slate-900">{exp.name}</p>
                      <p className="text-xs text-slate-500">
                        {exp.primarySubject} • ₹{exp.pricePerMin}/min
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={() => handleBookFromDashboard(exp)}
                    className="rounded-xl bg-blue-900 px-3 py-1.5 text-xs font-bold text-white hover:bg-blue-800"
                  >
                    Connect
                  </button>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="rounded-3xl border border-slate-200 bg-slate-50/70 p-5">
          <h3 className="flex items-center gap-2 font-display text-base font-extrabold text-slate-900">
            <History className="h-4 w-4 text-blue-700" />
            Recently Consulted Experts ({recentExperts.length})
          </h3>
          {recentExperts.length === 0 ? (
            <p className="mt-2 text-xs text-slate-500">
              Your completed sessions and past mentors will appear here.
            </p>
          ) : (
            <div className="mt-3 space-y-2.5">
              {recentExperts.map((exp) => (
                <div
                  key={exp.id}
                  className="flex items-center justify-between rounded-2xl border border-slate-200 bg-white p-3"
                >
                  <div className="flex items-center gap-3">
                    <img src={exp.avatar} alt={exp.name} className="h-10 w-10 rounded-xl object-cover" />
                    <div>
                      <p className="text-sm font-bold text-slate-900">{exp.name}</p>
                      <p className="text-xs text-slate-500">
                        {exp.qualification} • {exp.rating}★
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={() => setProfileModalExpert(exp)}
                    className="rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-50"
                  >
                    Rebook
                  </button>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>

      <ExpertProfileModal
        expert={profileModalExpert}
        isFavorite={profileModalExpert ? favorites.includes(profileModalExpert.id) : false}
        onToggleFavorite={toggleFavorite}
        onClose={() => setProfileModalExpert(null)}
        onBook={handleBookFromDashboard}
      />
    </div>
  );
};

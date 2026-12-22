import React, { useState } from 'react';
import { BadgeCheck, Compass, LocateFixed, Navigation, Star } from 'lucide-react';
import { Expert, GeoLocation } from '../types/EduTech';

interface InteractiveMapProps {
  experts: Expert[];
  studentLocation: GeoLocation;
  onUpdateLocation: (loc: GeoLocation) => void;
  selectedExpertId: string | null;
  onSelectExpert: (expert: Expert) => void;
  onBookExpert: (expert: Expert) => void;
}

const CITY_HUBS: GeoLocation[] = [
  { lat: 12.971, lng: 77.601, area: 'Ashok Nagar, Bengaluru', city: 'Bengaluru' },
  { lat: 12.9352, lng: 77.6245, area: 'Koramangala, Bengaluru', city: 'Bengaluru' },
  { lat: 12.9784, lng: 77.6408, area: 'Indiranagar, Bengaluru', city: 'Bengaluru' },
  { lat: 13.0068, lng: 77.5692, area: 'Malleshwaram, Bengaluru', city: 'Bengaluru' }
];

export const InteractiveMap: React.FC<InteractiveMapProps> = ({
  experts,
  studentLocation,
  onUpdateLocation,
  selectedExpertId,
  onSelectExpert,
  onBookExpert
}) => {
  const [locating, setLocating] = useState(false);

  const selectedExpert =
    experts.find((e) => e.id === selectedExpertId) ?? experts[0] ?? null;

  const handleUseGPS = () => {
    setLocating(true);
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          onUpdateLocation({
            lat: pos.coords.latitude,
            lng: pos.coords.longitude,
            area: 'Live GPS Location',
            city: 'Bengaluru'
          });
          setLocating(false);
        },
        () => {
          // Graceful fallback if user denies browser GPS
          onUpdateLocation(CITY_HUBS[1]);
          setLocating(false);
        },
        { timeout: 4000 }
      );
    } else {
      onUpdateLocation(CITY_HUBS[1]);
      setLocating(false);
    }
  };

  // Map projection centered around studentLocation (+/- 0.08 deg)
  const project = (lat: number, lng: number) => {
    const xPct = 50 + ((lng - studentLocation.lng) / 0.16) * 84;
    const yPct = 50 - ((lat - studentLocation.lat) / 0.14) * 80;
    return {
      left: `${Math.min(91, Math.max(9, xPct))}%`,
      top: `${Math.min(84, Math.max(12, yPct))}%`
    };
  };

  return (
    <div className="relative overflow-hidden rounded-3xl border border-slate-200 bg-slate-100 shadow-sm">
      {/* Top Map Controls */}
      <div className="absolute left-3 right-3 top-3 z-20 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 rounded-xl bg-white/95 px-3 py-1.5 text-xs font-semibold text-slate-800 shadow-md backdrop-blur-md">
          <Compass className="h-4 w-4 text-blue-700" />
          <select
            value={studentLocation.area}
            onChange={(e) => {
              const hub = CITY_HUBS.find((h) => h.area === e.target.value);
              if (hub) onUpdateLocation(hub);
            }}
            className="bg-transparent text-xs font-semibold text-slate-800 focus:outline-none"
          >
            <option value={studentLocation.area}>{studentLocation.area}</option>
            {CITY_HUBS.filter((h) => h.area !== studentLocation.area).map((h) => (
              <option key={h.area} value={h.area}>
                {h.area}
              </option>
            ))}
          </select>
        </div>

        <button
          onClick={handleUseGPS}
          className="flex items-center gap-1.5 rounded-xl bg-blue-900 px-3 py-1.5 text-xs font-bold text-white shadow-md hover:bg-blue-800 transition"
        >
          <LocateFixed className={`h-3.5 w-3.5 ${locating ? 'animate-spin' : ''}`} />
          {locating ? 'Locating...' : 'Use GPS'}
        </button>
      </div>

      {/* Stylized Vector Map Canvas (Rapido-style light fintech map) */}
      <div className="relative h-[380px] w-full bg-[#eef4fb] sm:h-[420px]">
        {/* Decorative Road Grid & Parks */}
        <svg className="absolute inset-0 h-full w-full" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <pattern id="grid" width="48" height="48" patternUnits="userSpaceOnUse">
              <path d="M 48 0 L 0 0 0 48" fill="none" stroke="#dbe7f5" strokeWidth="1" />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#grid)" />
          {/* Parks */}
          <ellipse cx="22%" cy="32%" rx="55" ry="34" fill="#d1fae5" opacity="0.65" />
          <ellipse cx="78%" cy="62%" rx="65" ry="40" fill="#d1fae5" opacity="0.65" />
          {/* Arterial Roads */}
          <path d="M 0 120 Q 260 150 680 95 T 1100 130" fill="none" stroke="#ffffff" strokeWidth="10" />
          <path d="M 0 265 Q 320 220 650 280 T 1100 245" fill="none" stroke="#ffffff" strokeWidth="8" />
          <path d="M 220 0 Q 250 180 190 420" fill="none" stroke="#ffffff" strokeWidth="9" />
          <path d="M 540 0 Q 510 210 560 420" fill="none" stroke="#ffffff" strokeWidth="9" />
          {/* Radar Radius Circle around Student */}
          <circle cx="50%" cy="50%" r="120" fill="#1d4ed8" fillOpacity="0.06" stroke="#3b82f6" strokeOpacity="0.25" strokeDasharray="6 6" />
        </svg>

        {/* Student GPS Center Pin */}
        <div
          className="absolute z-10 -translate-x-1/2 -translate-y-1/2"
          style={{ left: '50%', top: '50%' }}
        >
          <div className="relative flex items-center justify-center">
            <span className="animate-radar absolute h-12 w-12 rounded-full bg-blue-500/35" />
            <span className="flex h-6 w-6 items-center justify-center rounded-full bg-blue-900 ring-4 ring-white shadow-lg">
              <Navigation className="h-3 w-3 text-white" />
            </span>
          </div>
          <span className="mt-1 block rounded-full bg-blue-950/90 px-2 py-0.5 text-center text-[10px] font-bold text-white shadow-xs">
            You
          </span>
        </div>

        {/* Expert Pins */}
        {experts.slice(0, 12).map((exp) => {
          const pos = project(exp.location.lat, exp.location.lng);
          const isSelected = selectedExpert?.id === exp.id;
          const dotColor =
            exp.availability === 'online'
              ? 'bg-emerald-500'
              : exp.availability === 'busy'
              ? 'bg-amber-500'
              : 'bg-slate-400';

          return (
            <button
              key={exp.id}
              onClick={() => onSelectExpert(exp)}
              style={pos}
              className={`absolute z-10 -translate-x-1/2 -translate-y-1/2 transition-transform duration-150 ${
                isSelected ? 'z-20 scale-115' : 'hover:scale-110'
              }`}
            >
              <div
                className={`flex items-center gap-1.5 rounded-full border px-2 py-1 shadow-md ${
                  isSelected
                    ? 'border-blue-900 bg-blue-900 text-white'
                    : 'border-white bg-white text-slate-900'
                }`}
              >
                <span className={`h-2 w-2 rounded-full ${dotColor}`} />
                <img
                  src={exp.avatar}
                  alt={exp.name}
                  className="h-5 w-5 rounded-full object-cover"
                />
                <span className="text-[11px] font-extrabold">₹{exp.pricePerMin}</span>
              </div>
            </button>
          );
        })}

        {/* Floating Bottom Rapido-style Selected Expert Card */}
        {selectedExpert && (
          <div className="animate-slide-up absolute bottom-3 left-3 right-3 z-20 rounded-2xl border border-slate-200 bg-white/95 p-3 shadow-xl backdrop-blur-md">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <img
                  src={selectedExpert.avatar}
                  alt={selectedExpert.name}
                  className="h-12 w-12 shrink-0 rounded-xl object-cover"
                />
                <div className="min-w-0">
                  <div className="flex items-center gap-1">
                    <h4 className="truncate font-display text-sm font-bold text-slate-900">
                      {selectedExpert.name}
                    </h4>
                    {selectedExpert.verificationStatus === 'Verified' && (
                      <BadgeCheck className="h-4 w-4 shrink-0 text-blue-700" />
                    )}
                  </div>
                  <p className="truncate text-xs text-purple-700 font-medium">
                    {selectedExpert.qualification}
                  </p>
                  <div className="mt-0.5 flex items-center gap-2 text-[11px] text-slate-500">
                    <span className="flex items-center gap-0.5 font-semibold text-slate-800">
                      <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
                      {selectedExpert.rating}
                    </span>
                    <span>• {selectedExpert.distanceKm ?? 1.5} km away</span>
                    <span>• ~{selectedExpert.responseTimeMins}m reply</span>
                  </div>
                </div>
              </div>

              <div className="flex shrink-0 flex-col items-end gap-1">
                <span className="font-display text-sm font-extrabold text-blue-950">
                  ₹{selectedExpert.pricePerMin}/min
                </span>
                <button
                  onClick={() => onBookExpert(selectedExpert)}
                  disabled={selectedExpert.availability === 'offline'}
                  className={`rounded-xl px-3.5 py-1.5 text-xs font-bold text-white transition ${
                    selectedExpert.availability === 'offline'
                      ? 'bg-slate-300 cursor-not-allowed'
                      : 'bg-emerald-600 hover:bg-emerald-700'
                  }`}
                >
                  {selectedExpert.availability === 'offline' ? 'Offline' : 'Book Now'}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

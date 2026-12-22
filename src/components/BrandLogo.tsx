import React from 'react';
import { GraduationCap, Sparkles } from 'lucide-react';

export const BrandLogo: React.FC<{ compact?: boolean }> = ({ compact = false }) => {
  return (
    <div className="flex items-center gap-2.5 select-none">
      <div className="relative flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-900 via-blue-700 to-purple-700 text-white shadow-md shadow-blue-900/20">
        <GraduationCap className="h-5 w-5" />
        <span className="absolute -bottom-0.5 -right-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-emerald-500 ring-2 ring-white">
          <Sparkles className="h-2.5 w-2.5 text-white" />
        </span>
      </div>
      {!compact && (
        <div className="leading-tight">
          <div className="flex items-center gap-1.5">
            <span className="font-display text-lg font-extrabold tracking-tight text-blue-950">
              Edu<span className="text-purple-700">Tech</span>
            </span>
            <span className="hidden sm:inline-flex items-center rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-semibold text-emerald-700 border border-emerald-200">
              SDG 4
            </span>
          </div>
          <p className="text-[11px] font-medium text-slate-500 -mt-0.5">
            Your Doubt. The Right Expert.
          </p>
        </div>
      )}
    </div>
  );
};

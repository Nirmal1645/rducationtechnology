import React from 'react';
import {
  Bell,
  Compass,
  CreditCard,
  History,
  Home,
  LayoutDashboard,
  LogOut,
  MapPin,
  ShieldCheck,
  Sparkles,
  User,
  Zap
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { BrandLogo } from './BrandLogo';
import { AppScreen, UserRole } from '../types/EduTech';

export const Navbar: React.FC = () => {
  const {
    currentUser,
    activeScreen,
    setActiveScreen,
    switchDemoRole,
    logout,
    studentLocation,
    consultations,
    experts
  } = useApp();

  if (!currentUser || activeScreen === 'landing' || activeScreen === 'auth') return null;

  const pendingExpertRequests =
    currentUser.role === 'expert'
      ? consultations.filter((c) => c.expertId === currentUser.id && c.status === 'pending').length
      : 0;

  const pendingVerifications =
    currentUser.role === 'admin'
      ? experts.filter((e) => e.verificationStatus === 'Pending Verification').length
      : 0;

  const studentNav: { id: AppScreen; label: string; icon: React.ReactNode }[] = [
    { id: 'student-home', label: 'Home', icon: <Home className="h-5 w-5" /> },
    { id: 'find-expert', label: 'Find Expert', icon: <Compass className="h-5 w-5" /> },
    { id: 'instant-sos', label: 'SOS AI', icon: <Zap className="h-5 w-5" /> },
    { id: 'student-sessions', label: 'Sessions', icon: <History className="h-5 w-5" /> },
    { id: 'payments', label: 'Plans', icon: <CreditCard className="h-5 w-5" /> },
    { id: 'student-profile', label: 'Profile', icon: <User className="h-5 w-5" /> }
  ];

  const expertNav: { id: AppScreen; label: string; icon: React.ReactNode }[] = [
    { id: 'expert-dashboard', label: 'Dashboard', icon: <LayoutDashboard className="h-5 w-5" /> },
    { id: 'expert-onboarding', label: 'Edit Profile', icon: <User className="h-5 w-5" /> }
  ];

  const adminNav: { id: AppScreen; label: string; icon: React.ReactNode }[] = [
    { id: 'admin-dashboard', label: 'Admin Console', icon: <ShieldCheck className="h-5 w-5" /> }
  ];

  const navItems =
    currentUser.role === 'student'
      ? studentNav
      : currentUser.role === 'expert'
      ? expertNav
      : adminNav;

  return (
    <>
      {/* Desktop & Mobile Top App Bar */}
      <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-2.5 sm:px-6">
          <div className="flex items-center gap-4">
            <button
              onClick={() =>
                setActiveScreen(
                  currentUser.role === 'student'
                    ? 'student-home'
                    : currentUser.role === 'expert'
                    ? 'expert-dashboard'
                    : 'admin-dashboard'
                )
              }
              className="text-left focus:outline-none"
            >
              <BrandLogo />
            </button>

            {currentUser.role === 'student' && (
              <div className="hidden lg:flex items-center gap-1.5 rounded-full bg-slate-100 px-3 py-1.5 text-xs font-medium text-slate-700">
                <MapPin className="h-3.5 w-3.5 text-blue-700" />
                <span className="max-w-[170px] truncate">{studentLocation.area}</span>
              </div>
            )}
          </div>

          {/* Desktop Navigation Pills */}
          <nav className="hidden md:flex items-center gap-1">
            {navItems.map((item) => {
              const isActive = activeScreen === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveScreen(item.id)}
                  className={`flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-sm font-semibold transition-all ${
                    isActive
                      ? item.id === 'instant-sos'
                        ? 'bg-purple-700 text-white shadow-sm'
                        : 'bg-blue-900 text-white shadow-sm'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                  }`}
                >
                  {item.icon}
                  <span>{item.label}</span>
                  {item.id === 'expert-dashboard' && pendingExpertRequests > 0 && (
                    <span className="ml-1 rounded-full bg-emerald-500 px-1.5 py-0.5 text-[10px] font-bold text-white">
                      {pendingExpertRequests}
                    </span>
                  )}
                  {item.id === 'admin-dashboard' && pendingVerifications > 0 && (
                    <span className="ml-1 rounded-full bg-amber-500 px-1.5 py-0.5 text-[10px] font-bold text-white">
                      {pendingVerifications}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          {/* Demo Role Switcher & User Actions */}
          <div className="flex items-center gap-2">
            <div className="hidden sm:flex items-center rounded-xl border border-slate-200 bg-slate-50 p-0.5 text-xs">
              {(['student', 'expert', 'admin'] as UserRole[]).map((r) => (
                <button
                  key={r}
                  onClick={() => switchDemoRole(r)}
                  className={`rounded-lg px-2.5 py-1 font-semibold capitalize transition ${
                    currentUser.role === r
                      ? 'bg-white text-blue-900 shadow-xs ring-1 ring-slate-200'
                      : 'text-slate-500 hover:text-slate-800'
                  }`}
                >
                  {r}
                </button>
              ))}
            </div>

            <button
              onClick={() => {
                if (currentUser.role === 'student') setActiveScreen('student-sessions');
                else if (currentUser.role === 'expert') setActiveScreen('expert-dashboard');
                else setActiveScreen('admin-dashboard');
              }}
              className="relative flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
              title="Notifications"
            >
              <Bell className="h-4 w-4" />
              {(pendingExpertRequests > 0 || pendingVerifications > 0) && (
                <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-emerald-500 ring-2 ring-white" />
              )}
            </button>

            <button
              onClick={logout}
              className="flex h-9 items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-2.5 text-xs font-semibold text-slate-600 hover:bg-rose-50 hover:text-rose-700 hover:border-rose-200 transition"
              title="Sign Out"
            >
              <LogOut className="h-4 w-4" />
              <span className="hidden lg:inline">Exit</span>
            </button>
          </div>
        </div>

        {/* Mobile Quick Role Strip for Hackathon Demo */}
        <div className="flex sm:hidden items-center justify-between border-t border-slate-100 bg-slate-50/80 px-4 py-1.5 text-[11px]">
          <span className="flex items-center gap-1 font-medium text-slate-500">
            <Sparkles className="h-3 w-3 text-purple-600" />
            Demo Role:
          </span>
          <div className="flex gap-1">
            {(['student', 'expert', 'admin'] as UserRole[]).map((r) => (
              <button
                key={r}
                onClick={() => switchDemoRole(r)}
                className={`rounded-md px-2 py-0.5 font-semibold capitalize ${
                  currentUser.role === r
                    ? 'bg-blue-900 text-white'
                    : 'bg-white text-slate-600 border border-slate-200'
                }`}
              >
                {r}
              </button>
            ))}
          </div>
        </div>
      </header>

      {/* Mobile Bottom Navigation */}
      {currentUser.role === 'student' && (
        <nav className="fixed bottom-0 left-0 right-0 z-40 border-t border-slate-200 bg-white/95 backdrop-blur-md md:hidden">
          <div className="mx-auto grid max-w-md grid-cols-5 px-1 py-1.5">
            {studentNav.slice(0, 5).map((item) => {
              const isActive = activeScreen === item.id;
              const isSos = item.id === 'instant-sos';
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveScreen(item.id)}
                  className={`flex flex-col items-center justify-center gap-0.5 rounded-xl py-1 text-[11px] font-semibold transition ${
                    isSos
                      ? isActive
                        ? 'text-purple-700'
                        : 'text-purple-600'
                      : isActive
                      ? 'text-blue-900'
                      : 'text-slate-500'
                  }`}
                >
                  <div
                    className={`rounded-xl p-1.5 ${
                      isSos
                        ? 'bg-gradient-to-br from-purple-600 to-blue-700 text-white shadow-sm'
                        : isActive
                        ? 'bg-blue-50 text-blue-900'
                        : ''
                    }`}
                  >
                    {item.icon}
                  </div>
                  <span>{item.label}</span>
                </button>
              );
            })}
          </div>
        </nav>
      )}
    </>
  );
};

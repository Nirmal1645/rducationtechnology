import React from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { Navbar } from './components/Navbar';
import { LandingAuthPage } from './pages/LandingAuthPage';
import { StudentDashboard } from './pages/StudentDashboard';
import { FindExpertFlow } from './pages/FindExpertFlow';
import { InstantDoubtSOS } from './pages/InstantDoubtSOS';
import { LiveConsultationRoom } from './pages/LiveConsultationRoom';
import { StudentSessionsPage } from './pages/StudentSessionsPage';
import { PaymentsPage, StudentProfilePage } from './pages/PaymentsAndProfilePage';
import { ExpertDashboard } from './pages/ExpertDashboard';
import { ExpertOnboardingPage } from './pages/ExpertOnboardingPage';
import { AdminDashboard } from './pages/AdminDashboard';
import { CheckCircle2 } from 'lucide-react';

const AppRouter: React.FC = () => {
  const { currentUser, activeScreen, toastMessage } = useApp();

  const renderScreen = () => {
    if (activeScreen === 'expert-onboarding') {
      return <ExpertOnboardingPage />;
    }
    if (!currentUser || activeScreen === 'landing' || activeScreen === 'auth') {
      return <LandingAuthPage />;
    }

    switch (activeScreen) {
      case 'student-home':
        return <StudentDashboard />;
      case 'find-expert':
        return <FindExpertFlow />;
      case 'instant-sos':
        return <InstantDoubtSOS />;
      case 'consultation-room':
        return <LiveConsultationRoom />;
      case 'student-sessions':
        return <StudentSessionsPage />;
      case 'payments':
        return <PaymentsPage />;
      case 'student-profile':
        return <StudentProfilePage />;
      case 'expert-dashboard':
        return <ExpertDashboard />;
      case 'admin-dashboard':
        return <AdminDashboard />;
      default:
        return currentUser.role === 'expert' ? (
          <ExpertDashboard />
        ) : currentUser.role === 'admin' ? (
          <AdminDashboard />
        ) : (
          <StudentDashboard />
        );
    }
  };

  return (
    <div className="min-h-screen bg-white text-slate-900">
      <Navbar />
      {renderScreen()}

      {toastMessage && (
        <div className="animate-slide-up fixed bottom-20 left-1/2 z-50 flex -translate-x-1/2 items-center gap-2 rounded-2xl bg-slate-900 px-4 py-2.5 text-xs font-bold text-white shadow-xl md:bottom-6">
          <CheckCircle2 className="h-4 w-4 text-emerald-400" />
          <span>{toastMessage}</span>
        </div>
      )}
    </div>
  );
};

export function App() {
  return (
    <AppProvider>
      <AppRouter />
    </AppProvider>
  );
}

export default App;

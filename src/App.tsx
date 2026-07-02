import React from 'react';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { Navbar, Sidebar, useNavigation } from './components/Layout';
import HomePage from './pages/HomePage';
import AuthPage from './pages/AuthPage';
import DashboardPage from './pages/DashboardPage';
import TrackingPage from './pages/TrackingPage';
import PredictionPage from './pages/PredictionPage';
import DriverPage from './pages/DriverPage';
import SpeedPage from './pages/SpeedPage';
import EmergencyPage from './pages/EmergencyPage';
import NotificationsPage from './pages/NotificationsPage';
import ReportsPage from './pages/ReportsPage';
import AnalyticsPage from './pages/AnalyticsPage';
import AdminPage from './pages/AdminPage';

function AppContent() {
  const { currentPage, setCurrentPage } = useNavigation();
  const { loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 border-2 border-blue-500/30 border-t-blue-500 rounded-full animate-spin" />
          <span className="text-slate-500 text-sm">Loading SmartTrack AI...</span>
        </div>
      </div>
    );
  }

  if (currentPage === 'home') {
    return (
      <>
        <Navbar currentPage={currentPage} setCurrentPage={setCurrentPage} />
        <HomePage setCurrentPage={setCurrentPage} />
      </>
    );
  }

  if (currentPage === 'auth') {
    return <AuthPage onSuccess={() => setCurrentPage('dashboard')} />;
  }

  const pageComponents: Record<string, React.ReactNode> = {
    dashboard: <DashboardPage />,
    tracking: <TrackingPage />,
    prediction: <PredictionPage />,
    driver: <DriverPage />,
    speed: <SpeedPage />,
    emergency: <EmergencyPage />,
    notifications: <NotificationsPage />,
    reports: <ReportsPage />,
    analytics: <AnalyticsPage />,
    admin: <AdminPage />,
  };

  return (
    <div className="min-h-screen bg-slate-950 flex flex-col">
      <Navbar currentPage={currentPage} setCurrentPage={setCurrentPage} />
      <div className="flex flex-1 pt-16">
        <Sidebar currentPage={currentPage} setCurrentPage={setCurrentPage} />
        <main className="flex-1 overflow-hidden">
          {pageComponents[currentPage] ?? <DashboardPage />}
        </main>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}

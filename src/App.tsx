import React, { useState } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { NotificationProvider } from './context/NotificationContext';
import { Navbar } from './components/common/Navbar';
import { Sidebar } from './components/common/Sidebar';
import { ToastContainer, ToastMessage } from './components/common/Toast';
import { LoginPage } from './pages/LoginPage';
import { StudentProfilePage } from './pages/student/StudentProfilePage';
import { StudentDashboardPage } from './pages/student/StudentDashboardPage';
import { SemesterResultsPage } from './pages/student/SemesterResultsPage';
import { PerformanceAnalyticsPage } from './pages/student/PerformanceAnalyticsPage';
import { RetakeCenterPage } from './pages/student/RetakeCenterPage';
import { StudentNotificationsPage } from './pages/student/StudentNotificationsPage';
import { ProfileSettingsPage } from './pages/student/ProfileSettingsPage';

function StudentPortalShell() {
  const { isAuthenticated, isLoading } = useAuth();
  const [currentPage, setCurrentPage] = useState<string>('profile');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const showToast = (type: 'success' | 'error' | 'info', message: string) => {
    const id = `${Date.now()}-${Math.random()}`;
    setToasts(prev => [...prev, { id, type, message }]);
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id));
    }, 4500);
  };

  const dismissToast = (id: string) => {
    setToasts(prev => prev.filter(t => t.id !== id));
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="text-center space-y-3">
          <div className="w-10 h-10 border-4 border-emerald-700 border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-sm font-semibold text-slate-600">Loading PUST ResultTrack...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <LoginPage />;
  }

  const renderPage = () => {
    switch (currentPage) {
      case 'profile':
        return <StudentProfilePage onNavigate={setCurrentPage} />;
      case 'dashboard':
        return <StudentDashboardPage onNavigate={setCurrentPage} />;
      case 'results':
        return <SemesterResultsPage onNavigate={setCurrentPage} />;
      case 'analytics':
        return <PerformanceAnalyticsPage onNavigate={setCurrentPage} />;
      case 'retake':
        return <RetakeCenterPage onNavigate={setCurrentPage} showToast={showToast} />;
      case 'notifications':
        return <StudentNotificationsPage onNavigate={setCurrentPage} />;
      case 'settings':
        return <ProfileSettingsPage onNavigate={setCurrentPage} showToast={showToast} />;
      default:
        return <StudentProfilePage onNavigate={setCurrentPage} />;
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <Navbar
        onMenuToggle={() => setSidebarOpen(prev => !prev)}
        onNavigate={setCurrentPage}
      />

      <div className="flex-1 flex min-h-0">
        <Sidebar
          currentPage={currentPage}
          onNavigate={setCurrentPage}
          isOpen={sidebarOpen}
          onClose={() => setSidebarOpen(false)}
        />

        <main className="flex-1 min-w-0 p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto w-full">
          {renderPage()}
        </main>
      </div>

      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <NotificationProvider>
        <StudentPortalShell />
      </NotificationProvider>
    </AuthProvider>
  );
}

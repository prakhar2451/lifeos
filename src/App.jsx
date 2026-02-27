import { BrowserRouter, Routes, Route, Outlet } from 'react-router-dom';
import { ConfigProvider } from './context/ConfigContext';
import { ThemeProvider } from './context/ThemeContext';
import { AuthProvider, useAuth } from './context/AuthContext';
import { useState } from 'react';
import Sidebar from './components/Sidebar';
import Dashboard from './pages/Dashboard';
import DailyTracker from './pages/DailyTracker';
import DSATracker from './pages/DSATracker';
import ProjectTracker from './pages/ProjectTracker';
import TimeTracker from './pages/TimeTracker';
import Checklists from './pages/Checklists';
import WeeklyReview from './pages/WeeklyReview';
import Settings from './pages/Settings';
import FocusTimer from './pages/FocusTimer';
import HabitTracker from './pages/HabitTracker';
import BodyTracker from './pages/BodyTracker';
import Profile from './pages/Profile';
import DopamineControl from './pages/DopamineControl';
import Analytics from './pages/Analytics';
import Onboarding from './pages/Onboarding';
import AuthPage from './pages/AuthPage';

function Layout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="flex min-h-screen">
      {sidebarOpen && (
        <div
          className="sidebar-overlay md:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      <main className="flex-1 md:ml-64 min-h-screen transition-all duration-300">
        <Outlet context={{ onMenuClick: () => setSidebarOpen(true) }} />
      </main>
    </div>
  );
}

function AppContent() {
  const { isAuthenticated, loading } = useAuth();
  const authSkipped = localStorage.getItem('auth-skipped') === 'true';
  const [onboarded, setOnboarded] = useState(
    () => localStorage.getItem('onboarding-complete') === 'true'
  );

  // Show loading spinner while checking auth
  if (loading) {
    return (
      <div className="min-h-screen bg-surface-950 flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-primary-500/30 border-t-primary-500 rounded-full animate-spin" />
      </div>
    );
  }

  // Show auth page if not authenticated and not skipped
  if (!isAuthenticated && !authSkipped) {
    return <AuthPage />;
  }

  // Show onboarding for first-time users
  if (!onboarded) {
    return <Onboarding onComplete={() => setOnboarded(true)} />;
  }

  return (
    <BrowserRouter>
      <Routes>
        <Route element={<Layout />}>
          <Route path="/" element={<Dashboard />} />
          <Route path="/daily" element={<DailyTracker />} />
          <Route path="/dsa" element={<DSATracker />} />
          <Route path="/projects" element={<ProjectTracker />} />
          <Route path="/time" element={<TimeTracker />} />
          <Route path="/focus" element={<FocusTimer />} />
          <Route path="/habits" element={<HabitTracker />} />
          <Route path="/body" element={<BodyTracker />} />
          <Route path="/dopamine" element={<DopamineControl />} />
          <Route path="/analytics" element={<Analytics />} />
          <Route path="/checklists" element={<Checklists />} />
          <Route path="/review" element={<WeeklyReview />} />
          <Route path="/profile" element={<Profile />} />
          <Route path="/settings" element={<Settings />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <ConfigProvider>
          <AppContent />
        </ConfigProvider>
      </AuthProvider>
    </ThemeProvider>
  );
}

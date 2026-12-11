import React from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { LoadingSpinner } from './components/common/LoadingSpinner.jsx';
import { ToastContainer } from './components/common/ToastContainer.jsx';
import { Footer } from './components/layout/Footer.jsx';
import { Navbar } from './components/layout/Navbar.jsx';
import { AuthProvider, useAuth } from './context/AuthContext.jsx';
import { ToastProvider } from './context/ToastContext.jsx';
import { AdminPanelPage } from './pages/AdminPanelPage.jsx';
import { AttendeeManagementPage } from './pages/AttendeeManagementPage.jsx';
import { AuthPage } from './pages/AuthPage.jsx';
import { CheckinScannerPage } from './pages/CheckinScannerPage.jsx';
import { EventDetailPage } from './pages/EventDetailPage.jsx';
import { ExploreEventsPage } from './pages/ExploreEventsPage.jsx';
import { HomePage } from './pages/HomePage.jsx';
import { ManageEventsPage } from './pages/ManageEventsPage.jsx';
import { MyTicketsPage } from './pages/MyTicketsPage.jsx';
import { NotificationsPage } from './pages/NotificationsPage.jsx';
import { OrganizerDashboardPage } from './pages/OrganizerDashboardPage.jsx';
import { ProfilePage } from './pages/ProfilePage.jsx';
import { ReportsAnalyticsPage } from './pages/ReportsAnalyticsPage.jsx';
import { TicketPolicyPage } from './pages/TicketPolicyPage.jsx';
import { FaqPage } from './pages/FaqPage.jsx';
import { ModuleShowcasePage } from './pages/ModuleShowcasePage.jsx';

function ProtectedRoute({ children, roles = null }) {
  const { user, loading, isAuthenticated } = useAuth();
  if (loading) return <LoadingSpinner label="Verifying session..." />;
  if (!isAuthenticated) return <Navigate to="/auth" replace />;
  if (roles && !roles.includes(user.role)) return <Navigate to="/" replace />;
  return children;
}

function AppRoutes() {
  return (
    <div className="app-shell">
      <Navbar />
      <main className="main-content">
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/explore" element={<ExploreEventsPage />} />
          <Route path="/events/:id" element={<EventDetailPage />} />
          <Route path="/policy" element={<TicketPolicyPage />} />
          <Route path="/faq" element={<FaqPage />} />
          <Route path="/modules" element={<ModuleShowcasePage />} />
          <Route path="/auth" element={<AuthPage />} />

          <Route
            path="/profile"
            element={
              <ProtectedRoute>
                <ProfilePage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/my-tickets"
            element={
              <ProtectedRoute>
                <MyTicketsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/notifications"
            element={
              <ProtectedRoute>
                <NotificationsPage />
              </ProtectedRoute>
            }
          />

          <Route
            path="/organizer"
            element={
              <ProtectedRoute roles={['organizer', 'admin']}>
                <OrganizerDashboardPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/organizer/events"
            element={
              <ProtectedRoute roles={['organizer', 'admin']}>
                <ManageEventsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/organizer/checkin"
            element={
              <ProtectedRoute roles={['organizer', 'admin']}>
                <CheckinScannerPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/organizer/attendees"
            element={
              <ProtectedRoute roles={['organizer', 'admin']}>
                <AttendeeManagementPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/organizer/reports"
            element={
              <ProtectedRoute roles={['organizer', 'admin']}>
                <ReportsAnalyticsPage />
              </ProtectedRoute>
            }
          />

          <Route
            path="/admin"
            element={
              <ProtectedRoute roles={['admin']}>
                <AdminPanelPage />
              </ProtectedRoute>
            }
          />

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
      <Footer />
      <ToastContainer />
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <ToastProvider>
          <AppRoutes />
        </ToastProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}

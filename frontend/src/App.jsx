import { useEffect, useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate, Outlet } from 'react-router-dom';
import { Loader2 } from 'lucide-react';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { authApi } from './api/client';
import { clearAuthSession, getStoredUser, getToken, saveAuthSession } from './utils/auth';
import Navbar from './components/Navbar';
import LandingPage from './pages/LandingPage';
import EventsPage from './pages/EventsPage';
import AuthPage from './pages/AuthPage';
import DashboardPage from './pages/DashboardPage';
import AdminDashboard from './pages/AdminDashboard';
import AdminEventBookingsPage from './pages/AdminEventBookingsPage';
import MyBookingsPage from './pages/MyBookingsPage';

function MainLayout({ user, isAdmin, onLogout }) {
  return (
    <div className="bg-cosmic min-h-screen text-slate-100">
      <Navbar user={user} isAdmin={isAdmin} onLogout={onLogout} />
      <Outlet context={{ user, isAdmin }} />
    </div>
  );
}

function ProtectedRoute({ isAuthenticated }) {
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }
  return <Outlet />;
}

function AdminRoute({ isAdmin }) {
  if (!isAdmin) {
    return <Navigate to="/dashboard" replace />;
  }
  return <Outlet />;
}

export default function App() {
  const [user, setUser] = useState(() => getStoredUser());
  const [verifying, setVerifying] = useState(() => Boolean(getToken()));

  useEffect(() => {
    let active = true;
    async function verifyToken() {
      const token = getToken();
      if (!token) {
        setVerifying(false);
        return;
      }
      try {
        const data = await authApi.me();
        if (active) {
          setUser(data.user);
          saveAuthSession(token, data.user);
        }
      } catch {
        if (active) {
          clearAuthSession();
          setUser(null);
        }
      } finally {
        if (active) setVerifying(false);
      }
    }
    verifyToken();
    return () => {
      active = false;
    };
  }, []);

  const handleAuthSuccess = (authenticatedUser) => {
    setUser(authenticatedUser);
  };

  const handleLogout = () => {
    clearAuthSession();
    setUser(null);
  };

  if (verifying) {
    return (
      <div className="bg-cosmic flex min-h-screen items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-[#ec4899]" />
      </div>
    );
  }

  const isAuthenticated = Boolean(user && getToken());
  const isAdmin = user?.role === 'admin';
  const defaultDashboard = isAdmin ? '/admin/dashboard' : '/dashboard';

  return (
    <BrowserRouter>
      <ToastContainer
        position="bottom-right"
        autoClose={3500}
        hideProgressBar={false}
        newestOnTop
        closeOnClick
        pauseOnHover
        theme="dark"
      />
      <Routes>
        {/* Public & Navbar-wrapped pages */}
        <Route element={<MainLayout user={user} isAdmin={isAdmin} onLogout={handleLogout} />}>
          <Route
            path="/"
            element={<LandingPage isAdmin={isAdmin} isAuthenticated={isAuthenticated} />}
          />
          <Route
            path="/events"
            element={<EventsPage isAuthenticated={isAuthenticated} isAdmin={isAdmin} />}
          />
          <Route
            path="/login"
            element={
              isAuthenticated ? (
                <Navigate to={defaultDashboard} replace />
              ) : (
                <AuthPage initialMode="login" onAuthSuccess={handleAuthSuccess} />
              )
            }
          />
          <Route
            path="/register"
            element={
              isAuthenticated ? (
                <Navigate to={defaultDashboard} replace />
              ) : (
                <AuthPage initialMode="register" onAuthSuccess={handleAuthSuccess} />
              )
            }
          />
          <Route element={<ProtectedRoute isAuthenticated={isAuthenticated} />}>
            <Route path="/bookings" element={<MyBookingsPage />} />
            <Route
              path="/dashboard"
              element={<DashboardPage user={user} isAdmin={isAdmin} onLogout={handleLogout} />}
            />
            <Route element={<AdminRoute isAdmin={isAdmin} />}>
              <Route
                path="/admin/dashboard"
                element={<AdminDashboard user={user} onLogout={handleLogout} />}
              />
              <Route
                path="/admin/bookings"
                element={<AdminEventBookingsPage user={user} onLogout={handleLogout} />}
              />
              <Route path="/admin" element={<Navigate to="/admin/dashboard" replace />} />
            </Route>
          </Route>
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

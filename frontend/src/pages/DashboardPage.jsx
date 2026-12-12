import { Navigate } from 'react-router-dom';
import UserDashboard from './UserDashboard';

/**
 * Main Dashboard dispatcher:
 * Redirects admin users to /admin/dashboard and renders UserDashboard for standard users.
 */
export default function DashboardPage({ user, isAdmin, onLogout }) {
  if (isAdmin) {
    return <Navigate to="/admin/dashboard" replace />;
  }

  return <UserDashboard user={user} onLogout={onLogout} />;
}

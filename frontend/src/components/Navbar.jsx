import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  Home,
  Calendar,
  BookmarkCheck,
  ShieldCheck,
  LogOut,
  Menu,
  X,
} from 'lucide-react';
import { toast } from 'react-toastify';
import adminIcon from '../../assets/adminIcon.png';
import loginIcon from '../../assets/loginIcon.png';
import logo from '../../assets/logo.png';

export default function Navbar({ user, isAdmin, onLogout }) {
  const location = useLocation();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  const isAuthenticated = Boolean(user);

  const handleLogout = () => {
    onLogout();
    toast.info('Logged out successfully.');
    setMobileOpen(false);
    navigate('/');
  };

  const navLinks = isAuthenticated
    ? [
        { to: '/', label: 'Home', icon: Home },
        { to: '/events', label: 'Events', icon: Calendar },
        {
          to: isAdmin ? '/admin/dashboard' : '/dashboard',
          label: 'Dashboard',
          icon: ShieldCheck,
        },
      ]
    : [
        { to: '/', label: 'Home', icon: Home },
        { to: '/events', label: 'Events', icon: Calendar },
      ];

  const isActive = (path) => location.pathname === path;

  return (
    <header className="sticky top-0 z-40 border-b border-fuchsia-500/15 bg-[#0c0618]/85 backdrop-blur-xl">
      <div className="nav-container mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
        {/* Brand */}
        <Link
          to="/"
          className="flex items-center gap-2.5 text-base font-extrabold uppercase tracking-[0.22em] text-white transition hover:opacity-90"
        >
          <img
            src={logo}
            alt="EventLy Logo"
            className="h-9 w-9 rounded-lg object-contain drop-shadow-[0_0_12px_rgba(217,27,143,0.45)]"
          />
          <span>
            Event<span className="text-[#ec4899]">Ly</span>
          </span>
        </Link>

        {/* Centered Uppercase Nav */}
        <nav className="hidden items-center gap-6 md:flex">
          {navLinks.map(({ to, label }) => (
            <Link
              key={to}
              to={to}
              className={`relative py-1 text-xs font-bold uppercase tracking-[0.16em] transition-colors ${
                isActive(to) ? 'text-[#ec4899]' : 'text-slate-300 hover:text-white'
              }`}
            >
              {label}
              {isActive(to) && (
                <span className="absolute -bottom-1 left-0 right-0 h-0.5 rounded-full bg-[#d91b8f]" />
              )}
            </Link>
          ))}
        </nav>

        {/* Right Side: Auth Buttons OR User + Logout */}
        <div className="hidden items-center gap-3 md:flex">
          {isAuthenticated ? (
            <>
              <div className="flex items-center gap-2 rounded-full border border-fuchsia-500/20 bg-[#150c28] px-3 py-1.5 text-xs">
                <span className="h-2 w-2 rounded-full bg-emerald-400" />
                <span className="font-semibold text-slate-200">{user?.name}</span>
                {isAdmin && (
                  <span className="rounded bg-[#d91b8f]/25 px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-pink-300">
                    Admin
                  </span>
                )}
              </div>
              <button
                onClick={handleLogout}
                className="flex items-center gap-1.5 rounded-full border border-slate-700/80 bg-[#150c28] px-3.5 py-1.5 text-xs font-bold uppercase tracking-wider text-slate-300 transition hover:border-[#d91b8f]/60 hover:text-pink-300"
              >
                <LogOut className="h-3.5 w-3.5" />
                Logout
              </button>
            </>
          ) : (
            <>
              <Link
                to="/login"
                className={`flex items-center gap-1.5 rounded-full border px-4 py-1.5 text-xs font-bold uppercase tracking-wider transition ${
                  isActive('/login')
                    ? 'border-[#d91b8f] bg-[#d91b8f]/20 text-pink-200'
                    : 'border-slate-700/80 bg-[#150c28] text-slate-200 hover:border-[#d91b8f]/60 hover:text-white'
                }`}
              >
                <img src={loginIcon} alt="" aria-hidden="true" className="h-4 w-4 object-contain" />
                Login
              </Link>
              <Link
                to="/register"
                className="flex items-center gap-1.5 rounded-full bg-[#d91b8f] px-4 py-1.5 text-xs font-extrabold uppercase tracking-wider text-white shadow-lg shadow-[#d91b8f]/30 transition hover:bg-[#ec4899]"
              >
                <img src={adminIcon} alt="" aria-hidden="true" className="h-5 w-5 object-contain" />
                Sign Up
              </Link>
            </>
          )}
        </div>

        {/* Mobile Hamburger */}
        <button
          type="button"
          aria-label="Toggle navigation menu"
          onClick={() => setMobileOpen((prev) => !prev)}
          className="flex h-10 w-10 items-center justify-center rounded-xl border border-fuchsia-500/20 bg-[#150c28] text-slate-200 md:hidden"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="animate-fade-in-up border-t border-fuchsia-500/15 bg-[#0c0618] px-4 py-4 md:hidden">
          {isAuthenticated && (
            <div className="mb-3 flex items-center justify-between rounded-xl border border-fuchsia-500/20 bg-[#150c28] px-3 py-2">
              <div>
                <p className="text-sm font-semibold text-white">{user?.name}</p>
                <p className="text-xs text-slate-400">{user?.email}</p>
              </div>
              {isAdmin && (
                <span className="rounded bg-[#d91b8f]/25 px-2 py-0.5 text-[10px] font-bold uppercase text-pink-300">
                  Admin
                </span>
              )}
            </div>
          )}

          <div className="flex flex-col gap-1.5">
            {navLinks.map(({ to, label, icon: Icon }) => (
              <Link
                key={to}
                to={to}
                onClick={() => setMobileOpen(false)}
                className={`flex items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-xs font-bold uppercase tracking-wider transition ${
                  isActive(to)
                    ? 'bg-[#d91b8f]/20 text-pink-300 ring-1 ring-[#d91b8f]/40'
                    : 'text-slate-300 hover:bg-[#150c28]'
                }`}
              >
                <Icon className="h-4 w-4" />
                {label}
              </Link>
            ))}

            {isAuthenticated ? (
              <button
                onClick={handleLogout}
                className="mt-2 flex items-center justify-center gap-2 rounded-xl border border-rose-500/30 bg-rose-500/10 px-3.5 py-2.5 text-xs font-bold uppercase tracking-wider text-rose-300"
              >
                <LogOut className="h-4 w-4" />
                Logout
              </button>
            ) : (
              <div className="mt-2 grid grid-cols-2 gap-2">
                <Link
                  to="/login"
                  onClick={() => setMobileOpen(false)}
                  className="flex items-center justify-center gap-1.5 rounded-xl border border-slate-700 bg-[#150c28] py-2.5 text-xs font-bold uppercase tracking-wider text-slate-200"
                >
                  <img src={loginIcon} alt="" aria-hidden="true" className="h-4 w-4 object-contain" />
                  Login
                </Link>
                <Link
                  to="/register"
                  onClick={() => setMobileOpen(false)}
                  className="flex items-center justify-center gap-1.5 rounded-xl bg-[#d91b8f] py-2.5 text-xs font-extrabold uppercase tracking-wider text-white"
                >
                  <img src={adminIcon} alt="" aria-hidden="true" className="h-4 w-4 object-contain" />
                  Sign Up
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}

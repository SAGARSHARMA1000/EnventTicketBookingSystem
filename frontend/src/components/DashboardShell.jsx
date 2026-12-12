import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Menu, X, Search, LogOut, ArrowRight, Home } from 'lucide-react';
import { toast } from 'react-toastify';
import { HERO_POSTER_URL } from '../utils/eventMedia';

export default function DashboardShell({
  user,
  isAdmin,
  onLogout,
  navItems = [],
  banner,
  stats = [],
  searchValue = '',
  onSearchChange,
  searchPlaceholder = 'Search events...',
  children,
}) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  const handleLogout = () => {
    onLogout();
    toast.info('Logged out successfully.');
    navigate('/');
  };

  return (
    <div className="bg-cosmic flex min-h-[calc(100vh-65px)] text-slate-100">
      {/* Mobile Sidebar Backdrop */}
      {sidebarOpen && (
        <div
          onClick={() => setSidebarOpen(false)}
          className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm lg:hidden"
        />
      )}

      {/* Sidebar (Drawer on Mobile, Fixed on Laptop+) */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-64 flex-col justify-between border-r border-fuchsia-500/15 bg-[#100820]/95 p-5 backdrop-blur-xl transition-transform duration-300 lg:static lg:translate-x-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div>
          <div className="mb-8 flex items-center justify-between">
            {/* <Link
              to="/"
              className="flex items-center gap-2.5 text-base font-extrabold uppercase tracking-[0.2em] text-white"
            >
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-[#d91b8f] to-purple-600 shadow-lg shadow-[#d91b8f]/35">
                <svg viewBox="0 0 24 24" className="h-4 w-4 fill-white">
                  <path d="M12 3L3 20h18L12 3zm0 4.8L17.4 18H6.6L12 7.8z" />
                </svg>
              </span>
              <span>
                Event<span className="text-[#ec4899]">Pass</span>
              </span>
            </Link> */}
            <button
              type="button"
              onClick={() => setSidebarOpen(false)}
              className="rounded-lg p-1 text-slate-400 hover:text-white lg:hidden"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <nav className="space-y-1.5">
            {navItems.map(({ to, label, icon: Icon, onClick, active: activeOverride }) => {
              const active =
                activeOverride !== undefined ? activeOverride : Boolean(to && location.pathname === to);
              if (onClick) {
                return (
                  <button
                    key={label}
                    type="button"
                    onClick={() => {
                      setSidebarOpen(false);
                      onClick();
                    }}
                    className={`flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold transition ${
                      active
                        ? 'bg-linear-to-r from-[#d91b8f] to-purple-600 text-white shadow-lg shadow-[#d91b8f]/30'
                        : 'text-slate-300 hover:bg-fuchsia-500/10 hover:text-white'
                    }`}
                  >
                    <Icon className={`h-4 w-4 ${active ? 'text-white' : 'text-[#ec4899]'}`} />
                    {label}
                  </button>
                );
              }
              return (
                <Link
                  key={to}
                  to={to}
                  onClick={() => setSidebarOpen(false)}
                  className={`flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold transition ${
                    active
                      ? 'bg-linear-to-r from-[#d91b8f] to-purple-600 text-white shadow-lg shadow-[#d91b8f]/30'
                      : 'text-slate-300 hover:bg-fuchsia-500/10 hover:text-white'
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  {label}
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Bottom Sidebar Card */}
        <div className="space-y-3">

          <button
            type="button"
            onClick={handleLogout}
            className="flex w-full items-center justify-center gap-2 rounded-xl border border-rose-500/30 bg-rose-500/10 px-3.5 py-2.5 text-xs font-bold uppercase tracking-wider text-rose-300 transition hover:bg-rose-500/20"
          >
            <LogOut className="h-4 w-4" />
            Logout
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Workspace Toolbar (Mobile Sidebar Toggle + Search) */}
        {(onSearchChange || true) && (
          <div className="flex items-center justify-between gap-3 border-b border-fuchsia-500/15 bg-[#0c0618]/50 px-4 py-3 sm:px-6 lg:px-8">
            <div className="flex flex-1 items-center gap-3">
              <button
                type="button"
                aria-label="Open sidebar"
                onClick={() => setSidebarOpen(true)}
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-fuchsia-500/25 bg-[#150c28] text-slate-200 lg:hidden"
              >
                <Menu className="h-5 w-5" />
              </button>

              {onSearchChange && (
                <div className="relative w-full max-w-md">
                  <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    value={searchValue}
                    onChange={(e) => onSearchChange(e.target.value)}
                    placeholder={searchPlaceholder}
                    className="w-full rounded-full border border-fuchsia-500/20 bg-[#150c28] py-2 pl-10 pr-4 text-sm text-white placeholder-slate-400 focus:border-[#d91b8f] focus:outline-none"
                  />
                </div>
              )}
            </div>
          </div>
        )}

        {/* Dashboard Body */}
        <main className="mx-auto w-full max-w-7xl flex-1 space-y-6 px-4 py-6 sm:px-6 lg:px-8">
          {/* Hero Banner */}
          {banner && (
            <section className="animate-fade-in-up relative overflow-hidden rounded-2xl border border-fuchsia-500/25 bg-[#160b2c] p-6 shadow-2xl sm:p-8">
              <img
                src={HERO_POSTER_URL}
                alt="Event crowd"
                className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-35"
              />
              <div className="pointer-events-none absolute inset-0 bg-linear-to-r from-[#120724] via-[#120724]/85 to-[#d91b8f]/25" />

              <div className="relative z-10 max-w-xl space-y-3">
                <h1 className="text-2xl font-extrabold leading-tight text-white sm:text-3xl lg:text-4xl">
                  {banner.title}{' '}
                  <span className="bg-linear-to-r from-[#ec4899] to-fuchsia-400 bg-clip-text text-transparent">
                    {banner.highlight}
                  </span>
                </h1>
                <p className="text-xs text-slate-300 sm:text-sm">{banner.subtitle}</p>
                {banner.ctaLabel && (
                  <button
                    type="button"
                    onClick={banner.onCtaClick}
                    className="mt-2 inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#d91b8f] to-fuchsia-600 px-5 py-2.5 text-xs font-extrabold uppercase tracking-wider text-white shadow-lg shadow-[#d91b8f]/35 transition hover:from-[#ec4899] hover:to-fuchsia-500"
                  >
                    {banner.ctaLabel}
                    <ArrowRight className="h-4 w-4" />
                  </button>
                )}
              </div>
            </section>
          )}

          {/* Stats Row */}
          {stats.length > 0 && (
            <section className="animate-fade-in-up grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
              {stats.map(({ label, value, icon: Icon, iconSrc, badgeColor }) => (
                <div
                  key={label}
                  className="flex items-center gap-4 rounded-2xl border border-fuchsia-500/20 bg-[#150c28]/90 p-4 shadow-lg"
                >
                  <div
                    className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ${
                      badgeColor || 'bg-[#d91b8f]/20 text-[#ec4899]'
                    }`}
                  >
                    {iconSrc ? (
                      <img src={iconSrc} alt="" aria-hidden="true" className="h-10 w-10 object-contain" />
                    ) : Icon ? (
                      <Icon className="h-5 w-5" />
                    ) : null}
                  </div>
                  <div className="min-w-0">
                    <p className="truncate text-xs font-medium text-slate-400">{label}</p>
                    <p className="text-xl font-extrabold text-white">{value}</p>
                  </div>
                </div>
              ))}
            </section>
          )}

          {/* Role-Specific Content */}
          {children}
        </main>

        {/* Footer */}
        <footer className="border-t border-fuchsia-500/15 px-4 py-4 text-center text-xs text-slate-500 sm:px-6 lg:px-8">
          &copy; {new Date().getFullYear()} EventPass. All rights reserved.
        </footer>
      </div>
    </div>
  );
}

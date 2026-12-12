import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import blob3 from '../../assets/blob3.png';

export default function FooterSection({ onExplore, isAuthenticated = true }) {
  const scrollToEvents = () => {
    if (onExplore) {
      onExplore();
      return;
    }
    const el = document.getElementById('events-section');
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <footer className="mt-12 border-t border-fuchsia-500/15 pt-14 pb-8">
      {/* Divider Diamond Accent */}
      <div className="mx-auto mb-12 flex max-w-xs items-center justify-center gap-3">
        <span className="h-px flex-1 bg-gradient-to-r from-transparent to-fuchsia-500/50" />
        <span className="h-2.5 w-2.5 rotate-45 border border-fuchsia-400/70" />
        <span className="h-px flex-1 bg-linear-to-l from-transparent to-fuchsia-500/50" />
      </div>

      {/* Ready To Book CTA with 3D Animated Blob */}
      <div className="relative mx-auto flex max-w-2xl flex-col items-center justify-center overflow-visible py-14 text-center">
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
          <img
            src={blob3}
            alt=""
            aria-hidden="true"
            className="animate-blob-3d h-64 w-64 select-none object-contain opacity-85 drop-shadow-[0_0_38px_rgba(217,27,143,0.45)] sm:h-80 sm:w-80"
          />
        </div>

        <h2 className="relative z-10 text-3xl font-black uppercase tracking-wider text-white sm:text-4xl">
          Ready To Book?
        </h2>
        <p className="relative z-10 mt-2 max-w-md text-sm text-slate-300">
          Grab your seats for upcoming live shows or manage your active reservations.
        </p>

        <div className="relative z-10 mt-6 flex flex-wrap items-center justify-center gap-4">
          <button
            type="button"
            onClick={scrollToEvents}
            className="inline-flex items-center gap-2 rounded-full bg-[#d91b8f] px-6 py-2.5 text-xs font-extrabold uppercase tracking-wider text-white shadow-lg shadow-[#d91b8f]/35 transition hover:bg-[#ec4899]"
          >
            Find Events
            <ArrowRight className="h-4 w-4" />
          </button>
          <Link
            to={isAuthenticated ? '/bookings' : '/register'}
            className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/5 px-6 py-2.5 text-xs font-extrabold uppercase tracking-wider text-white transition hover:border-[#ec4899] hover:text-pink-200"
          >
            {isAuthenticated ? 'My Bookings' : 'Create Account'}
          </Link>
        </div>
      </div>

      {/* Bottom Legal Bar */}
      <div className="mt-10 flex flex-col items-center justify-between gap-3 border-t border-white/10 pt-6 text-xs text-slate-500 sm:flex-row">
        <p>&copy; {new Date().getFullYear()} EventPass. All rights reserved. Sagar Sharma</p>
        <div className="flex items-center gap-6">
          <span className="cursor-default transition hover:text-slate-300">Privacy Policy</span>
          <span className="cursor-default transition hover:text-slate-300">Terms of Use</span>
        </div>
      </div>
    </footer>
  );
}

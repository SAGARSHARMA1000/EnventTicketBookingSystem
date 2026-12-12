import { ArrowRight } from 'lucide-react';
import blob3 from '../../assets/blob3.png';

export default function AboutSection({ onExplore }) {
  const scrollToEvents = () => {
    if (onExplore) {
      onExplore();
      return;
    }
    const el = document.getElementById('events-section');
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <section className="animate-fade-in-up relative overflow-visible py-8 sm:py-12">
      {/* Top-Right 3D Blob3 Accent */}
      <img
        src={blob3}
        alt=""
        aria-hidden="true"
        className="animate-blob-3d pointer-events-none absolute -right-10 -top-10 z-0 h-44 w-44 select-none object-contain opacity-75 drop-shadow-[0_0_32px_rgba(217,27,143,0.4)] sm:h-56 sm:w-56"
      />
      <div className="relative z-10 grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
        {/* Left: Framed Event Image over Magenta Vertical Accent */}
        <div className="relative flex justify-center lg:col-span-5">
          <div className="relative w-full max-w-sm">
            <div className="absolute -bottom-4 -left-4 top-4 w-2/5 rounded-2xl bg-gradient-to-b from-[#d91b8f] to-purple-700 opacity-90" />
            <img
              src="https://images.unsplash.com/photo-1511578314322-379afb476865?auto=format&fit=crop&w=800&q=80"
              alt="Live conference and event audience"
              loading="lazy"
              className="relative z-10 h-72 w-full rounded-2xl border border-white/10 object-cover shadow-2xl sm:h-80"
            />
          </div>
        </div>

        {/* Right: Uppercase Heading, Copy & Circular Arrow CTA */}
        <div className="space-y-5 lg:col-span-7">
          <h2 className="text-2xl font-extrabold uppercase leading-tight tracking-tight text-white sm:text-3xl lg:text-4xl">
            Creating The Best{' '}
            <span className="text-[#ec4899]">Ticket Booking</span> Experience
          </h2>

          <div className="h-px w-full bg-gradient-to-r from-[#d91b8f] via-purple-500/40 to-transparent" />

          <p className="text-sm font-semibold text-slate-200">
            Looking for Concerts, Conferences, Sports Finals, or Theatre Shows?
          </p>

          <p className="max-w-xl text-sm leading-relaxed text-slate-400">
            Whether you&apos;re a music lover, tech enthusiast, or sports fan, EventPass makes
            reserving seats effortless. Every booking locks your ticket price at checkout,
            updates seat inventory atomically, and lets you cancel anytime before the event
            starts.
          </p>

          <button
            type="button"
            onClick={scrollToEvents}
            className="group inline-flex items-center gap-3 pt-1 text-xs font-extrabold uppercase tracking-[0.18em] text-white transition hover:text-[#ec4899]"
          >
            <span className="flex h-9 w-9 items-center justify-center rounded-full border border-fuchsia-500/50 bg-[#150c28] transition group-hover:border-[#d91b8f] group-hover:bg-[#d91b8f]">
              <ArrowRight className="h-4 w-4" />
            </span>
            Browse Upcoming Events
          </button>
        </div>
      </div>
    </section>
  );
}

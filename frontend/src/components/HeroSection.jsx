import { useEffect, useState } from 'react';
import { ChevronDown, ChevronLeft, ChevronRight, Plus, ArrowRight } from 'lucide-react';
import { HERO_CAROUSEL_ITEMS } from '../utils/eventMedia';
import blob3 from '../../assets/blob3.png';

export default function HeroSection({ isAdmin, onCreateEvent, onExplore }) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  const total = HERO_CAROUSEL_ITEMS.length;

  useEffect(() => {
    if (paused) return;
    const timer = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % total);
    }, 1200);
    return () => clearInterval(timer);
  }, [paused, total]);

  const prevSlide = () => setActiveIndex((prev) => (prev - 1 + total) % total);
  const nextSlide = () => setActiveIndex((prev) => (prev + 1) % total);

  const scrollToEvents = () => {
    if (onExplore) {
      onExplore();
      return;
    }
    const el = document.getElementById('events-section');
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  const getSlideStyle = (idx) => {
    const diff = (idx - activeIndex + total) % total;
    if (diff === 0) {
      return {
        transform: 'perspective(1100px) translate3d(0%, 0, 40px) rotateY(0deg) scale(1)',
        zIndex: 30,
        opacity: 1,
      };
    }
    if (diff === 1) {
      return {
        transform: 'perspective(1100px) translate3d(24%, 0, -60px) rotateY(-18deg) scale(0.84)',
        zIndex: 20,
        opacity: 0.65,
      };
    }
    if (diff === total - 1) {
      return {
        transform: 'perspective(1100px) translate3d(-24%, 0, -60px) rotateY(18deg) scale(0.84)',
        zIndex: 20,
        opacity: 0.65,
      };
    }
    return {
      transform: 'perspective(1100px) translate3d(0, 0, -140px) scale(0.7)',
      zIndex: 10,
      opacity: 0,
      pointerEvents: 'none',
    };
  };

  return (
    <section className="hero-section animate-fade-in-up relative overflow-hidden rounded-3xl border border-fuchsia-500/20 bg-[#120824] px-5 py-10 shadow-2xl sm:px-10 sm:py-14 lg:px-14 lg:py-16">
      {/* Bottom-Left Blob3 Accent */}
      <img
        src={blob3}
        alt=""
        aria-hidden="true"
        className="animate-blob-3d pointer-events-none absolute -bottom-10 -left-10 z-0 h-44 w-44 select-none object-contain opacity-80 drop-shadow-[0_0_32px_rgba(217,27,143,0.4)] sm:h-56 sm:w-56"
      />
      {/* Subtle Magenta Smoke/Glow Accents */}
      <div className="animate-float-slow pointer-events-none absolute -left-24 bottom-0 h-72 w-72 rounded-full bg-[#d91b8f]/25 blur-3xl" />
      <div className="pointer-events-none absolute -right-16 top-10 h-64 w-64 rounded-full bg-purple-600/20 blur-3xl" />

      <div className="relative z-10 grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
        {/* Left: Stacked Bold Typography + Tilted Magenta Ribbon */}
        <div className="space-y-6 lg:col-span-6">
          <div className="space-y-1">
            <h1 className="hero-title font-extrabold uppercase tracking-tight text-white">
              <span className="block">LIVE</span>
              <span className="block">EVENTS</span>
            </h1>
            <div className="magenta-ribbon mt-2 inline-block px-5 py-1.5 sm:px-7 sm:py-2">
              <span className="text-2xl font-black uppercase tracking-wider text-white sm:text-4xl lg:text-5xl">
                PLATFORM
              </span>
            </div>
          </div>

          <p className="max-w-md text-sm leading-relaxed text-slate-300 sm:text-base">
            Discover concerts, tech conferences, sports finals, and theatre premieres. Lock in
            verified seats in seconds with real-time availability.
          </p>

          <div className="flex flex-wrap items-center gap-4 pt-1">
            <button
              type="button"
              onClick={scrollToEvents}
              className="group inline-flex items-center gap-2.5 rounded-full bg-white px-6 py-3 text-xs font-extrabold uppercase tracking-wider text-[#0c0618] shadow-lg transition hover:bg-pink-100"
            >
              Explore Events
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </button>

            {isAdmin && (
              <button
                type="button"
                onClick={onCreateEvent}
                className="inline-flex items-center gap-2 rounded-full border border-[#d91b8f]/60 bg-[#d91b8f]/15 px-5 py-3 text-xs font-extrabold uppercase tracking-wider text-pink-200 transition hover:bg-[#d91b8f]/30"
              >
                <Plus className="h-4 w-4" />
                Create Event
              </button>
            )}
          </div>
        </div>

        {/* Right: 3D Coverflow Image Carousel */}
        <div
          className="relative lg:col-span-6"
          onMouseEnter={() => setPaused(true)}
          onMouseLeave={() => setPaused(false)}
        >
          <div className="relative mx-auto flex h-60 w-full max-w-md items-center justify-center sm:h-72 lg:h-80">
            {HERO_CAROUSEL_ITEMS.map((item, idx) => {
              const isActive = idx === activeIndex;
              return (
                <div
                  key={item.id}
                  onClick={() => setActiveIndex(idx)}
                  style={getSlideStyle(idx)}
                  className={`absolute h-full w-[78%] cursor-pointer overflow-hidden rounded-2xl border bg-slate-950 shadow-2xl transition-all duration-500 ease-out sm:w-[80%] ${
                    isActive
                      ? 'border-[#ec4899]/70 shadow-[0_18px_45px_rgba(217,27,143,0.4)]'
                      : 'border-white/15 shadow-black/60'
                  }`}
                >
                  <img
                    src={item.image}
                    alt={item.title}
                    className="h-full w-full object-cover"
                  />
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0c0618]/90 via-[#0c0618]/20 to-transparent" />
                  <div className="absolute bottom-3 left-4 right-4 flex items-end justify-between gap-2">
                    <div>
                      <p className="text-[10px] font-bold uppercase tracking-widest text-[#ec4899]">
                        {item.subtitle}
                      </p>
                      <p className="text-sm font-extrabold text-white sm:text-base">
                        {item.title}
                      </p>
                    </div>
                    <span className="rounded-full bg-white/10 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-slate-200 backdrop-blur-md">
                      Live
                    </span>
                  </div>
                </div>
              );
            })}

            {/* Carousel Prev / Next Controls */}
            <button
              type="button"
              aria-label="Previous event highlight"
              onClick={prevSlide}
              className="absolute left-0 z-40 flex h-8 w-8 items-center justify-center rounded-full border border-white/20 bg-[#0c0618]/80 text-white backdrop-blur-md transition hover:border-[#ec4899] hover:bg-[#d91b8f]"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              aria-label="Next event highlight"
              onClick={nextSlide}
              className="absolute right-0 z-40 flex h-8 w-8 items-center justify-center rounded-full border border-white/20 bg-[#0c0618]/80 text-white backdrop-blur-md transition hover:border-[#ec4899] hover:bg-[#d91b8f]"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>

          {/* Dots & View Details */}
          <div className="mt-4 flex items-center justify-between px-4">
            <div className="flex items-center gap-1.5">
              {HERO_CAROUSEL_ITEMS.map((item, idx) => (
                <button
                  key={item.id}
                  type="button"
                  aria-label={`Show ${item.title}`}
                  onClick={() => setActiveIndex(idx)}
                  className={`h-1.5 rounded-full transition-all ${
                    idx === activeIndex ? 'w-6 bg-[#ec4899]' : 'w-2 bg-slate-600 hover:bg-slate-400'
                  }`}
                />
              ))}
            </div>

            <button
              type="button"
              onClick={scrollToEvents}
              className="hidden items-center gap-2 text-[11px] font-bold uppercase tracking-[0.2em] text-slate-400 transition hover:text-[#ec4899] lg:flex"
            >
              View Details
              <span className="h-px w-8 bg-[#d91b8f]" />
            </button>
          </div>
        </div>
      </div>

      {/* Centered Scroll Indicator */}
      <div className="relative z-10 mt-8 flex justify-center">
        <button
          type="button"
          onClick={scrollToEvents}
          aria-label="Scroll to events"
          className="flex h-9 w-9 items-center justify-center rounded-full bg-white text-[#0c0618] shadow-lg transition hover:scale-110 hover:bg-[#ec4899] hover:text-white"
        >
          <ChevronDown className="h-5 w-5" />
        </button>
      </div>
    </section>
  );
}

import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import {
  Search,
  SlidersHorizontal,
  XCircle,
  Loader2,
  CalendarX2,
} from 'lucide-react';
import { eventsApi } from '../api/client';
import EventCard from '../components/EventCard';
import BookingModal from '../components/BookingModal';
import FooterSection from '../components/FooterSection';

const INITIAL_FILTERS = {
  name: '',
  venue: '',
  category: '',
  startDate: '',
  endDate: '',
  minPrice: '',
  maxPrice: '',
};

export default function EventsPage({ isAuthenticated, isAdmin }) {
  const navigate = useNavigate();
  const [events, setEvents] = useState([]);
  const [filters, setFilters] = useState(INITIAL_FILTERS);
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [loading, setLoading] = useState(true);
  const [bookingEvent, setBookingEvent] = useState(null);

  const fetchEvents = useCallback(async (activeFilters = INITIAL_FILTERS) => {
    try {
      setLoading(true);
      const hasFilters = Object.values(activeFilters).some((v) => String(v).trim() !== '');
      const data = hasFilters
        ? await eventsApi.search(activeFilters)
        : await eventsApi.getUpcoming();
      setEvents(data.events || []);
    } catch (err) {
      toast.error(err.message || 'Failed to load events.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchEvents();
  }, [fetchEvents]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchEvents(filters);
  };

  const handleClearFilters = () => {
    setFilters(INITIAL_FILTERS);
    fetchEvents(INITIAL_FILTERS);
  };

  const handleBookClick = (event) => {
    if (!isAuthenticated) {
      toast.error('Please login or create an account first to book tickets.');
      return;
    }
    if (isAdmin) {
      toast.error('Admin accounts cannot book tickets.');
      return;
    }
    setBookingEvent(event);
  };

  const handleBookConfirm = async (eventId, tickets) => {
    const data = await eventsApi.book(eventId, tickets);
    toast.success(`Booked ${tickets} ticket(s)! Total: $${data.booking.totalPrice}`);
    fetchEvents(filters);
  };

  return (
    <main className="mx-auto max-w-7xl space-y-10 px-4 py-8 sm:px-6 lg:px-8">
      <div className="animate-fade-in-up flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-2xl font-extrabold uppercase tracking-wider text-white sm:text-3xl">
            All Upcoming{' '}
            <span className="ml-1 inline-block -skew-x-12 bg-[#ec4899] px-3.5 py-0.5 text-white shadow-lg shadow-[#ec4899]/35">
              <span className="inline-block skew-x-12">Events</span>
            </span>
          </h1>
          <p className="mt-1 text-sm text-slate-400">
            Browse live concerts, conferences, sports, and theatre shows.
          </p>
        </div>
        <span className="self-start rounded-full border border-fuchsia-500/25 bg-[#150c28] px-3.5 py-1 text-xs font-semibold text-slate-300 sm:self-auto">
          {events.length} {events.length === 1 ? 'event' : 'events'} available
        </span>
      </div>

      {/* Search & Filter Bar */}
      <section className="filter-bar animate-fade-in-up rounded-2xl border border-fuchsia-500/20 bg-[#150c28]/85 p-4 shadow-xl backdrop-blur-md sm:p-5">
        <form onSubmit={handleSearchSubmit} className="space-y-4">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <div className="relative">
              <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
              <input
                type="text"
                placeholder="Search by event name..."
                value={filters.name}
                onChange={(e) => setFilters({ ...filters, name: e.target.value })}
                className="w-full rounded-xl border border-fuchsia-500/20 bg-[#0c0618] py-2.5 pl-10 pr-3 text-sm text-white placeholder-slate-500 focus:border-[#d91b8f] focus:outline-none"
              />
            </div>

            <input
              type="text"
              placeholder="Venue (e.g., Arena)"
              value={filters.venue}
              onChange={(e) => setFilters({ ...filters, venue: e.target.value })}
              className="w-full rounded-xl border border-fuchsia-500/20 bg-[#0c0618] px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:border-[#d91b8f] focus:outline-none"
            />

            <select
              value={filters.category}
              onChange={(e) => setFilters({ ...filters, category: e.target.value })}
              className="w-full rounded-xl border border-fuchsia-500/20 bg-[#0c0618] px-3.5 py-2.5 text-sm text-white focus:border-[#d91b8f] focus:outline-none"
            >
              <option value="">All Categories</option>
              <option value="concert">Concert</option>
              <option value="conference">Conference</option>
              <option value="sports">Sports</option>
              <option value="theatre">Theatre</option>
              <option value="festival">Other</option>
            </select>

            <div className="flex gap-2">
              <button
                type="submit"
                className="flex-1 rounded-xl bg-[#d91b8f] px-4 py-2.5 text-xs font-extrabold uppercase tracking-wider text-white shadow-lg shadow-[#d91b8f]/25 transition hover:bg-[#ec4899]"
              >
                Search
              </button>
              <button
                type="button"
                onClick={() => setShowAdvanced((p) => !p)}
                title="Advanced filters"
                className={`rounded-xl border px-3 py-2.5 transition ${
                  showAdvanced
                    ? 'border-[#d91b8f] bg-[#d91b8f]/20 text-pink-200'
                    : 'border-fuchsia-500/20 bg-[#0c0618] text-slate-300'
                }`}
              >
                <SlidersHorizontal className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={handleClearFilters}
                title="Clear filters"
                className="rounded-xl border border-fuchsia-500/20 bg-[#0c0618] px-3 py-2.5 text-slate-400 hover:text-white"
              >
                <XCircle className="h-4 w-4" />
              </button>
            </div>
          </div>

          {showAdvanced && (
            <div className="animate-fade-in-up grid grid-cols-1 gap-3 border-t border-fuchsia-500/15 pt-4 sm:grid-cols-2 lg:grid-cols-4">
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-400">From Date</label>
                <input
                  type="date"
                  value={filters.startDate}
                  onChange={(e) => setFilters({ ...filters, startDate: e.target.value })}
                  className="w-full rounded-xl border border-fuchsia-500/20 bg-[#0c0618] px-3 py-2 text-sm text-white focus:border-[#d91b8f] focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-400">To Date</label>
                <input
                  type="date"
                  value={filters.endDate}
                  onChange={(e) => setFilters({ ...filters, endDate: e.target.value })}
                  className="w-full rounded-xl border border-fuchsia-500/20 bg-[#0c0618] px-3 py-2 text-sm text-white focus:border-[#d91b8f] focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-400">
                  Min Price ($)
                </label>
                <input
                  type="number"
                  min="0"
                  placeholder="0"
                  value={filters.minPrice}
                  onChange={(e) => setFilters({ ...filters, minPrice: e.target.value })}
                  className="w-full rounded-xl border border-fuchsia-500/20 bg-[#0c0618] px-3 py-2 text-sm text-white focus:border-[#d91b8f] focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-400">
                  Max Price ($)
                </label>
                <input
                  type="number"
                  min="0"
                  placeholder="500"
                  value={filters.maxPrice}
                  onChange={(e) => setFilters({ ...filters, maxPrice: e.target.value })}
                  className="w-full rounded-xl border border-fuchsia-500/20 bg-[#0c0618] px-3 py-2 text-sm text-white focus:border-[#d91b8f] focus:outline-none"
                />
              </div>
            </div>
          )}
        </form>
      </section>

      {/* Events Grid */}
      {loading ? (
        <div className="flex min-h-55 items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-[#ec4899]" />
        </div>
      ) : events.length === 0 ? (
        <div className="flex min-h-60 flex-col items-center justify-center rounded-2xl border border-dashed border-fuchsia-500/25 bg-[#150c28]/50 p-8 text-center">
          <CalendarX2 className="h-12 w-12 text-slate-500" />
          <h2 className="mt-3 text-lg font-bold text-slate-300">No upcoming events found</h2>
          <p className="mt-1 text-sm text-slate-500">
            Try adjusting your search filters or check back soon.
          </p>
        </div>
      ) : (
        <div className="events-grid">
          {events.map((event, idx) => (
            <EventCard
              key={event._id}
              event={event}
              index={idx}
              isAdmin={false}
              disableBooking={isAdmin}
              onBook={handleBookClick}
            />
          ))}
        </div>
      )}

      {isAdmin && (
        <div className="flex justify-center">
          <button
            type="button"
            onClick={() => navigate('/admin/dashboard')}
            className="rounded-full border border-fuchsia-500/30 bg-[#150c28] px-5 py-2 text-xs font-bold uppercase tracking-wider text-pink-300 hover:border-[#d91b8f]"
          >
            Manage Events in Admin Dashboard →
          </button>
        </div>
      )}

      <FooterSection onExplore={handleClearFilters} isAuthenticated={isAuthenticated} />

      {bookingEvent && (
        <BookingModal
          event={bookingEvent}
          onClose={() => setBookingEvent(null)}
          onConfirm={handleBookConfirm}
        />
      )}
    </main>
  );
}

import { useCallback, useEffect, useState } from 'react';
import { toast } from 'react-toastify';
import {
  LayoutDashboard,
  BookmarkCheck,
  Calendar,
  Ticket,
  SlidersHorizontal,
  XCircle,
  Loader2,
  CalendarX2,
  MapPin,
  CheckCircle2,
  Ban,
} from 'lucide-react';
import calenderIcon from '../../assets/calenderIcon.png';
import myBookingsIcon from '../../assets/myBookingsIcon.png';
import ticketIcon from '../../assets/ticketIcon.png';
import rupeeSignIcon from '../../assets/rupee-signIcon.png';
import { eventsApi, bookingsApi } from '../api/client';
import { formatCurrency, formatDateTime, getCategoryMedia } from '../utils/eventMedia';
import DashboardShell from '../components/DashboardShell';
import EventCard from '../components/EventCard';
import BookingModal from '../components/BookingModal';

const INITIAL_FILTERS = {
  name: '',
  venue: '',
  category: '',
  startDate: '',
  endDate: '',
  minPrice: '',
  maxPrice: '',
};

export default function UserDashboard({ user, onLogout }) {
  const [activeTab, setActiveTab] = useState('events');
  const [events, setEvents] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [filters, setFilters] = useState(INITIAL_FILTERS);
  const [bookingSearch, setBookingSearch] = useState('');
  const [bookingStatusFilter, setBookingStatusFilter] = useState('all');
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [loading, setLoading] = useState(true);
  const [cancellingId, setCancellingId] = useState(null);
  const [bookingEvent, setBookingEvent] = useState(null);

  const fetchData = useCallback(async (activeFilters = INITIAL_FILTERS) => {
    try {
      setLoading(true);
      const hasFilters = Object.values(activeFilters).some((v) => String(v).trim() !== '');
      const [eventsData, bookingsData] = await Promise.all([
        hasFilters ? eventsApi.search(activeFilters) : eventsApi.getUpcoming(),
        bookingsApi.myBookings(),
      ]);
      setEvents(eventsData.events || []);
      setBookings(bookingsData.bookings || []);
    } catch (err) {
      toast.error(err.message || 'Failed to load dashboard.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchData(filters);
  };

  const handleClearFilters = () => {
    setFilters(INITIAL_FILTERS);
    fetchData(INITIAL_FILTERS);
  };

  const handleBookConfirm = async (eventId, tickets) => {
    const data = await eventsApi.book(eventId, tickets);
    toast.success(`Booked ${tickets} ticket(s)! Total: ${formatCurrency(data.booking.totalPrice)}`);
    fetchData(filters);
  };

  const handleCancelBooking = async (booking) => {
    if (!window.confirm('Are you sure you want to cancel this booking?')) return;
    try {
      setCancellingId(booking._id);
      await bookingsApi.cancel(booking._id);
      toast.success('Booking cancelled and seats returned.');
      fetchData(filters);
    } catch (err) {
      toast.error(err.message || 'Could not cancel booking.');
    } finally {
      setCancellingId(null);
    }
  };

  const confirmedBookings = bookings.filter((b) => b.status === 'confirmed');
  const totalTickets = confirmedBookings.reduce((sum, b) => sum + b.tickets, 0);
  const totalSpent = confirmedBookings.reduce((sum, b) => sum + b.totalPrice, 0);

  const filteredBookings = bookings.filter((b) => {
    const matchesStatus =
      bookingStatusFilter === 'all' || b.status === bookingStatusFilter;
    const q = bookingSearch.trim().toLowerCase();
    const matchesQuery =
      !q ||
      b.event?.name?.toLowerCase().includes(q) ||
      b.event?.venue?.toLowerCase().includes(q) ||
      b.event?.eventCode?.toLowerCase().includes(q);
    return matchesStatus && matchesQuery;
  });

  const navItems = [
    {
      label: 'Dashboard',
      icon: LayoutDashboard,
      active: activeTab === 'events',
      onClick: () => setActiveTab('events'),
    },
    {
      label: 'My Bookings',
      icon: BookmarkCheck,
      active: activeTab === 'bookings',
      onClick: () => setActiveTab('bookings'),
    },
  ];

  const stats = [
    {
      label: 'Upcoming Events',
      value: events.length,
      iconSrc: calenderIcon,
      badgeColor: 'bg-purple-500/20 text-purple-300',
    },
    {
      label: 'My Bookings',
      value: bookings.length,
      iconSrc: myBookingsIcon,
      badgeColor: 'bg-[#d91b8f]/20 text-pink-300',
    },
    {
      label: 'Confirmed Tickets',
      value: totalTickets,
      iconSrc: ticketIcon,
      badgeColor: 'bg-emerald-500/20 text-emerald-300',
    },
    {
      label: 'Total Spent',
      value: formatCurrency(totalSpent),
      iconSrc: rupeeSignIcon,
      badgeColor: 'bg-sky-500/20 text-sky-300',
    },
  ];

  return (
    <DashboardShell
      user={user}
      isAdmin={false}
      onLogout={onLogout}
      navItems={navItems}
      searchValue={activeTab === 'events' ? filters.name : bookingSearch}
      onSearchChange={(val) => {
        if (activeTab === 'events') {
          setFilters((prev) => ({ ...prev, name: val }));
        } else {
          setBookingSearch(val);
        }
      }}
      searchPlaceholder={
        activeTab === 'events'
          ? 'Search events by name...'
          : 'Search your bookings by event, code, or venue...'
      }
      banner={
        activeTab === 'events'
          ? {
              title: 'Book Live Events',
              highlight: 'Seamlessly',
              subtitle: 'Explore upcoming concerts, conferences, sports, and theatre shows.',
              ctaLabel: 'My Bookings',
              onCtaClick: () => setActiveTab('bookings'),
            }
          : null
      }
      stats={activeTab === 'events' ? stats : []}
    >
      {activeTab === 'events' ? (
        <>
          {/* Search & Filter Bar */}
          <section className="rounded-2xl border border-fuchsia-500/20 bg-[#150c28]/90 p-4 shadow-lg">
            <form onSubmit={handleSearchSubmit} className="space-y-4">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
                <input
                  type="text"
                  placeholder="Event name..."
                  value={filters.name}
                  onChange={(e) => setFilters({ ...filters, name: e.target.value })}
                  className="w-full rounded-xl border border-fuchsia-500/20 bg-[#0c0618] px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:border-[#d91b8f] focus:outline-none"
                />
                <input
                  type="text"
                  placeholder="Venue..."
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
                    className="flex-1 rounded-xl bg-[#d91b8f] px-4 py-2.5 text-xs font-extrabold uppercase tracking-wider text-white transition hover:bg-[#ec4899]"
                  >
                    Filter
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
                  <input
                    type="date"
                    value={filters.startDate}
                    onChange={(e) => setFilters({ ...filters, startDate: e.target.value })}
                    className="w-full rounded-xl border border-fuchsia-500/20 bg-[#0c0618] px-3 py-2 text-sm text-white focus:border-[#d91b8f] focus:outline-none"
                  />
                  <input
                    type="date"
                    value={filters.endDate}
                    onChange={(e) => setFilters({ ...filters, endDate: e.target.value })}
                    className="w-full rounded-xl border border-fuchsia-500/20 bg-[#0c0618] px-3 py-2 text-sm text-white focus:border-[#d91b8f] focus:outline-none"
                  />
                  <input
                    type="number"
                    min="0"
                    placeholder="Min Price ($)"
                    value={filters.minPrice}
                    onChange={(e) => setFilters({ ...filters, minPrice: e.target.value })}
                    className="w-full rounded-xl border border-fuchsia-500/20 bg-[#0c0618] px-3 py-2 text-sm text-white focus:border-[#d91b8f] focus:outline-none"
                  />
                  <input
                    type="number"
                    min="0"
                    placeholder="Max Price ($)"
                    value={filters.maxPrice}
                    onChange={(e) => setFilters({ ...filters, maxPrice: e.target.value })}
                    className="w-full rounded-xl border border-fuchsia-500/20 bg-[#0c0618] px-3 py-2 text-sm text-white focus:border-[#d91b8f] focus:outline-none"
                  />
                </div>
              )}
            </form>
          </section>

          {/* Events Grid */}
          <section className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-extrabold text-white sm:text-xl">Upcoming Events</h2>
              <span className="text-xs font-semibold text-slate-400">
                {events.length} {events.length === 1 ? 'event' : 'events'} available
              </span>
            </div>

            {loading ? (
              <div className="flex min-h-50 items-center justify-center">
                <Loader2 className="h-8 w-8 animate-spin text-[#ec4899]" />
              </div>
            ) : events.length === 0 ? (
              <div className="flex min-h-55 flex-col items-center justify-center rounded-2xl border border-dashed border-fuchsia-500/25 bg-[#150c28]/50 p-8 text-center">
                <CalendarX2 className="h-11 w-11 text-slate-500" />
                <p className="mt-3 text-base font-bold text-slate-300">No upcoming events found</p>
                <p className="mt-1 text-xs text-slate-500">
                  Try clearing or adjusting your filters.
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
                    onBook={setBookingEvent}
                  />
                ))}
              </div>
            )}
          </section>
        </>
      ) : (
        /* My Bookings Inline Section */
        <section className="animate-fade-in-up space-y-5 rounded-2xl border border-fuchsia-500/20 bg-[#150c28]/90 p-5 shadow-xl">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <h2 className="flex items-center gap-2 text-lg font-extrabold text-white sm:text-xl">
                 <img src={myBookingsIcon} alt="" aria-hidden="true" className="h-5 w-5 object-contain" />
                My Bookings
              </h2>
              <p className="mt-0.5 text-xs text-slate-400">
                Showing {filteredBookings.length} of {bookings.length} reservations
              </p>
            </div>

            {/* Filter Bookings by Status + Search */}
            <div className="flex flex-wrap items-center gap-2">
              {['all', 'confirmed', 'cancelled'].map((status) => (
                <button
                  key={status}
                  type="button"
                  onClick={() => setBookingStatusFilter(status)}
                  className={`rounded-full px-3.5 py-1.5 text-xs font-bold uppercase tracking-wider transition ${
                    bookingStatusFilter === status
                      ? 'bg-[#d91b8f] text-white shadow-md shadow-[#d91b8f]/30'
                      : 'border border-fuchsia-500/20 bg-[#0c0618] text-slate-300 hover:text-white'
                  }`}
                >
                  {status}
                </button>
              ))}
            </div>
          </div>

          {loading ? (
            <div className="flex min-h-50 items-center justify-center">
              <Loader2 className="h-8 w-8 animate-spin text-[#ec4899]" />
            </div>
          ) : filteredBookings.length === 0 ? (
            <div className="flex min-h-50 flex-col items-center justify-center rounded-xl border border-dashed border-fuchsia-500/25 p-8 text-center">
              <Ticket className="h-10 w-10 text-slate-500" />
              <p className="mt-3 text-base font-bold text-slate-300">No bookings match your filter</p>
              <p className="mt-1 text-xs text-slate-500">
                Try switching the status filter or browsing upcoming events.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {filteredBookings.map((booking) => {
                const ev = booking.event;
                const media = getCategoryMedia(ev?.category);
                const eventStarted = !ev || new Date(ev.dateTime) <= new Date();
                const canCancel = booking.status === 'confirmed' && !eventStarted;

                return (
                  <article
                    key={booking._id}
                    className={`relative flex flex-col justify-between gap-4 overflow-hidden rounded-xl border p-4 transition sm:flex-row sm:items-center ${
                      eventStarted
                        ? 'border-slate-700/50 bg-slate-900/60 opacity-75 grayscale'
                        : 'border-fuchsia-500/15 bg-[#0c0618]/80 hover:border-[#d91b8f]/40'
                    }`}
                  >
                    {eventStarted && (
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-0 z-10 bg-slate-800/35"
                      />
                    )}
                    <div className="relative z-20 flex items-start gap-4">
                      <img
                        src={media.image}
                        alt={ev?.name || 'Event'}
                        className="hidden h-20 w-24 shrink-0 rounded-lg object-cover sm:block"
                      />
                      <div className="space-y-1.5">
                        <div className="flex flex-wrap items-center gap-2">
                          {ev?.eventCode && (
                            <span className="rounded bg-slate-800 px-2 py-0.5 font-mono text-[11px] font-semibold text-slate-300">
                              {ev.eventCode}
                            </span>
                          )}
                          {booking.status === 'confirmed' ? (
                            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-xs font-bold text-emerald-300 ring-1 ring-emerald-500/30">
                              <CheckCircle2 className="h-3 w-3" />
                              Confirmed
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 rounded-full bg-rose-500/15 px-2.5 py-0.5 text-xs font-bold text-rose-300 ring-1 ring-rose-500/30">
                              <Ban className="h-3 w-3" />
                              Cancelled
                            </span>
                          )}
                          {eventStarted && (
                            <span className="inline-flex items-center rounded-full bg-slate-700/70 px-2.5 py-0.5 text-xs font-bold text-slate-200 ring-1 ring-slate-500/40">
                              Completed
                            </span>
                          )}
                        </div>

                        <h3 className="text-base font-bold text-white">
                          {ev ? ev.name : 'Event Removed'}
                        </h3>

                        {ev && (
                          <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-400">
                            <span className="flex items-center gap-1">
                              <MapPin className="h-3.5 w-3.5 text-[#ec4899]" />
                              {ev.venue}
                            </span>
                            <span className="flex items-center gap-1">
                              <Calendar className="h-3.5 w-3.5 text-[#ec4899]" />
                              {formatDateTime(ev.dateTime)}
                            </span>
                          </div>
                        )}

                        <p className="text-xs text-slate-400">
                          Booked on {formatDateTime(booking.bookedAt || booking.createdAt)} •{' '}
                          <strong className="text-white">
                            {booking.tickets} {booking.tickets === 1 ? 'ticket' : 'tickets'}
                          </strong>{' '}
                          • Total:{' '}
                          <strong className="text-[#ec4899]">
                            {formatCurrency(booking.totalPrice)}
                          </strong>
                        </p>
                      </div>
                    </div>

                    {canCancel && (
                      <button
                        type="button"
                        disabled={cancellingId === booking._id}
                        onClick={() => handleCancelBooking(booking)}
                        className="flex shrink-0 items-center justify-center gap-2 rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-2.5 text-xs font-bold uppercase tracking-wider text-rose-300 transition hover:bg-rose-500/20 disabled:opacity-60"
                      >
                        {cancellingId === booking._id ? (
                          <Loader2 className="h-4 w-4 animate-spin" />
                        ) : (
                          <XCircle className="h-4 w-4" />
                        )}
                        Cancel Booking
                      </button>
                    )}
                  </article>
                );
              })}
            </div>
          )}
        </section>
      )}

      {bookingEvent && (
        <BookingModal
          event={bookingEvent}
          onClose={() => setBookingEvent(null)}
          onConfirm={handleBookConfirm}
        />
      )}
    </DashboardShell>
  );
}

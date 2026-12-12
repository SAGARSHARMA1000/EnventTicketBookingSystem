import { useCallback, useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { toast } from 'react-toastify';
import {
  LayoutDashboard,
  BookmarkCheck,
  Ticket,
  RefreshCw,
  Loader2,
  CheckCircle2,
  Ban,
  ArrowLeft,
  Calendar,
  MapPin,
  Users,
} from 'lucide-react';
import { eventsApi } from '../api/client';
import { formatCurrency, formatDateTime } from '../utils/eventMedia';
import DashboardShell from '../components/DashboardShell';

export default function AdminEventBookingsPage({ user, onLogout }) {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const initialEventId = searchParams.get('eventId') || '';

  const [events, setEvents] = useState([]);
  const [selectedEventId, setSelectedEventId] = useState(initialEventId);
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [bookings, setBookings] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [loadingEvents, setLoadingEvents] = useState(true);
  const [loadingBookings, setLoadingBookings] = useState(false);

  const fetchEvents = useCallback(async () => {
    try {
      setLoadingEvents(true);
      const data = await eventsApi.getUpcoming();
      const list = data.events || [];
      setEvents(list);
      setSelectedEventId((prev) => {
        if (prev && list.some((e) => e._id === prev)) return prev;
        return list[0]?._id || '';
      });
    } catch (err) {
      toast.error(err.message || 'Failed to load events.');
    } finally {
      setLoadingEvents(false);
    }
  }, []);

  useEffect(() => {
    fetchEvents();
  }, [fetchEvents]);

  const fetchEventBookings = useCallback(async (eventId) => {
    if (!eventId) {
      setSelectedEvent(null);
      setBookings([]);
      return;
    }
    try {
      setLoadingBookings(true);
      const data = await eventsApi.getBookings(eventId);
      setSelectedEvent(data.event || null);
      setBookings(data.bookings || []);
    } catch (err) {
      toast.error(err.message || 'Failed to load booking records.');
    } finally {
      setLoadingBookings(false);
    }
  }, []);

  useEffect(() => {
    if (selectedEventId) {
      fetchEventBookings(selectedEventId);
    }
  }, [selectedEventId, fetchEventBookings]);

  const handleSelectEvent = (eventId) => {
    setSelectedEventId(eventId);
    if (eventId) {
      setSearchParams({ eventId });
    } else {
      setSearchParams({});
    }
  };

  const filteredBookings = bookings.filter((b) => {
    const matchesStatus = statusFilter === 'all' || b.status === statusFilter;
    const q = searchQuery.trim().toLowerCase();
    const matchesQuery =
      !q ||
      b.user?.name?.toLowerCase().includes(q) ||
      b.user?.email?.toLowerCase().includes(q);
    return matchesStatus && matchesQuery;
  });

  const confirmedCount = bookings.filter((b) => b.status === 'confirmed').length;
  const totalRevenue = bookings
    .filter((b) => b.status === 'confirmed')
    .reduce((sum, b) => sum + (b.totalPrice || 0), 0);

  const navItems = [
    { to: '/admin/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/admin/bookings', label: 'Event Bookings', icon: BookmarkCheck },
  ];

  return (
    <DashboardShell
      user={user}
      isAdmin={true}
      onLogout={onLogout}
      navItems={navItems}
      searchValue={searchQuery}
      onSearchChange={setSearchQuery}
      searchPlaceholder="Search booking records by user name or email..."
    >
      <div className="animate-fade-in-up space-y-6">
        {/* Page Header */}
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <button
              type="button"
              onClick={() => navigate('/admin/dashboard')}
              className="mb-2 inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-400 transition hover:text-[#ec4899]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Back to Admin Dashboard
            </button>
            <h1 className="flex items-center gap-2.5 text-2xl font-extrabold text-white sm:text-3xl">
              <Ticket className="h-7 w-7 text-[#ec4899]" />
              Event Booking Records
            </h1>
            <p className="mt-1 text-xs text-slate-400 sm:text-sm">
              Select an event to inspect all user bookings, ticket counts, total prices, timestamps,
              and statuses.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <select
              value={selectedEventId}
              onChange={(e) => handleSelectEvent(e.target.value)}
              disabled={loadingEvents}
              className="min-w-[220px] rounded-xl border border-fuchsia-500/30 bg-[#150c28] px-3.5 py-2.5 text-xs font-semibold text-white focus:border-[#d91b8f] focus:outline-none sm:text-sm"
            >
              {events.length === 0 ? (
                <option value="">No upcoming events</option>
              ) : (
                events.map((ev) => (
                  <option key={ev._id} value={ev._id}>
                    {ev.eventCode} — {ev.name}
                  </option>
                ))
              )}
            </select>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="rounded-xl border border-fuchsia-500/30 bg-[#150c28] px-3 py-2.5 text-xs font-semibold text-white focus:border-[#d91b8f] focus:outline-none sm:text-sm"
            >
              <option value="all">All Statuses</option>
              <option value="confirmed">Confirmed</option>
              <option value="cancelled">Cancelled</option>
            </select>

            <button
              type="button"
              onClick={() => fetchEventBookings(selectedEventId)}
              title="Refresh booking records"
              className="rounded-xl border border-fuchsia-500/30 bg-[#150c28] p-2.5 text-slate-300 transition hover:border-[#d91b8f] hover:text-white"
            >
              <RefreshCw className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Selected Event Summary Bar */}
        {selectedEvent && (
          <div className="grid grid-cols-1 gap-4 rounded-2xl border border-fuchsia-500/20 bg-[#150c28]/90 p-5 shadow-lg md:grid-cols-4">
            <div className="md:col-span-2">
              <span className="rounded bg-[#d91b8f]/20 px-2 py-0.5 font-mono text-xs font-bold text-pink-300">
                {selectedEvent.eventCode}
              </span>
              <h2 className="mt-1.5 text-lg font-extrabold text-white">{selectedEvent.name}</h2>
              <div className="mt-1.5 flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-400">
                <span className="flex items-center gap-1">
                  <MapPin className="h-3.5 w-3.5 text-[#ec4899]" />
                  {selectedEvent.venue}
                </span>
                <span className="flex items-center gap-1">
                  <Calendar className="h-3.5 w-3.5 text-[#ec4899]" />
                  {formatDateTime(selectedEvent.dateTime)}
                </span>
              </div>
            </div>

            <div className="flex flex-col justify-center rounded-xl border border-fuchsia-500/15 bg-[#0c0618]/70 px-4 py-3">
              <span className="text-xs text-slate-400">Seats Remaining</span>
              <span className="mt-0.5 flex items-center gap-1.5 text-lg font-extrabold text-emerald-400">
                <Users className="h-4 w-4" />
                {selectedEvent.seatsAvailable}
              </span>
            </div>

            <div className="flex flex-col justify-center rounded-xl border border-fuchsia-500/15 bg-[#0c0618]/70 px-4 py-3">
              <span className="text-xs text-slate-400">
                Confirmed Revenue ({confirmedCount})
              </span>
              <span className="mt-0.5 text-lg font-extrabold text-[#ec4899]">
                {formatCurrency(totalRevenue)}
              </span>
            </div>
          </div>
        )}

        {/* Booking Records Container */}
        <section className="rounded-2xl border border-fuchsia-500/20 bg-[#150c28]/90 p-5 shadow-xl">
          {loadingBookings || loadingEvents ? (
            <div className="flex min-h-[220px] items-center justify-center">
              <Loader2 className="h-8 w-8 animate-spin text-[#ec4899]" />
            </div>
          ) : filteredBookings.length === 0 ? (
            <div className="rounded-xl border border-dashed border-fuchsia-500/25 p-10 text-center">
              <Ticket className="mx-auto h-10 w-10 text-slate-500" />
              <p className="mt-3 text-base font-bold text-slate-300">
                No booking records found
              </p>
              <p className="mt-1 text-xs text-slate-500">
                Bookings made by users for this event will appear here automatically.
              </p>
            </div>
          ) : (
            <>
              {/* Desktop / Tablet Table */}
              <div className="hidden overflow-x-auto sm:block">
                <table className="w-full text-left text-sm">
                  <thead>
                    <tr className="border-b border-fuchsia-500/20 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                      <th className="pb-3 pr-4">User</th>
                      <th className="pb-3 pr-4">Event</th>
                      <th className="pb-3 pr-4">Tickets</th>
                      <th className="pb-3 pr-4">Total Price</th>
                      <th className="pb-3 pr-4">Booked At</th>
                      <th className="pb-3">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-fuchsia-500/10">
                    {filteredBookings.map((b) => (
                      <tr key={b._id} className="transition hover:bg-[#0c0618]/50">
                        <td className="py-3.5 pr-4">
                          <p className="font-semibold text-white">{b.user?.name || 'Unknown'}</p>
                          <p className="text-xs text-slate-400">{b.user?.email || '—'}</p>
                        </td>
                        <td className="py-3.5 pr-4">
                          <p className="font-semibold text-slate-200">{b.event?.name || '—'}</p>
                          <p className="font-mono text-[11px] text-slate-400">
                            {b.event?.eventCode || '—'}
                          </p>
                        </td>
                        <td className="py-3.5 pr-4 font-bold text-white">{b.tickets}</td>
                        <td className="py-3.5 pr-4 font-bold text-[#ec4899]">
                          {formatCurrency(b.totalPrice)}
                        </td>
                        <td className="py-3.5 pr-4 text-xs text-slate-300">
                          {formatDateTime(b.bookedAt || b.createdAt)}
                        </td>
                        <td className="py-3.5">
                          {b.status === 'confirmed' ? (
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
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Mobile Card View */}
              <div className="space-y-3 sm:hidden">
                {filteredBookings.map((b) => (
                  <div
                    key={b._id}
                    className="rounded-xl border border-fuchsia-500/15 bg-[#0c0618]/80 p-4 space-y-2"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="font-bold text-white">{b.user?.name || 'Unknown'}</p>
                        <p className="text-xs text-slate-400">{b.user?.email || '—'}</p>
                      </div>
                      {b.status === 'confirmed' ? (
                        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2 py-0.5 text-[11px] font-bold text-emerald-300">
                          <CheckCircle2 className="h-3 w-3" />
                          Confirmed
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 rounded-full bg-rose-500/15 px-2 py-0.5 text-[11px] font-bold text-rose-300">
                          <Ban className="h-3 w-3" />
                          Cancelled
                        </span>
                      )}
                    </div>
                    <div className="flex items-center justify-between text-xs text-slate-300 border-t border-fuchsia-500/10 pt-2">
                      <span>
                        Tickets: <strong className="text-white">{b.tickets}</strong>
                      </span>
                      <span>
                        Total:{' '}
                        <strong className="text-[#ec4899]">{formatCurrency(b.totalPrice)}</strong>
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-400">
                      Booked: {formatDateTime(b.bookedAt || b.createdAt)}
                    </p>
                  </div>
                ))}
              </div>
            </>
          )}
        </section>
      </div>
    </DashboardShell>
  );
}

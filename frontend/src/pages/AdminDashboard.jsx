import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import {
  LayoutDashboard,
  Plus,
  Calendar,
  Edit3,
  Trash2,
  PlusCircle,
  RefreshCw,
  MapPin,
  Loader2,
  BookmarkCheck,
  Ticket,
} from 'lucide-react';
import calenderIcon from '../../assets/calenderIcon.png';
import multipleUserIcon from '../../assets/multipleUserIcon.png';
import categoriesIcon from '../../assets/categoriesIcon.png';
import ticketIcon from '../../assets/ticketIcon.png';
import { eventsApi } from '../api/client';
import { formatCurrency, formatDateTime, getCategoryMedia } from '../utils/eventMedia';
import DashboardShell from '../components/DashboardShell';
import AdminEventModal from '../components/AdminEventModal';
import AddSeatsModal from '../components/AddSeatsModal';

export default function AdminDashboard({ user, onLogout }) {
  const navigate = useNavigate();
  const [events, setEvents] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [showCreate, setShowCreate] = useState(false);
  const [editingEvent, setEditingEvent] = useState(null);
  const [seatsEvent, setSeatsEvent] = useState(null);

  const fetchEvents = useCallback(async () => {
    try {
      setLoading(true);
      const data = await eventsApi.getUpcoming();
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

  const handleSaveEvent = async (payload, eventId) => {
    if (eventId) {
      await eventsApi.update(eventId, payload);
      toast.success('Event updated successfully.');
    } else {
      await eventsApi.create(payload);
      toast.success('Event created successfully.');
    }
    fetchEvents();
  };

  const handleDeleteEvent = async (ev) => {
    if (!window.confirm(`Delete "${ev.name}" (${ev.eventCode})?`)) return;
    try {
      await eventsApi.remove(ev._id);
      toast.success('Event deleted.');
      fetchEvents();
    } catch (err) {
      toast.error(err.message || 'Failed to delete event.');
    }
  };

  const handleAddSeats = async (eventId, seats) => {
    await eventsApi.addSeats(eventId, seats);
    toast.success(`Added ${seats} seats.`);
    fetchEvents();
  };

  const filteredEvents = events.filter(
    (ev) =>
      ev.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      ev.venue.toLowerCase().includes(searchQuery.toLowerCase()) ||
      ev.eventCode.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const totalSeats = events.reduce((sum, ev) => sum + (ev.seatsAvailable || 0), 0);
  const uniqueCategories = new Set(events.map((ev) => ev.category)).size;
  const avgPrice =
    events.length > 0
      ? events.reduce((sum, ev) => sum + (ev.ticketPrice || 0), 0) / events.length
      : 0;

  const navItems = [
    { to: '/admin/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { label: 'Create Event', icon: Plus, onClick: () => setShowCreate(true) },
    { to: '/admin/bookings', label: 'Event Bookings', icon: BookmarkCheck },
  ];

  const stats = [
    {
      label: 'Upcoming Events',
      value: events.length,
      iconSrc: calenderIcon,
      badgeColor: 'bg-purple-500/20 text-purple-300',
    },
    {
      label: 'Available Seats',
      value: totalSeats,
      iconSrc: multipleUserIcon,
      badgeColor: 'bg-[#d91b8f]/20 text-pink-300',
    },
    {
      label: 'Categories',
      value: uniqueCategories,
      iconSrc: categoriesIcon,
      badgeColor: 'bg-emerald-500/20 text-emerald-300',
    },
    {
      label: 'Avg Ticket Price',
      value: formatCurrency(avgPrice),
      iconSrc: ticketIcon,
      badgeColor: 'bg-sky-500/20 text-sky-300',
    },
  ];

  return (
    <DashboardShell
      user={user}
      isAdmin={true}
      onLogout={onLogout}
      navItems={navItems}
      searchValue={searchQuery}
      onSearchChange={setSearchQuery}
      searchPlaceholder="Search events by name, venue, or code..."
      banner={{
        title: 'Manage Your Events',
        highlight: 'Seamlessly',
        subtitle: 'Create, update, delete events, and manage seat inventory in one place.',
        ctaLabel: 'Create Event',
        onCtaClick: () => setShowCreate(true),
      }}
      stats={stats}
    >
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left: Upcoming Events List */}
        <section className="rounded-2xl border border-fuchsia-500/20 bg-[#150c28]/90 p-5 shadow-xl lg:col-span-8">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="flex items-center gap-2 text-base font-extrabold text-white sm:text-lg">
              <Calendar className="h-5 w-5 text-[#ec4899]" />
              Upcoming Events
            </h2>
            <span className="text-xs font-semibold text-slate-400">
              {filteredEvents.length} {filteredEvents.length === 1 ? 'event' : 'events'}
            </span>
          </div>

          {loading ? (
            <div className="flex min-h-45 items-center justify-center">
              <Loader2 className="h-7 w-7 animate-spin text-[#ec4899]" />
            </div>
          ) : filteredEvents.length === 0 ? (
            <div className="rounded-xl border border-dashed border-fuchsia-500/25 p-8 text-center">
              <p className="text-sm font-semibold text-slate-300">No upcoming events found.</p>
              <button
                type="button"
                onClick={() => setShowCreate(true)}
                className="mt-3 rounded-full bg-[#d91b8f] px-4 py-2 text-xs font-bold text-white"
              >
                + Create First Event
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              {filteredEvents.map((ev) => {
                const media = getCategoryMedia(ev.category);
                return (
                  <div
                    key={ev._id}
                    className="flex flex-col justify-between gap-4 rounded-xl border border-fuchsia-500/15 bg-[#0c0618]/80 p-3.5 transition hover:border-[#d91b8f]/40 sm:flex-row sm:items-center"
                  >
                    <div className="flex items-center gap-3.5">
                      <img
                        src={media.image}
                        alt={ev.name}
                        className="h-14 w-20 shrink-0 rounded-lg object-cover"
                      />
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="truncate text-sm font-bold text-white">{ev.name}</h3>
                          <span className="rounded bg-slate-800 px-1.5 py-0.5 font-mono text-[10px] text-slate-300">
                            {ev.eventCode}
                          </span>
                        </div>
                        <p className="mt-0.5 flex items-center gap-1.5 text-xs text-slate-400">
                          <Calendar className="h-3 w-3 text-[#ec4899]" />
                          {formatDateTime(ev.dateTime)}
                        </p>
                        <p className="flex items-center gap-1.5 text-xs text-slate-400">
                          <MapPin className="h-3 w-3 text-[#ec4899]" />
                          {ev.venue} • {formatCurrency(ev.ticketPrice)}
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-full bg-emerald-500/15 px-2.5 py-1 text-xs font-bold text-emerald-300">
                        {ev.seatsAvailable} seats
                      </span>
                      <button
                        type="button"
                        onClick={() => navigate(`/admin/bookings?eventId=${ev._id}`)}
                        title="View Bookings"
                        className="flex items-center gap-1 rounded-lg border border-fuchsia-500/30 bg-fuchsia-500/10 px-2.5 py-1.5 text-xs font-semibold text-fuchsia-300 transition hover:bg-fuchsia-500/20"
                      >
                        <Ticket className="h-3.5 w-3.5" />
                        Bookings
                      </button>
                      <button
                        type="button"
                        onClick={() => setSeatsEvent(ev)}
                        title="Add Seats"
                        className="flex items-center gap-1 rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-1.5 text-xs font-semibold text-emerald-300 hover:bg-emerald-500/20"
                      >
                        <PlusCircle className="h-3.5 w-3.5" />
                        Seats
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditingEvent(ev)}
                        title="Edit Event"
                        className="flex items-center gap-1 rounded-lg border border-sky-500/30 bg-sky-500/10 px-2.5 py-1.5 text-xs font-semibold text-sky-300 hover:bg-sky-500/20"
                      >
                        <Edit3 className="h-3.5 w-3.5" />
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteEvent(ev)}
                        title="Delete Event"
                        className="flex items-center gap-1 rounded-lg border border-rose-500/30 bg-rose-500/10 px-2.5 py-1.5 text-xs font-semibold text-rose-300 hover:bg-rose-500/20"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* Right: Quick Actions Card */}
        <aside className="space-y-4 lg:col-span-4">
          <div className="rounded-2xl border border-fuchsia-500/20 bg-[#150c28]/90 p-5 shadow-xl">
            <h2 className="mb-4 text-base font-extrabold text-white">Quick Actions</h2>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setShowCreate(true)}
                className="flex flex-col items-center justify-center gap-2 rounded-xl border border-fuchsia-500/25 bg-[#0c0618]/80 p-4 text-center text-xs font-bold text-slate-200 transition hover:border-[#d91b8f] hover:text-white"
              >
                <Plus className="h-5 w-5 text-[#ec4899]" />
                Create Event
              </button>
              <button
                type="button"
                onClick={fetchEvents}
                className="flex flex-col items-center justify-center gap-2 rounded-xl border border-fuchsia-500/25 bg-[#0c0618]/80 p-4 text-center text-xs font-bold text-slate-200 transition hover:border-[#d91b8f] hover:text-white"
              >
                <RefreshCw className="h-5 w-5 text-[#ec4899]" />
                Refresh List
              </button>
              <button
                type="button"
                onClick={() => navigate('/admin/bookings')}
                className="flex flex-col items-center justify-center gap-2 rounded-xl border border-fuchsia-500/25 bg-[#0c0618]/80 p-4 text-center text-xs font-bold text-slate-200 transition hover:border-[#d91b8f] hover:text-white"
              >
                <BookmarkCheck className="h-5 w-5 text-[#ec4899]" />
                Event Bookings
              </button>
              <button
                type="button"
                onClick={() => navigate('/')}
                className="flex flex-col items-center justify-center gap-2 rounded-xl border border-fuchsia-500/25 bg-[#0c0618]/80 p-4 text-center text-xs font-bold text-slate-200 transition hover:border-[#d91b8f] hover:text-white"
              >
                <LayoutDashboard className="h-5 w-5 text-[#ec4899]" />
                Landing Page
              </button>
            </div>
          </div>
        </aside>
      </div>

      {(showCreate || editingEvent) && (
        <AdminEventModal
          event={editingEvent}
          onClose={() => {
            setShowCreate(false);
            setEditingEvent(null);
          }}
          onSave={handleSaveEvent}
        />
      )}

      {seatsEvent && (
        <AddSeatsModal
          event={seatsEvent}
          onClose={() => setSeatsEvent(null)}
          onConfirm={handleAddSeats}
        />
      )}
    </DashboardShell>
  );
}

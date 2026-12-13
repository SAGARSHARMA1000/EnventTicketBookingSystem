import { useState } from 'react';
import { Calendar, MapPin, Users, Edit3, Trash2, PlusCircle } from 'lucide-react';
import { getCategoryMedia, formatCurrency, formatDateTime } from '../utils/eventMedia';
import ticketIcon from '../../assets/ticketIcon.png';
import locationIcon from '../../assets/locationIcon.png';
import usersIcon from '../../assets/usersIcon.png';
import calenderIcon from '../../assets/calenderIcon.png';

export default function EventCard({
  event,
  isAdmin,
  disableBooking = false,
  onBook,
  onEdit,
  onDelete,
  onAddSeats,
  index = 0,
}) {
  const [imgError, setImgError] = useState(false);
  const media = getCategoryMedia(event.category);

  const isStarted = new Date(event.dateTime) <= new Date();
  const isSoldOut = event.seatsAvailable <= 0;
  const isDisabled = isStarted || isSoldOut || disableBooking;

  return (
    <article
      style={{ animationDelay: `${Math.min(index * 60, 360)}ms` }}
      className="event-card animate-fade-in-up group flex flex-col overflow-hidden rounded-2xl border border-slate-800/90 bg-slate-900/80 shadow-xl backdrop-blur-sm hover:border-fuchsia-500/50"
    >
      {/* Image Header */}
      <div className={`relative h-44 w-full overflow-hidden bg-linear-to-br ${media.gradient}`}>
        {!imgError && (
          <img
            src={media.image}
            alt={event.name}
            onError={() => setImgError(true)}
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
            loading="lazy"
          />
        )}
        <div className="absolute inset-0 bg-linear-to-t from-slate-950 via-slate-950/30 to-transparent" />

        <div className="absolute left-3 right-3 top-3 flex items-center justify-between gap-2">
          <span
            className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold capitalize backdrop-blur-md ${media.badgeClass}`}
          >
            {event.category}
          </span>
          <span className="rounded-lg bg-slate-950/75 px-2 py-0.5 font-mono text-[11px] font-semibold text-slate-300 backdrop-blur-md">
            {event.eventCode}
          </span>
        </div>

        <div className="absolute bottom-3 left-3 right-3 flex items-end justify-between">
          <span className="rounded-xl bg-slate-950/80 px-3 py-1 text-base font-extrabold text-white backdrop-blur-md">
            {formatCurrency(event.ticketPrice)}
          </span>
          {isSoldOut ? (
            <span className="rounded-full bg-rose-500/90 px-2.5 py-0.5 text-xs font-bold text-white">
              Sold Out
            </span>
          ) : isStarted ? (
            <span className="rounded-full bg-slate-700/90 px-2.5 py-0.5 text-xs font-bold text-slate-200">
              Started
            </span>
          ) : (
            <span className="flex items-center gap-1 rounded-full bg-emerald-500/20 px-2.5 py-0.5 text-xs font-semibold text-emerald-300 ring-1 ring-emerald-500/40 backdrop-blur-md">
              {/* <Users className="h-3 w-3" /> */}
               <img src={usersIcon} alt="" aria-hidden="true" className="h-3 w-3 object-contain" />
              {event.seatsAvailable} left
            </span>
          )}
        </div>
      </div>

      {/* Content */}
      <div className="flex flex-1 flex-col justify-between p-4 sm:p-5">
        <div>
          <h3 className="line-clamp-1 text-lg font-bold text-white transition group-hover:text-indigo-300">
            {event.name}
          </h3>
          <div className="mt-2.5 space-y-1.5 text-xs text-slate-400 sm:text-sm">
            <p className="flex items-center gap-2">
              {/* <MapPin className="h-4 w-4 shrink-0 text-indigo-400" /> */}
               <img src={locationIcon} alt="" aria-hidden="true" className="h-4 w-4 object-contain" />
              <span className="line-clamp-1">{event.venue}</span>
            </p>
            <p className="flex items-center gap-2">
              {/* <Calendar className="h-4 w-4 shrink-0 text-indigo-400" /> */}
               <img src={calenderIcon} alt="" aria-hidden="true" className="h-4 w-4 object-contain" />
              <span>{formatDateTime(event.dateTime)}</span>
            </p>
          </div>
        </div>

        <div className="mt-5 space-y-2.5">
          <button
            type="button"
            disabled={isDisabled}
            onClick={() => onBook(event)}
            className={`flex w-full items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-bold transition-all ${isDisabled
                ? 'cursor-not-allowed border border-slate-800 bg-slate-800/60 text-slate-500'
                : 'bg-linear-to-r from-indigo-600 to-fuchsia-600 text-white shadow-lg shadow-indigo-600/25 hover:from-indigo-500 hover:to-fuchsia-500 active:scale-[0.98]'
              }`}
          >
            <img src={ticketIcon} alt="" aria-hidden="true" className="h-5 w-5 object-contain" />
            {disableBooking
              ? 'Admin Cannot Book'
              : isSoldOut
                ? 'Sold Out'
                : isStarted
                  ? 'Event Started'
                  : 'Book Tickets'}
          </button>

          {isAdmin && (
            <div className="grid grid-cols-3 gap-1.5 pt-1">
              <button
                type="button"
                onClick={() => onAddSeats(event)}
                className="flex items-center justify-center gap-1 rounded-lg border border-emerald-500/30 bg-emerald-500/10 py-1.5 text-xs font-semibold text-emerald-300 transition hover:bg-emerald-500/20"
              >
                <PlusCircle className="h-3.5 w-3.5" />
                Seats
              </button>
              <button
                type="button"
                onClick={() => onEdit(event)}
                className="flex items-center justify-center gap-1 rounded-lg border border-sky-500/30 bg-sky-500/10 py-1.5 text-xs font-semibold text-sky-300 transition hover:bg-sky-500/20"
              >
                <Edit3 className="h-3.5 w-3.5" />
                Edit
              </button>
              <button
                type="button"
                onClick={() => onDelete(event)}
                className="flex items-center justify-center gap-1 rounded-lg border border-rose-500/30 bg-rose-500/10 py-1.5 text-xs font-semibold text-rose-300 transition hover:bg-rose-500/20"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Delete
              </button>
            </div>
          )}
        </div>
      </div>
    </article>
  );
}

import { useState } from 'react';
import { X, Minus, Plus, Loader2 } from 'lucide-react';
import { formatCurrency, formatDateTime } from '../utils/eventMedia';
import ticketIcon from '../../assets/ticketIcon.png';

export default function BookingModal({ event, onClose, onConfirm }) {
  const [tickets, setTickets] = useState(1);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  if (!event) return null;

  const maxSeats = event.seatsAvailable;
  const total = tickets * event.ticketPrice;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!Number.isInteger(tickets) || tickets < 1 || tickets > maxSeats) {
      setError(`Please choose between 1 and ${maxSeats} tickets.`);
      return;
    }

    try {
      setSubmitting(true);
      await onConfirm(event._id, tickets);
      onClose();
    } catch (err) {
      setError(err.message || 'Booking failed.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 p-4 backdrop-blur-sm">
      <div className="modal-card animate-modal-pop w-full max-w-md rounded-2xl border border-slate-800 bg-slate-900 p-6 shadow-2xl">
        <div className="flex items-start justify-between gap-3">
          <div>
            <span className="rounded-md bg-indigo-500/15 px-2 py-0.5 font-mono text-xs font-semibold text-indigo-300">
              {event.eventCode}
            </span>
            <h2 className="mt-1.5 text-xl font-extrabold text-white">{event.name}</h2>
            <p className="text-xs text-slate-400">
              {event.venue} • {formatDateTime(event.dateTime)}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-800 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-6 space-y-5">
          <div>
            <label className="mb-2 block text-xs font-semibold uppercase tracking-wider text-slate-400">
              Number of Tickets (Max: {maxSeats})
            </label>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setTickets((t) => Math.max(1, t - 1))}
                className="flex h-11 w-11 items-center justify-center rounded-xl border border-slate-700 bg-slate-800 text-white transition hover:bg-slate-700"
              >
                <Minus className="h-4 w-4" />
              </button>
              <input
                type="number"
                min={1}
                max={maxSeats}
                step={1}
                value={tickets}
                onChange={(e) => setTickets(Math.max(1, parseInt(e.target.value, 10) || 1))}
                className="h-11 w-full rounded-xl border border-slate-700 bg-slate-950 text-center text-lg font-bold text-white focus:border-indigo-500 focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setTickets((t) => Math.min(maxSeats, t + 1))}
                className="flex h-11 w-11 items-center justify-center rounded-xl border border-slate-700 bg-slate-800 text-white transition hover:bg-slate-700"
              >
                <Plus className="h-4 w-4" />
              </button>
            </div>
          </div>

          <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-4">
            <div className="flex items-center justify-between text-sm text-slate-400">
              <span>Price per ticket</span>
              <span>{formatCurrency(event.ticketPrice)}</span>
            </div>
            <div className="mt-2 flex items-center justify-between border-t border-slate-800 pt-2 text-base font-bold text-white">
              <span>Total Price</span>
              <span className="text-indigo-400">{formatCurrency(total)}</span>
            </div>
          </div>

          {error && (
            <p className="rounded-xl border border-rose-500/40 bg-rose-500/10 px-3.5 py-2.5 text-xs font-medium text-rose-300">
              {error}
            </p>
          )}

          <div className="flex gap-3">
            <button
              type="button"
              onClick={onClose}
              className="w-1/2 rounded-xl border border-slate-700 bg-slate-800 py-2.5 text-sm font-semibold text-slate-300 transition hover:bg-slate-700"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="flex w-1/2 items-center justify-center gap-2 rounded-xl bg-linear-to-r from-indigo-600 to-fuchsia-600 py-2.5 text-sm font-bold text-white shadow-lg shadow-indigo-600/25 transition hover:from-indigo-500 hover:to-fuchsia-500 disabled:opacity-60"
            >
              {submitting ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                 <img src={ticketIcon} alt="" aria-hidden="true" className="h-5 w-5 object-contain" />
              )}
              Confirm Booking
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

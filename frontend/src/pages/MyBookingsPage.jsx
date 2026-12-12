// import { useEffect, useState } from 'react';
// import { toast } from 'react-toastify';
// import {
//   BookmarkCheck,
//   Calendar,
//   MapPin,
//   Ticket,
//   XCircle,
//   Loader2,
//   CheckCircle2,
//   Ban,
// } from 'lucide-react';
// import { bookingsApi } from '../api/client';
// import { formatCurrency, formatDateTime, getCategoryMedia } from '../utils/eventMedia';

// export default function MyBookingsPage() {
//   const [bookings, setBookings] = useState([]);
//   const [loading, setLoading] = useState(true);
//   const [cancellingId, setCancellingId] = useState(null);

//   const fetchBookings = async () => {
//     try {
//       setLoading(true);
//       const data = await bookingsApi.myBookings();
//       setBookings(data.bookings || []);
//     } catch (err) {
//       toast.error(err.message || 'Failed to load bookings.');
//     } finally {
//       setLoading(false);
//     }
//   };

//   useEffect(() => {
//     fetchBookings();
//   }, []);

//   const handleCancel = async (booking) => {
//     if (!window.confirm('Are you sure you want to cancel this booking?')) return;
//     try {
//       setCancellingId(booking._id);
//       await bookingsApi.cancel(booking._id);
//       toast.success('Booking cancelled and seats returned.');
//       fetchBookings();
//     } catch (err) {
//       toast.error(err.message || 'Could not cancel booking.');
//     } finally {
//       setCancellingId(null);
//     }
//   };

//   return (
//     <main className="mx-auto max-w-5xl space-y-6 px-4 py-8 sm:px-6 lg:px-8">
//       <div className="animate-fade-in-up flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
//         <div>
//           <h1 className="flex items-center gap-2.5 text-2xl font-extrabold text-white sm:text-3xl">
//             <BookmarkCheck className="h-7 w-7 text-indigo-400" />
//             My Bookings
//           </h1>
//           <p className="mt-1 text-sm text-slate-400">
//             View your ticket reservations and cancel eligible bookings before the event starts.
//           </p>
//         </div>
//         <span className="self-start rounded-full border border-slate-800 bg-slate-900 px-3.5 py-1 text-xs font-semibold text-slate-300 sm:self-auto">
//           {bookings.length} {bookings.length === 1 ? 'booking' : 'bookings'}
//         </span>
//       </div>

//       {loading ? (
//         <div className="flex min-h-[240px] items-center justify-center">
//           <Loader2 className="h-8 w-8 animate-spin text-indigo-400" />
//         </div>
//       ) : bookings.length === 0 ? (
//         <div className="animate-fade-in-up flex min-h-[240px] flex-col items-center justify-center rounded-2xl border border-dashed border-slate-800 bg-slate-900/40 p-8 text-center">
//           <Ticket className="h-12 w-12 text-slate-600" />
//           <h2 className="mt-3 text-lg font-bold text-slate-300">No bookings yet</h2>
//           <p className="mt-1 text-sm text-slate-500">
//             Explore upcoming events and book your first ticket!
//           </p>
//         </div>
//       ) : (
//         <div className="space-y-4">
//           {bookings.map((booking, idx) => {
//             const ev = booking.event;
//             const media = getCategoryMedia(ev?.category);
//             const eventStarted = !ev || new Date(ev.dateTime) <= new Date();
//             const canCancel = booking.status === 'confirmed' && !eventStarted;

//             return (
//               <article
//                 key={booking._id}
//                 style={{ animationDelay: `${Math.min(idx * 50, 300)}ms` }}
//                 className="animate-fade-in-up flex flex-col justify-between gap-4 rounded-2xl border border-slate-800/90 bg-slate-900/80 p-4 shadow-lg backdrop-blur-sm transition hover:border-slate-700 sm:flex-row sm:items-center sm:p-5"
//               >
//                 <div className="flex items-start gap-4">
//                   <div
//                     className={`hidden h-20 w-24 shrink-0 overflow-hidden rounded-xl bg-gradient-to-br sm:block ${media.gradient}`}
//                   >
//                     <img
//                       src={media.image}
//                       alt={ev?.name || 'Event'}
//                       className="h-full w-full object-cover"
//                     />
//                   </div>

//                   <div className="space-y-1.5">
//                     <div className="flex flex-wrap items-center gap-2">
//                       {ev?.eventCode && (
//                         <span className="rounded-md bg-slate-800 px-2 py-0.5 font-mono text-xs font-semibold text-slate-300">
//                           {ev.eventCode}
//                         </span>
//                       )}
//                       {booking.status === 'confirmed' ? (
//                         <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-xs font-bold text-emerald-300 ring-1 ring-emerald-500/30">
//                           <CheckCircle2 className="h-3 w-3" />
//                           Confirmed
//                         </span>
//                       ) : (
//                         <span className="inline-flex items-center gap-1 rounded-full bg-rose-500/15 px-2.5 py-0.5 text-xs font-bold text-rose-300 ring-1 ring-rose-500/30">
//                           <Ban className="h-3 w-3" />
//                           Cancelled
//                         </span>
//                       )}
//                     </div>

//                     <h3 className="text-lg font-bold text-white">
//                       {ev ? ev.name : 'Event Removed'}
//                     </h3>

//                     {ev && (
//                       <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-400">
//                         <span className="flex items-center gap-1.5">
//                           <MapPin className="h-3.5 w-3.5 text-indigo-400" />
//                           {ev.venue}
//                         </span>
//                         <span className="flex items-center gap-1.5">
//                           <Calendar className="h-3.5 w-3.5 text-indigo-400" />
//                           {formatDateTime(ev.dateTime)}
//                         </span>
//                       </div>
//                     )}

//                     <p className="text-xs text-slate-400">
//                       Booked on {formatDateTime(booking.bookedAt || booking.createdAt)} •{' '}
//                       <span className="font-semibold text-slate-200">
//                         {booking.tickets} {booking.tickets === 1 ? 'ticket' : 'tickets'}
//                       </span>{' '}
//                       • Total:{' '}
//                       <span className="font-bold text-indigo-300">
//                         {formatCurrency(booking.totalPrice)}
//                       </span>
//                     </p>
//                   </div>
//                 </div>

//                 {canCancel && (
//                   <button
//                     type="button"
//                     disabled={cancellingId === booking._id}
//                     onClick={() => handleCancel(booking)}
//                     className="flex shrink-0 items-center justify-center gap-2 rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-2.5 text-sm font-bold text-rose-300 transition hover:bg-rose-500/20 disabled:opacity-60"
//                   >
//                     {cancellingId === booking._id ? (
//                       <Loader2 className="h-4 w-4 animate-spin" />
//                     ) : (
//                       <XCircle className="h-4 w-4" />
//                     )}
//                     Cancel Booking
//                   </button>
//                 )}
//               </article>
//             );
//           })}
//         </div>
//       )}
//     </main>
//   );
// }

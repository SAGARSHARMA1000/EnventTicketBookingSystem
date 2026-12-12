import Event from '../models/Event.js';
import Booking from '../models/Booking.js';
import { AppError } from '../utils/AppError.js';

/**
 * POST /api/events/:id/book (Protected)
 * Books a whole number >= 1 of tickets for an upcoming event atomically.
 */
export async function bookEvent(req, res, next) {
  try {
    if (req.user.role === 'admin') {
      return next(new AppError('Admin accounts cannot book tickets.', 403));
    }

    const { id } = req.params;
    const { tickets } = req.body;

    if (typeof tickets !== 'number' || !Number.isInteger(tickets) || tickets < 1) {
      return next(new AppError('Ticket count must be a whole number of at least 1.', 400));
    }

    const event = await Event.findById(id);
    if (!event) {
      return next(new AppError('Event not found.', 404));
    }

    if (event.dateTime <= new Date()) {
      return next(new AppError('Cannot book tickets for a past or already started event.', 400));
    }

    const updatedEvent = await Event.findOneAndUpdate(
      {
        _id: id,
        dateTime: { $gt: new Date() },
        seatsAvailable: { $gte: tickets },
      },
      { $inc: { seatsAvailable: -tickets } },
      { new: true }
    );

    if (!updatedEvent) {
      return next(new AppError('Not enough seats available for this event.', 400));
    }

    const totalPrice = Number((updatedEvent.ticketPrice * tickets).toFixed(2));
    const booking = await Booking.create({
      user: req.user._id,
      event: updatedEvent._id,
      tickets,
      totalPrice,
      bookedAt: new Date(),
      status: 'confirmed',
    });

    await booking.populate('event');

    res.status(201).json({ booking, event: updatedEvent });
  } catch (err) {
    next(err);
  }
}

/**
 * POST /api/events/:id/add-seats (Admin only)
 */
export async function addSeats(req, res, next) {
  try {
    const { seats } = req.body;
    if (typeof seats !== 'number' || !Number.isInteger(seats) || seats < 1) {
      return next(new AppError('Seats to add must be a whole number of at least 1.', 400));
    }

    const event = await Event.findByIdAndUpdate(
      req.params.id,
      { $inc: { seatsAvailable: seats } },
      { new: true, runValidators: true }
    );

    if (!event) {
      return next(new AppError('Event not found.', 404));
    }

    res.status(200).json({ event });
  } catch (err) {
    next(err);
  }
}

/**
 * GET /api/bookings/me (Protected)
 */
export async function getMyBookings(req, res, next) {
  try {
    const bookings = await Booking.find({ user: req.user._id })
      .populate('event')
      .sort({ bookedAt: -1 });

    res.status(200).json({ bookings });
  } catch (err) {
    next(err);
  }
}

/**
 * GET /api/events/:id/bookings (Admin only)
 * Returns all booking records for a particular event.
 */
export async function getEventBookings(req, res, next) {
  try {
    const event = await Event.findById(req.params.id);
    if (!event) {
      return next(new AppError('Event not found.', 404));
    }

    const bookings = await Booking.find({ event: event._id })
      .populate('user', 'name email')
      .populate('event', 'eventCode name venue dateTime ticketPrice')
      .sort({ bookedAt: -1 });

    res.status(200).json({ event, bookings });
  } catch (err) {
    next(err);
  }
}

/**
 * POST /api/bookings/:id/cancel (Protected)
 * Only the booking owner can cancel, and only before the event starts.
 */
export async function cancelBooking(req, res, next) {
  try {
    const booking = await Booking.findById(req.params.id).populate('event');
    if (!booking) {
      return next(new AppError('Booking not found.', 404));
    }

    if (booking.user.toString() !== req.user._id.toString()) {
      return next(new AppError('You are not authorized to cancel this booking.', 403));
    }

    if (booking.status === 'cancelled') {
      return next(new AppError('This booking is already cancelled.', 400));
    }

    if (!booking.event || booking.event.dateTime <= new Date()) {
      return next(new AppError('Cannot cancel a booking after the event has started.', 400));
    }

    const updatedBooking = await Booking.findOneAndUpdate(
      { _id: booking._id, status: 'confirmed' },
      { status: 'cancelled' },
      { new: true }
    ).populate('event');

    if (!updatedBooking) {
      return next(new AppError('This booking is already cancelled.', 400));
    }

    await Event.findByIdAndUpdate(booking.event._id, {
      $inc: { seatsAvailable: booking.tickets },
    });

    res.status(200).json({ booking: updatedBooking });
  } catch (err) {
    next(err);
  }
}

import Event from '../models/Event.js';
import { AppError } from '../utils/AppError.js';

function escapeRegex(value) {
  return String(value).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/**
 * POST /api/events (Admin only)
 */
export async function createEvent(req, res, next) {
  try {
    const { eventCode, name, venue, category, dateTime, ticketPrice, seatsAvailable } = req.body;

    if (!eventCode || !name || !venue || !category || !dateTime || ticketPrice === undefined || seatsAvailable === undefined) {
      return next(new AppError('All event fields are required.', 400));
    }

    const normalizedCode = String(eventCode).trim().toUpperCase();
    const existing = await Event.findOne({ eventCode: normalizedCode });
    if (existing) {
      return next(new AppError('An event with this event code already exists.', 409));
    }

    const event = await Event.create({
      eventCode: normalizedCode,
      name,
      venue,
      category,
      dateTime,
      ticketPrice,
      seatsAvailable,
    });

    res.status(201).json({ event });
  } catch (err) {
    next(err);
  }
}

/**
 * GET /api/events (Protected)
 * Returns all upcoming events sorted by dateTime ascending.
 */
export async function getUpcomingEvents(req, res, next) {
  try {
    const events = await Event.find({ dateTime: { $gt: new Date() } }).sort({ dateTime: 1 });
    res.status(200).json({ events });
  } catch (err) {
    next(err);
  }
}

/**
 * GET /api/events/search (Protected)
 * Search events by name, venue, category, date range, or price range.
 */
export async function searchEvents(req, res, next) {
  try {
    const { name, venue, category, startDate, endDate, minPrice, maxPrice, includePast } = req.query;

    const filter = {};

    if (name) {
      filter.name = { $regex: escapeRegex(name), $options: 'i' };
    }
    if (venue) {
      filter.venue = { $regex: escapeRegex(venue), $options: 'i' };
    }
    if (category) {
      filter.category = { $regex: `^${escapeRegex(category.trim())}$`, $options: 'i' };
    }

    const dateFilter = {};
    if (includePast !== 'true') {
      dateFilter.$gt = new Date();
    }
    if (startDate) {
      const parsedStart = new Date(startDate);
      if (Number.isNaN(parsedStart.getTime())) {
        return next(new AppError('Invalid startDate format.', 400));
      }
      dateFilter.$gte = parsedStart;
    }
    if (endDate) {
      const parsedEnd = new Date(endDate);
      if (Number.isNaN(parsedEnd.getTime())) {
        return next(new AppError('Invalid endDate format.', 400));
      }
      dateFilter.$lte = parsedEnd;
    }
    if (Object.keys(dateFilter).length > 0) {
      filter.dateTime = dateFilter;
    }

    const priceFilter = {};
    if (minPrice !== undefined && minPrice !== '') {
      const min = Number(minPrice);
      if (Number.isNaN(min)) return next(new AppError('Invalid minPrice.', 400));
      priceFilter.$gte = min;
    }
    if (maxPrice !== undefined && maxPrice !== '') {
      const max = Number(maxPrice);
      if (Number.isNaN(max)) return next(new AppError('Invalid maxPrice.', 400));
      priceFilter.$lte = max;
    }
    if (Object.keys(priceFilter).length > 0) {
      filter.ticketPrice = priceFilter;
    }

    const events = await Event.find(filter).sort({ dateTime: 1 });
    res.status(200).json({ events });
  } catch (err) {
    next(err);
  }
}

/**
 * PUT /api/events/:id (Admin only)
 */
export async function updateEvent(req, res, next) {
  try {
    const { id } = req.params;
    const allowedFields = ['eventCode', 'name', 'venue', 'category', 'dateTime', 'ticketPrice', 'seatsAvailable'];
    const updates = {};

    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        updates[field] =
          field === 'eventCode' ? String(req.body[field]).trim().toUpperCase() : req.body[field];
      }
    }

    if (updates.eventCode) {
      const duplicate = await Event.findOne({
        eventCode: updates.eventCode,
        _id: { $ne: id },
      });
      if (duplicate) {
        return next(new AppError('An event with this event code already exists.', 409));
      }
    }

    const event = await Event.findByIdAndUpdate(id, updates, {
      new: true,
      runValidators: true,
    });

    if (!event) {
      return next(new AppError('Event not found.', 404));
    }

    res.status(200).json({ event });
  } catch (err) {
    next(err);
  }
}

/**
 * DELETE /api/events/:id (Admin only)
 */
export async function deleteEvent(req, res, next) {
  try {
    const event = await Event.findByIdAndDelete(req.params.id);
    if (!event) {
      return next(new AppError('Event not found.', 404));
    }
    res.status(200).json({ message: 'Event deleted successfully.' });
  } catch (err) {
    next(err);
  }
}

import { Router } from 'express';
import {
  createEvent,
  getUpcomingEvents,
  searchEvents,
  updateEvent,
  deleteEvent,
} from '../controllers/eventController.js';
import { bookEvent, addSeats, getEventBookings } from '../controllers/bookingController.js';
import { protect, adminOnly } from '../middleware/authMiddleware.js';

const router = Router();

// Public read endpoints for browsing and searching upcoming events
router.get('/search', searchEvents);
router.get('/', getUpcomingEvents);

// Protected endpoints
router.use(protect);

router.post('/', adminOnly, createEvent);
router.put('/:id', adminOnly, updateEvent);
router.delete('/:id', adminOnly, deleteEvent);
router.post('/:id/book', bookEvent);
router.post('/:id/add-seats', adminOnly, addSeats);
router.get('/:id/bookings', adminOnly, getEventBookings);

export default router;

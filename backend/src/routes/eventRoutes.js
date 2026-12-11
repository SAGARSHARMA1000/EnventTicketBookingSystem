import { Router } from 'express';
import {
  createEvent,
  getUpcomingEvents,
  searchEvents,
  updateEvent,
  deleteEvent,
} from '../controllers/eventController.js';
import { bookEvent, addSeats } from '../controllers/bookingController.js';
import { protect, adminOnly } from '../middleware/authMiddleware.js';

const router = Router();

router.use(protect);

router.get('/search', searchEvents);
router.get('/', getUpcomingEvents);
router.post('/', adminOnly, createEvent);
router.put('/:id', adminOnly, updateEvent);
router.delete('/:id', adminOnly, deleteEvent);
router.post('/:id/book', bookEvent);
router.post('/:id/add-seats', adminOnly, addSeats);

export default router;

import { Router } from 'express';
import { getMyBookings, cancelBooking } from '../controllers/bookingController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = Router();

router.use(protect);

router.get('/me', getMyBookings);
router.post('/:id/cancel', cancelBooking);

export default router;

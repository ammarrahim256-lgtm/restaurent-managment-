import express from 'express';
import {
  getBookings,
  getBooking,
  createBooking,
  updateBooking,
  checkIn,
  checkOut,
  cancelBooking
} from '../controllers/bookingController.js';
import { auth, authorize } from '../middleware/auth.js';

const router = express.Router();

router.get('/', auth, getBookings);
router.get('/:id', auth, getBooking);
router.post('/', auth, createBooking);
router.put('/:id', auth, authorize('admin', 'receptionist'), updateBooking);
router.patch('/:id/checkin', auth, authorize('admin', 'receptionist'), checkIn);
router.patch('/:id/checkout', auth, authorize('admin', 'receptionist'), checkOut);
router.patch('/:id/cancel', auth, cancelBooking);

export default router;
import express from 'express';
import {
  getRooms,
  getRoom,
  createRoom,
  updateRoom,
  deleteRoom,
  updateRoomStatus
} from '../controllers/roomController.js';
import { auth, authorize } from '../middleware/auth.js';

const router = express.Router();

router.get('/', getRooms);
router.get('/:id', getRoom);
router.post('/', auth, authorize('admin', 'receptionist'), createRoom);
router.put('/:id', auth, authorize('admin', 'receptionist'), updateRoom);
router.delete('/:id', auth, authorize('admin'), deleteRoom);
router.patch('/:id/status', auth, authorize('admin', 'receptionist', 'housekeeping'), updateRoomStatus);

export default router;
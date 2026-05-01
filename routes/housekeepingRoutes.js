import express from 'express';
import {
  getTasks,
  getTask,
  createTask,
  updateTask,
  updateTaskStatus,
  deleteTask,
  getTaskStats
} from '../controllers/housekeepingController.js';
import { auth, authorize } from '../middleware/auth.js';

const router = express.Router();

router.get('/stats', auth, authorize('admin', 'receptionist', 'housekeeping'), getTaskStats);
router.get('/', auth, authorize('admin', 'receptionist', 'housekeeping'), getTasks);
router.get('/:id', auth, authorize('admin', 'receptionist', 'housekeeping'), getTask);
router.post('/', auth, authorize('admin', 'receptionist'), createTask);
router.put('/:id', auth, authorize('admin', 'receptionist', 'housekeeping'), updateTask);
router.patch('/:id/status', auth, authorize('admin', 'receptionist', 'housekeeping'), updateTaskStatus);
router.delete('/:id', auth, authorize('admin', 'receptionist'), deleteTask);

export default router;
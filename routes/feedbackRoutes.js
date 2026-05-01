import express from 'express';
import {
  getFeedback,
  getSingleFeedback,
  createFeedback,
  updateFeedback,
  respondToFeedback,
  deleteFeedback,
  getPublicFeedback
} from '../controllers/feedbackController.js';
import { auth, authorize } from '../middleware/auth.js';

const router = express.Router();

router.get('/public', getPublicFeedback);
router.get('/', auth, getFeedback);
router.get('/:id', auth, getSingleFeedback);
router.post('/', auth, createFeedback);
router.put('/:id', auth, updateFeedback);
router.patch('/:id/respond', auth, authorize('admin', 'receptionist'), respondToFeedback);
router.delete('/:id', auth, deleteFeedback);

export default router;
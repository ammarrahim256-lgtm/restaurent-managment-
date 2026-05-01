import express from 'express';
import {
  register,
  login,
  getProfile,
  updateProfile,
  getUsers
} from '../controllers/authController.js';
import { auth, authorize } from '../middleware/auth.js';

const router = express.Router();

router.post('/register', register);
router.post('/login', login);
router.get('/profile', auth, getProfile);
router.put('/profile', auth, updateProfile);
router.get('/users', auth, authorize('admin'), getUsers);

export default router;
import express from 'express';
import {
  authUser,
  registerUser,
  getUserProfile,
  firebaseLogin,
} from '../controllers/userController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.post('/', registerUser);
router.post('/login', authUser);
router.post('/firebase', firebaseLogin);
router.get('/profile', protect, getUserProfile);

export default router;

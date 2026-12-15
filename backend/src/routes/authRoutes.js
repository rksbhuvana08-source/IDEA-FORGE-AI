import express from 'express';
import { requireAuth } from '../middleware/auth.js';
import { authLimiter } from '../middleware/rateLimiter.js';
import { register, login, firebaseSync, getMe } from '../controllers/authController.js';

const router = express.Router();

router.post('/register', authLimiter, register);
router.post('/login', authLimiter, login);
router.post('/firebase-sync', authLimiter, requireAuth, firebaseSync);
router.get('/me', requireAuth, getMe);

export default router;

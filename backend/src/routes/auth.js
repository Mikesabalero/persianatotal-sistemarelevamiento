import express from 'express';
import { login, getMe, logout } from '../controllers/authController.js';
import { verifyToken } from '../middleware/auth.js';

const router = express.Router();

// POST /api/auth/login - Login
router.post('/login', login);

// GET /api/auth/me - Obtener usuario actual (requiere token)
router.get('/me', verifyToken, getMe);

// POST /api/auth/logout - Logout
router.post('/logout', verifyToken, logout);

export default router;

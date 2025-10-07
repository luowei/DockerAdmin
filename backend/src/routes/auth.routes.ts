import { Router } from 'express';
import { asyncHandler } from '../middleware/error.middleware';
import { authenticate } from '../middleware/auth.middleware';
import authService from '../services/auth.service';
import { z } from 'zod';

const router = Router();

// Validation schemas
const registerSchema = z.object({
  username: z.string().min(3).max(50),
  email: z.string().email(),
  password: z.string().min(8),
});

const loginSchema = z.object({
  username: z.string(),
  password: z.string(),
});

// Register
router.post('/register', asyncHandler(async (req, res) => {
  const { username, email, password } = registerSchema.parse(req.body);

  const user = await authService.register(username, email, password);

  res.status(201).json({
    success: true,
    data: user,
  });
}));

// Login
router.post('/login', asyncHandler(async (req, res) => {
  const { username, password } = loginSchema.parse(req.body);

  const result = await authService.login(
    username,
    password,
    req.ip,
    req.headers['user-agent']
  );

  res.json({
    success: true,
    data: result,
  });
}));

// Refresh token
router.post('/refresh', asyncHandler(async (req, res) => {
  const { refreshToken } = req.body;

  if (!refreshToken) {
    return res.status(400).json({
      success: false,
      message: 'Refresh token required',
    });
  }

  const result = await authService.refreshAccessToken(refreshToken);

  res.json({
    success: true,
    data: result,
  });
}));

// Logout
router.post('/logout', asyncHandler(async (req, res) => {
  const { refreshToken } = req.body;

  if (refreshToken) {
    await authService.logout(refreshToken);
  }

  res.json({
    success: true,
    message: 'Logged out successfully',
  });
}));

// Get current user
router.get('/me', authenticate, asyncHandler(async (req: any, res) => {
  const user = await authService.getUserById(req.user.userId);

  res.json({
    success: true,
    data: user,
  });
}));

export default router;

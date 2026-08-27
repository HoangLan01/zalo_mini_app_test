import { Router } from 'express';
import { z } from 'zod';
import { validate } from '../middleware/validate.middleware';
import { authenticateAdminSession, authenticateToken } from '../middleware/auth.middleware';
import { verifyAdminOrigin } from '../middleware/csrf.middleware';
import {
  adminLoginRateLimiter,
  zaloLoginRateLimiter
} from '../middleware/rateLimit.middleware';
import * as authController from '../controllers/auth.controller';

const router = Router();

const loginSchema = z.object({
  accessToken: z.string().min(1)
}).strict();

const adminLoginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1)
}).strict();

const changePasswordSchema = z.object({
  currentPassword: z.string().min(1),
  newPassword: z.string().min(12)
}).strict();

router.post('/login', zaloLoginRateLimiter, validate(loginSchema), authController.login);
router.post('/dev-login', adminLoginRateLimiter, authController.devLogin);
router.post('/admin/login', adminLoginRateLimiter, validate(adminLoginSchema), authController.adminLogin);
router.post('/admin/logout', verifyAdminOrigin, authController.adminLogout);
router.get('/admin/me', authenticateAdminSession, authController.getAdminMe);
router.post('/admin/change-password', authenticateAdminSession, verifyAdminOrigin, validate(changePasswordSchema), authController.adminChangePassword);
router.get('/me', authenticateToken, authController.getMe);

export default router;

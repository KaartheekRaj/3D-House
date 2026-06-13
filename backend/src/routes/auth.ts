import { Router } from 'express';
import { authController } from '../controllers/authController';
import { validateRequest } from '../middleware/validation';
import { verifyToken, requireAdmin } from '../middleware/auth';
import { schemas } from '../utils/validators';

const router = Router();

router.post(
  '/login',
  validateRequest(schemas.loginSchema),
  authController.login.bind(authController)
);

router.post(
  '/register',
  validateRequest(schemas.loginSchema),
  authController.register.bind(authController)
);

router.get(
  '/profile',
  verifyToken,
  requireAdmin,
  authController.getProfile.bind(authController)
);

export default router;

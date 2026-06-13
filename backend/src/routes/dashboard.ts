import { Router } from 'express';
import { dashboardController } from '../controllers/dashboardController';
import { verifyToken, requireAdmin } from '../middleware/auth';

const router = Router();

// All routes require admin authentication
router.use(verifyToken, requireAdmin);

router.get('/stats', dashboardController.getStats.bind(dashboardController));

router.get('/trends', dashboardController.getMonthlyTrends.bind(dashboardController));

export default router;

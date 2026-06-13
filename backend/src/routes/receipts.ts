import { Router } from 'express';
import { receiptController } from '../controllers/receiptController';
import { verifyToken, requireAdmin } from '../middleware/auth';

const router = Router();

router.get(
  '/:paymentId/download',
  verifyToken,
  receiptController.generateReceipt.bind(receiptController)
);

router.get(
  '/student/:studentId/history',
  verifyToken,
  receiptController.getReceiptHistory.bind(receiptController)
);

export default router;

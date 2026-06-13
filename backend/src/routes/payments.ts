import { Router } from 'express';
import { paymentController } from '../controllers/paymentController';
import { validateRequest } from '../middleware/validation';
import { verifyToken, requireAdmin } from '../middleware/auth';
import { schemas } from '../utils/validators';

const router = Router();

router.post(
  '/create-order',
  validateRequest(schemas.createPaymentSchema),
  paymentController.createPaymentOrder.bind(paymentController)
);

router.post(
  '/verify',
  paymentController.verifyPayment.bind(paymentController)
);

router.post('/webhook/razorpay', paymentController.razorpayWebhook.bind(paymentController));

router.get(
  '/history',
  verifyToken,
  requireAdmin,
  paymentController.getPaymentHistory.bind(paymentController)
);

export default router;

import { Router } from 'express';
import { batchController } from '../controllers/batchController';
import { validateRequest } from '../middleware/validation';
import { verifyToken, requireAdmin } from '../middleware/auth';
import { schemas } from '../utils/validators';

const router = Router();

// All routes require admin authentication
router.use(verifyToken, requireAdmin);

router.post(
  '/',
  validateRequest(schemas.createBatchSchema),
  batchController.createBatch.bind(batchController)
);

router.get('/', batchController.getBatches.bind(batchController));

router.get('/:id', batchController.getBatchById.bind(batchController));

router.get('/:id/stats', batchController.getBatchStats.bind(batchController));

router.put('/:id', batchController.updateBatch.bind(batchController));

router.delete('/:id', batchController.deleteBatch.bind(batchController));

export default router;

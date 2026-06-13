import { Router } from 'express';
import { studentController } from '../controllers/studentController';
import { validateRequest } from '../middleware/validation';
import { verifyToken, requireAdmin } from '../middleware/auth';
import { schemas } from '../utils/validators';

const router = Router();

// All routes require admin authentication
router.use(verifyToken, requireAdmin);

router.post(
  '/',
  validateRequest(schemas.createStudentSchema),
  studentController.createStudent.bind(studentController)
);

router.get('/', studentController.getStudents.bind(studentController));

router.get('/:id', studentController.getStudentById.bind(studentController));

router.put(
  '/:id',
  validateRequest(schemas.updateStudentSchema),
  studentController.updateStudent.bind(studentController)
);

router.delete('/:id', studentController.deleteStudent.bind(studentController));

export default router;

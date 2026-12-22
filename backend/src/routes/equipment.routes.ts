import { Router } from 'express';
import * as equipmentController from '../controllers/equipment.controller';
import { authenticate, authorize } from '../middleware/auth.middleware';
import { validate } from '../middleware/validate.middleware';
import {
  createEquipmentSchema,
  listEquipmentQuerySchema,
  updateEquipmentSchema,
  updateStatusSchema,
} from '../validators/equipment.validator';

const router = Router();

router.use(authenticate);

router.get(
  '/',
  validate(listEquipmentQuerySchema),
  equipmentController.getAllEquipment
);

router.get('/:id', equipmentController.getEquipmentById);

router.post(
  '/',
  authorize('ADMIN'),
  validate(createEquipmentSchema),
  equipmentController.createEquipment
);

router.patch(
  '/:id',
  authorize('ADMIN'),
  validate(updateEquipmentSchema),
  equipmentController.updateEquipment
);

router.patch(
  '/:id/status',
  authorize('ADMIN', 'OPERATOR'),
  validate(updateStatusSchema),
  equipmentController.updateEquipmentStatus
);

router.delete(
  '/:id',
  authorize('ADMIN'),
  equipmentController.deleteEquipment
);

export default router;

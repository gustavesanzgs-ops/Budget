import { Router } from 'express';
import { asyncHandler } from '../middleware/errorHandler.js';
import * as ctrl from '../controllers/subscriptionsController.js';

const router = Router();

router.get('/', asyncHandler(ctrl.listSubscriptions));
router.post('/', asyncHandler(ctrl.createSubscription));
router.put('/:id', asyncHandler(ctrl.updateSubscription));
router.delete('/:id', asyncHandler(ctrl.deleteSubscription));

export default router;

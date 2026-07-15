import { Router } from 'express';
import { asyncHandler } from '../middleware/errorHandler.js';
import * as ctrl from '../controllers/goalsController.js';

const router = Router();

router.get('/', asyncHandler(ctrl.listGoals));
router.post('/', asyncHandler(ctrl.createGoal));
router.put('/:id', asyncHandler(ctrl.updateGoal));
router.delete('/:id', asyncHandler(ctrl.deleteGoal));

export default router;

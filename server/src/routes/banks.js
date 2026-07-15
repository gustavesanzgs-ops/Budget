import { Router } from 'express';
import { asyncHandler } from '../middleware/errorHandler.js';
import * as ctrl from '../controllers/banksController.js';

const router = Router();

router.get('/', asyncHandler(ctrl.listBanks));
router.post('/', asyncHandler(ctrl.createBank));
router.put('/:id', asyncHandler(ctrl.updateBank));
router.delete('/:id', asyncHandler(ctrl.deleteBank));

export default router;

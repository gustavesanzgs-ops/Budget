import { Router } from 'express';
import { asyncHandler } from '../middleware/errorHandler.js';
import * as ctrl from '../controllers/accountsController.js';

const router = Router();

router.get('/', asyncHandler(ctrl.listAccounts));
router.get('/:id', asyncHandler(ctrl.getAccount));
router.post('/', asyncHandler(ctrl.createAccount));
router.put('/:id', asyncHandler(ctrl.updateAccount));
router.delete('/:id', asyncHandler(ctrl.deleteAccount));

export default router;

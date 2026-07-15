import { Router } from 'express';
import multer from 'multer';
import { asyncHandler } from '../middleware/errorHandler.js';
import * as ctrl from '../controllers/transactionsController.js';

const upload = multer({ storage: multer.memoryStorage() });
const router = Router();

router.get('/', asyncHandler(ctrl.listTransactions));
router.post('/', asyncHandler(ctrl.createTransaction));
router.post('/transfer', asyncHandler(ctrl.createTransfer));
router.put('/:id', asyncHandler(ctrl.updateTransaction));
router.delete('/:id', asyncHandler(ctrl.deleteTransaction));
router.post('/categorize', asyncHandler(ctrl.bulkCategorize));
router.post('/import/preview', upload.single('file'), asyncHandler(ctrl.previewImport));
router.post('/import/confirm', upload.single('file'), asyncHandler(ctrl.confirmImport));

export default router;

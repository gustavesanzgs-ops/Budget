import { Router } from 'express';
import { asyncHandler } from '../middleware/errorHandler.js';
import * as ctrl from '../controllers/categoriesController.js';

const router = Router();

router.get('/', asyncHandler(ctrl.listCategories));
router.post('/', asyncHandler(ctrl.createCategory));
router.put('/:id', asyncHandler(ctrl.updateCategory));
router.delete('/:id', asyncHandler(ctrl.deleteCategory));

export default router;

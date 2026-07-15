import { Router } from 'express';
import { asyncHandler } from '../middleware/errorHandler.js';
import { getInsights } from '../services/insights.js';

const router = Router();

router.get('/', asyncHandler(async (req, res) => {
  res.json(await getInsights());
}));

export default router;

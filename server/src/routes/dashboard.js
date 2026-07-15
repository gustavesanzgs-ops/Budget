import { Router } from 'express';
import { asyncHandler } from '../middleware/errorHandler.js';
import * as insights from '../services/insights.js';

const router = Router();

router.get('/summary', asyncHandler(async (req, res) => {
  res.json(await insights.getSummary(req.query.month));
}));

router.get('/category-breakdown', asyncHandler(async (req, res) => {
  res.json(await insights.getCategoryBreakdown(req.query.month));
}));

router.get('/balance-trend', asyncHandler(async (req, res) => {
  res.json(await insights.getBalanceTrend(req.query.months ? Number(req.query.months) : 6));
}));

router.get('/month-comparison', asyncHandler(async (req, res) => {
  res.json(await insights.getMonthComparison(req.query.months ? Number(req.query.months) : 6));
}));

router.get('/top-expenses', asyncHandler(async (req, res) => {
  res.json(await insights.getTopExpenses(req.query.month, req.query.limit ? Number(req.query.limit) : 5));
}));

export default router;

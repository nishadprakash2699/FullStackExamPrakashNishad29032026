import { getDailyRevenue, getTopSpenders } from '../services/ReportService.js';
import { getProductCategoryStats } from '../services/ReportMongoService.js';

export const sqlDailyRevenue = async (req, res) => {
  const days = parseInt(req.query.days || '7', 10);
  const data = await getDailyRevenue(days).catch(() => []);
  res.json({ data });
};

export const sqlTopSpenders = async (req, res) => {
  const limit = parseInt(req.query.limit || '3', 10);
  const data = await getTopSpenders(limit).catch(() => []);
  res.json({ data });
};

export const mongoCategorySales = async (req, res) => {
  const data = await getProductCategoryStats().catch(() => []);
  res.json({ data });
};

import { Router } from 'express';
import { sqlDailyRevenue, sqlTopSpenders, mongoCategorySales } from '../controllers/ReportController.js';

const router = Router();

router.get('/sql/daily-revenue', sqlDailyRevenue);
router.get('/sql/top-spenders', sqlTopSpenders);
router.get('/mongo/category-sales', mongoCategorySales);

export default router;

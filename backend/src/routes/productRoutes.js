import { Router } from 'express';
import { getList, getDetail } from '../controllers/ProductController.js';

const router = Router();

router.get('/', getList);

router.get('/:id', getDetail);

export default router;

import { Router } from 'express';
import { jwtAuth } from '../middleware/jwtAuth.js';
import { postCheckout, getOrders } from '../controllers/OrderController.js';

const router = Router();

router.post('/checkout', jwtAuth, postCheckout);
router.get('/', jwtAuth, getOrders);

export default router;

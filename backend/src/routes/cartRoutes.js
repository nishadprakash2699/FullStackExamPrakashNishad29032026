import { Router } from 'express';
import { jwtAuth } from '../middleware/jwtAuth.js';
import { getMyCart, postItem, putItem, deleteItem, deleteCart } from '../controllers/CartController.js';

const router = Router();

router.get('/', jwtAuth, getMyCart);
router.post('/items', jwtAuth, postItem);
router.put('/items/:productId', jwtAuth, putItem);
router.delete('/items/:productId', jwtAuth, deleteItem);
router.delete('/', jwtAuth, deleteCart);

export default router;

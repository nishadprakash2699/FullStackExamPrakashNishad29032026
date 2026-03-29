import { Router } from 'express';
import { postRegister, postLogin, getMe, postLogout } from '../controllers/AuthController.js';
import { jwtAuth } from '../middleware/jwtAuth.js';

const router = Router();

router.post('/register', postRegister);
router.post('/login', postLogin);
router.get('/me', jwtAuth, getMe);
router.post('/logout', jwtAuth, postLogout);

export default router;

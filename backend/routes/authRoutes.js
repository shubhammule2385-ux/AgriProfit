import { Router } from 'express';
import { loginFarmer, registerFarmer } from '../controllers/authController.js';

const router = Router();

router.post('/register', registerFarmer);
router.post('/login', loginFarmer);

export default router;

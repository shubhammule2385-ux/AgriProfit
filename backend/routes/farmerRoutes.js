import { Router } from 'express';
import { protect } from '../middleware/authMiddleware.js';
import {
  getFarmerProfile,
  updateFarmerProfile,
} from '../controllers/farmerController.js';

const router = Router();

router.use(protect);

router.get('/profile', getFarmerProfile);
router.put('/profile', updateFarmerProfile);

export default router;

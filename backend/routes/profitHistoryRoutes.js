import { Router } from 'express';
import { protect } from '../middleware/authMiddleware.js';
import {
  deleteProfitHistory,
  getMyProfitHistory,
  getProfitHistoryById,
  saveProfitHistory,
} from '../controllers/profitHistoryController.js';

const router = Router();

router.use(protect);

router.post('/', saveProfitHistory);
router.get('/', getMyProfitHistory);
router.get('/:id', getProfitHistoryById);
router.delete('/:id', deleteProfitHistory);

export default router;

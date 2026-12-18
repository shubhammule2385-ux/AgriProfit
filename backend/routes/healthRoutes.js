import { Router } from 'express';
import mongoose from 'mongoose';

const router = Router();

const READY_STATE_MAP = {
  0: 'disconnected',
  1: 'connected',
  2: 'connecting',
  3: 'disconnecting',
};

router.get('/', (req, res) => {
  const readyState = mongoose.connection.readyState;
  const dbStatus = READY_STATE_MAP[readyState] || 'unknown';
  const isConnected = readyState === 1;

  res.status(isConnected ? 200 : 503).json({
    success: isConnected,
    message: 'AgriProfit backend is running',
    status: isConnected ? 'healthy' : 'degraded',
    database: {
      status: dbStatus,
      name: mongoose.connection.name || null,
    },
  });
});

export default router;

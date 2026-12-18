import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import connectDB from './config/db.js';
import healthRoutes from './routes/healthRoutes.js';
import authRoutes from './routes/authRoutes.js';
import productRoutes from './routes/productRoutes.js';
import marketPriceRoutes from './routes/marketPriceRoutes.js';
import profitRoutes from './routes/profitRoutes.js';
import profitHistoryRoutes from './routes/profitHistoryRoutes.js';
import farmerRoutes from './routes/farmerRoutes.js';
import { notFound, errorHandler } from './middleware/errorMiddleware.js';

dotenv.config();

const app = express();

// CORS configuration
const allowedOrigin = process.env.CLIENT_URL || 'http://127.0.0.1:5173';
app.use(
  cors({
    origin: allowedOrigin,
    credentials: true,
  })
);

// Parse incoming JSON payloads
app.use(express.json());

// API Routes
app.use('/api/health', healthRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/products', productRoutes);
app.use('/api/market-prices', marketPriceRoutes);
app.use('/api/profit', profitRoutes);
app.use('/api/profit-history', profitHistoryRoutes);
app.use('/api/farmers', farmerRoutes);

// Centralized error handling
app.use(notFound);
app.use(errorHandler);

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  await connectDB();
  app.listen(PORT, () => {
    console.log(
      `AgriProfit backend running in ${process.env.NODE_ENV || 'development'} mode on port ${PORT}`
    );
  });
};

startServer();

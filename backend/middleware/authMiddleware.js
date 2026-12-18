import jwt from 'jsonwebtoken';
import Farmer from '../models/Farmer.js';

/**
 * Verifies the Bearer JWT token from the Authorization header
 * and attaches the authenticated farmer document to req.farmer.
 */
export const protect = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization || '';
    if (!authHeader.startsWith('Bearer ')) {
      return res.status(401).json({
        success: false,
        message: 'Not authorized, token missing',
      });
    }

    const token = authHeader.slice(7).trim();
    if (!token) {
      return res.status(401).json({
        success: false,
        message: 'Not authorized, token missing',
      });
    }

    const jwtSecret = process.env.JWT_SECRET?.trim();
    if (!jwtSecret) {
      return next(new Error('Server authentication configuration error'));
    }

    let decoded;
    try {
      decoded = jwt.verify(token, jwtSecret);
    } catch {
      return res.status(401).json({
        success: false,
        message: 'Not authorized, token invalid or expired',
      });
    }

    const farmer = await Farmer.findById(decoded.id).select('-password -__v');
    if (!farmer) {
      return res.status(401).json({
        success: false,
        message: 'Not authorized, farmer account not found',
      });
    }

    req.farmer = farmer;
    return next();
  } catch (error) {
    return next(error);
  }
};

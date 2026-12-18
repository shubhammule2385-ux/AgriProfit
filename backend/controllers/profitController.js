import { calculateProfitsFromLiveMarkets } from '../services/profitService.js';

/**
 * @desc    Calculate and rank estimated net profits using live AGMARKNET modal prices
 * @route   POST /api/profit/calculate
 * @access  Public
 */
export const calculateProfit = async (req, res, next) => {
  try {
    const {
      commodity,
      crop,
      state = 'Maharashtra',
      district = '',
      market = '',
      quantity,
      expensesByMarket = {},
      limit = 50,
      offset = 0,
    } = req.body || {};

    const numLimit = Number(limit);
    const numOffset = Number(offset);
    if (!Number.isInteger(numLimit) || numLimit < 1 || numLimit > 500) {
      return res.status(400).json({
        success: false,
        message: 'Parameter "limit" must be an integer between 1 and 500.',
      });
    }
    if (!Number.isInteger(numOffset) || numOffset < 0) {
      return res.status(400).json({
        success: false,
        message: 'Parameter "offset" must be a non-negative integer.',
      });
    }

    const result = await calculateProfitsFromLiveMarkets({
      commodity: commodity || crop,
      state,
      district,
      market,
      quantity,
      expensesByMarket:
        expensesByMarket && typeof expensesByMarket === 'object'
          ? expensesByMarket
          : {},
      limit: numLimit,
      offset: numOffset,
    });

    return res.status(200).json({
      success: true,
      estimatedOnly: true,
      ...result,
    });
  } catch (error) {
    if (error.statusCode) {
      return res.status(error.statusCode).json({
        success: false,
        message: error.message,
      });
    }
    return next(error);
  }
};

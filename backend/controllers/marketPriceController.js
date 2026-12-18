import { fetchMarketPrices } from '../services/marketPriceService.js';

/**
 * @desc    Fetch live AGMARKNET mandi prices with filtering and pagination
 * @route   GET /api/market-prices
 * @access  Public
 */
export const getMarketPrices = async (req, res, next) => {
  try {
    const {
      state = '',
      district = '',
      market = '',
      commodity = '',
      crop = '',
      limit: rawLimit,
      offset: rawOffset,
    } = req.query;

    const limit = rawLimit === undefined ? 50 : Number(rawLimit);
    const offset = rawOffset === undefined ? 0 : Number(rawOffset);

    if (!Number.isInteger(limit) || limit < 1 || limit > 500) {
      return res.status(400).json({
        success: false,
        message: 'Query parameter "limit" must be an integer between 1 and 500.',
      });
    }

    if (!Number.isInteger(offset) || offset < 0) {
      return res.status(400).json({
        success: false,
        message: 'Query parameter "offset" must be a non-negative integer.',
      });
    }

    const result = await fetchMarketPrices({
      state,
      district,
      market,
      commodity: commodity || crop,
      limit,
      offset,
    });

    return res.status(200).json({
      success: true,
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

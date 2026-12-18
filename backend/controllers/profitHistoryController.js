import mongoose from 'mongoose';
import ProfitHistory from '../models/ProfitHistory.js';

function roundINR(value) {
  return Math.round(value * 100) / 100;
}

function toNonNegative(value) {
  if (value === undefined || value === null || value === '') return 0;
  const num = Number(value);
  return Number.isFinite(num) && num >= 0 ? num : null;
}

function formatSummary(doc) {
  return {
    id: doc._id,
    cropName: doc.cropName,
    quantity: doc.quantity,
    state: doc.state || '',
    district: doc.district || '',
    source: doc.source,
    analysisDate: doc.analysisDate,
    marketDataLastFetched: doc.marketDataLastFetched,
    recommendedMarket: doc.recommendedMarket,
    differenceFromSecondBest: doc.differenceFromSecondBest,
    marketCount: Array.isArray(doc.markets) ? doc.markets.length : 0,
    createdAt: doc.createdAt,
  };
}

function formatDetail(doc) {
  return {
    ...formatSummary(doc),
    productId: doc.productId || null,
    markets: doc.markets || [],
    updatedAt: doc.updatedAt,
  };
}

/**
 * @desc    Save a point-in-time profit comparison snapshot for the logged-in farmer
 * @route   POST /api/profit-history
 * @access  Private
 */
export const saveProfitHistory = async (req, res, next) => {
  try {
    const {
      productId,
      cropName,
      quantity,
      state = '',
      district = '',
      source = 'AGMARKNET - data.gov.in',
      marketDataLastFetched,
      markets,
    } = req.body || {};

    if (!cropName?.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Crop name is required.',
      });
    }

    const numericQty = Number(quantity);
    if (!Number.isFinite(numericQty) || numericQty <= 0) {
      return res.status(400).json({
        success: false,
        message: 'Quantity must be a number greater than 0.',
      });
    }

    if (!Array.isArray(markets) || markets.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'At least one market record is required to save an analysis.',
      });
    }

    const computed = [];
    for (const m of markets) {
      const modalPrice = Number(m?.modalPrice);
      const marketName = typeof m?.market === 'string' ? m.market.trim() : '';
      if (!marketName || !Number.isFinite(modalPrice) || modalPrice <= 0) {
        return res.status(400).json({
          success: false,
          message: 'Every market entry must include a valid market name and modal price.',
        });
      }

      const transportCost = toNonNegative(m.transportCost ?? m.expenses?.transportCost);
      const mandiCharges = toNonNegative(m.mandiCharges ?? m.expenses?.mandiCharges);
      const labourCharges = toNonNegative(m.labourCharges ?? m.expenses?.labourCharges);
      const otherCharges = toNonNegative(m.otherCharges ?? m.expenses?.otherCharges);

      const rawMode = m.transportMode ?? m.transportMeta?.mode ?? null;
      const transportMode =
        rawMode === 'estimated' || rawMode === 'manual' ? rawMode : null;
      const rawDistance = m.distanceKm ?? m.transportMeta?.distanceKm;
      const rawCostPerKm = m.costPerKm ?? m.transportMeta?.costPerKm;
      const hasDistance =
        rawDistance !== undefined && rawDistance !== null && rawDistance !== '';
      const hasCostPerKm =
        rawCostPerKm !== undefined && rawCostPerKm !== null && rawCostPerKm !== '';
      const distanceKm = hasDistance ? toNonNegative(rawDistance) : null;
      const costPerKm = hasCostPerKm ? toNonNegative(rawCostPerKm) : null;

      if (
        transportCost === null ||
        mandiCharges === null ||
        labourCharges === null ||
        otherCharges === null ||
        (hasDistance && distanceKm === null) ||
        (hasCostPerKm && costPerKm === null)
      ) {
        return res.status(400).json({
          success: false,
          message: 'Expense and distance values must be non-negative numbers.',
        });
      }

      const grossRevenue = roundINR(numericQty * modalPrice);
      const otherExpenses = roundINR(mandiCharges + labourCharges + otherCharges);
      const totalExpenses = roundINR(transportCost + otherExpenses);
      const netProfit = roundINR(grossRevenue - totalExpenses);
      const profitPerQuintal = roundINR(netProfit / numericQty);

      computed.push({
        state: typeof m.state === 'string' ? m.state.trim() : '',
        district: typeof m.district === 'string' ? m.district.trim() : '',
        market: marketName,
        commodity: typeof m.commodity === 'string' ? m.commodity.trim() : cropName.trim(),
        variety: typeof m.variety === 'string' ? m.variety.trim() : '',
        arrivalDate: typeof m.arrivalDate === 'string' ? m.arrivalDate.trim() : '',
        modalPrice,
        grossRevenue,
        transportCost,
        transportMode,
        distanceKm,
        costPerKm,
        mandiCharges,
        labourCharges,
        otherCharges,
        otherExpenses,
        totalExpenses,
        netProfit,
        profitPerQuintal,
      });
    }

    computed.sort((a, b) => b.netProfit - a.netProfit);
    const ranked = computed.map((item, idx) => ({
      ...item,
      rank: idx + 1,
      isBest: idx === 0,
    }));

    const recommendedMarket = ranked[0];
    const differenceFromSecondBest = ranked[1]
      ? roundINR(ranked[0].netProfit - ranked[1].netProfit)
      : null;

    // Prevent accidental duplicate saves within 10 seconds
    const tenSecondsAgo = new Date(Date.now() - 10 * 1000);
    const recentDuplicate = await ProfitHistory.findOne({
      farmerId: req.farmer._id,
      cropName: cropName.trim(),
      quantity: numericQty,
      state: state.trim(),
      district: district.trim(),
      'recommendedMarket.market': recommendedMarket.market,
      'recommendedMarket.netProfit': recommendedMarket.netProfit,
      createdAt: { $gte: tenSecondsAgo },
    });

    if (recentDuplicate) {
      return res.status(409).json({
        success: false,
        message: 'This analysis was just saved. Please wait a moment before saving again.',
        record: formatDetail(recentDuplicate),
      });
    }

    const validProductId =
      productId && mongoose.isValidObjectId(productId) ? productId : null;

    let fetchedDate = null;
    if (marketDataLastFetched) {
      const parsed = new Date(marketDataLastFetched);
      if (!Number.isNaN(parsed.getTime())) fetchedDate = parsed;
    }

    const saved = await ProfitHistory.create({
      farmerId: req.farmer._id,
      productId: validProductId,
      cropName: cropName.trim(),
      quantity: numericQty,
      state: state.trim(),
      district: district.trim(),
      source: String(source).trim() || 'AGMARKNET - data.gov.in',
      analysisDate: new Date(),
      marketDataLastFetched: fetchedDate,
      recommendedMarket,
      differenceFromSecondBest,
      markets: ranked,
    });

    return res.status(201).json({
      success: true,
      message: 'Profit analysis saved to history',
      record: formatDetail(saved),
    });
  } catch (error) {
    if (error.name === 'ValidationError') {
      const msg = Object.values(error.errors)[0]?.message || 'Invalid analysis data.';
      return res.status(400).json({ success: false, message: msg });
    }
    return next(error);
  }
};

/**
 * @desc    Get logged-in farmer's saved profit history
 * @route   GET /api/profit-history
 * @access  Private
 */
export const getMyProfitHistory = async (req, res, next) => {
  try {
    const records = await ProfitHistory.find({ farmerId: req.farmer._id })
      .sort({ analysisDate: -1, createdAt: -1 })
      .select('-__v');

    return res.status(200).json({
      success: true,
      count: records.length,
      records: records.map(formatSummary),
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * @desc    Get a single saved profit analysis snapshot (owner only)
 * @route   GET /api/profit-history/:id
 * @access  Private
 */
export const getProfitHistoryById = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid analysis ID.',
      });
    }

    const record = await ProfitHistory.findById(id).select('-__v');
    if (!record) {
      return res.status(404).json({
        success: false,
        message: 'Saved profit analysis not found.',
      });
    }

    if (record.farmerId.toString() !== req.farmer._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to access this profit analysis.',
      });
    }

    return res.status(200).json({
      success: true,
      record: formatDetail(record),
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * @desc    Delete a saved profit analysis snapshot (owner only)
 * @route   DELETE /api/profit-history/:id
 * @access  Private
 */
export const deleteProfitHistory = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid analysis ID.',
      });
    }

    const record = await ProfitHistory.findById(id);
    if (!record) {
      return res.status(404).json({
        success: false,
        message: 'Saved profit analysis not found.',
      });
    }

    if (record.farmerId.toString() !== req.farmer._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to delete this profit analysis.',
      });
    }

    await record.deleteOne();

    return res.status(200).json({
      success: true,
      message: 'Profit analysis deleted from history',
    });
  } catch (error) {
    return next(error);
  }
};

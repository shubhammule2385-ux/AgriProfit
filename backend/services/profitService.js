import { fetchMarketPrices } from './marketPriceService.js';

function createValidationError(message, statusCode = 400) {
  const err = new Error(message);
  err.statusCode = statusCode;
  return err;
}

export function getMarketKey(record) {
  return [
    record.state || '',
    record.district || '',
    record.market || '',
    record.commodity || '',
    record.variety || '',
  ]
    .map((part) => String(part).trim().toLowerCase())
    .join('|');
}

function parseNonNegativeExpense(value, label) {
  if (value === undefined || value === null || value === '') return 0;
  const num = Number(value);
  if (!Number.isFinite(num) || num < 0) {
    throw createValidationError(`${label} must be a non-negative number.`, 400);
  }
  return num;
}

function roundINR(value) {
  return Math.round(value * 100) / 100;
}

/**
 * Calculates profit for a single live market record using exact formulas:
 *   Gross Revenue = Quantity × Modal Price
 *   Total Expenses = Transportation + Mandi + Labour + Other
 *   Net Profit = Gross Revenue − Total Expenses
 *   Profit Per Quintal = Net Profit / Quantity
 */
export function calculateMarketProfit(record, quantity, expenseInput = {}) {
  const modalPrice = Number(record.modalPrice);
  if (!Number.isFinite(modalPrice) || modalPrice <= 0) {
    return null;
  }

  const distanceInput = expenseInput.distanceKm;
  const costPerKmInput = expenseInput.costPerKm;
  const hasDistance =
    distanceInput !== undefined && distanceInput !== null && distanceInput !== '';
  const hasCostPerKm =
    costPerKmInput !== undefined && costPerKmInput !== null && costPerKmInput !== '';

  const distanceKm = hasDistance
    ? parseNonNegativeExpense(distanceInput, 'Estimated distance (km)')
    : null;
  const costPerKm = hasCostPerKm
    ? parseNonNegativeExpense(costPerKmInput, 'Cost per km')
    : null;

  const hasExplicitTransport =
    expenseInput.transportCost !== undefined &&
    expenseInput.transportCost !== null &&
    expenseInput.transportCost !== '';

  let transportCost;
  let transportMode = null;

  if (expenseInput.transportMode === 'estimated') {
    if (hasExplicitTransport) {
      transportCost = parseNonNegativeExpense(
        expenseInput.transportCost,
        'Transportation cost'
      );
      transportMode = 'estimated';
    } else if (distanceKm !== null && costPerKm !== null) {
      transportCost = roundINR(distanceKm * costPerKm);
      transportMode = 'estimated';
    } else {
      transportCost = 0;
    }
  } else {
    transportCost = parseNonNegativeExpense(
      expenseInput.transportCost,
      'Transportation cost'
    );
    if (expenseInput.transportMode === 'manual') {
      transportMode = 'manual';
    } else if (hasExplicitTransport && transportCost > 0) {
      transportMode = 'manual';
    }
  }

  const mandiCharges = parseNonNegativeExpense(
    expenseInput.mandiCharges,
    'Mandi charges'
  );
  const labourCharges = parseNonNegativeExpense(
    expenseInput.labourCharges,
    'Labour/hamali charges'
  );
  const otherCharges = parseNonNegativeExpense(
    expenseInput.otherCharges,
    'Other expenses'
  );

  const grossRevenue = roundINR(quantity * modalPrice);
  const otherExpenses = roundINR(mandiCharges + labourCharges + otherCharges);
  const totalExpenses = roundINR(transportCost + otherExpenses);
  const netProfit = roundINR(grossRevenue - totalExpenses);
  const profitPerQuintal = roundINR(netProfit / quantity);

  return {
    marketKey: getMarketKey(record),
    state: record.state,
    district: record.district,
    market: record.market,
    commodity: record.commodity,
    variety: record.variety || '',
    grade: record.grade || '',
    arrivalDate: record.arrivalDate || '',
    minPrice: record.minPrice,
    maxPrice: record.maxPrice,
    modalPrice,
    expenses: {
      transportCost,
      mandiCharges,
      labourCharges,
      otherCharges,
    },
    transportMeta: {
      mode: transportMode,
      distanceKm,
      costPerKm,
    },
    grossRevenue,
    otherExpenses,
    totalExpenses,
    netProfit,
    profitPerQuintal,
  };
}

/**
 * Ranks calculated markets from highest to lowest net profit
 * and computes the earning difference between the #1 and #2 markets.
 */
export function rankMarketProfits(markets, quantity, expensesByMarket = {}) {
  const numericQty = Number(quantity);
  if (!Number.isFinite(numericQty) || numericQty <= 0) {
    throw createValidationError('Quantity must be a number greater than 0.', 400);
  }

  const calculated = [];
  for (const record of markets) {
    const key = getMarketKey(record);
    const expenseInput = expensesByMarket[key] || {};
    const entry = calculateMarketProfit(record, numericQty, expenseInput);
    if (entry) calculated.push(entry);
  }

  calculated.sort((a, b) => b.netProfit - a.netProfit);

  const ranked = calculated.map((row, index) => ({
    ...row,
    rank: index + 1,
    isBest: index === 0,
  }));

  const bestMarket = ranked[0] || null;
  const secondBestMarket = ranked[1] || null;
  const differenceFromSecondBest =
    bestMarket && secondBestMarket
      ? roundINR(bestMarket.netProfit - secondBestMarket.netProfit)
      : null;

  return {
    quantity: numericQty,
    bestMarket,
    secondBestMarket,
    differenceFromSecondBest,
    rankedMarkets: ranked,
  };
}

/**
 * Fetches live AGMARKNET records and computes ranked profit estimates.
 * Never substitutes demo/fake market prices.
 */
export async function calculateProfitsFromLiveMarkets({
  commodity,
  state = 'Maharashtra',
  district = '',
  market = '',
  quantity,
  expensesByMarket = {},
  limit = 50,
  offset = 0,
}) {
  if (!commodity || !String(commodity).trim()) {
    throw createValidationError('Commodity is required.', 400);
  }

  const numericQty = Number(quantity);
  if (!Number.isFinite(numericQty) || numericQty <= 0) {
    throw createValidationError('Quantity must be a number greater than 0.', 400);
  }

  const liveData = await fetchMarketPrices({
    commodity,
    state,
    district,
    market,
    limit,
    offset,
  });

  const ranking = rankMarketProfits(
    liveData.data || [],
    numericQty,
    expensesByMarket
  );

  return {
    source: liveData.source,
    lastFetched: liveData.lastFetched,
    updatedDate: liveData.updatedDate,
    cached: liveData.cached,
    totalMarketRecords: liveData.totalRecords,
    ...ranking,
  };
}

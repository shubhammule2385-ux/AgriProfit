function roundINR(value) {
  return Math.round(value * 100) / 100;
}

export function parseExpenseValue(rawValue) {
  if (rawValue === '' || rawValue === null || rawValue === undefined) {
    return { value: 0, error: '' };
  }
  const num = Number(rawValue);
  if (!Number.isFinite(num) || num < 0) {
    return { value: 0, error: 'Must be 0 or greater' };
  }
  return { value: num, error: '' };
}

export function calculateEstimatedTransport(distanceRaw, costPerKmRaw) {
  const hasDistance =
    distanceRaw !== '' && distanceRaw !== null && distanceRaw !== undefined;
  const hasRate =
    costPerKmRaw !== '' && costPerKmRaw !== null && costPerKmRaw !== undefined;

  if (!hasDistance && !hasRate) {
    return {
      value: 0,
      hasEstimate: false,
      distanceKm: null,
      costPerKm: null,
      distanceError: '',
      rateError: '',
    };
  }

  const distParsed = parseExpenseValue(distanceRaw);
  const rateParsed = parseExpenseValue(costPerKmRaw);

  if (distParsed.error || rateParsed.error) {
    return {
      value: 0,
      hasEstimate: false,
      distanceKm: hasDistance && !distParsed.error ? distParsed.value : null,
      costPerKm: hasRate && !rateParsed.error ? rateParsed.value : null,
      distanceError: distParsed.error,
      rateError: rateParsed.error,
    };
  }

  if (!hasDistance || !hasRate) {
    return {
      value: 0,
      hasEstimate: false,
      distanceKm: hasDistance ? distParsed.value : null,
      costPerKm: hasRate ? rateParsed.value : null,
      distanceError: '',
      rateError: '',
    };
  }

  return {
    value: roundINR(distParsed.value * rateParsed.value),
    hasEstimate: true,
    distanceKm: distParsed.value,
    costPerKm: rateParsed.value,
    distanceError: '',
    rateError: '',
  };
}

/**
 * Computes live estimated net profit rankings from real AGMARKNET market records
 * using the exact formulas:
 *   Gross Revenue = Quantity × Modal Price
 *   Total Expenses = Transportation + Mandi + Labour + Other
 *   Net Profit = Gross Revenue − Total Expenses
 *   Profit Per Quintal = Net Profit / Quantity
 */
export function rankMarketsLocally(markets, quantity, expensesByMarket = {}) {
  const numericQty = Number(quantity);
  if (!Number.isFinite(numericQty) || numericQty <= 0) {
    return {
      rankedMarkets: [],
      bestMarket: null,
      secondBestMarket: null,
      differenceFromSecondBest: null,
      expenseErrors: {},
    };
  }

  const expenseErrors = {};
  const calculated = [];

  for (const record of markets) {
    const modalPrice = Number(record.modalPrice);
    if (!Number.isFinite(modalPrice) || modalPrice <= 0) continue;

    const key = record.marketKey;
    const raw = expensesByMarket[key] || {};

    const transport = parseExpenseValue(raw.transportCost);
    const mandi = parseExpenseValue(raw.mandiCharges);
    const labour = parseExpenseValue(raw.labourCharges);
    const other = parseExpenseValue(raw.otherCharges);
    const estimate = calculateEstimatedTransport(raw.distanceKm, raw.costPerKm);

    const rowErrors = {};
    if (transport.error) rowErrors.transportCost = transport.error;
    if (mandi.error) rowErrors.mandiCharges = mandi.error;
    if (labour.error) rowErrors.labourCharges = labour.error;
    if (other.error) rowErrors.otherCharges = other.error;
    if (estimate.distanceError) rowErrors.distanceKm = estimate.distanceError;
    if (estimate.rateError) rowErrors.costPerKm = estimate.rateError;
    if (Object.keys(rowErrors).length > 0) {
      expenseErrors[key] = rowErrors;
    }

    const hasExplicitTransport =
      raw.transportCost !== '' &&
      raw.transportCost !== null &&
      raw.transportCost !== undefined;

    let transportMode = null;
    if (raw.transportMode === 'estimated' && estimate.hasEstimate) {
      transportMode = 'estimated';
    } else if (raw.transportMode === 'manual') {
      transportMode = 'manual';
    } else if (hasExplicitTransport && transport.value > 0) {
      transportMode = 'manual';
    }

    const grossRevenue = roundINR(numericQty * modalPrice);
    const otherExpenses = roundINR(mandi.value + labour.value + other.value);
    const totalExpenses = roundINR(transport.value + otherExpenses);
    const netProfit = roundINR(grossRevenue - totalExpenses);
    const profitPerQuintal = roundINR(netProfit / numericQty);

    calculated.push({
      ...record,
      expenses: {
        transportCost: transport.value,
        mandiCharges: mandi.value,
        labourCharges: labour.value,
        otherCharges: other.value,
      },
      transportMeta: {
        mode: transportMode,
        distanceKm: estimate.distanceKm,
        costPerKm: estimate.costPerKm,
        estimatedValue: estimate.hasEstimate ? estimate.value : null,
      },
      grossRevenue,
      otherExpenses,
      totalExpenses,
      netProfit,
      profitPerQuintal,
    });
  }

  calculated.sort((a, b) => b.netProfit - a.netProfit);

  const rankedMarkets = calculated.map((row, index) => ({
    ...row,
    rank: index + 1,
    isBest: index === 0,
  }));

  const bestMarket = rankedMarkets[0] || null;
  const secondBestMarket = rankedMarkets[1] || null;
  const differenceFromSecondBest =
    bestMarket && secondBestMarket
      ? roundINR(bestMarket.netProfit - secondBestMarket.netProfit)
      : null;

  return {
    rankedMarkets,
    bestMarket,
    secondBestMarket,
    differenceFromSecondBest,
    expenseErrors,
  };
}

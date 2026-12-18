const RESOURCE_URL =
  'https://api.data.gov.in/resource/9ef84268-d588-465a-a308-a864a43d0070';
const CACHE_TTL_MS = 15 * 60 * 1000; // 15 minutes
const cache = new Map();

const COMMODITY_MAP = {
  'red onion': 'Onion',
  onion: 'Onion',
  // AGMARKNET / data.gov.in officially spells Soybean as "Soyabean"
  soybean: 'Soyabean',
  soyabean: 'Soyabean',
  pomegranate: 'Pomegranate',
};

function cleanText(value) {
  return typeof value === 'string' ? value.trim() : '';
}

function toNumericPrice(value) {
  const num = Number(value);
  return Number.isFinite(num) ? num : null;
}

export function normalizeCommodityName(value) {
  const trimmed = cleanText(value);
  if (!trimmed) return '';
  return COMMODITY_MAP[trimmed.toLowerCase()] || trimmed;
}

function normalizeRecord(raw) {
  return {
    state: cleanText(raw.state),
    district: cleanText(raw.district),
    market: cleanText(raw.market),
    commodity: cleanText(raw.commodity),
    variety: cleanText(raw.variety),
    grade: cleanText(raw.grade),
    arrivalDate: cleanText(raw.arrival_date),
    minPrice: toNumericPrice(raw.min_price),
    maxPrice: toNumericPrice(raw.max_price),
    modalPrice: toNumericPrice(raw.modal_price),
  };
}

function createServiceError(message, statusCode = 502) {
  const err = new Error(message);
  err.statusCode = statusCode;
  return err;
}

function getCacheKey(params) {
  return JSON.stringify(params);
}

/**
 * Fetches live wholesale mandi prices from data.gov.in (AGMARKNET)
 * with 15-minute in-memory caching, field normalization, filtering,
 * and pagination. Never returns fake fallback prices.
 */
export async function fetchMarketPrices({
  state = '',
  district = '',
  market = '',
  commodity = '',
  limit = 50,
  offset = 0,
} = {}) {
  const apiKey = process.env.DATA_GOV_IN_API_KEY?.trim();
  if (!apiKey) {
    throw createServiceError(
      'Market price API key (DATA_GOV_IN_API_KEY) is not configured on the server.',
      503
    );
  }

  const normalizedParams = {
    state: cleanText(state),
    district: cleanText(district),
    market: cleanText(market),
    commodity: normalizeCommodityName(commodity),
    limit,
    offset,
  };

  const cacheKey = getCacheKey(normalizedParams);
  const now = Date.now();
  const cachedEntry = cache.get(cacheKey);
  if (cachedEntry && cachedEntry.expiresAt > now) {
    return {
      ...cachedEntry.payload,
      cached: true,
    };
  }
  if (cachedEntry) {
    cache.delete(cacheKey);
  }

  const query = new URLSearchParams({
    'api-key': apiKey,
    format: 'json',
    limit: String(normalizedParams.limit),
    offset: String(normalizedParams.offset),
  });

  if (normalizedParams.state) {
    query.set('filters[state]', normalizedParams.state);
  }
  if (normalizedParams.district) {
    query.set('filters[district]', normalizedParams.district);
  }
  if (normalizedParams.market) {
    query.set('filters[market]', normalizedParams.market);
  }
  if (normalizedParams.commodity) {
    query.set('filters[commodity]', normalizedParams.commodity);
  }

  let response;
  try {
    response = await fetch(`${RESOURCE_URL}?${query.toString()}`, {
      signal: AbortSignal.timeout(15000),
    });
  } catch (err) {
    const isTimeout = err.name === 'TimeoutError' || err.name === 'AbortError';
    throw createServiceError(
      isTimeout
        ? 'AGMARKNET API request timed out. Please try again shortly.'
        : 'Unable to reach the AGMARKNET market price API.',
      502
    );
  }

  let body = null;
  try {
    body = await response.json();
  } catch {
    throw createServiceError(
      'Received an invalid non-JSON response from the AGMARKNET API.',
      502
    );
  }

  if (!response.ok || body?.status === 'error') {
    const rawMsg =
      body?.error || body?.message || `Upstream API returned HTTP ${response.status}`;
    const safeMsg = String(rawMsg).replaceAll(apiKey, '[REDACTED]');
    throw createServiceError(`AGMARKNET API error: ${safeMsg}`, 502);
  }

  const rawRecords = Array.isArray(body?.records) ? body.records : [];
  const data = rawRecords.map(normalizeRecord);

  const payload = {
    source: 'AGMARKNET - data.gov.in',
    lastFetched: new Date().toISOString(),
    updatedDate: cleanText(body?.updated_date) || null,
    limit: normalizedParams.limit,
    offset: normalizedParams.offset,
    totalRecords: Number.isFinite(Number(body?.total))
      ? Number(body.total)
      : data.length,
    count: data.length,
    data,
  };

  cache.set(cacheKey, {
    payload,
    expiresAt: now + CACHE_TTL_MS,
  });

  return {
    ...payload,
    cached: false,
  };
}

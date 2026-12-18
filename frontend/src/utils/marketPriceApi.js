const API_BASE_URL = import.meta.env.VITE_API_URL || '';

export async function fetchMarketPricesApi({
  commodity = '',
  state = 'Maharashtra',
  district = '',
  market = '',
  limit = 15,
  offset = 0,
} = {}) {
  const params = new URLSearchParams({
    limit: String(limit),
    offset: String(offset),
  });

  if (commodity?.trim()) params.set('commodity', commodity.trim());
  if (state?.trim()) params.set('state', state.trim());
  if (district?.trim()) params.set('district', district.trim());
  if (market?.trim()) params.set('market', market.trim());

  let response;
  try {
    response = await fetch(`${API_BASE_URL}/api/market-prices?${params.toString()}`);
  } catch {
    throw new Error(
      'Unable to reach the AgriProfit server. Please make sure the backend is running.'
    );
  }

  let data = null;
  try {
    data = await response.json();
  } catch {
    // Non-JSON response fallback
  }

  if (!response.ok || !data?.success) {
    throw new Error(
      data?.message || `Failed to load mandi prices (HTTP ${response.status}).`
    );
  }

  return data;
}

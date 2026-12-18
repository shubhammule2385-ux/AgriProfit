const API_BASE_URL = import.meta.env.VITE_API_URL || '';

export async function calculateProfitApi(payload) {
  let response;
  try {
    response = await fetch(`${API_BASE_URL}/api/profit/calculate`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
    });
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
      data?.message || `Failed to calculate profits (HTTP ${response.status}).`
    );
  }

  return data;
}

const API_BASE_URL = import.meta.env.VITE_API_URL || '';

async function requestJson(endpoint, { method = 'GET', token, body } = {}) {
  const headers = {
    'Content-Type': 'application/json',
  };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  let response;
  try {
    response = await fetch(`${API_BASE_URL}${endpoint}`, {
      method,
      headers,
      ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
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
    const error = new Error(
      data?.message || `Request failed with status ${response.status}.`
    );
    error.status = response.status;
    throw error;
  }

  return data;
}

export function saveProfitHistoryApi(token, payload) {
  return requestJson('/api/profit-history', {
    method: 'POST',
    token,
    body: payload,
  });
}

export function fetchProfitHistoryApi(token) {
  return requestJson('/api/profit-history', { method: 'GET', token });
}

export function fetchProfitHistoryByIdApi(token, id) {
  return requestJson(`/api/profit-history/${id}`, { method: 'GET', token });
}

export function deleteProfitHistoryApi(token, id) {
  return requestJson(`/api/profit-history/${id}`, { method: 'DELETE', token });
}

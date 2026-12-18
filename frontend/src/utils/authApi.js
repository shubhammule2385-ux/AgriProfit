const API_BASE_URL = import.meta.env.VITE_API_URL || '';

async function postJson(endpoint, payload) {
  let response;
  try {
    response = await fetch(`${API_BASE_URL}${endpoint}`, {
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
      data?.message || `Request failed with status ${response.status}.`
    );
  }

  return data;
}

export function registerFarmerApi(payload) {
  return postJson('/api/auth/register', payload);
}

export function loginFarmerApi({ identifier, password }) {
  return postJson('/api/auth/login', { identifier, password });
}

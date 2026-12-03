const API_URL =
  window.location.hostname === 'localhost'
    ? 'http://localhost:5000/api'
    : '/api';

export async function sendRequest(endpoint, options = {}) {
  const token = sessionStorage.getItem('rankedge_token');
  const headers = {
    'Content-Type': 'application/json',
    ...(options.headers || {})
  };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const response = await fetch(`${API_URL}${endpoint}`, {
    ...options,
    headers
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data.error || 'Request failed');
  }
  return data;
}

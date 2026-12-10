const API_URL = (import.meta.env.VITE_API_URL || 'http://localhost:8002/api').replace(/\/+$/, '');
const TOKEN_KEY = 'kamersolve.api-token';

export class ApiError extends Error {
  constructor(message, status, errors = {}) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.errors = errors;
  }
}

export function getApiToken() {
  return sessionStorage.getItem(TOKEN_KEY);
}

export function saveApiToken(token) {
  sessionStorage.setItem(TOKEN_KEY, token);
}

export function clearApiToken() {
  sessionStorage.removeItem(TOKEN_KEY);
}

export async function apiRequest(path, { method = 'GET', body, authenticated = true } = {}) {
  const headers = { Accept: 'application/json' };
  const request = { method, headers };
  const token = authenticated ? getApiToken() : null;

  if (token) headers.Authorization = `Bearer ${token}`;

  if (body instanceof FormData) {
    request.body = body;
  } else if (body !== undefined) {
    headers['Content-Type'] = 'application/json';
    request.body = JSON.stringify(body);
  }

  const response = await fetch(`${API_URL}${path}`, request);
  let data;

  try {
    data = await response.json();
  } catch {
    if (response.ok) throw new Error('Le serveur a renvoyé une réponse JSON invalide.');
    data = {};
  }

  if (!response.ok) {
    const validationMessage = Object.values(data.errors || {}).flat()[0];
    throw new ApiError(validationMessage || data.message || 'La requête a échoué.', response.status, data.errors);
  }

  return data;
}

import { clearToken, getToken, setToken } from './authStorage';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || '/api/v1';
export { clearToken, getToken, setToken };

export function apiAssetUrl(path) {
  if (!path) {
    return '';
  }
  if (/^https?:\/\//i.test(path)) {
    return path;
  }
  const apiRoot = API_BASE_URL.replace(/\/api\/v1\/?$/, '');
  return `${apiRoot}${path.startsWith('/') ? path : `/${path}`}`;
}

export async function apiFetch(path, options = {}) {
  const token = getToken();
  const headers = {
    'Content-Type': 'application/json',
    ...(options.headers || {}),
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers,
  });

  const contentType = response.headers.get('content-type') || '';
  const text = await response.text();
  let data = null;

  if (text && contentType.includes('application/json')) {
    data = JSON.parse(text);
  } else if (text && contentType.includes('text/html')) {
    throw new Error(
      response.status === 401
        ? 'Please sign in to continue.'
        : 'The server returned an HTML page instead of JSON. Check that the backend API is running and the Vite proxy is configured.'
    );
  } else if (text) {
    try {
      data = JSON.parse(text);
    } catch {
      data = { message: text };
    }
  }

  if (!response.ok) {
    throw new Error(data?.message || data?.error || 'Request failed');
  }

  return data;
}

export async function pollPaymentStatus(orderReference, options = {}) {
  const timeoutSeconds = options.timeoutSeconds ?? 30;
  const intervalMillis = options.intervalMillis ?? 1000;
  const onStatus = options.onStatus;

  const payment = await apiFetch(
    `/payments/${orderReference}/poll?timeoutSeconds=${timeoutSeconds}&intervalMillis=${intervalMillis}`
  );

  onStatus?.(payment.status);
  return payment;
}

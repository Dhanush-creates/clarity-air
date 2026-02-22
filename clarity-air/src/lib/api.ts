/**
 * AirPulse API client — talks to FastAPI backend.
 * In dev: use Vite proxy /api -> backend (see vite.config).
 * In prod: set VITE_API_URL to your backend origin.
 */
const BASE = (import.meta as unknown as { env: { VITE_API_URL?: string } }).env?.VITE_API_URL ?? '/api';

function getToken(): string | null {
  return localStorage.getItem('airpulse_token');
}

function getHeaders(authenticated = false): HeadersInit {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  };
  const token = getToken();
  if (authenticated && token) headers['Authorization'] = `Bearer ${token}`;
  return headers;
}

async function request<T>(
  path: string,
  options: RequestInit & { auth?: boolean } = {}
): Promise<T> {
  const { auth = false, ...init } = options;
  const url = path.startsWith('http') ? path : `${BASE.replace(/\/$/, '')}${path.startsWith('/') ? path : `/${path}`}`;
  const res = await fetch(url, {
    ...init,
    headers: { ...getHeaders(auth), ...(init.headers as Record<string, string>) },
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: res.statusText }));
    throw new Error(Array.isArray(err.detail) ? err.detail.map((d: { msg?: string }) => d.msg).join(', ') : err.detail || res.statusText);
  }
  if (res.status === 204) return undefined as T;
  return res.json();
}

// ——— Auth ———
export const auth = {
  register: (email: string, password: string, full_name?: string) =>
    request<{ access_token: string }>('/auth/register', { method: 'POST', body: JSON.stringify({ email, password, full_name }) }),
  login: (email: string, password: string) =>
    request<{ access_token: string }>('/auth/login', { method: 'POST', body: JSON.stringify({ email, password }) }),
  logout: () => request('/auth/logout', { method: 'POST' }),
  me: () => request<Record<string, unknown>>('/auth/me', { auth: true }),
};

// ——— AQI ———
export const aqi = {
  live: (city: string) => request<{ city_name: string; aqi: number; pm25?: number; pm10?: number; no2?: number; o3?: number; co?: number; so2?: number; recorded_at?: string } | { error: string }>(`/aqi/live?city=${encodeURIComponent(city)}`),
  history: (city: string, days: number) =>
    request<{ city: string; days: number; readings: Array<{ aqi: number; pm25?: number; pm10?: number; no2?: number; o3?: number; co?: number; so2?: number; recorded_at: string }> }>(`/aqi/history?city=${encodeURIComponent(city)}&days=${days}`),
  stations: (city?: string) =>
    request<{ city: string; stations: Array<{ name: string; waqi_slug: string; country_code?: string }> }>(`/aqi/stations${city ? `?city=${encodeURIComponent(city)}` : ''}`),
};

// ——— Alerts (authenticated) ———
export const alertsApi = {
  list: () => request<{ alerts: Array<Record<string, unknown>> }>('/alerts', { auth: true }),
  create: (body: { city_name: string; pollutant?: string; operator?: string; threshold: number; frequency_minutes?: number; notify_email?: boolean; notify_whatsapp?: boolean; notify_browser?: boolean }) =>
    request<Record<string, unknown>>('/alerts', { method: 'POST', body: JSON.stringify(body), auth: true }),
  update: (id: string, body: Partial<{ city_name: string; pollutant: string; operator: string; threshold: number; frequency_minutes: number; notify_email: boolean; notify_whatsapp: boolean; notify_browser: boolean; is_active: boolean }>) =>
    request<Record<string, unknown>>(`/alerts/${id}`, { method: 'PUT', body: JSON.stringify(body), auth: true }),
  delete: (id: string) => request<{ message: string }>(`/alerts/${id}`, { method: 'DELETE', auth: true }),
};

// ——— Predict ———
export const predictApi = {
  get: (city: string, days = 7) =>
    request<{ city: string; days: number; predictions: Array<{ date: string; predicted_aqi: number; lower_bound?: number; upper_bound?: number }> }>(`/predict?city=${encodeURIComponent(city)}&days=${days}`),
};

// ——— Users (authenticated) ———
export const users = {
  profile: () => request<Record<string, unknown>>('/users/profile', { auth: true }),
  updateProfile: (body: { full_name?: string; phone?: string }) =>
    request<Record<string, unknown>>('/users/profile', { method: 'PUT', body: JSON.stringify(body), auth: true }),
  updatePreferences: (body: { notify_email_default?: boolean; notify_whatsapp_default?: boolean }) =>
    request<{ message: string }>('/users/preferences', { method: 'PUT', body: JSON.stringify(body), auth: true }),
};

// ——— Notifications (authenticated) ———
export const notificationsApi = {
  list: (unreadOnly = false) =>
    request<{ notifications: Array<{ id: string; title: string; body?: string; read_at: string | null; created_at: string }> }>(`/notifications?unread_only=${unreadOnly}`),
  markRead: (id: string) =>
    request<{ message: string }>(`/notifications/${id}/read`, { method: 'POST', auth: true }),
};

export { getToken };
export function setToken(token: string) {
  localStorage.setItem('airpulse_token', token);
}
export function clearToken() {
  localStorage.removeItem('airpulse_token');
}

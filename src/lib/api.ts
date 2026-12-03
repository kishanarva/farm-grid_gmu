import { supabase } from './supabase';

async function getAuthHeaders(): Promise<Record<string, string>> {
  const { data } = await supabase.auth.getSession();
  const token = data.session?.access_token;
  return token
    ? { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` }
    : { 'Content-Type': 'application/json' };
}

export async function apiRequest<T>(path: string, init: RequestInit = {}): Promise<T> {
  const authHeaders = await getAuthHeaders();
  const res = await fetch(`/api${path}`, {
    ...init,
    headers: {
      ...authHeaders,
      ...(init.headers || {}),
    },
  });
  const body = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(body?.error || `Request failed (${res.status})`);
  }
  return body as T;
}

export const backendApi = {
  health: () => apiRequest<{ status: string; supabaseConnected: boolean }>('/health'),

  analyzeWeather: (location: string) =>
    apiRequest(`/weather/analyze?location=${encodeURIComponent(location)}`),

  scoreResourceRequest: (payload: Record<string, unknown>) =>
    apiRequest('/ai/score-request', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  getPriorityQueue: () => apiRequest('/ai/priority-queue'),

  getAIInsights: (payload: { role: string; location: string; rainProb: number }) =>
    apiRequest('/ai/insights', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  interpretVoiceCommand: (transcript: string) =>
    apiRequest('/voice/interpret', {
      method: 'POST',
      body: JSON.stringify({ transcript }),
    }),

  checkAvailability: (equipmentId: string, bookingDate: string) =>
    apiRequest<{ available: boolean; reason?: string }>('/bookings/check-availability', {
      method: 'POST',
      body: JSON.stringify({ equipmentId, bookingDate }),
    }),

  createBooking: (payload: Record<string, unknown>) =>
    apiRequest('/bookings', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  updateBookingStatus: (id: string, payload: Record<string, unknown>) =>
    apiRequest(`/bookings/${encodeURIComponent(id)}/status`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    }),

  detectConflicts: () => apiRequest('/healing/detect-conflicts', { method: 'POST' }),

  autoHealConflict: (bookingId: string, standbyEquipmentId: string) =>
    apiRequest('/healing/auto-heal', {
      method: 'POST',
      body: JSON.stringify({ bookingId, standbyEquipmentId }),
    }),

  checkoutPayment: (bookingId: string, paymentMethod = 'UPI') =>
    apiRequest('/payments/checkout', {
      method: 'POST',
      body: JSON.stringify({ bookingId, paymentMethod }),
    }),

  getAdminSummary: () => apiRequest('/admin/summary'),
};


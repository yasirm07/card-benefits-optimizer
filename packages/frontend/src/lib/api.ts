const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001';

async function fetchAPI(endpoint: string, options?: RequestInit) {
  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    credentials: 'include', // Important for cookies/sessions
    headers: {
      'Content-Type': 'application/json',
      ...options?.headers,
    },
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({ error: 'Request failed' }));
    throw new Error(error.error || 'Request failed');
  }

  return response.json();
}

export const api = {
  // Auth
  async getCurrentUser() {
    return fetchAPI('/auth/me');
  },

  async logout() {
    return fetchAPI('/auth/logout', { method: 'POST' });
  },

  // Cards
  async getCards() {
    return fetchAPI('/api/cards');
  },

  async addCard(data: { cardType: string; lastFour?: string; nickname?: string }) {
    return fetchAPI('/api/cards', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  async removeCard(id: string) {
    return fetchAPI(`/api/cards/${id}`, { method: 'DELETE' });
  },

  // Opportunities
  async getOpportunities(params?: { status?: string; type?: string; limit?: number; offset?: number }) {
    const query = new URLSearchParams();
    if (params?.status) query.append('status', params.status);
    if (params?.type) query.append('type', params.type);
    if (params?.limit) query.append('limit', params.limit.toString());
    if (params?.offset) query.append('offset', params.offset.toString());

    return fetchAPI(`/api/opportunities?${query}`);
  },

  async getOpportunity(id: string) {
    return fetchAPI(`/api/opportunities/${id}`);
  },

  async updateOpportunity(id: string, data: { status?: string; userNotes?: string }) {
    return fetchAPI(`/api/opportunities/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(data),
    });
  },

  async getOpportunityStats() {
    return fetchAPI('/api/opportunities/stats');
  },

  // Gmail
  async getGmailStatus() {
    return fetchAPI('/api/gmail/status');
  },

  async disconnectGmail() {
    return fetchAPI('/api/gmail/disconnect', { method: 'POST' });
  },

  async triggerGmailSync() {
    return fetchAPI('/api/gmail/sync', { method: 'POST' });
  },
};

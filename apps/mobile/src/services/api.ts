const API_BASE_URL = process.env.EXPO_PUBLIC_API_BASE_URL || 'http://localhost:3000';

export const api = {
  async getEntitlementStatus(token: string) {
    const response = await fetch(`${API_BASE_URL}/v1/entitlements/status`, {
      headers: {
        'Authorization': `Bearer ${token}`,
      },
    });
    const data = await response.json();
    return data.ok ? data.data : null;
  },

  async refreshEntitlements(token: string) {
    const response = await fetch(`${API_BASE_URL}/v1/entitlements/refresh`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
      },
    });
    const data = await response.json();
    return data.ok ? data.data : null;
  },

  async syncRevenueCat(token: string, appUserId: string, entitlements: any) {
    const response = await fetch(`${API_BASE_URL}/v1/billing/revenuecat/sync`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ appUserId, entitlements }),
    });
    const data = await response.json();
    return data.ok ? data.data : null;
  },
};

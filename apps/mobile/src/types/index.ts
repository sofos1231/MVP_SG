export interface EntitlementStatus {
  isPremium: boolean;
  expiresAt: string | null;
}

export interface User {
  id: string;
  email: string;
}

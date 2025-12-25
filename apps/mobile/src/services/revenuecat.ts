import Purchases from 'react-native-purchases';
import { api } from './api';

const REVENUECAT_API_KEY = process.env.EXPO_PUBLIC_REVENUECAT_API_KEY || '';

export const revenueCatService = {
  async initialize() {
    if (!REVENUECAT_API_KEY) {
      console.warn('[RevenueCat] API key not configured');
      return;
    }
    await Purchases.configure({ apiKey: REVENUECAT_API_KEY });
  },

  async setUserId(userId: string) {
    try {
      await Purchases.logIn(userId);
    } catch (error) {
      console.error('[RevenueCat] Failed to set user:', error);
    }
  },

  setupEntitlementListener(token: string, onUpdate: (isPremium: boolean) => void) {
    Purchases.addCustomerInfoUpdateListener(async (customerInfo) => {
      const isPremium = customerInfo.entitlements.active['premium'] !== undefined;
      onUpdate(isPremium);

      // Sync to backend
      const entitlements: any = {};
      if (customerInfo.entitlements.active['premium']) {
        entitlements.premium = {
          expiresDate: customerInfo.entitlements.active['premium'].expirationDate,
          productIdentifier: customerInfo.entitlements.active['premium'].productIdentifier,
        };
      }

      await api.syncRevenueCat(token, customerInfo.originalAppUserId, entitlements);
    });
  },

  async restorePurchases(token: string): Promise<boolean> {
    try {
      const restoredInfo = await Purchases.restorePurchases();
      const isPremium = restoredInfo.entitlements.active['premium'] !== undefined;

      // Refresh backend
      await api.refreshEntitlements(token);

      return isPremium;
    } catch (error) {
      console.error('[RevenueCat] Restore failed:', error);
      return false;
    }
  },
};

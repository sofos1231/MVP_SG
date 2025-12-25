# CHUNK 05 MOBILE REQUIREMENTS

**Date:** 2025-12-24
**Status:** SPECIFICATION ONLY (no mobile app in monorepo)

## Overview

This document specifies the mobile implementation requirements for Chunk 05 billing/entitlements integration. Implement these steps when adding a mobile app to the monorepo.

## RevenueCat SDK Setup

### 1. Install SDK
```bash
# React Native
npm install react-native-purchases

# Flutter
flutter pub add purchases_flutter

# Native iOS
pod install react-native-purchases
```

### 2. Initialize SDK
```typescript
// On app launch, before user auth
import Purchases from "react-native-purchases";

await Purchases.configure({
  apiKey: REVENUECAT_PUBLIC_API_KEY,
  appUserID: undefined, // Set after login
});
```

### 3. Set User Identity
```typescript
// After successful login (Chunk 04)
const userId = loginResponse.user.id;
await Purchases.logIn(userId);
```

## Entitlement Listener

### 4. Listen for Entitlement Changes
```typescript
Purchases.addCustomerInfoUpdateListener((customerInfo) => {
  const isPremium = customerInfo.entitlements.active["premium"] \!== undefined;
  const expiresAt = customerInfo.entitlements.active["premium"]?.expirationDate;

  // Sync to backend
  syncEntitlementsToBackend(customerInfo);

  // Update local state
  store.dispatch(setEntitlementStatus({ isPremium, expiresAt }));
});
```

### 5. Sync to Backend
```typescript
async function syncEntitlementsToBackend(customerInfo) {
  const entitlements = {};
  if (customerInfo.entitlements.active["premium"]) {
    entitlements.premium = {
      expiresDate: customerInfo.entitlements.active["premium"].expirationDate,
      productIdentifier: customerInfo.entitlements.active["premium"].productIdentifier,
    };
  }

  await fetch("/v1/billing/revenuecat/sync", {
    method: "POST",
    headers: { Authorization: "Bearer " + token },
    body: JSON.stringify({
      appUserId: customerInfo.originalAppUserId,
      entitlements,
    }),
  });
}
```

## Soft Paywall Modal

### 6. Show Paywall on Cooldown
```typescript
// When backend returns COOLDOWN_ACTIVE or PAYWALL_REQUIRED
if (error.code === "COOLDOWN_ACTIVE" || error.code === "PAYWALL_REQUIRED") {
  showPaywallModal({
    title: "Upgrade to Premium",
    message: error.message,
    closeable: true, // User can dismiss
    retryAfterSec: error.retryAfterSec,
    sku: error.sku || "premium_monthly",
  });
}
```

### 7. Purchase Flow
```typescript
async function handlePurchase(sku: string) {
  try {
    const offering = await Purchases.getOfferings();
    const product = offering.current.availablePackages.find(p => p.identifier === sku);

    const purchaseResult = await Purchases.purchasePackage(product);

    if (purchaseResult.customerInfo.entitlements.active["premium"]) {
      alert("Welcome to Premium\!");
      dismissPaywall();
    }
  } catch (error) {
    if (error.userCancelled) {
      // User cancelled
    } else {
      alert("Purchase failed: " + error.message);
    }
  }
}
```

## Manage Subscription Screen

### 8. Subscription Management
```typescript
function ManageSubscriptionScreen() {
  const [customerInfo, setCustomerInfo] = useState(null);

  useEffect(() => {
    async function loadSubscription() {
      const info = await Purchases.getCustomerInfo();
      setCustomerInfo(info);
    }
    loadSubscription();
  }, []);

  const isPremium = customerInfo?.entitlements.active["premium"] \!== undefined;
  const expiresAt = customerInfo?.entitlements.active["premium"]?.expirationDate;

  return (
    <View>
      <Text>Status: {isPremium ? "Premium" : "Free"}</Text>
      {isPremium && <Text>Expires: {expiresAt}</Text>}
      <Button onPress={() => Purchases.showManagementUI()}>Manage Subscription</Button>
      <Button onPress={handleRestore}>Restore Purchases</Button>
    </View>
  );
}
```

## Restore Purchases

### 9. Restore Flow
```typescript
async function handleRestore() {
  try {
    const restoredInfo = await Purchases.restorePurchases();

    if (restoredInfo.entitlements.active["premium"]) {
      alert("Premium subscription restored\!");
      syncEntitlementsToBackend(restoredInfo);
    } else {
      alert("No active subscriptions found.");
    }
  } catch (error) {
    alert("Restore failed: " + error.message);
  }
}
```

## Testing Checklist

- [ ] SDK initializes on app launch
- [ ] User identity set after login (userId matches backend)
- [ ] Entitlement listener fires on purchase
- [ ] Backend /v1/billing/revenuecat/sync called on entitlement change
- [ ] Soft paywall modal shows on COOLDOWN_ACTIVE error
- [ ] Soft paywall modal shows on PAYWALL_REQUIRED error
- [ ] Purchase flow completes successfully
- [ ] Manage Subscription screen displays correct status
- [ ] Restore Purchases works for existing subscriptions
- [ ] Webhook from RevenueCat reaches backend (server-to-server)

## Security Notes

- NEVER trust client-side entitlement state for server decisions
- Always validate premium status server-side (backend derives from User.entitlementTier)
- RevenueCat webhook (server-to-server) is source of truth
- Client sync is for UX only (faster UI updates)

---

**Implementation:** Ready when mobile app is added to monorepo.

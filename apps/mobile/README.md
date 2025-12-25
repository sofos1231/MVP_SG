# SocialGym Mobile App

Expo React Native TypeScript app with RevenueCat integration.

## Setup

1. Install dependencies:
```bash
cd apps/mobile
npm install
```

2. Configure environment:
```bash
cp .env.example .env
# Edit .env with your API URL and RevenueCat key
```

3. Start development server:
```bash
npm start
```

## Features

### RevenueCat Integration
- SDK initialization on app launch
- User identity mapping (appUserId = backend userId)
- Entitlement change listener
- Backend sync on entitlement changes

### Paywall System
- **PaywallModal**: Soft paywall (closeable, never hard-blocks)
- **Restore Purchases**: RevenueCat restore + backend refresh
- **Manage Subscription**: Platform-specific subscription management

### Premium Screens (Verification Harness)
- **Category Deep Insights**: Premium-only screen
- **Message Analyzer**: Premium-only screen

Both screens:
1. Check premium status via `GET /v1/entitlements/status`
2. Show PaywallModal if not premium
3. Show unlocked content if premium

## Testing Paywall Flow

1. Start backend: `cd apps/backend && pnpm dev`
2. Start mobile: `cd apps/mobile && npm start`
3. Navigate to "Category Deep Insights"
4. Verify:
   - PaywallModal shows (not premium)
   - "Restore Purchases" triggers backend refresh
   - After mock entitlement grant (via webhook), screen unlocks

## Environment Variables

- `EXPO_PUBLIC_API_BASE_URL`: Backend API URL (e.g., http://192.168.1.100:3000)
- `EXPO_PUBLIC_REVENUECAT_API_KEY`: RevenueCat public API key

## Architecture

- **src/services/api.ts**: Backend API client
- **src/services/revenuecat.ts**: RevenueCat SDK wrapper
- **src/components/PaywallModal.tsx**: Soft paywall component
- **src/screens/**: Premium screen stubs

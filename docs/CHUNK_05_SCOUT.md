# CHUNK 05 SCOUT REPORT

**Date:** 2025-12-24
**Mode:** Full implementation (backend + mobile)

## Existing Files Found

### Backend (✅ Complete)
- `apps/backend/src/billing/services/entitlements.service.ts` - Premium derivation
- `apps/backend/src/billing/services/cooldown.service.ts` - Rolling window enforcement
- `apps/backend/src/billing/controllers/billing.controller.ts` - Billing endpoints
- `apps/backend/src/billing/controllers/entitlements.controller.ts` - Entitlement endpoints
- `apps/backend/src/billing/controllers/revenuecat.controller.ts` - Webhook + sync (WITH auth verification)
- `apps/backend/src/billing/billing.module.ts` - Module wiring
- `apps/backend/src/billing/dto/*.ts` - DTOs validated
- `apps/backend/src/billing/services/__tests__/*.spec.ts` - Unit tests

### Documentation (✅ Exists)
- `docs/API_INDEX.md` - 8 endpoints documented
- `docs/CHUNK_05_LOCK_REPORT.md` - Initial report
- `docs/CHUNK_05_MOBILE_REQUIREMENTS.md` - Requirements doc

### Database (✅ Ready)
- Migration `20251224224150_add_entitlements` - User.entitlementTier, UserEntitlementEvent
- Session table available for mission start

## Missing Items (MUST IMPLEMENT)

### Backend (❌ Missing)
1. **SessionsModule** - Does not exist
2. **POST /v1/sessions/start** - Mission start enforcement point
3. Integration tests for cooldown enforcement at mission start

### Mobile (❌ Does Not Exist)
1. **apps/mobile/** - Entire mobile app
2. RevenueCat SDK integration
3. Paywall modal component
4. Premium-only screen stubs (Category Deep Insights, Message Analyzer)
5. Restore Purchases flow
6. Manage Subscription screen

## Implementation Plan

### Backend
- Create `apps/backend/src/sessions/` module
- Implement `POST /v1/sessions/start` with cooldown enforcement
- Wire to CooldownService.assertCanStart()
- Add integration tests

### Mobile
- Create `apps/mobile/` as Expo React Native TypeScript app
- Install RevenueCat SDK
- Implement soft paywall modal (closeable)
- Create premium screen stubs for verification
- Wire entitlement listener
- Implement restore/manage flows

**Estimated Implementation Time:** 90-120 minutes
**Start Time:** Now

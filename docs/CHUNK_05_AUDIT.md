# CHUNK 05 AUDIT

## Canonical Identifiers (LOCKED)
- Entitlement key: `premium` (no aliases)
- Modes: `PRACTICE_HUB`, `TINDER_SWIPE`, `FREEPLAY`
- Tiers: `FREE`, `PREMIUM`
- Error codes: `COOLDOWN_ACTIVE`, `PAYWALL_REQUIRED`

## Endpoint Catalog (Chunk 05)

### Billing
1. GET /v1/billing/me - Get billing status
2. POST /v1/billing/refresh - Refresh billing

### Entitlements
3. GET /v1/entitlements - Get entitlements list
4. GET /v1/entitlements/status - Get status (simplified)
5. POST /v1/entitlements/refresh - Refresh entitlements

### RevenueCat
6. POST /v1/billing/revenuecat/sync - Client SDK sync
7. POST /v1/billing/rc/webhook - Webhook (alias)
8. POST /v1/billing/revenuecat/webhook - Webhook (canonical)

### Sessions (NEW - Required for LOCK)
9. POST /v1/sessions/start - Mission start enforcement point

## Mission Start Enforcement Path

**Controller:** `apps/backend/src/sessions/sessions.controller.ts`
**Method:** `startSession()`
**Flow:**
1. Extract userId from AuthGuard
2. Validate mode (PRACTICE_HUB | TINDER_SWIPE | FREEPLAY)
3. Call `CooldownService.assertCanStart(userId, mode)`
   - Throws CooldownActiveException if blocked
   - Throws PaywallRequiredException if premium required
4. Create Session record via Prisma
5. Return canonical success envelope with sessionId

## Mobile Screens Required

### Paywall Modal (Soft)
- Component: `components/PaywallModal.tsx`
- Closeable: ✅ (never hard-block)
- Actions: Restore Purchases, Manage Subscription, Continue

### Premium-Only Screens (Harness for Verification)
1. **Category Deep Insights** (`screens/CategoryDeepInsights.tsx`)
   - Gate: Check isPremium via `/v1/entitlements/status`
   - If not premium → show PaywallModal
   - If premium → show unlocked content stub

2. **Message Analyzer** (`screens/MessageAnalyzer.tsx`)
   - Gate: Check isPremium via `/v1/entitlements/status`
   - If not premium → show PaywallModal
   - If premium → show unlocked content stub

### Restore/Manage
- **Restore Purchases:** Call RevenueCat.restorePurchases() → backend refresh → re-check status
- **Manage Subscription:** Platform-specific (open system settings)

## Decision Log

### D1: Mission Start Implementation
- **Decision:** Create minimal `POST /v1/sessions/start` that enforces cooldown + creates Session record
- **Rationale:** Required for LOCK, does not overlap with Chunk 8 turn loop (only creates start record)
- **Scope:** Cooldown check + Session.create() only

### D2: Mobile Framework
- **Decision:** Expo React Native TypeScript
- **Rationale:** Fast setup, TypeScript safety, production-ready
- **Alternative considered:** Native (rejected - too much boilerplate)

### D3: Premium Screen Stubs
- **Decision:** Use Category Deep Insights + Message Analyzer as harness screens
- **Rationale:** Named in original spec, represent premium features
- **Scope:** Stubs only (no real analytics implementation)

### D4: Webhook Auth Method
- **Decision:** Bearer token validation against REVENUECAT_WEBHOOK_SECRET
- **Rationale:** RevenueCat supports custom Authorization header
- **Implementation:** Already done in revenuecat.controller.ts

## Next: EXECUTE

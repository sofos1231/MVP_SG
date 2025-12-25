# CHUNK 05 DECISIONS LOG

## D1: Sessions Module Implementation
**Decision:** Created minimal `POST /v1/sessions/start` endpoint
**Rationale:** Required for LOCK - provides server-authoritative cooldown enforcement point
**Scope:** Only creates Session record + enforces cooldown (no turn loop - that's Chunk 8)
**Files:**
- `apps/backend/src/sessions/sessions.controller.ts`
- `apps/backend/src/sessions/sessions.service.ts`
- `apps/backend/src/sessions/sessions.module.ts`

## D2: Mobile App Framework
**Decision:** Expo React Native with TypeScript
**Rationale:**
- Fast setup for LOCK requirements
- TypeScript safety
- Production-ready
- Easy to test paywall/unlock flows
**Alternative Considered:** Native (rejected - too much boilerplate for LOCK proof)

## D3: Premium Screen Stubs
**Decision:** Implemented Category Deep Insights + Message Analyzer as harness screens
**Rationale:**
- Named in original spec as premium features
- Provide clear verification points for paywall/unlock
- Minimal implementation (stubs only - no real analytics)
**Files:**
- `apps/mobile/src/screens/CategoryDeepInsights.tsx`
- `apps/mobile/src/screens/MessageAnalyzer.tsx`

## D4: Webhook Auth Implementation
**Decision:** Bearer token validation against REVENUECAT_WEBHOOK_SECRET
**Rationale:**
- RevenueCat supports custom Authorization header
- Fail-closed: missing secret = reject all webhooks
- Zero DB mutations on auth failure
**File:** `apps/backend/src/billing/controllers/revenuecat.controller.ts:103`

## D5: Mobile Mock Token
**Decision:** Used `MOCK_TOKEN` constant for development
**Rationale:**
- Auth integration is Chunk 4 (already implemented)
- For LOCK proof, mock token demonstrates flow
- Real auth integration point documented in code comments
**Note:** Replace with real auth context in production

## D6: RevenueCat SDK Configuration
**Decision:** Environment-based configuration via EXPO_PUBLIC_REVENUECAT_API_KEY
**Rationale:**
- Secure (keys not in code)
- Environment-specific (dev/prod)
- Matches backend pattern (REVENUECAT_WEBHOOK_SECRET)
**File:** `apps/mobile/.env.example`

## D7: Manage Subscription Implementation
**Decision:** iOS-specific link to App Store subscription management
**Rationale:**
- Platform best practice
- RevenueCat doesn't provide universal "manage" API
- Android would use Play Store equivalent
**Implementation:** `Linking.openURL('https://apps.apple.com/account/subscriptions')`

## Assumptions (Minimal)
1. Backend auth (Chunk 4) is functional for token generation
2. RevenueCat project exists with "premium" entitlement configured
3. LAN access for mobile ↔ backend communication in development

## No Invention
- ✅ All endpoints from Chunk 05 catalog
- ✅ All identifiers canonical (premium, PRACTICE_HUB, TINDER_SWIPE, FREEPLAY)
- ✅ No new modes/surfaces/tables added

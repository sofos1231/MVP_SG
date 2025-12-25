# SocialGym API Index
**Version:** V15
**Last Updated:** 2025-12-25
**Status:** Chunk 6 Complete

## Overview

This document serves as the canonical API contract registry for SocialGym backend.
All endpoints must use canonical envelopes (SuccessEnvelope or ErrorEnvelope).

## Global API Rules

### Request/Response Envelopes

**All successful responses:**
```typescript
{
  ok: true,
  data: T,  // Endpoint-specific payload
  meta: {
    timestamp: string,     // ISO 8601 UTC
    requestId?: string     // UUID v4
  }
}
```

**All error responses:**
```typescript
{
  ok: false,
  error: {
    code: ErrorCode,           // Canonical error code
    message: string,           // Human-readable message
    details?: object,          // Optional structured details
    retryAfterSec?: number,    // For quota/cooldown errors
    paywallReason?: string,    // For paywall triggers
    sku?: string              // For RevenueCat product refs
  },
  meta: {
    timestamp: string,
    requestId?: string
  }
}
```

### Canonical Error Codes

See `packages/contracts/src/error-codes.ts` for complete list.

Common codes:
- `UNAUTHORIZED` - Missing or invalid auth
- `VALIDATION_ERROR` - Request validation failed
- `NOT_FOUND` - Resource not found
- `PAYWALL_REQUIRED` - Premium feature, user is FREE
- `COOLDOWN_ACTIVE` - Cooldown limit reached (FREE tier)
- `QUOTA_EXCEEDED` - Rate limit exceeded
- `SERVICE_UNAVAILABLE` - Endpoint not implemented
- `INTERNAL_ERROR` - Server error

### HTTP Status Code Mapping

| ErrorCode | HTTP Status |
|-----------|-------------|
| VALIDATION_ERROR | 400 Bad Request |
| UNAUTHORIZED | 401 Unauthorized |
| PAYWALL_REQUIRED | 402 Payment Required |
| NOT_FOUND | 404 Not Found |
| CONFLICT | 409 Conflict |
| COOLDOWN_ACTIVE | 429 Too Many Requests |
| QUOTA_EXCEEDED | 429 Too Many Requests |
| INTERNAL_ERROR | 500 Internal Server Error |
| SERVICE_UNAVAILABLE | 503 Service Unavailable |
| TIMEOUT | 504 Gateway Timeout |

---

## Endpoints

### Health Check

#### GET /health

**Description:** Server health check endpoint

**Auth Required:** No

**Entitlement Gate:** None

**Request:**
- Method: GET
- Path: `/health` (non-versioned)
- Headers: None required
- Body: None

**Response (Success):**
```typescript
{
  ok: true,
  data: {
    status: "ok",
    version: string,    // e.g., "15.0.0"
    timestamp: string   // ISO 8601 UTC
  },
  meta: {
    timestamp: string,
    requestId?: string
  }
}
```

**HTTP Status:** 200 OK

**Example:**
```bash
curl http://localhost:3000/health
```

**Implementation:** `apps/backend/src/health/health.controller.ts:12`

**Since:** Chunk 1

---

### Authentication (Stubs)

All auth endpoints are stubs (Chunk 2).
Real implementation comes in Chunk 4.

#### POST /v1/auth/signup

**Description:** User signup (stub)

**Auth Required:** No

**Entitlement Gate:** None

**Request:**
- Method: POST
- Path: `/v1/auth/signup`
- Headers: `Content-Type: application/json`
- Body:
```typescript
{
  email: string,      // Valid email format
  password: string    // Min 8 characters
}
```

**Validation Rules:**
- `email`: Must be valid email format
- `password`: Min 8 characters

**Response (Current - Stub):**
```typescript
{
  ok: false,
  error: {
    code: "SERVICE_UNAVAILABLE",
    message: "Signup endpoint not yet implemented (Chunk 4)"
  },
  meta: {
    timestamp: string,
    requestId?: string
  }
}
```

**HTTP Status:** 503 Service Unavailable

**Response (Future - Chunk 4):**
```typescript
{
  ok: true,
  data: {
    token: string,
    userId: string
  },
  meta: { ... }
}
```

**Implementation:** `apps/backend/src/auth/auth.controller.ts:19`

**Since:** Chunk 1 (stub), Chunk 2 (DTO validation)

---

#### POST /v1/auth/login

**Description:** User login (stub)

**Auth Required:** No

**Entitlement Gate:** None

**Request:**
- Method: POST
- Path: `/v1/auth/login`
- Headers: `Content-Type: application/json`
- Body:
```typescript
{
  email: string,      // Valid email format
  password: string
}
```

**Validation Rules:**
- `email`: Must be valid email format
- `password`: Required

**Response (Current - Stub):**
```typescript
{
  ok: false,
  error: {
    code: "SERVICE_UNAVAILABLE",
    message: "Login endpoint not yet implemented (Chunk 4)"
  },
  meta: {
    timestamp: string,
    requestId?: string
  }
}
```

**HTTP Status:** 503 Service Unavailable

**Response (Future - Chunk 4):**
```typescript
{
  ok: true,
  data: {
    token: string,
    userId: string
  },
  meta: { ... }
}
```

**Implementation:** `apps/backend/src/auth/auth.controller.ts:36`

**Since:** Chunk 1 (stub), Chunk 2 (DTO validation)

---

#### POST /v1/auth/logout

**Description:** User logout (stub)

**Auth Required:** Yes (future)

**Entitlement Gate:** None

**Request:**
- Method: POST
- Path: `/v1/auth/logout`
- Headers: None required (auth header in future)
- Body: None

**Response (Current - Stub):**
```typescript
{
  ok: false,
  error: {
    code: "SERVICE_UNAVAILABLE",
    message: "Logout endpoint not yet implemented (Chunk 4)"
  },
  meta: {
    timestamp: string,
    requestId?: string
  }
}
```

**HTTP Status:** 503 Service Unavailable

**Implementation:** `apps/backend/src/auth/auth.controller.ts:51`

**Since:** Chunk 1 (stub)

---

#### GET /v1/auth/me

**Description:** Get current user info (stub)

**Auth Required:** Yes (future)

**Entitlement Gate:** None

**Request:**
- Method: GET
- Path: `/v1/auth/me`
- Headers: None required (auth header in future)
- Body: None

**Response (Current - Stub):**
```typescript
{
  ok: false,
  error: {
    code: "SERVICE_UNAVAILABLE",
    message: "Me endpoint not yet implemented (Chunk 4)"
  },
  meta: {
    timestamp: string,
    requestId?: string
  }
}
```

**HTTP Status:** 503 Service Unavailable

**Response (Future - Chunk 4):**
```typescript
{
  ok: true,
  data: {
    userId: string,
    email: string
  },
  meta: { ... }
}
```

**Implementation:** `apps/backend/src/auth/auth.controller.ts:67`

**Since:** Chunk 1 (stub)

---

## Infrastructure (Chunk 2)

### Request Validation

- **Global Validation Pipe:** All request DTOs are validated using class-validator
- **Validation Errors:** Return canonical ErrorEnvelope with `VALIDATION_ERROR` code
- **Implementation:** `apps/backend/src/common/pipes/validation.pipe.ts`

### Error Handling

- **Global Exception Filter:** All exceptions are caught and mapped to canonical ErrorEnvelope
- **Framework Errors:** NestJS errors (404, etc.) are mapped to canonical error codes
- **Unknown Errors:** Caught and returned as `INTERNAL_ERROR`
- **Implementation:** `apps/backend/src/common/filters/http-exception.filter.ts`

### Request Tracing

- **Request ID:** Every request gets a unique UUID (X-Request-Id header)
- **Propagation:** Request ID is included in all response meta fields
- **Implementation:** `apps/backend/src/common/middleware/request-id.middleware.ts`

### Logging

- **Structured Logging:** JSON logs in production, human-readable in development
- **Log Levels:** info, warn, error, debug, verbose
- **Implementation:** `apps/backend/src/common/logger/logger.service.ts`

### Configuration

- **Environment Validation:** All env vars validated on startup
- **Required Config:**
  - `NODE_ENV`: development | production | test
  - `PORT`: 1000-65535 (default: 3000)
  - `TIMEZONE`: Asia/Jerusalem (per V15 spec)
  - `REQUEST_SIZE_LIMIT_MB`: Default 10MB
- **Implementation:** `apps/backend/src/config/config.module.ts`

---

## Testing Endpoints

### Health Check Test
```bash
curl http://localhost:3000/health
```

Expected: HTTP 200, canonical SuccessEnvelope

### Unknown Route Test
```bash
curl http://localhost:3000/nonexistent
```

Expected: HTTP 404, canonical ErrorEnvelope with NOT_FOUND code

### Validation Error Test
```bash
curl -X POST http://localhost:3000/v1/auth/signup \
  -H "Content-Type: application/json" \
  -d '{"email":"invalid","password":"short"}'
```

Expected: HTTP 400, canonical ErrorEnvelope with VALIDATION_ERROR code

### Request ID Test
```bash
curl -i http://localhost:3000/health
```

Expected: Response includes `X-Request-Id` header

---

## Changelog

### Chunk 2 (2025-12-24)
- ✅ Added global exception filter
- ✅ Added global validation pipe
- ✅ Added request ID middleware
- ✅ Added structured logging
- ✅ Added environment configuration
- ✅ Added DTOs for auth endpoints (signup, login)
- ✅ Updated error responses to include requestId

### Chunk 1 (2025-12-24)
- ✅ Canonical envelopes (SuccessEnvelope, ErrorEnvelope)
- ✅ Canonical error codes (ErrorCode enum)
- ✅ Health endpoint (GET /health)
- ✅ Auth endpoint stubs (signup, login, logout, me)

---

**Next Updates:** Chunk 3 (Database schema)

## Billing & Entitlements (Chunk 5)

All billing/entitlement endpoints enforce server-authoritative decisions. Premium status is derived from RevenueCat entitlement state, never manually written.

### GET /v1/billing/me

**Description:** Get current user's billing and premium status

**Auth Required:** Yes

**Entitlement Gate:** None

**Request:**
- Method: GET
- Path: `/v1/billing/me`
- Headers: `Authorization: Bearer <token>`
- Body: None

**Response (Success):**
```typescript
{
  ok: true,
  data: {
    userId: string,
    isPremium: boolean,
    tier: "FREE" | "PREMIUM",
    expiresAt: string | null,  // ISO 8601 UTC, null = lifetime/free
    entitlements: string[]     // ["premium"] or []
  },
  meta: { timestamp: string, requestId?: string }
}
```

**HTTP Status:** 200 OK

**Implementation:** `apps/backend/src/billing/controllers/billing.controller.ts`

**Since:** Chunk 5

---

### GET /v1/entitlements

**Description:** Get all active entitlements for current user

**Auth Required:** Yes

**Entitlement Gate:** None

**Request:**
- Method: GET
- Path: `/v1/entitlements`
- Headers: `Authorization: Bearer <token>`
- Body: None

**Response (Success):**
```typescript
{
  ok: true,
  data: {
    entitlements: Array<{
      key: string,           // "premium"
      active: boolean,
      expiresAt: string | null
    }>
  },
  meta: { timestamp: string, requestId?: string }
}
```

**HTTP Status:** 200 OK

**Implementation:** `apps/backend/src/billing/controllers/entitlements.controller.ts`

**Since:** Chunk 5

---

### GET /v1/entitlements/status

**Description:** Get current entitlement status (simplified)

**Auth Required:** Yes

**Entitlement Gate:** None

**Request:**
- Method: GET
- Path: `/v1/entitlements/status`
- Headers: `Authorization: Bearer <token>`
- Body: None

**Response (Success):**
```typescript
{
  ok: true,
  data: {
    isPremium: boolean,
    expiresAt: string | null
  },
  meta: { timestamp: string, requestId?: string }
}
```

**HTTP Status:** 200 OK

**Implementation:** `apps/backend/src/billing/controllers/entitlements.controller.ts`

**Since:** Chunk 5

---

### POST /v1/billing/refresh

**Description:** Trigger re-evaluation of billing status

**Auth Required:** Yes

**Entitlement Gate:** None

**Request:**
- Method: POST
- Path: `/v1/billing/refresh`
- Headers: `Authorization: Bearer <token>`
- Body: None

**Response (Success):**
```typescript
{
  ok: true,
  data: {
    userId: string,
    isPremium: boolean,
    tier: "FREE" | "PREMIUM",
    expiresAt: string | null
  },
  meta: { timestamp: string, requestId?: string }
}
```

**HTTP Status:** 200 OK

**Implementation:** `apps/backend/src/billing/controllers/billing.controller.ts`

**Since:** Chunk 5

---

### POST /v1/entitlements/refresh

**Description:** Trigger re-evaluation of entitlements

**Auth Required:** Yes

**Entitlement Gate:** None

**Request:**
- Method: POST
- Path: `/v1/entitlements/refresh`
- Headers: `Authorization: Bearer <token>`
- Body: None

**Response (Success):**
```typescript
{
  ok: true,
  data: {
    isPremium: boolean,
    expiresAt: string | null
  },
  meta: { timestamp: string, requestId?: string }
}
```

**HTTP Status:** 200 OK

**Implementation:** `apps/backend/src/billing/controllers/entitlements.controller.ts`

**Since:** Chunk 5

---

### POST /v1/billing/revenuecat/sync

**Description:** Sync RevenueCat entitlement state from client SDK

**Auth Required:** Yes

**Entitlement Gate:** None

**Request:**
- Method: POST
- Path: `/v1/billing/revenuecat/sync`
- Headers: `Authorization: Bearer <token>`, `Content-Type: application/json`
- Body:
```typescript
{
  appUserId: string,
  entitlements: {
    [key: string]: {
      expiresDate: string | null,
      productIdentifier: string
    }
  }
}
```

**Response (Success):**
```typescript
{
  ok: true,
  data: {
    synced: boolean,
    isPremium: boolean,
    expiresAt: string | null
  },
  meta: { timestamp: string, requestId?: string }
}
```

**HTTP Status:** 200 OK

**Implementation:** `apps/backend/src/billing/controllers/revenuecat.controller.ts`

**Since:** Chunk 5

---

### POST /v1/billing/rc/webhook

**Description:** RevenueCat webhook handler (alias)

**Auth Required:** No (webhook signature verification)

**Entitlement Gate:** None

**Request:**
- Method: POST
- Path: `/v1/billing/rc/webhook`
- Headers: `Content-Type: application/json`
- Body: RevenueCat webhook payload

**Response (Success):**
```typescript
{
  ok: true,
  data: { received: boolean },
  meta: { timestamp: string, requestId?: string }
}
```

**HTTP Status:** 200 OK

**Implementation:** `apps/backend/src/billing/controllers/revenuecat.controller.ts`

**Since:** Chunk 5

---

### POST /v1/billing/revenuecat/webhook

**Description:** RevenueCat webhook handler (canonical path)

**Auth Required:** No (webhook signature verification)

**Entitlement Gate:** None

**Request:**
- Method: POST
- Path: `/v1/billing/revenuecat/webhook`
- Headers: `Content-Type: application/json`
- Body:
```typescript
{
  event: {
    id: string,
    type: string,
    app_user_id: string,
    product_id: string,
    entitlement_ids: string[],
    period_type: string,
    purchased_at_ms: number,
    expiration_at_ms: number | null
  }
}
```

**Response (Success):**
```typescript
{
  ok: true,
  data: { received: boolean },
  meta: { timestamp: string, requestId?: string }
}
```

**HTTP Status:** 200 OK

**Errors:**
- `UNAUTHORIZED`: Invalid webhook signature
- `CONFLICT`: Duplicate event ID

**Implementation:** `apps/backend/src/billing/controllers/revenuecat.controller.ts`

**Since:** Chunk 5

---

## Cooldown Enforcement (Chunk 5)

**FREE Tier Limits:**
- PRACTICE_HUB: 2 mission starts per rolling 24 hours
- TINDER_SWIPE: 1 mission start per rolling 72 hours

**PREMIUM Tier:** Unlimited mission starts

**Enforcement Point:** Server-side check on mission start (future `/v1/sessions/start` endpoint)

**Error Response (Cooldown Active):**
```typescript
{
  ok: false,
  error: {
    code: "COOLDOWN_ACTIVE",
    message: "You've reached the free limit for Practice Hub. Upgrade to Premium for unlimited access.",
    retryAfterSec: 43200,
    paywallReason: "PRACTICE_HUB_COOLDOWN",
    sku: "premium_monthly"
  },
  meta: { timestamp: string, requestId?: string }
}
```

**HTTP Status:** 429 Too Many Requests

**Error Response (Paywall Required):**
```typescript
{
  ok: false,
  error: {
    code: "PAYWALL_REQUIRED",
    message: "This feature requires Premium. Upgrade to unlock unlimited access.",
    paywallReason: "FEATURE_GATED",
    sku: "premium_monthly"
  },
  meta: { timestamp: string, requestId?: string }
}
```

**HTTP Status:** 402 Payment Required

---

## Content Meta (Chunk 6)

All content meta endpoints provide access to practice hub catalog data and admin configurations.

### GET /v1/catalog/practice

**Description:** Get practice hub catalog (categories, missions, defaults)

**Auth Required:** No (public catalog)

**Entitlement Gate:** None

**Request:**
- Method: GET
- Path: `/v1/catalog/practice`
- Headers: None required
- Body: None

**Response (Success):**
```typescript
{
  ok: true,
  data: {
    meta: {
      metaRevision: string,  // bigint as string numeric
      versionHash: string    // 'rev_' + metaRevision
    },
    categories: Array<{
      code: string,
      name: string,
      description: string,
      difficulty: "EASY" | "MEDIUM" | "HARD" | "ELITE",
      displayOrder: number
    }>,
    missions: Array<{
      id: string,
      categoryCode: string,
      title: string,
      description: string,
      difficulty: "EASY" | "MEDIUM" | "HARD" | "ELITE",
      displayOrder: number
    }>,
    defaults: {
      personas: Array<{
        code: string,
        name: string,
        description: string,
        displayOrder: number
      }>,
      locations: Array<{
        code: string,
        name: string,
        description: string,
        displayOrder: number
      }>,
      objectives: Array<{
        code: string,
        name: string,
        description: string,
        displayOrder: number
      }>,
      aiStyles: Array<{
        code: string,
        name: string,
        description: string,
        displayOrder: number
      }>
    }
  },
  meta: { timestamp: string, requestId?: string }
}
```

**HTTP Status:** 200 OK

**Errors:**
- `INTERNAL_ERROR`: Server error

**Example:**
```bash
curl http://localhost:3000/v1/catalog/practice
```

**Implementation:** `apps/backend/src/catalog/catalog.controller.ts`

**Since:** Chunk 6

---

### GET /v1/admin/meta

**Description:** Get all admin meta configurations

**Auth Required:** No (future: Yes with admin role)

**Entitlement Gate:** None (admin only in future)

**Request:**
- Method: GET
- Path: `/v1/admin/meta`
- Headers: None required (future: `Authorization: Bearer <token>`)
- Body: None

**Response (Success):**
```typescript
{
  ok: true,
  data: {
    meta: {
      metaRevision: string,  // bigint as string numeric
      versionHash: string    // 'rev_' + metaRevision
    },
    categories: Array<Category>,
    categoryDefaults: Array<{
      categoryCode: string,
      defaultPersonaCode: string | null,
      defaultLocationCode: string | null,
      defaultDifficultyCode: string | null,
      defaultObjectiveCode: string | null
    }>,
    missionTemplates: Array<MissionTemplate>,
    personas: Array<Persona>,
    locations: Array<Location>,
    objectives: Array<Objective>,
    aiStyles: Array<AiStyle>,
    rulesets: Array<{
      code: string,
      name: string,
      rulesJson: object
    }>
  },
  meta: { timestamp: string, requestId?: string }
}
```

**HTTP Status:** 200 OK

**Errors:**
- `UNAUTHORIZED`: Missing or invalid auth (future)
- `INTERNAL_ERROR`: Server error

**Example:**
```bash
curl http://localhost:3000/v1/admin/meta
```

**Implementation:** `apps/backend/src/admin/meta.controller.ts`

**Since:** Chunk 6


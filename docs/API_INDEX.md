# SocialGym API Index
**Version:** V15
**Last Updated:** 2025-12-23
**Status:** Chunk 2 Complete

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
- `QUOTA_EXCEEDED` - Rate limit exceeded
- `SERVICE_UNAVAILABLE` - Endpoint not implemented
- `INTERNAL_ERROR` - Server error

### HTTP Status Code Mapping

| ErrorCode | HTTP Status |
|-----------|-------------|
| VALIDATION_ERROR | 400 Bad Request |
| UNAUTHORIZED | 401 Unauthorized |
| NOT_FOUND | 404 Not Found |
| CONFLICT | 409 Conflict |
| PAYWALL_REQUIRED | 402 Payment Required |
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

### Chunk 2 (2025-12-23)
- ✅ Added global exception filter
- ✅ Added global validation pipe
- ✅ Added request ID middleware
- ✅ Added structured logging
- ✅ Added environment configuration
- ✅ Added DTOs for auth endpoints (signup, login)
- ✅ Updated error responses to include requestId

### Chunk 1 (2025-12-23)
- ✅ Canonical envelopes (SuccessEnvelope, ErrorEnvelope)
- ✅ Canonical error codes (ErrorCode enum)
- ✅ Health endpoint (GET /health)
- ✅ Auth endpoint stubs (signup, login, logout, me)

---

**Next Updates:** Chunk 3 (Database schema)

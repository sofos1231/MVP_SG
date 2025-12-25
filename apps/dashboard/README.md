# SocialGym Dev Dashboard MVP

**Lane A - Read-Only Consumer**

## What is this?

A minimal static HTML/CSS/JS dashboard that consumes two existing SocialGym backend endpoints without modifying any backend code, database schema, or API contracts. This is a pure read-only consumer implementation.

## Endpoints Consumed

- `GET /v1/admin/meta` - Admin metadata configuration
- `GET /v1/catalog/practice` - Practice hub catalog

## How to Run

### Prerequisites

1. Backend must be running at `http://localhost:3000`
   ```bash
   # From project root
   pnpm --filter @socialgym/backend dev
   ```

2. Serve the dashboard using one of these options:

### Option A: Python HTTP Server

```bash
# From project root
python -m http.server 8080 --directory apps/dashboard
```

Then open: http://localhost:8080

### Option B: Node http-server

```bash
# From project root
npx http-server apps/dashboard -p 8080
```

Then open: http://localhost:8080

### Option C: VS Code Live Server

1. Install "Live Server" extension in VS Code
2. Right-click `apps/dashboard/index.html`
3. Select "Open with Live Server"

## How to Use

1. **Start Backend**: Ensure backend is running at `http://localhost:3000` (or update the Base URL input)

2. **Open Dashboard**: Navigate to the dashboard URL (e.g., `http://localhost:8080`)

3. **Test Endpoints**:
   - Click **"Load Meta"** → Calls `GET /v1/admin/meta`
   - Click **"Load Practice Catalog"** → Calls `GET /v1/catalog/practice`
   - Click **"Load Everything"** → Calls both endpoints sequentially (Meta first, then Catalog)

## What to Expect

### Success Case

When endpoints return successfully, you should see:

- **Status**: "Success" (green)
- **Extracted Fields**:
  - `metaRevision` - extracted from `data.meta.metaRevision`
  - `versionHash` - extracted from `data.meta.versionHash`
  - `timestamp` - from envelope `meta.timestamp`
  - `requestId` - from envelope `meta.requestId`
- **Full Envelope JSON**: Pretty-printed JSON of entire response

### Error Case

When endpoints return errors or fail, you should see:

- **Status**: "Error" (red)
- **Error Panel** showing:
  - `error.code` (e.g., "SERVICE_UNAVAILABLE", "NETWORK_ERROR")
  - `error.message`
  - `requestId` (if available, else "N/A")
- **Full Envelope JSON**: Complete error response for debugging

## Canonical Envelope Format

All responses follow the canonical envelope pattern:

**Success:**
```json
{
  "ok": true,
  "data": {
    "meta": {
      "metaRevision": "string",
      "versionHash": "string"
    },
    ...
  },
  "meta": {
    "timestamp": "ISO 8601 UTC string",
    "requestId": "UUID"
  }
}
```

**Error:**
```json
{
  "ok": false,
  "error": {
    "code": "ERROR_CODE",
    "message": "Human-readable error message"
  },
  "meta": {
    "timestamp": "ISO 8601 UTC string",
    "requestId": "UUID"
  }
}
```

## META_EVERYWHERE_V1 Compliance

This dashboard correctly extracts `metaRevision` and `versionHash` ONLY from:
- `envelope.data.meta.metaRevision`
- `envelope.data.meta.versionHash`

**NOT** from envelope root or `envelope.meta` (which contains `timestamp` and `requestId` only).

## Troubleshooting

### CORS Blocked

If you see a CORS error in the browser console:

```
Access to fetch at 'http://localhost:3000/v1/admin/meta' from origin 'http://localhost:8080'
has been blocked by CORS policy
```

**This is a BLOCKER for Lane A (consumer-only).**

**Action Required**: Output a Dependency Request to the lane owning backend runtime configuration (apps/backend/src/main.ts) to enable CORS for development origins.

Lane A is FORBIDDEN from modifying backend files.

### Endpoint 404 Not Found

If an endpoint returns 404, this means the backend endpoint is not implemented or the route is incorrect.

**Action Required**: Verify the endpoint exists per `docs/API_INDEX.md`. If it should exist but returns 404, output a Dependency Request to the backend implementation lane.

### Missing metaRevision or versionHash

If a successful response (`ok: true`) does not contain `data.meta.metaRevision` or `data.meta.versionHash`, the dashboard will display error code `MISSING_META_FIELDS`.

**Action Required**: Output a Dependency Request to the backend lane to restore META_EVERYWHERE_V1 contract compliance per `docs/API_INDEX.md`.

### Backend Not Running

If you see `NETWORK_ERROR`:

```
Network request failed (CORS or connection error)
```

Ensure the backend is running:
```bash
pnpm --filter @socialgym/backend dev
```

And check the Base URL input matches the backend address (default: `http://localhost:3000`).

## Files

- `index.html` - Dashboard UI structure
- `styles.css` - Dashboard styling
- `app.js` - Dashboard logic (fetch, parse, render)
- `README.md` - This file

## Lane A Scope

**Allowed**: Create/edit dashboard-only files (this directory)

**Forbidden**: Edit any backend code, database schema, migrations, API contracts, mobile code, or global backend configuration

**If blocked**: Output a Dependency Request specifying the exact file, reason, owning lane (B/C/D), and minimal change needed (no code diffs).

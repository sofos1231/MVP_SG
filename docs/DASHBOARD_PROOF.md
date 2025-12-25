# SocialGym Dev Dashboard MVP - Verification Proofs

**Lane A - Read-Only Consumer**
**Date**: 2025-12-25
**Status**: Ready for Verification

---

## How to Run

### Step 1: Start Backend
```bash
# From project root
pnpm --filter @socialgym/backend dev
```

Wait for backend to start on `http://localhost:3000`

### Step 2: Serve Dashboard
```bash
# Option A: Python
python -m http.server 8080 --directory apps/dashboard

# Option B: Node
npx http-server apps/dashboard -p 8080
```

### Step 3: Open Dashboard
Navigate to: `http://localhost:8080`

---

## Click Paths

### Test 1: Load Meta
1. Open dashboard at `http://localhost:8080`
2. Verify Base URL input shows: `http://localhost:3000`
3. Click **"Load Meta"** button
4. Observe Meta Result section populate

**Expected**:
- Status: "Success" (green)
- Extracted fields display:
  - `metaRevision`: (numeric string value from data.meta.metaRevision)
  - `versionHash`: (string starting with "rev_" from data.meta.versionHash)
  - `timestamp`: (ISO 8601 UTC timestamp)
  - `requestId`: (UUID v4)
- Full Envelope JSON shows complete response

### Test 2: Load Practice Catalog
1. Keep dashboard open
2. Click **"Load Practice Catalog"** button
3. Observe Catalog Result section populate

**Expected**:
- Status: "Success" (green)
- Extracted fields display:
  - `metaRevision`: (numeric string value from data.meta.metaRevision)
  - `versionHash`: (string starting with "rev_" from data.meta.versionHash)
  - `timestamp`: (ISO 8601 UTC timestamp)
  - `requestId`: (UUID v4)
- Full Envelope JSON shows complete response with categories, missions, defaults

### Test 3: Load Everything
1. Keep dashboard open
2. Click **"Load Everything"** button
3. Observe BOTH Meta Result AND Catalog Result sections populate sequentially

**Expected**:
- Meta Result updates first
- Catalog Result updates second
- Both show "Success" status
- Both display extracted META_EVERYWHERE_V1 fields
- Both show full JSON envelopes

### Test 4: Error Handling (Backend Down)
1. Stop the backend server (Ctrl+C)
2. Click **"Load Meta"** button
3. Observe error handling

**Expected**:
- Status: "Error" (red)
- Error Panel displays:
  - `error.code`: "NETWORK_ERROR"
  - `error.message`: "Network request failed (CORS or connection error)"
  - `requestId`: "N/A"
- Full Envelope JSON shows error details

### Test 5: Error Handling (Invalid Base URL)
1. Restart backend
2. Change Base URL input to: `http://localhost:9999`
3. Click **"Load Meta"** button
4. Observe error handling

**Expected**:
- Status: "Error" (red)
- Error Panel with NETWORK_ERROR or connection failure message

---

## Verification Evidence

### Proof 1: Dashboard Loaded
**Status**: ⏳ Pending Capture

**What to capture**:
- Screenshot showing dashboard UI with:
  - Title: "SocialGym Dev Dashboard MVP"
  - Base URL input with default value
  - Three buttons: "Load Meta", "Load Practice Catalog", "Load Everything"
  - Two empty result sections (Meta Result, Catalog Result)

**Placeholder**: `[Screenshot: dashboard-loaded.png]`

---

### Proof 2: Load Meta Success
**Status**: ⏳ Pending Capture

**What to capture**:
- Screenshot showing Meta Result section after clicking "Load Meta" with:
  - Status: "Success" (green background)
  - Extracted Fields panel showing:
    - metaRevision: e.g., "1735134000000"
    - versionHash: e.g., "rev_1735134000000"
    - timestamp: e.g., "2025-12-25T12:00:00.000Z"
    - requestId: e.g., "a1b2c3d4-..."
  - Full Envelope JSON visible in scrollable panel

**Placeholder**: `[Screenshot: load-meta-success.png]`

---

### Proof 3: Load Practice Catalog Success
**Status**: ⏳ Pending Capture

**What to capture**:
- Screenshot showing Catalog Result section after clicking "Load Practice Catalog" with:
  - Status: "Success" (green background)
  - Extracted Fields panel showing:
    - metaRevision: (value from data.meta.metaRevision)
    - versionHash: (value from data.meta.versionHash)
    - timestamp: (ISO timestamp)
    - requestId: (UUID)
  - Full Envelope JSON showing categories, missions, defaults arrays

**Placeholder**: `[Screenshot: load-catalog-success.png]`

---

### Proof 4: Load Everything Success
**Status**: ⏳ Pending Capture

**What to capture**:
- Screenshot showing BOTH result sections populated with:
  - Meta Result: Success with all extracted fields
  - Catalog Result: Success with all extracted fields
  - Both showing full JSON envelopes

**Placeholder**: `[Screenshot: load-everything-success.png]`

---

### Proof 5: Error Handling
**Status**: ⏳ Pending Capture

**What to capture**:
- Screenshot showing error state (backend stopped or invalid base URL):
  - Status: "Error" (red background)
  - Error Panel visible with:
    - error.code: "NETWORK_ERROR" (or similar)
    - error.message: descriptive message
    - requestId: "N/A"
  - Full Envelope JSON showing error details

**Placeholder**: `[Screenshot: error-handling.png]`

---

## Sample JSON Snippet - META_EVERYWHERE_V1 Parsing

This snippet demonstrates correct extraction of `metaRevision` and `versionHash` from `data.meta.*`:

```json
{
  "ok": true,
  "data": {
    "meta": {
      "metaRevision": "1735134000000",       ← EXTRACTED HERE
      "versionHash": "rev_1735134000000"     ← EXTRACTED HERE
    },
    "categories": [ ... ],
    "missions": [ ... ],
    "defaults": { ... }
  },
  "meta": {
    "timestamp": "2025-12-25T12:00:00.000Z",  ← EXTRACTED HERE
    "requestId": "a1b2c3d4-e5f6-7890-abcd-ef1234567890"  ← EXTRACTED HERE
  }
}
```

**Extraction Paths (MANDATORY)**:
- `metaRevision` = `envelope.data.meta.metaRevision`
- `versionHash` = `envelope.data.meta.versionHash`
- `timestamp` = `envelope.meta.timestamp`
- `requestId` = `envelope.meta.requestId`

**DO NOT** extract `metaRevision` or `versionHash` from `envelope.meta` or root level.

---

## Success Criteria

Lane A is considered COMPLETE when:

✅ All 5 proof screenshots captured (or equivalent curl + UI outputs documented)
✅ Dashboard displays `metaRevision` and `versionHash` from correct paths (`data.meta.*`)
✅ Canonical envelope parsing works for both success and error cases
✅ Error handling displays `error.code`, `error.message`, and `requestId`
✅ "Load Everything" calls both endpoints sequentially and renders both results
✅ No backend files were modified (consumer-only implementation)
✅ README.md documents how to run and troubleshoot
✅ This proof document contains all verification evidence

---

## Blockers & Dependency Requests

If any of the following occur during verification, STOP and output a Dependency Request:

### Blocker 1: CORS Blocked
**Symptom**: Browser console shows CORS policy error
**Action**: Output Dependency Request to backend configuration lane (apps/backend/src/main.ts)

### Blocker 2: Endpoint 404
**Symptom**: GET /v1/admin/meta or /v1/catalog/practice returns 404
**Action**: Output Dependency Request to backend implementation lane

### Blocker 3: Canonical Envelope Violated
**Symptom**: Response does not match `{ ok, data, meta }` or `{ ok, error, meta }` structure
**Action**: Output Dependency Request to backend endpoint implementation lane

### Blocker 4: Missing metaRevision or versionHash
**Symptom**: `ok: true` but `data.meta.metaRevision` or `data.meta.versionHash` is null/undefined
**Action**: Output Dependency Request to backend service layer to restore META_EVERYWHERE_V1 contract

---

**End of Proof Document**

# SocialGym Claude Implementation Protocol
**Version:** V10 — RevenueCat — V15 Final Lock  
**Date:** 2025-12-22 (Asia/Jerusalem)

This protocol is used **together with** the Mermaid MVP map.  
Goal: make Claude (or any coder) implement the MVP correctly with minimal wiggle room by forcing **contracts → code → evidence → attacks → fixes → lock**.

## Source-of-truth files (MUST be loaded together)

Claude must treat these as immutable contracts. For every chunk, Claude must paste the **exact identifiers** (endpoint names, enum values, object names) from these files and must not invent new ones.

1. `socialgym_mvp_minimap_l0-l5_with_subscriptions_v13_patterns_hardened.mmd` — the Mermaid Constitution (Layers 0–5).
2. `SocialGym_Insight_Architecture_Spec_V3.md` — how insights/patterns/prompts work (server-smart, AI-dumb).
3. `SocialGym_Screens_Spec_V3.md` — every app screen + what it contains (and free vs premium).
4. (Optional later) Test plan file(s) if added — but **tests are still required** per this protocol.

If a new chat starts, Claude must re-load all three files by pasting their **first page headers + glossary** before making any change.

---

## 0) Non‑negotiables (read first)

1) **The MVP end‑to‑end idea is immutable.** Only architecture/implementation details may change.  
## Required input artifacts (must be present in the same folder)
- `socialgym_mvp_minimap_l0-l5_with_subscriptions_v12_patterns_hardened.mmd` (Mermaid Constitution)
- `SocialGym_Insight_Architecture_Spec_V1.md` (Insight system contract)
- `SocialGym_Screens_Spec_V1.md` (Screen-by-screen UX contract)

## Hard stop rule
- If any artifact contradicts another, STOP and ask for a resolve patch. Do not guess.

2) **Contracts win over code.** If code “works” but violates a contract, it’s wrong.  
3) **Server is authoritative** for: grades, gates, rewards, stats, subscription entitlements, rate limits.  
4) **FreePlay and Tinder Swipe are NO_REWARDS** (no writes to global aggregates), but still have in‑session feedback + mission end summary.  
5) **Exactly 3 prompt surfaces** only:  
   - `MICRO_IN_MISSION` (instant reactions per user message)  
   - `MISSION_END` (summary, best/worst, gate tips)  
   - `STATS_PAGE` (progress + insights; deep insights are premium)  
6) **Exactly 3 modes** only: `PRACTICE_HUB`, `FREEPLAY`, `TINDER_SWIPE`.  
7) **Subscriptions**: default user = FREE; Premium is **$14.99 / month** via **RevenueCat** (Google Play / App Store handled by stores).
   - We do **not** handle card data; stores do. RevenueCat manages entitlement events.
   - **No grace**: if Play entitlement is not active (cancelled/expired/insufficient funds), premium is revoked immediately.  
8) **Entitlement enforcement points** must exist and be testable: before starting missions, before showing premium insights, and in any “premium-only” endpoint.

---

## 1) Required “Lock Pack” artifacts (must exist before large coding)

Claude must maintain these artifacts in-repo and keep them updated per chunk:

1) **Contract Registry** (`contracts/registry.md`)
   - Lists every endpoint, every JSON envelope, key enums, idempotency rules, and premium gates.
2) **Golden Invariants** (`contracts/invariants.md`)
   - “Must never happen” list (double spend, rewards in NO_REWARDS modes, premium unlock without Play entitlement, non-deterministic grading, etc.).
3) **Scenario Matrix** (`contracts/scenarios.md`)
   - End-to-end flows with expected results (FREE vs PREMIUM; PRACTICE vs FREEPLAY vs TINDER).
4) **Evidence Checklist** (`contracts/evidence.md`)
   - Exact commands/tests to prove each chunk works.

If these files already exist, Claude must **patch** them instead of creating new duplicates.

---

## 2) Chunking order (do NOT implement “layer by layer” blindly)

Recommended build order (reduces integration failure):

1) **Contracts + DTOs + envelopes** (schemas, enums, error codes, response wrappers)
2) **Auth + sessions_state resync + idempotency** (foundation for everything else)
3) **Entitlements + subscription verification + anti‑abuse** (must be early; touches all flows)
4) **Mission core** (turn ingestion, grading signals, gate evaluation, reward policy by mode)
5) **Mission end summary** (server-computed blocks)
6) **Stats + category insights** (free vs premium)
7) **Admin/config surfaces** (hooks, gates, prompt packs, ai styles)
8) **Observability + hardening tests** (replay tests, concurrency, negative tests)

Claude may implement multiple layers across a chunk, but **each chunk must ship a complete vertical slice** with tests.

---

## 3) The repeatable loop (Steps 0–6)

### Step 0 — Pick a Chunk
You (human) choose a chunk boundary from the Mermaid map.  
Claude must restate the chunk scope in one paragraph + list the touched files.

### Step 1 — PLAN (forced)
Claude outputs:
- Contract diffs (what contracts are added/changed)
- File plan (exact files, responsibilities)
- Data model plan (if needed)
- Tests plan (unit/integration/e2e + negative tests)

**Stop condition:** You approve the plan, or Claude revises it.

### Step 2 — EXECUTE (code)
Claude implements exactly what the plan promised—no extra features.

### Step 3 — SELF‑AUDIT with evidence



#### Mandatory Test Evidence Gate

For every chunk, the SELF‑AUDIT **must include test evidence**, not just “looks right”.

Claude must deliver:

1) **Test plan** (bullet list)
- What is tested (contracts, idempotency, quotas, subscription state, NO_REWARDS fences).
- What is not tested (explicitly).

2) **Tests added/updated**
- File paths + test names.
- What each test asserts.

3) **Commands I will run**
- Exact commands (e.g., `npm test`, `pnpm test`, `npx jest ...`, `npx prisma migrate ...` if needed).
- Any required env vars.

4) **Expected outputs / pass criteria**
- What “pass” looks like (exit code 0, specific suites green).
- What to do if a test fails (minimal fix loop).

Minimum required automated tests (unless the chunk does not touch the area; then you must state why):

- **Contract tests** for every endpoint touched (request/response shape + status codes + error envelopes).
- **Idempotency replay tests**:
  - same idempotencyKey + same requestHash => replay returns identical canonical response (no double-write).
  - same idempotencyKey + different requestHash => 409 conflict.
- **Quota window tests**:
  - FREE: Practice Hub starts limited to **2 per rolling 24h**.
  - FREE: Tinder Swipe starts limited to **1 per rolling 72h**.
  - PREMIUM: unlimited (quota bypass).
- **Subscription state transition tests**:
  - signup => FREE by default.
  - verified Play receipt => PREMIUM active.
  - Play reports EXPIRED/CANCELED/PAYMENT_FAILED => premium removed immediately (no grace).
- **NO_REWARDS fences**:
  - Freeplay/Tinder must not write global aggregates/XP/coins (only in-session feedback + mission summary).

Claude must provide:
- A checklist mapping: **Requirement → file → line refs**
- How to run tests + expected outputs
- 3 “smoke curl” examples per API area

### Step 4 — ATTACK (10+ adversarial tests)
Claude invents at least 10 failure attempts and shows:
- How the system behaves
- Which invariant would be broken (if any)
- The fix (if required) + patch

### Step 5 — VERIFY (human-run checklist)


#### Verification must include running tests
Run the commands from the **Mandatory Test Evidence Gate** and confirm they pass. If anything fails: STOP → fix → re-run → re-audit.
You run:
- Tests
- Lint/typecheck
- A short e2e scenario list (FREE/PREMIUM, all 3 modes)

Claude must interpret results and patch if failures occur.

### Step 6 — LOCK
Update Contract Registry + Scenarios + Evidence, tag the chunk “LOCKED”, and forbid future changes unless the registry is updated first.

---

## 4) Rules that prevent Claude memory loss between chats

Claude will forget context across chats. Fix it by forcing a **single source of truth**:

1) Always send Claude **only**:
   - The Mermaid map (latest hardened)
   - The Contract Registry files (from repo)
   - The exact chunk scope
2) Enforce a “**No implicit knowledge**” rule:
   - If it isn’t in contracts or code, it doesn’t exist.
3) Require “**name registry**”:
   - All endpoint paths, enum values, DB table names, and event names must be listed in `contracts/registry.md`.
4) Use “**grep-able anchors**”:
   - Every key function/endpoint must include a stable comment marker like `SG_LOCK: <ID>`.

---

## 5) Subscriptions + entitlements via RevenueCat (must be explicit)

Claude must implement:

1) **RevenueCat as billing source**
   - Mobile uses **RevenueCat SDK** for purchase + restore.
   - Set `appUserId = userId` (our backend user id) so entitlement maps 1:1.

2) **Backend is the single source of truth**
   - Backend NEVER trusts the client claiming premium.
   - Store `entitlementState` in DB (ACTIVE / INACTIVE) with `source=REVENUECAT`, `expAt`, `lastEventAt`, `lastVerifiedAt`.

3) **Webhook ingestion (required)**
   - Implement `POST /v1/billing/revenuecat/webhook`.
   - Verify webhook signature (shared secret), strict schema validation.
   - Idempotent: dedupe by `eventId` (store in `billing_events`).
   - Apply entitlement updates immediately (ACTIVE on purchase/renew; INACTIVE on cancel/expire/billing_issue).

4) **Optional server sync (recommended)**
   - Implement `POST /v1/entitlements/refresh` to fetch subscriber status from RevenueCat server‑to‑server (guarded, rate‑limited).
   - Use it for recovery when webhooks are delayed/missed.

5) **Immediate revocation**
   - Any non‑active status => premium stops immediately (no grace in MVP).

6) **Enforcement points**
   - Server guards all premium routes + premium response fields (redaction).
   - UI may show paywalls, but enforcement is server‑side.

7) **FREE quotas**
   - Practice Hub: max **2 passed missions / 24h**
   - Tinder Swipe: max **1 run / 72h**
   - FreePlay: allowed (NO_REWARDS), but abuse‑protected (rate limits).

8) **Soft paywall behavior**
   - Return canonical error code `PAYWALL_REQUIRED` with machine‑readable `paywallReason` + `sku`.

9) **Anti‑abuse**
   - Idempotency keys for mission start/end
   - Replay protection for entitlement refresh
   - Spam throttles on message ingest endpoints
## 6) Prompt packs & “AI dumb, server smart” (how to implement correctly)

- AI returns **signals**, not decisions.
- Server computes:
  - grade tier, pass/fail, gate hints, best/worst messages, prompt selection
- Prompt system:
  - A prompt pack is selected by (surface + triggers + polarity)
  - Prompts are not free-form; they are templated with allowed variables only.

Claude must ensure **prompt selection is deterministic** given the same mission transcript and config version.

---

## 7) Definition of Done (global)

MVP is “100% implementable” when:

- Every contract in the Mermaid map is mirrored in `contracts/registry.md`
- Every endpoint has:
  - Request schema
  - Response schema (success + error)
  - Auth requirement
  - Entitlement gate (if any)
  - Idempotency rule (if any)
- There is an end-to-end scenario for:
  - FREE PRACTICE_HUB (allowed + blocked after limit)
  - PREMIUM PRACTICE_HUB (unlimited)
  - FREE TINDER_SWIPE (blocked after 72h)
  - FREEPLAY (NO_REWARDS proof)
- Tests cover:
  - Determinism (same inputs → same outputs)
  - Concurrency (double-start, double-end, replay)
  - Premium revocation correctness

---

## 8) Copy-paste prompt templates (use every time)

### PLAN prompt
- “You are implementing Chunk X. Update contracts first. Output: contract diffs, file plan, test plan, and risk list.”

### EXECUTE prompt
- “Implement exactly the approved plan. Do not add features. Keep contracts consistent.”

### SELF‑AUDIT prompt
- “Map each requirement to code evidence with file+line refs. Provide commands and expected outputs.”

### ATTACK prompt
- “Try 10+ break attempts. For any real break, patch code + update contracts.”

### VERIFY prompt
- “Given my test outputs/errors, explain root cause and provide exact patches.”

### LOCK prompt
- “Update registry/scenarios/evidence, mark chunk locked, and list invariants proven.”
---

## V4 — Final hardening upgrades (must follow exactly)

### 1) Evidence is mandatory (no exceptions)
For every chunk Claude implements, Claude must also deliver a **TEST_REPORT.md** containing:
- The exact commands run (copy/paste), and the exact outputs.
- Links to the specific tests that cover the Attack Matrix items relevant to the chunk.
- A short “What would still break?” section listing remaining risks.

### 2) Attack Matrix-driven development
Claude must maintain a checklist mapping each implemented feature to **ATTACK_MATRIX_V10 items** and mark them:
- Implemented mitigation ✅
- Test added ✅
- Evidence recorded ✅

No chunk is “locked” until all three are true.

### 3) Contract hash + drift prevention
At the top of every PR/patch Claude produces, Claude must paste:
- The current **contract hash** (SHA256 of the Mermaid file + this protocol file)
- The list of touched files
- The list of updated contracts (if any)

If the hash changes, Claude must explain why (and it must be a deliberate change).

### 4) Strict paywall behavior
Claude must implement paywall handling so that:
- Server blocks premium-only resources (never rely on client hiding).
- Client shows a soft paywall modal and offers “Restore Purchase”.
- Quota endpoints return retryAfterSec when blocked.

### 5) Stop-on-error
If any test fails, any schema validation fails, or any mismatch is found:
- Claude must stop and fix before proceeding.
- No “continuing anyway”.


## Weekly Social Score Tournament Addendum (FREE Leaderboard + Top3 rewards)

**User-facing rules**
- The **Leaderboard is FREE** for all users (no paywall).
- Stats Overview includes a **Social Score** tile. Tap opens **SocialScore** screen:
  - Shows **Social Score numeric (0–100) + grade**.
  - Shows **progress** until eligible: `PASSED Practice missions counted: X / 20`.
  - Shows Top 50 weekly leaderboard with special highlight for ranks **#1, #2, #3**.
  - Shows the user’s rank even if outside Top 50 (as a single row: "You: #1234").

**Computation + anti-abuse**
- Social Score samples = last **20 PASSED Practice missions** (rolling). FreePlay/Tinder excluded.
- Weekly tournament window = **Monday 00:00 UTC → next Monday 00:00 UTC**.
- WeeklyScore uses up to the **most recent 20 PASSED Practice missions within the week**.
- Eligibility for Top3 rewards: at least **10 PASSED missions in week** and missions across **≥3 distinct UTC days**.
- Cap counted PASSED missions per UTC day at **10** (extra missions still playable but don’t affect WeeklyScore).

**Rewards**
- Rank #1 gets a **large** reward in coins/gems; #2 and #3 get smaller rewards (config-driven).
- Granting is **idempotent** and **never double-spends** (unique reward grant + unique ledger tx key).




## Addendum V6 — Pattern Insight Layer + Naming Consistency Guards

### New required artifact (read-only source of truth)
- `SocialGym_Insight_Architecture_Spec_V1.md` — defines Pattern taxonomy, evidence binding, prompt mix policy, and admin config rules.

### Mandatory naming consistency rule (no mismatches)
- You MUST NOT invent new endpoint paths, enum names, or codes.
- When implementing a chunk, first extract the canonical identifiers from the Mermaid map:
  - Mode codes, PromptSurface codes, InsightType codes, PatternFamily codes
  - Any endpoint paths / DTO names explicitly listed
- If you need a new identifier, STOP and request an explicit patch to the Mermaid map first.

### Evidence-first testing requirement (must attach in every self-audit)
For every implemented chunk, provide:
1) **Contract Evidence**: point to the exact code that enforces the JSON envelope + enums.
2) **Entitlement Evidence**: show the guard that blocks premium-only surfaces/features.
3) **Determinism Evidence**: show the pure function / rule engine for derived insights/patterns.
4) **E2E Evidence**: one runnable test (or scripted curl + snapshot) proving:
   - MissionEnd includes balanced insight mix per policy
   - Insights include evidenceRefs
   - Category deep insights returns 403/soft-paywall for free users


## Evidence pack requirement (mandatory)
- For every chunk: include code pointers (file paths + exact identifiers) and at least:
  - 1 unit test for the scoring/derivation logic touched
  - 1 integration test for the endpoint contract touched
  - 1 end-to-end happy path (can be a scripted test) proving the user-visible behavior
- Provide a short `EVIDENCE.md` per chunk with: what ran, what passed, and where the outputs are.

_Last updated: 2025-12-22_


## Entitlement Rules Snapshot (must match Mermaid Layer-1/2 contracts)

- Default plan on signup: **FREE**
- Premium: **$14.99 / month**, sold via **RevenueCat** (store billing; no card data stored by us).
- FREE limits:
  - **Practice Hub**: max **2 mission starts** per **rolling 24h** window.
  - **Tinder Swipe**: max **1 event start** per **rolling 72h** window.
  - **FreePlay**: unlimited (still **NO_REWARDS**; does not affect global aggregates).
- PREMIUM limits: **unlimited** (subject to anti-abuse / rate limits).
- Premium-gated UI: **Category Deep Insights**, **Message Analyzer**, **Advanced tabs**, **AI Insight packs** beyond the free preview.
- Free UI: **Leaderboard view** (global Top-50 weekly), basic Stats Overview tiles (excluding premium tiles).

---
## V15 FINAL HARDENING ADDENDUM (must-follow)

### 1) Cross-file naming registry (no drift allowed)
Claude must create a single source-of-truth registry file in the repo:
- `docs/contracts/REGISTRY.md`

It MUST include:
- Endpoint list (method + path) exactly as in Mermaid Layer 1
- Canonical JSON envelopes and error codes
- Enum sets (grade tiers, surfaces, entitlement reasons, quota buckets)
- RevenueCat identifiers (app_user_id strategy, entitlementId, productIds)

**Rule:** any new name introduced during implementation is forbidden unless added to REGISTRY.md and referenced everywhere.  

### 2) RevenueCat authority rules (no client trust)
- Client uses RevenueCat SDK for purchase UI only.
- Backend is the ONLY source for `tier`, `quota`, `nextResetAtUTC`.
- Premium unlock happens ONLY after backend sees a verified RevenueCat event (webhook) or verified refresh endpoint.
- Revoke is immediate on billing issue / expiration / cancel.

### 3) Entitlement enforcement points (must be explicit)
Claude must implement enforcement at:
- Request middleware/guard (auth + entitlement + quota)
- Mission start (Practice Hub)
- Tinder Swipe initiation (72h quota for FREE)
- Any Premium-only insights endpoint (Stats: advanced, Message Analyzer, Category Deep Insights)

### 4) Evidence bundle required on every chunk
For each implemented chunk, Claude must produce an `evidence/CHUNK_<id>.md` containing:
- Links to files changed
- Test commands run + outputs (paste)
- Example curl requests + responses
- One negative test per security-sensitive endpoint (auth, entitlement, idempotency)

### 5) Determinism + latency guardrails
- Implement “Lane A / Lane B” response architecture as two independent async computations.
  - Lane A: fast micro-reaction within strict timeout (e.g., <= 500–800ms budget for model call; else fallback).
  - Lane B: slower scoring/mood/patterns; may arrive later but must not reorder events.
- Ordering: server assigns monotonic `turnIndex`; client renders in that order only.

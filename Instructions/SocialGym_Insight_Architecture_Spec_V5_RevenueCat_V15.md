# SocialGym Insight Architecture Spec
**Version:** V5 — RevenueCat — V15 Final Lock  
**Date:** 2025-12-22 (Asia/Jerusalem)

This spec adds a **Pattern** abstraction layer to the existing insight system **without changing MVP scope**.
The server remains the only authority for scores, gating, entitlements, and what gets shown.

## 1) Definitions (canonical enums)

### PromptSurface
Only these 3 prompt surfaces exist:
- `MICRO_IN_MISSION`
- `MISSION_END`
- `STATS_PAGE`
Plus **Category Deep Insights** is a **section inside Stats** (premium only), not a new surface.

### InsightType
- `SUMMARY` — short mission outcome line (always present on mission end)
- `HOOK` — derived from triggered positive/negative hooks
- `GATE_HINT` — only when mission failed or near-miss (never reveal gate names/codes)
- `PATTERN` — higher-level behavioral pattern (see PatternFamily)
- `TEMPORAL_TREND` — simple trend over a rolling window (per user or per category)

### PatternFamily
- `MOMENTUM_KILLER` (NEG) — behaviors that stall momentum
- `ATTRACTION_LEAK` (NEG) — behaviors that reduce attraction/tension
- `STRENGTH_PATTERN` (POS) — repeated strengths worth reinforcing
- `RECOVERY_ABILITY` (POS/NEUTRAL) — how user rebounds after a weak message

## 2) Evidence binding (non-negotiable)

Every insight shown to the user MUST include `evidenceRefs[]` pointing to server-known artifacts:
- `messageId` (and optional message index)
- `hookId` (trigger event id)
- `gateId` (internal only; never displayed)
- `moodDelta` event id(s)
- `trendWindow` descriptor (e.g., last 20 passed sessions)

If evidence is missing or inconsistent, the insight is **dropped** (never shown).

## 3) What the LLM is allowed to do

LLM output is **not allowed** to:
- choose pass/fail, grade, gate outcomes, hook outcomes, pattern codes, or entitlements
- invent evidence
- override server decisions

LLM is allowed to:
- rewrite copy text for a server-selected `insightCode` using approved prompt variants
- optionally localize (if locale variants exist)

## 4) Pattern derivation (server-deterministic)

### Inputs
- per-message grade tiers
- hook triggers (+/-)
- gate progress/outcomes
- mood delta events per user message

### Output
`patternsDetected[]` where each item includes:
- `patternCode`, `family`, `severityTier`, `polarity`
- `evidenceRefs[]` (required)
- `copyVariantKey` (optional; for prompt pack selection)

### Rolling windows
- Global Social Score uses **last 20 PASSED missions**.
- Per-category analytics uses **last 20 PASSED missions in that category**.
- Failed missions do not count toward the rolling window but do still generate mission-end feedback.

## 5) Prompt mixing policy (balanced, capped)

### Mission End (always shown)
- Always: 1 `SUMMARY`
- Always: 1 positive/neutral reinforcement (`HOOK` or `PATTERN`)
- Always: 1 improvement item (`HOOK` or `PATTERN`)
- Always: 1 `PATTERN` (if any detected; else fallback to HOOK)
- Only if failed/near-miss: 1 `GATE_HINT`
Caps differ by entitlement (free shows fewer items but must keep balance).

### Stats Page (free vs premium)
Free:
- overview tiles + limited trends
- capped insights (e.g., max 2–3 items per visit)
Premium:
- full insights set per policy
- Category Deep Insights unlocked only when category is completed

### Category Deep Insights (premium, only if category completed)
Include:
- 2 PATTERN items (mix POS/NEG if available)
- 2 TEMPORAL_TREND items
- Top/bottom messages bundles (per category)

## 6) Admin/Dashboard configuration

Admin can manage:
- Hook definitions (+/-)
- Gate sets (names internal; display via hint prompt variants)
- Pattern definitions (patternCode + rule reference + default copy variants)
- Prompt packs keyed by: (surface, insightType, polarity, locale, variant)

Hard rules:
- codes are immutable once referenced
- version by introducing a new code (do not edit meaning in place)

## 7) Entitlements

- New users default to `FREE`.
- Premium unlocks:
  - Message Analyzer
  - Advanced tabs
  - Category Deep Insights
  - Full stats & full prompt caps
- Free limits remain:
  - Practice Hub missions: 2 per 24h
  - Tinder Swipe event: 1 per 72h
  - Soft paywall on premium-only entry points

## 8) Acceptance tests (must exist)

1. Pattern determinism (same events -> same pattern list)
2. Evidence required (no evidence -> insight dropped)
3. Prompt mix policy enforced per surface
4. Gate hints never reveal gate names/codes
5. Premium gating enforced on Category Deep Insights + Message Analyzer
6. Rolling window math: last 20 PASSED missions only


## Prompt Selection Algorithm (deterministic, server-side)
**Goal:** pick a small, consistent set of prompts per surface, without repetition, and without the AI “choosing”.

### Inputs (server-computed)
- `hooksTriggered[]` (positive/negative) with `strength` + `messageIdx`
- `gates[]` (pass/fail + progress)
- `moodDeltas[]` per user message (normalized -1..+1)
- `patternSignals[]` (Momentum Killers, Attraction Leaks, Strength Patterns, Recovery Ability) derived from hooks+timelines
- entitlement state (FREE/PREMIUM)
- surface (`MICRO_IN_MISSION` | `MISSION_END` | `STATS_PAGE`)

### Selection rules
1. **Budget:**  
   - MICRO_IN_MISSION: 0–1 micro-prompt per user message (only on “rare” events; otherwise UI-only reaction).  
   - MISSION_END: fixed 6 blocks max (Header, Score, Top+Bottom message, Gate summary, Mood timeline, Tips).  
   - STATS_PAGE: fixed sections; each section has a max prompt budget (e.g., 2–4).
2. **Category mix:** per surface, always try to include **at least 1 Pattern prompt** + **1 Hook/Gate prompt** when available.
3. **No repeats:** same prompt `promptId` cannot appear twice in the same surface render.
4. **Determinism:** prompts are chosen by stable ordering:
   - primary: highest `strength` / most recent relevance
   - tiebreaker: `promptId` lexical order
5. **Entitlements:** premium-only sections must be replaced by a soft paywall CTA when FREE.

### Output
Server returns `renderModel` containing:
- chosen `promptCards[]` with `promptId`, `tone` (POS/NEG/NEUTRAL), `surface`, `slotCode`
- provenance: `whyShown` (hookId/gateId/patternCode/messageIdx)
- display metadata: `badge`, `bgVariant`, `cta`


### Social Score and Weekly Leaderboard (global, free to view)

**SocialScore (0–100)** is a server-computed composite metric based on the user’s **last 20 PASSED missions** (rolling window).

- Eligibility: user must have **20 passed missions** in history (show progress bar: `passedCount / 20`).
- Computation:
  - For each passed mission, compute a numeric `missionNumericScore` derived from **message grades** (server mapping, deterministic).
  - Aggregate the last 20 missionNumericScore values (e.g., mean), clamp to 0–100 → `socialScore`.
- Weekly tournament:
  - Global leaderboard ranks by `socialScoreWeekly`, computed from **missions within the current tournament week** OR by snapshotting `socialScore` once per day (pick one and lock in code; do NOT mix).
  - Reset cadence: every **7 days** at a fixed UTC boundary (see ENVIRONMENT_CONTRACT).
  - Rewards:
    - #1 “Player of the Week” gets a big reward (coins+gems) + shown to everyone.
    - #2 and #3 get smaller rewards.
    - No other ranks receive rewards in MVP.
- Free/Premium:
  - Leaderboard screen and viewing Top-50 is **FREE**.
  - Premium affects deep insights and analysis, not viewing the global leaderboard.

This section must remain consistent with Mermaid Layer-1/2/3 contracts (enforcement + anti-abuse).

---
## V15 HARDENING (patterns + prompt selection)

### Pattern layer (new abstraction, server-computed)
Patterns are derived aggregates from hooks + gates + mood deltas across a window (mission / category / last-20 sessions):
- **Momentum Killers**: repeated sequences that stall progress (e.g., 3+ low-engagement turns in a row).
- **Attraction Leaks**: behaviors that reduce emotional investment (e.g., apologizing + overexplaining loop).
- **Strength Patterns**: reliably high-performing move types (e.g., playful framing triggers positive hook).
- **Recovery Ability**: how fast user rebounds after a negative hook (measured in turns).

**Rules:**
- Patterns are NEVER decided by the LLM; only computed by deterministic rules.
- LLM may *explain* a pattern via templates, but selection is server-driven.

### Prompt selection: deterministic & quota-aware
For each surface section, server selects prompts using:
1) Eligibility filters (tier, surface, section, mission/category context)
2) Trigger match (hook/gate/pattern IDs)
3) Diversity rule (no duplicate trigger family per page)
4) Cooldown rule (avoid repeating same promptId across last N sessions)

Server returns:
- `promptId`, `polarity`, `surface`, `section`, `renderStyle`, `variables`

Client never chooses prompts.

# SocialGym Screens Spec
**Version:** V5 — RevenueCat — V15 Final Lock  
**Date:** 2025-12-22 (Asia/Jerusalem)

This is a **screen inventory** (what exists, what it contains, and how it differs).
It does **not** change MVP scope; it helps implementation stay consistent.

## 0) Auth + Onboarding

### 0.1 Login
- Inputs: email/username + password
- Actions: login -> fetch session + entitlements -> route to Onboarding (if incomplete) else Practice Hub
- Errors: invalid credentials, network
- Notes: new accounts are FREE by default

### 0.2 Signup
- Inputs: email/username + password + confirm
- Actions: create account -> auto-login -> Onboarding
- Notes: do not collect payment info here

### 0.3 Onboarding (multi-step)
Collect minimal personalization tags (stored server-side):
- goal focus (dating / social / interviews)
- preferred session length / intensity
- language/locale
End: mark onboardingComplete = true

## 1) Main Modes (3 only)

### 1.1 Practice Hub (Mode: PRACTICE_HUB)
- Layout: list of Categories
  - Each category shows title + horizontal scroll missions
  - Mission cards show:
    - locked/available state
    - **completed** state = passed at least once (green template)
- Category completion: when all missions passed at least once:
  - category turns gold (animation)
  - unlock **Category Deep Insights button** (premium only)

Entitlements:
- Free user can start max **2 Practice Hub missions / 24h**
- Premium: unlimited

### 1.2 FreePlay (Mode: FREEPLAY)
- Start a conversation without rewards
- Still gets in-session micro feedback + mission end summary
- No effect on global aggregates

### 1.3 Tinder Swipe (Mode: TINDER_SWIPE)
- Swipe/select character then run a short mission
- Free: max **1 event / 72h**
- Premium: unlimited
- No rewards to global aggregates (NO_REWARDS), but still micro feedback + mission end summary

## 2) Mission Flow Screens

### 2.1 Mission Chat (in-mission)
User sees:
- chat UI with AI persona
- **micro feedback** per user message (fast lane)
- subtle mood indicator (slow lane updates)
Rules:
- do NOT show numeric scores; only tiers/rarities if needed
- server is authoritative for message grading and mood events

### 2.2 Mission End (post-mission summary)
Header:
- **Mission Passed** / **Mission Failed**
- If failed: one-sentence reason (server-selected)
- Show **Mission Score grade** (S+, S, A, B, C)

Sections:
1) Top 1 message + why it was chosen (evidence-linked)
2) Bottom 1 message + why it was chosen (evidence-linked)
3) Gate block: only on failure (hint prompts only, never gate names)
4) Mood timeline graph (dots per user message, tap dot shows message + AI reaction)
5) Tips tab (prompt cards; premium can see more)
6) CTA: View Stats / Next Mission

## 3) Stats & Insights

### 3.1 Stats Home (tab)
Overview tiles:
- XP / coins / gems
- Missions completed
- **Social Score tile** (replaces streak tile)
  - Tap opens Social Score & Weekly Tournament screen

Premium gating:
- Free sees limited metrics and capped insights
- Premium sees advanced metrics + Message Analyzer + Category Deep Insights

### 3.2 Social Score + Weekly Tournament (free to view)
Top:
- Social Score (0–100) + progress bar to eligibility (20 PASSED missions)
- Show both: numeric score and grade tier

Bottom (60% of screen):
- Weekly leaderboard Top 50 (global)
- Social score resets weekly
- Rewards:
  - #1 “Player of the Week” big reward + name highlighted
  - #2-#3 smaller rewards
- Free can view; rewards granted server-side

### 3.3 Category Deep Insights (premium only, category must be gold)
For a single category:
- category grade tier + completion stats (passed / completed count)
- success rate proxy: passed / completed (softer metric)
- 3 best + 3 worst messages in this category + improvement prompts
- Pattern insights + temporal trends (per Insight Architecture Spec)

### 3.4 Message Analyzer (premium only)
- Drag/drop pre-selected messages (already server-analyzed)
- Each message appears because it triggered:
  - hooks, mood change, gate effects, or other configured events
- User only sees details after dropping into analyzer box

## 4) Paywall (soft)
Entry points:
- Trying to open premium-only tabs (Advanced, Analyzer, Category Deep Insights)
- Exceeding free limits (Practice Hub 2/24h, Tinder 1/72h)
Behavior:
- show soft paywall modal
- link to platform subscription purchase flow (RevenueCat / store billing)
- Render paywall UI using RevenueCat **Offering** (pricing/discount copy comes from RC config).
- Include **Restore Purchases** button (RevenueCat restore).
- Include **Manage Subscription** deep link (store manage-subscription page).


## Soft Paywall Modal (cross-cutting)

**Triggered when a FREE user attempts a premium-only action.**

- Shows: value proposition + “Upgrade to Premium” CTA + “Not now” dismiss.
- Must include: the exact reason (e.g., “Deep Insights are Premium”) but must NOT leak internal gate IDs.
- After dismiss: user returns to the originating screen, with action blocked.
- Logging: emit `paywall_shown` event with `reasonCode`.

---
## V15 ADDITIONS (required screens for RevenueCat gating)

### Subscription Paywall Modal (soft paywall)
- Triggered when FREE user hits a PREMIUM-only action.
- Shows: value bullets, price (`$14.99 / month`), “Start Premium”, “Restore Purchases”, “Not now”.
- Calls RevenueCat purchase flow; on success -> poll `/v1/billing/me` until tier=PREMIUM or timeout.

### Manage Subscription Screen
- Shows current tier, expiry (if provided), and a button that opens OS subscription management.
- Must also include “Restore Purchases”.

### Restore Purchases Flow
- Uses RevenueCat restorePurchases().
- Then: refresh by polling `/v1/billing/me` with exponential backoff.

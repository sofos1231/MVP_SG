#!/usr/bin/env bash

BASE="http://localhost:3000"
EMAIL="chunk5_1766622883@example.com"
PASS="password123"

echo "BASE=$BASE"
echo "EMAIL=$EMAIL"

echo
echo "== 4) LOGIN + TOKEN EXTRACT =="
LOGIN_RES="$(curl -sS -X POST "$BASE/v1/auth/login" \
  -H "Content-Type: application/json" \
  -d "{\"email\":\"$EMAIL\",\"password\":\"$PASS\"}")"
echo "LOGIN_RES=$LOGIN_RES"

TOKEN="$(printf '%s' "$LOGIN_RES" | sed -n 's/.*"token":"\([^"]*\)".*/\1/p')"
echo "TOKEN_PREFIX=${TOKEN:0:25}..."

echo
echo "== 5) AUTH /me (expect 200) =="
curl -sS -i "$BASE/v1/auth/me" -H "Authorization: Bearer $TOKEN"
echo

echo
echo "== 6) ENTITLEMENTS (all expect 200) =="
echo "-- GET /v1/entitlements"
curl -sS -i "$BASE/v1/entitlements" -H "Authorization: Bearer $TOKEN"
echo
echo "-- GET /v1/entitlements/status"
curl -sS -i "$BASE/v1/entitlements/status" -H "Authorization: Bearer $TOKEN"
echo
echo "-- POST /v1/entitlements/refresh"
curl -sS -i -X POST "$BASE/v1/entitlements/refresh" -H "Authorization: Bearer $TOKEN"
echo

echo
echo "== 7) BILLING (all expect 200) =="
echo "-- GET /v1/billing/me"
curl -sS -i "$BASE/v1/billing/me" -H "Authorization: Bearer $TOKEN"
echo
echo "-- POST /v1/billing/refresh"
curl -sS -i -X POST "$BASE/v1/billing/refresh" -H "Authorization: Bearer $TOKEN"
echo

echo
echo "== 8) WEBHOOK NEGATIVE (expect 401/403) =="
WEBHOOK_BODY="{\"event\":{\"type\":\"INITIAL_PURCHASE\",\"id\":\"evt_test_1\"},\"app_user_id\":\"$EMAIL\"}"

echo "-- no auth header"
curl -sS -i -X POST "$BASE/v1/billing/revenuecat/webhook" \
  -H "Content-Type: application/json" \
  -d "$WEBHOOK_BODY"
echo

echo "-- wrong bearer token"
curl -sS -i -X POST "$BASE/v1/billing/revenuecat/webhook" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer WRONG" \
  -d "$WEBHOOK_BODY"
echo

echo
echo "== 9) LOGOUT + REVOKE (expect: logout 200, then /me 401 revoked) =="
curl -sS -i -X POST "$BASE/v1/auth/logout" -H "Authorization: Bearer $TOKEN"
echo
curl -sS -i "$BASE/v1/auth/me" -H "Authorization: Bearer $TOKEN"
echo

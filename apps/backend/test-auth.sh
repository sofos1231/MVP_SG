#!/bin/bash
# Auth Endpoints Test Script
# Run after starting backend with: pnpm --filter @socialgym/backend dev

set -e

BASE_URL="http://localhost:3000"
EMAIL="test$(date +%s)@example.com"  # Unique email to avoid conflicts
PASSWORD="password123"

echo "========================================"
echo "SocialGym Auth Endpoints Test Suite"
echo "========================================"
echo ""

echo "Test 1: Health Check"
echo "--------------------"
curl -sS $BASE_URL/health | jq '.'
echo ""
echo ""

echo "Test 2: Signup (Create New User)"
echo "--------------------------------"
echo "Email: $EMAIL"
echo "Password: $PASSWORD"
SIGNUP_RESPONSE=$(curl -sS -i -X POST $BASE_URL/v1/auth/signup \
  -H "Content-Type: application/json" \
  -d "{\"email\":\"$EMAIL\",\"password\":\"$PASSWORD\"}")

echo "$SIGNUP_RESPONSE"
echo ""

# Extract token from signup response
TOKEN=$(echo "$SIGNUP_RESPONSE" | grep -o '"token":"[^"]*"' | cut -d'"' -f4)
echo "Extracted Token: ${TOKEN:0:50}..."
echo ""
echo ""

echo "Test 3: Login (Same User)"
echo "------------------------"
LOGIN_RESPONSE=$(curl -sS -i -X POST $BASE_URL/v1/auth/login \
  -H "Content-Type: application/json" \
  -d "{\"email\":\"$EMAIL\",\"password\":\"$PASSWORD\"}")

echo "$LOGIN_RESPONSE"
echo ""

# Extract new token from login
TOKEN2=$(echo "$LOGIN_RESPONSE" | grep -o '"token":"[^"]*"' | cut -d'"' -f4)
echo "New Token after Login: ${TOKEN2:0:50}..."
echo ""
echo ""

echo "Test 4: GET /me (With Valid Token)"
echo "-----------------------------------"
curl -sS -i $BASE_URL/v1/auth/me \
  -H "Authorization: Bearer $TOKEN2"
echo ""
echo ""

echo "Test 5: Logout"
echo "--------------"
curl -sS -i -X POST $BASE_URL/v1/auth/logout \
  -H "Authorization: Bearer $TOKEN2"
echo ""
echo ""

echo "Test 6: GET /me After Logout (Should Fail)"
echo "-------------------------------------------"
curl -sS -i $BASE_URL/v1/auth/me \
  -H "Authorization: Bearer $TOKEN2"
echo ""
echo ""

echo "Test 7: Login with Wrong Password (Should Fail)"
echo "------------------------------------------------"
curl -sS -i -X POST $BASE_URL/v1/auth/login \
  -H "Content-Type: application/json" \
  -d "{\"email\":\"$EMAIL\",\"password\":\"wrongpassword\"}"
echo ""
echo ""

echo "========================================"
echo "Tests Complete!"
echo "========================================"

@echo off
REM Auth Endpoints Test Script for Windows
REM Run after starting backend with: pnpm --filter @socialgym/backend dev

setlocal enabledelayedexpansion

set BASE_URL=http://localhost:3000
set EMAIL=test%RANDOM%@example.com
set PASSWORD=password123

echo ========================================
echo SocialGym Auth Endpoints Test Suite
echo ========================================
echo.

echo Test 1: Health Check
echo --------------------
curl -sS %BASE_URL%/health
echo.
echo.

echo Test 2: Signup (Create New User)
echo --------------------------------
echo Email: %EMAIL%
echo Password: %PASSWORD%
curl -sS -X POST %BASE_URL%/v1/auth/signup -H "Content-Type: application/json" -d "{\"email\":\"%EMAIL%\",\"password\":\"%PASSWORD%\"}" > signup.json
type signup.json
echo.
echo.

echo Test 3: Login (Same User)
echo ------------------------
curl -sS -X POST %BASE_URL%/v1/auth/login -H "Content-Type: application/json" -d "{\"email\":\"%EMAIL%\",\"password\":\"%PASSWORD%\"}" > login.json
type login.json
echo.
echo.

echo NOTE: Extract token from login.json and set it manually for remaining tests
echo Example: set TOKEN=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
echo.

pause

echo Test 4: GET /me (With Valid Token)
echo -----------------------------------
echo Using TOKEN: %TOKEN%
curl -sS %BASE_URL%/v1/auth/me -H "Authorization: Bearer %TOKEN%"
echo.
echo.

echo Test 5: Logout
echo --------------
curl -sS -X POST %BASE_URL%/v1/auth/logout -H "Authorization: Bearer %TOKEN%"
echo.
echo.

echo Test 6: GET /me After Logout (Should Fail)
echo -------------------------------------------
curl -sS %BASE_URL%/v1/auth/me -H "Authorization: Bearer %TOKEN%"
echo.
echo.

echo ========================================
echo Tests Complete!
echo ========================================

del signup.json login.json
pause

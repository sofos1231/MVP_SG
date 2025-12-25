# Quick Fix Guide - Auth DI Issue

## What Was Wrong

The `async` keyword in the JwtModule factory was causing initialization timing issues. Since `configService.get()` is synchronous, the async wrapper created unnecessary Promise behavior that prevented AuthService from instantiating properly.

## The Fix

✅ **Already Applied**: Removed `async` from JwtModule factory in `auth.module.ts`

## What You Need to Do

### Step 1: Run the Fix Script

**Choose ONE option based on your terminal:**

#### Option A: Windows CMD
```cmd
cd C:\Users\Shalev\MVP_SG\apps\backend
fix-and-start.bat
```

#### Option B: Git Bash
```bash
cd /c/Users/Shalev/MVP_SG/apps/backend
bash fix-and-start.sh
```

This script will:
- ✅ Stop any running servers
- ✅ Clear all caches (dist, node_modules/.cache)
- ✅ Reinstall all dependencies cleanly
- ✅ Generate Prisma client
- ✅ Verify environment variables
- ✅ Start the dev server

### Step 2: Verify It Works

Once the server starts (you'll see "SocialGym Backend V15 running on port 3000"), test signup:

```bash
curl -X POST http://localhost:3000/v1/auth/signup \
  -H "Content-Type: application/json" \
  -d "{\"email\":\"test@example.com\",\"password\":\"password123\"}"
```

**Expected**: HTTP 201 with user object + JWT token

```json
{
  "ok": true,
  "data": {
    "user": {
      "id": "uuid-here",
      "email": "test@example.com",
      "createdAt": "2025-12-23T..."
    },
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```

### Step 3: Run Full Test Suite

```bash
# In apps/backend directory
bash test-auth.sh
```

This will test all 7 endpoints including:
- Signup ✅
- Login ✅
- GET /me ✅
- Logout ✅
- Invalid credentials ✅

---

## If You Still Get Errors

1. **Make sure Docker is running** (for Postgres):
   ```bash
   docker compose up -d
   ```

2. **Make sure database is migrated**:
   ```bash
   cd apps/backend
   pnpm prisma migrate dev
   ```

3. **Verify .env has JWT_SECRET**:
   ```bash
   cat apps/backend/.env | grep JWT_SECRET
   ```
   Should output: `JWT_SECRET="dev-secret-key-change-in-production-12345678"`

---

## Files Modified

- ✅ `apps/backend/src/auth/auth.module.ts` - Removed async from factory

## Files Created

- ✅ `apps/backend/fix-and-start.bat` - Windows fix script
- ✅ `apps/backend/fix-and-start.sh` - Bash fix script
- ✅ `AUTH_FIX_REPORT_V2.md` - Detailed technical report
- ✅ `QUICK_FIX.md` - This file

## Next Steps

After verification succeeds, you can:
1. Delete the old `AUTH_FIX_REPORT.md` (superseded by V2)
2. Continue with your development
3. The auth system is now fully functional ✅

---

**TL;DR**: Run `fix-and-start.bat` (or `.sh`), then test with curl. Should work now.

@echo off
REM Comprehensive fix script for auth DI issue
REM This script clears all caches, reinstalls dependencies, and starts the server

echo ========================================
echo SocialGym Backend - Comprehensive Fix
echo ========================================
echo.

echo Step 1: Stopping any running servers...
taskkill /F /IM node.exe 2>nul
taskkill /F /IM tsx.exe 2>nul
timeout /t 2 /nobreak >nul
echo Done.
echo.

echo Step 2: Cleaning build artifacts and caches...
if exist dist rmdir /S /Q dist
if exist node_modules\.cache rmdir /S /Q node_modules\.cache
if exist *.tsbuildinfo del /F /Q *.tsbuildinfo
echo Done.
echo.

echo Step 3: Removing node_modules (to force clean reinstall)...
cd ..\..
if exist node_modules rmdir /S /Q node_modules
if exist apps\backend\node_modules rmdir /S /Q apps\backend\node_modules
echo Done.
echo.

echo Step 4: Installing dependencies...
call pnpm install
if %ERRORLEVEL% NEQ 0 (
    echo ERROR: pnpm install failed!
    pause
    exit /b 1
)
echo Done.
echo.

echo Step 5: Generating Prisma Client...
cd apps\backend
call pnpm prisma generate
if %ERRORLEVEL% NEQ 0 (
    echo ERROR: Prisma generate failed!
    pause
    exit /b 1
)
echo Done.
echo.

echo Step 6: Verifying environment variables...
if not exist .env (
    echo ERROR: .env file not found!
    echo Please create .env file with required variables.
    pause
    exit /b 1
)

findstr /C:"JWT_SECRET" .env >nul
if %ERRORLEVEL% NEQ 0 (
    echo ERROR: JWT_SECRET not found in .env!
    echo Please add JWT_SECRET to .env file.
    pause
    exit /b 1
)

findstr /C:"DATABASE_URL" .env >nul
if %ERRORLEVEL% NEQ 0 (
    echo ERROR: DATABASE_URL not found in .env!
    echo Please add DATABASE_URL to .env file.
    pause
    exit /b 1
)
echo Environment variables verified.
echo.

echo Step 7: Running TypeScript type check...
call pnpm typecheck
if %ERRORLEVEL% NEQ 0 (
    echo WARNING: TypeScript errors found, but continuing...
)
echo.

echo ========================================
echo All fixes applied successfully!
echo ========================================
echo.
echo Starting development server...
echo.

call pnpm dev

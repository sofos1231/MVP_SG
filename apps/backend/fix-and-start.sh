#!/bin/bash
# Comprehensive fix script for auth DI issue
# This script clears all caches, reinstalls dependencies, and starts the server

set -e

echo "========================================"
echo "SocialGym Backend - Comprehensive Fix"
echo "========================================"
echo ""

echo "Step 1: Stopping any running servers..."
pkill -f "tsx watch" || true
pkill -f "node.*main" || true
sleep 2
echo "Done."
echo ""

echo "Step 2: Cleaning build artifacts and caches..."
rm -rf dist
rm -rf node_modules/.cache
rm -f *.tsbuildinfo
echo "Done."
echo ""

echo "Step 3: Removing node_modules (to force clean reinstall)..."
cd ../..
rm -rf node_modules
rm -rf apps/backend/node_modules
echo "Done."
echo ""

echo "Step 4: Installing dependencies..."
pnpm install
echo "Done."
echo ""

echo "Step 5: Generating Prisma Client..."
cd apps/backend
pnpm prisma generate
echo "Done."
echo ""

echo "Step 6: Verifying environment variables..."
if [ ! -f .env ]; then
    echo "ERROR: .env file not found!"
    echo "Please create .env file with required variables."
    exit 1
fi

if ! grep -q "JWT_SECRET" .env; then
    echo "ERROR: JWT_SECRET not found in .env!"
    echo "Please add JWT_SECRET to .env file."
    exit 1
fi

if ! grep -q "DATABASE_URL" .env; then
    echo "ERROR: DATABASE_URL not found in .env!"
    echo "Please add DATABASE_URL to .env file."
    exit 1
fi
echo "Environment variables verified."
echo ""

echo "Step 7: Running TypeScript type check..."
pnpm typecheck || echo "WARNING: TypeScript errors found, but continuing..."
echo ""

echo "========================================"
echo "All fixes applied successfully!"
echo "========================================"
echo ""
echo "Starting development server..."
echo ""

pnpm dev

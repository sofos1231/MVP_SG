-- AlterTable
ALTER TABLE "users" ADD COLUMN     "entitlementTier" TEXT NOT NULL DEFAULT 'FREE',
ADD COLUMN     "premiumUntilUtc" TIMESTAMP(3);

-- CreateTable
CREATE TABLE "user_entitlement_events" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "rcEventId" TEXT NOT NULL,
    "rcEventType" TEXT NOT NULL,
    "appUserId" TEXT NOT NULL,
    "productId" TEXT,
    "entitlement" TEXT NOT NULL,
    "expiresAtUtc" TIMESTAMP(3),
    "receivedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "user_entitlement_events_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "user_entitlement_events_rcEventId_key" ON "user_entitlement_events"("rcEventId");

-- CreateIndex
CREATE INDEX "user_entitlement_events_userId_idx" ON "user_entitlement_events"("userId");

-- CreateIndex
CREATE INDEX "user_entitlement_events_rcEventId_idx" ON "user_entitlement_events"("rcEventId");

-- AddForeignKey
ALTER TABLE "user_entitlement_events" ADD CONSTRAINT "user_entitlement_events_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

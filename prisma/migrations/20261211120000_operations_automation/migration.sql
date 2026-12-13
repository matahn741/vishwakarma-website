ALTER TABLE "Product" ADD COLUMN "lowStockThreshold" INTEGER NOT NULL DEFAULT 5;
ALTER TABLE "Order" ADD COLUMN "deliveredAt" TIMESTAMP(3), ADD COLUMN "reviewRequestedAt" TIMESTAMP(3);

CREATE TABLE "PendingSilverRate" (
  "id" TEXT NOT NULL,
  "purity" TEXT NOT NULL,
  "ratePerGram" DECIMAL(10,2) NOT NULL,
  "source" TEXT NOT NULL,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "appliedAt" TIMESTAMP(3),
  "silverRateId" TEXT,
  CONSTRAINT "PendingSilverRate_pkey" PRIMARY KEY ("id")
);
CREATE INDEX "PendingSilverRate_purity_createdAt_idx" ON "PendingSilverRate"("purity","createdAt");
CREATE INDEX "PendingSilverRate_appliedAt_createdAt_idx" ON "PendingSilverRate"("appliedAt","createdAt");
ALTER TABLE "PendingSilverRate" ADD CONSTRAINT "PendingSilverRate_silverRateId_fkey" FOREIGN KEY ("silverRateId") REFERENCES "SilverRate"("id") ON DELETE SET NULL ON UPDATE CASCADE;

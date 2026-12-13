ALTER TABLE "Order"
  ADD COLUMN "courierName" TEXT,
  ADD COLUMN "awbNumber" TEXT,
  ADD COLUMN "trackingUrl" TEXT,
  ADD COLUMN "expectedDelivery" TIMESTAMP(3),
  ADD COLUMN "shiprocketOrderId" TEXT,
  ADD COLUMN "shiprocketShipmentId" TEXT,
  ADD COLUMN "shippingLabelUrl" TEXT;
CREATE TABLE "Banner" (
  "id" TEXT NOT NULL, "title" TEXT NOT NULL, "imageUrl" TEXT NOT NULL, "targetUrl" TEXT,
  "active" BOOLEAN NOT NULL DEFAULT true, "position" INTEGER NOT NULL DEFAULT 0,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP, "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "Banner_pkey" PRIMARY KEY ("id")
);
CREATE TABLE "ServiceablePin" (
  "id" TEXT NOT NULL, "pinCode" TEXT NOT NULL, "active" BOOLEAN NOT NULL DEFAULT true,
  "note" TEXT, "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "ServiceablePin_pkey" PRIMARY KEY ("id")
);
CREATE TABLE "StoreSetting" (
  "key" TEXT NOT NULL, "value" JSONB NOT NULL, "updatedBy" TEXT,
  "updatedAt" TIMESTAMP(3) NOT NULL, CONSTRAINT "StoreSetting_pkey" PRIMARY KEY ("key")
);
CREATE TABLE "AuditLog" (
  "id" TEXT NOT NULL, "actorId" TEXT NOT NULL, "action" TEXT NOT NULL, "entity" TEXT NOT NULL,
  "entityId" TEXT, "payload" JSONB, "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "AuditLog_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX "ServiceablePin_pinCode_key" ON "ServiceablePin"("pinCode");
CREATE INDEX "AuditLog_actorId_createdAt_idx" ON "AuditLog"("actorId", "createdAt");
CREATE INDEX "AuditLog_entity_entityId_idx" ON "AuditLog"("entity", "entityId");

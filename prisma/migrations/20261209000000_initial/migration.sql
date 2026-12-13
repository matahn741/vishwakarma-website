CREATE TYPE "Role" AS ENUM ('CUSTOMER', 'SUPER_ADMIN', 'MANAGER', 'STAFF');
CREATE TYPE "PaymentStatus" AS ENUM ('PENDING', 'PAID', 'FAILED', 'REFUNDED', 'EXPIRED');
CREATE TYPE "OrderStatus" AS ENUM ('PENDING_PAYMENT', 'PAYMENT_CONFIRMED', 'PROCESSING', 'QUALITY_CHECK', 'PACKED', 'SHIPPED', 'OUT_FOR_DELIVERY', 'DELIVERED', 'CANCELLED', 'EXPIRED');
CREATE TYPE "PaymentMethod" AS ENUM ('RAZORPAY', 'BANK_TRANSFER');
CREATE TYPE "MakingType" AS ENUM ('PER_GRAM', 'FIXED', 'PERCENTAGE');
CREATE TABLE "User" (
 "id" TEXT NOT NULL, "email" TEXT NOT NULL, "name" TEXT, "phone" TEXT, "passwordHash" TEXT,
 "role" "Role" NOT NULL DEFAULT 'CUSTOMER', "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
 CONSTRAINT "User_pkey" PRIMARY KEY ("id")
);
CREATE TABLE "SilverRate" (
 "id" TEXT NOT NULL, "purity" TEXT NOT NULL, "ratePerGram" DECIMAL(10,2) NOT NULL,
 "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP, "updatedBy" TEXT,
 CONSTRAINT "SilverRate_pkey" PRIMARY KEY ("id")
);
CREATE TABLE "Product" (
 "id" TEXT NOT NULL, "name" TEXT NOT NULL, "slug" TEXT NOT NULL, "category" TEXT NOT NULL,
 "description" TEXT NOT NULL, "purity" TEXT NOT NULL, "grossWeight" DECIMAL(8,3) NOT NULL,
 "netWeight" DECIMAL(8,3) NOT NULL, "stoneWeight" DECIMAL(8,3), "makingType" "MakingType" NOT NULL,
 "makingValue" DECIMAL(10,2) NOT NULL, "stoneCharges" DECIMAL(65,30) NOT NULL DEFAULT 0,
 "hallmarkNumber" TEXT, "stock" INTEGER NOT NULL DEFAULT 0, "sku" TEXT NOT NULL,
 "sizes" TEXT[] NOT NULL, "images" TEXT[] NOT NULL, "active" BOOLEAN NOT NULL DEFAULT true,
 "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP, CONSTRAINT "Product_pkey" PRIMARY KEY ("id")
);
CREATE TABLE "Address" (
 "id" TEXT NOT NULL, "userId" TEXT NOT NULL, "fullName" TEXT NOT NULL, "phone" TEXT NOT NULL,
 "email" TEXT NOT NULL, "house" TEXT NOT NULL, "street" TEXT NOT NULL, "landmark" TEXT,
 "city" TEXT NOT NULL, "state" TEXT NOT NULL, "pinCode" TEXT NOT NULL, "type" TEXT NOT NULL,
 "isDefault" BOOLEAN NOT NULL DEFAULT false, CONSTRAINT "Address_pkey" PRIMARY KEY ("id")
);
CREATE TABLE "Order" (
 "id" TEXT NOT NULL, "orderNumber" TEXT NOT NULL, "userId" TEXT, "status" "OrderStatus" NOT NULL DEFAULT 'PENDING_PAYMENT',
 "paymentStatus" "PaymentStatus" NOT NULL DEFAULT 'PENDING', "paymentMethod" "PaymentMethod" NOT NULL,
 "subtotal" DECIMAL(12,2) NOT NULL, "silverWeight" DECIMAL(10,3) NOT NULL, "address" JSONB NOT NULL,
 "rateSnapshot" JSONB NOT NULL, "smsConsent" BOOLEAN NOT NULL DEFAULT false, "termsAcceptedAt" TIMESTAMP(3) NOT NULL,
 "expiresAt" TIMESTAMP(3) NOT NULL, "stockReleasedAt" TIMESTAMP(3), "razorpayOrderId" TEXT,
 "razorpayPaymentId" TEXT, "webhookEventId" TEXT, "paymentConfirmedBy" TEXT, "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
 CONSTRAINT "Order_pkey" PRIMARY KEY ("id")
);
CREATE TABLE "OrderItem" (
 "id" TEXT NOT NULL, "orderId" TEXT NOT NULL, "productId" TEXT NOT NULL, "name" TEXT NOT NULL,
 "purity" TEXT NOT NULL, "weight" DECIMAL(8,3) NOT NULL, "rate" DECIMAL(10,2) NOT NULL,
 "silverValue" DECIMAL(12,2) NOT NULL, "makingCharges" DECIMAL(12,2) NOT NULL,
 "stoneCharges" DECIMAL(65,30) NOT NULL DEFAULT 0, "finalPrice" DECIMAL(12,2) NOT NULL,
 "quantity" INTEGER NOT NULL DEFAULT 1, CONSTRAINT "OrderItem_pkey" PRIMARY KEY ("id")
);
CREATE TABLE "Coupon" (
 "id" TEXT NOT NULL, "code" TEXT NOT NULL, "discountType" TEXT NOT NULL,
 "discountValue" DECIMAL(8,2) NOT NULL, "active" BOOLEAN NOT NULL DEFAULT true, "expiresAt" TIMESTAMP(3),
 CONSTRAINT "Coupon_pkey" PRIMARY KEY ("id")
);
CREATE TABLE "RateLimitBucket" (
 "key" TEXT NOT NULL, "count" INTEGER NOT NULL DEFAULT 0, "resetAt" TIMESTAMP(3) NOT NULL,
 CONSTRAINT "RateLimitBucket_pkey" PRIMARY KEY ("key")
);
CREATE UNIQUE INDEX "User_email_key" ON "User"("email");
CREATE UNIQUE INDEX "Product_slug_key" ON "Product"("slug");
CREATE UNIQUE INDEX "Product_sku_key" ON "Product"("sku");
CREATE UNIQUE INDEX "Order_orderNumber_key" ON "Order"("orderNumber");
CREATE UNIQUE INDEX "Order_razorpayOrderId_key" ON "Order"("razorpayOrderId");
CREATE UNIQUE INDEX "Order_webhookEventId_key" ON "Order"("webhookEventId");
CREATE UNIQUE INDEX "Coupon_code_key" ON "Coupon"("code");
ALTER TABLE "Address" ADD CONSTRAINT "Address_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "Order" ADD CONSTRAINT "Order_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "OrderItem" ADD CONSTRAINT "OrderItem_orderId_fkey" FOREIGN KEY ("orderId") REFERENCES "Order"("id") ON DELETE RESTRICT ON UPDATE CASCADE;


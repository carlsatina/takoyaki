-- CreateTable
CREATE TABLE "user_info" (
    "id" SERIAL NOT NULL,
    "facebook_id" TEXT,
    "google_id" TEXT,
    "full_name" TEXT,
    "email" TEXT,
    "password" TEXT,
    "is_admin" BOOLEAN NOT NULL DEFAULT false,

    CONSTRAINT "user_info_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "products" (
    "product_id" SERIAL NOT NULL,
    "user_id" INTEGER NOT NULL,
    "product_name" TEXT,
    "category" TEXT NOT NULL,
    "cost" INTEGER NOT NULL,
    "sell_price" INTEGER NOT NULL,
    "quantity" INTEGER NOT NULL DEFAULT 0,
    "short_description" TEXT,
    "image" TEXT,
    "is_stock_low" BOOLEAN NOT NULL DEFAULT false,
    "sales_id" INTEGER,

    CONSTRAINT "products_pkey" PRIMARY KEY ("product_id")
);

-- CreateTable
CREATE TABLE "sales" (
    "sales_id" SERIAL NOT NULL,
    "user_id" INTEGER NOT NULL,
    "quantity" INTEGER NOT NULL,
    "notes" TEXT,
    "total_amount" INTEGER NOT NULL,
    "payment_mode" TEXT NOT NULL,
    "sales_date" TIMESTAMP(3),

    CONSTRAINT "sales_pkey" PRIMARY KEY ("sales_id")
);

-- CreateTable
CREATE TABLE "expense" (
    "expense_id" SERIAL NOT NULL,
    "expense_desc" TEXT,
    "user_id" INTEGER NOT NULL,
    "quantity" INTEGER NOT NULL,
    "cost" INTEGER NOT NULL,
    "total_amount" INTEGER NOT NULL,
    "expense_date" TIMESTAMP(3),

    CONSTRAINT "expense_pkey" PRIMARY KEY ("expense_id")
);

-- CreateTable
CREATE TABLE "suppliers" (
    "supplier_id" SERIAL NOT NULL,
    "user_id" INTEGER NOT NULL,
    "supplier_name" TEXT NOT NULL,
    "supplier_address" TEXT NOT NULL,
    "supplier_email" TEXT NOT NULL,
    "supplier_contact_numbers" TEXT[],
    "website" TEXT,

    CONSTRAINT "suppliers_pkey" PRIMARY KEY ("supplier_id")
);

-- CreateTable
CREATE TABLE "purchases" (
    "purchase_id" SERIAL NOT NULL,
    "supplier_id" INTEGER NOT NULL,
    "user_id" INTEGER NOT NULL,
    "quantity" INTEGER NOT NULL,
    "cost" INTEGER NOT NULL,
    "total_amount" INTEGER NOT NULL,
    "purchase_date" TIMESTAMP(3),

    CONSTRAINT "purchases_pkey" PRIMARY KEY ("purchase_id")
);

-- CreateTable
CREATE TABLE "inventory" (
    "inventory_id" SERIAL NOT NULL,
    "particulars" TEXT NOT NULL,
    "user_id" INTEGER NOT NULL,
    "opening_inv" INTEGER NOT NULL,
    "unit" TEXT NOT NULL,
    "delivered" INTEGER NOT NULL,
    "total" INTEGER NOT NULL,
    "ending_inv" INTEGER NOT NULL,
    "total_used" INTEGER NOT NULL,

    CONSTRAINT "inventory_pkey" PRIMARY KEY ("inventory_id")
);

-- CreateIndex
CREATE UNIQUE INDEX "user_info_facebook_id_key" ON "user_info"("facebook_id");

-- CreateIndex
CREATE UNIQUE INDEX "user_info_google_id_key" ON "user_info"("google_id");

-- CreateIndex
CREATE UNIQUE INDEX "user_info_email_key" ON "user_info"("email");

-- AddForeignKey
ALTER TABLE "products" ADD CONSTRAINT "products_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "user_info"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "products" ADD CONSTRAINT "products_sales_id_fkey" FOREIGN KEY ("sales_id") REFERENCES "sales"("sales_id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "sales" ADD CONSTRAINT "sales_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "user_info"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "expense" ADD CONSTRAINT "expense_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "user_info"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "suppliers" ADD CONSTRAINT "suppliers_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "user_info"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "purchases" ADD CONSTRAINT "purchases_supplier_id_fkey" FOREIGN KEY ("supplier_id") REFERENCES "suppliers"("supplier_id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "purchases" ADD CONSTRAINT "purchases_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "user_info"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "inventory" ADD CONSTRAINT "inventory_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "user_info"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

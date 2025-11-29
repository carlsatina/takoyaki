/*
  Warnings:

  - You are about to drop the column `staff_cash_on_hand` on the `daily_sales` table. All the data in the column will be lost.
  - You are about to drop the column `staff_gcash` on the `daily_sales` table. All the data in the column will be lost.
  - You are about to drop the column `staff_id` on the `daily_sales` table. All the data in the column will be lost.

*/
-- DropForeignKey
ALTER TABLE "daily_sales" DROP CONSTRAINT "daily_sales_staff_id_fkey";

-- AlterTable
ALTER TABLE "daily_sales" DROP COLUMN "staff_cash_on_hand",
DROP COLUMN "staff_gcash",
DROP COLUMN "staff_id";

-- CreateTable
CREATE TABLE "daily_sales_staff_cash" (
    "id" SERIAL NOT NULL,
    "daily_sales_id" INTEGER NOT NULL,
    "staff_id" INTEGER NOT NULL,
    "cash_on_hand" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "gcash" DOUBLE PRECISION NOT NULL DEFAULT 0,

    CONSTRAINT "daily_sales_staff_cash_pkey" PRIMARY KEY ("id")
);

-- AddForeignKey
ALTER TABLE "daily_sales_staff_cash" ADD CONSTRAINT "daily_sales_staff_cash_daily_sales_id_fkey" FOREIGN KEY ("daily_sales_id") REFERENCES "daily_sales"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "daily_sales_staff_cash" ADD CONSTRAINT "daily_sales_staff_cash_staff_id_fkey" FOREIGN KEY ("staff_id") REFERENCES "user_info"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

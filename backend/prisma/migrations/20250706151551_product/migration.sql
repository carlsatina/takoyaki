/*
  Warnings:

  - You are about to drop the column `packagingId` on the `product` table. All the data in the column will be lost.

*/
-- DropForeignKey
ALTER TABLE "product" DROP CONSTRAINT "product_packagingId_fkey";

-- AlterTable
ALTER TABLE "product" DROP COLUMN "packagingId";

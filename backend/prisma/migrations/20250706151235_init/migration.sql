/*
  Warnings:

  - You are about to drop the column `packaging_id` on the `product` table. All the data in the column will be lost.

*/
-- DropForeignKey
ALTER TABLE "product" DROP CONSTRAINT "product_packaging_id_fkey";

-- DropIndex
DROP INDEX "product_packaging_id_key";

-- AlterTable
ALTER TABLE "product" DROP COLUMN "packaging_id",
ADD COLUMN     "packagingId" INTEGER;

-- CreateTable
CREATE TABLE "product_packaging" (
    "product_id" INTEGER NOT NULL,
    "packaging_id" INTEGER NOT NULL,

    CONSTRAINT "product_packaging_pkey" PRIMARY KEY ("product_id","packaging_id")
);

-- AddForeignKey
ALTER TABLE "product" ADD CONSTRAINT "product_packagingId_fkey" FOREIGN KEY ("packagingId") REFERENCES "packaging"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "product_packaging" ADD CONSTRAINT "product_packaging_product_id_fkey" FOREIGN KEY ("product_id") REFERENCES "product"("product_id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "product_packaging" ADD CONSTRAINT "product_packaging_packaging_id_fkey" FOREIGN KEY ("packaging_id") REFERENCES "packaging"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

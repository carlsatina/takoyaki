/*
  Warnings:

  - The primary key for the `inventory` table will be changed. If it partially fails, the table could be left without primary key constraint.
  - You are about to drop the column `delivered` on the `inventory` table. All the data in the column will be lost.
  - You are about to drop the column `ending_inv` on the `inventory` table. All the data in the column will be lost.
  - You are about to drop the column `inventory_id` on the `inventory` table. All the data in the column will be lost.
  - You are about to drop the column `opening_inv` on the `inventory` table. All the data in the column will be lost.
  - You are about to drop the column `particulars` on the `inventory` table. All the data in the column will be lost.
  - You are about to drop the column `total` on the `inventory` table. All the data in the column will be lost.
  - You are about to drop the column `total_used` on the `inventory` table. All the data in the column will be lost.
  - You are about to drop the column `unit` on the `inventory` table. All the data in the column will be lost.
  - You are about to drop the column `user_id` on the `inventory` table. All the data in the column will be lost.
  - You are about to drop the column `is_stock_low` on the `product` table. All the data in the column will be lost.
  - You are about to drop the column `quantity` on the `product` table. All the data in the column will be lost.
  - A unique constraint covering the columns `[ingredient_id]` on the table `inventory` will be added. If there are existing duplicate values, this will fail.
  - A unique constraint covering the columns `[recipe_id]` on the table `product` will be added. If there are existing duplicate values, this will fail.
  - Added the required column `current_stock` to the `inventory` table without a default value. This is not possible if the table is not empty.
  - Added the required column `name` to the `inventory` table without a default value. This is not possible if the table is not empty.
  - Added the required column `type` to the `inventory` table without a default value. This is not possible if the table is not empty.
  - Added the required column `updated_at` to the `inventory` table without a default value. This is not possible if the table is not empty.

*/
-- DropForeignKey
ALTER TABLE "inventory" DROP CONSTRAINT "inventory_user_id_fkey";

-- AlterTable
ALTER TABLE "inventory" DROP CONSTRAINT "inventory_pkey",
DROP COLUMN "delivered",
DROP COLUMN "ending_inv",
DROP COLUMN "inventory_id",
DROP COLUMN "opening_inv",
DROP COLUMN "particulars",
DROP COLUMN "total",
DROP COLUMN "total_used",
DROP COLUMN "unit",
DROP COLUMN "user_id",
ADD COLUMN     "current_stock" DOUBLE PRECISION NOT NULL,
ADD COLUMN     "id" SERIAL NOT NULL,
ADD COLUMN     "ingredient_id" INTEGER,
ADD COLUMN     "name" TEXT NOT NULL,
ADD COLUMN     "type" TEXT NOT NULL,
ADD COLUMN     "updated_at" TIMESTAMP(3) NOT NULL,
ADD CONSTRAINT "inventory_pkey" PRIMARY KEY ("id");

-- AlterTable
ALTER TABLE "product" DROP COLUMN "is_stock_low",
DROP COLUMN "quantity",
ADD COLUMN     "recipe_id" INTEGER;

-- CreateTable
CREATE TABLE "recipe" (
    "id" SERIAL NOT NULL,
    "name" TEXT NOT NULL,

    CONSTRAINT "recipe_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ingredient" (
    "id" SERIAL NOT NULL,
    "name" TEXT NOT NULL,
    "unit" TEXT NOT NULL,

    CONSTRAINT "ingredient_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "receiptItem" (
    "id" SERIAL NOT NULL,
    "recipe_id" INTEGER NOT NULL,
    "ingredient_id" INTEGER NOT NULL,
    "quantity" DOUBLE PRECISION NOT NULL,

    CONSTRAINT "receiptItem_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "productMaterial" (
    "id" SERIAL NOT NULL,
    "product_id" INTEGER NOT NULL,
    "inventory_id" INTEGER NOT NULL,
    "quantity" DOUBLE PRECISION NOT NULL,

    CONSTRAINT "productMaterial_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "inventory_ingredient_id_key" ON "inventory"("ingredient_id");

-- CreateIndex
CREATE UNIQUE INDEX "product_recipe_id_key" ON "product"("recipe_id");

-- AddForeignKey
ALTER TABLE "product" ADD CONSTRAINT "product_recipe_id_fkey" FOREIGN KEY ("recipe_id") REFERENCES "recipe"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "receiptItem" ADD CONSTRAINT "receiptItem_recipe_id_fkey" FOREIGN KEY ("recipe_id") REFERENCES "recipe"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "receiptItem" ADD CONSTRAINT "receiptItem_ingredient_id_fkey" FOREIGN KEY ("ingredient_id") REFERENCES "ingredient"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "inventory" ADD CONSTRAINT "inventory_ingredient_id_fkey" FOREIGN KEY ("ingredient_id") REFERENCES "ingredient"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "productMaterial" ADD CONSTRAINT "productMaterial_product_id_fkey" FOREIGN KEY ("product_id") REFERENCES "product"("product_id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "productMaterial" ADD CONSTRAINT "productMaterial_inventory_id_fkey" FOREIGN KEY ("inventory_id") REFERENCES "inventory"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- CreateTable
CREATE TABLE "settings" (
    "id" SERIAL NOT NULL,
    "daily_sales_goal" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "monthly_sales_goal" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "settings_pkey" PRIMARY KEY ("id")
);

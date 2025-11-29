-- CreateTable
CREATE TABLE "daily_sales" (
    "id" SERIAL NOT NULL,
    "record_date" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "staff_id" INTEGER NOT NULL,
    "staff_cash_on_hand" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "staff_gcash" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "expense" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "total_cash_on_hand" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "total_gcash" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "total_sales" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "senior_discount" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "pos_cash_on_hand" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "actual_cash_on_hand" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "cash_goal" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "cash_needed_for_goal" DOUBLE PRECISION NOT NULL DEFAULT 0,

    CONSTRAINT "daily_sales_pkey" PRIMARY KEY ("id")
);

-- AddForeignKey
ALTER TABLE "daily_sales" ADD CONSTRAINT "daily_sales_staff_id_fkey" FOREIGN KEY ("staff_id") REFERENCES "user_info"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

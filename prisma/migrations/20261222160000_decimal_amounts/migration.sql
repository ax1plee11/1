

-- Store monetary values with exact two-decimal precision.
ALTER TABLE "transactions"
ALTER COLUMN "amount"
TYPE NUMERIC(18, 2)
USING ROUND("amount"::numeric, 2);

-- Use the database clock when a transaction timestamp is omitted.
ALTER TABLE "transactions"
ALTER COLUMN "created_at"
SET DEFAULT CURRENT_TIMESTAMP;

-- Reject zero and negative transaction amounts.
ALTER TABLE "transactions"
ADD CONSTRAINT "transactions_amount_positive"
CHECK ("amount" > 0);

-- Indexes for account history and parent transaction lookups.
CREATE INDEX "transactions_account_from_created_at_idx"
ON "transactions" ("account_from", "created_at");

CREATE INDEX "transactions_account_to_created_at_idx"
ON "transactions" ("account_to", "created_at");

CREATE INDEX "transactions_parent_id_idx"
ON "transactions" ("parent_id");

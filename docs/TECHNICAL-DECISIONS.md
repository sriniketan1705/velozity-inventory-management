# Technical decisions

- **MongoDB + Prisma:** MongoDB stores the inventory domain as related collections with ObjectId references. Decimal128 fields preserve monetary precision. A replica set is enabled because order, purchase and stock workflows require multi-document transactions.
- **Soft deactivation:** products are not hard-deleted. Order items snapshot product name, SKU and unit price, so historical transactions remain readable.
- **Stock ownership:** only backend business logic changes stock. The browser never submits an authoritative stock total during order creation.
- **Atomic stock guard:** order and stock-out paths use a conditional database update (`stock >= requested quantity`) with an atomic decrement. A competing request cannot drive stock below zero.
- **Idempotency:** client-generated unique keys are persisted on orders. A retry with the same key resolves to the existing order.
- **One-time state transitions:** purchase receipt and order status transitions use conditional updates against the expected prior status. State change, stock effects and audit writes are kept in the same database transaction.
- **AI isolation:** the AI key is read only by the backend. The model receives a compact snapshot of actual records and is instructed not to invent missing data. The assistant route has no write operations.
- **Fallback:** when the provider key is absent, times out or fails, deterministic local analysis is returned. Core CRUD and order workflows do not depend on AI availability.
- **Scope:** one warehouse and no payments, tax invoices, barcode/RFID, advanced accounting or autonomous stock mutations, matching the assessment boundaries.

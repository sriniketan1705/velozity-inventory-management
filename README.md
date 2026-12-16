# Velozity Inventory — AI-Powered Inventory & Order Management

A full-stack inventory and order management application built for the Velozity Global Solutions assessment.

## Stack
- Frontend: React, TypeScript, Vite, React Router, Recharts, Lucide
- Backend: Node.js, Express, TypeScript, Prisma ORM
- Database: MongoDB 7 (replica set for multi-document transactions)
- Security: JWT authentication, bcrypt password hashing, role-based authorization, Helmet, Zod validation
- AI: OpenAI Responses API (optional; core app works without an AI key)

## Features
- Admin/Staff login and role-based API access
- Live dashboard KPIs, sales range summary, recent orders, low-stock list, top sellers
- Product CRUD, SKU uniqueness, search/filter, deactivate (historical order snapshots preserved)
- Stock-in, stock-out, adjustments and auditable stock movement history
- Supplier CRUD and purchase orders (Draft / Received / Cancelled)
- Customer orders with multiple items, totals, status history, stock deduction/restoration
- Idempotent order creation and guarded stock updates inside database transactions
- AI inventory assistant grounded in current database records, with graceful fallback when provider is unavailable
- Docker Compose MongoDB replica set, seed users/data, health endpoint, API documentation and deployment notes

## Quick start
Requirements: Node.js 20+, npm, Docker Desktop.

1. Copy environment file:
   ```bash
   cp backend/.env.example backend/.env
   ```
2. Start MongoDB:
   ```bash
   docker compose up -d db
   ```
3. Install and prepare backend:
   ```bash
   cd backend
   npm install
   npx prisma generate
   npx prisma db push
   npm run seed
   npm run dev
   ```
   API: http://localhost:4000/api and health: http://localhost:4000/health
4. In another terminal:
   ```bash
   cd frontend
   npm install
   cp .env.example .env
   npm run dev
   ```
   Web: http://localhost:5173

### Demo accounts
- Admin: `admin@velozity.demo` / `Admin@123`
- Staff: `staff@velozity.demo` / `Staff@123`

Change all demo credentials and JWT secrets before deployment. Seed is intended for local/demo setup.

## Environment
Backend variables are documented in `backend/.env.example`. The MongoDB connection string must point to a replica set because order and purchase workflows use multi-document transactions. The included Docker Compose file initializes a single-node `rs0` replica set automatically. Set `OPENAI_API_KEY` and optionally `OPENAI_MODEL` to enable AI answers. Never expose the AI key in the frontend. Without it, the assistant returns a transparent database-grounded local analysis.

Frontend `VITE_API_URL` defaults to `http://localhost:4000/api`.

## Core business rules and assessment scenarios
1. **Concurrent last-item orders:** each stock decrement is an atomic `updateMany` guarded by `stock >= requestedQuantity`, inside a Prisma transaction. A failed guard aborts the transaction; stock cannot go negative.
2. **Duplicate order submission:** clients send an `Idempotency-Key`; it is stored as a unique key. Repeated submissions return the original order rather than deducting stock again.
3. **Order cancellation:** stock is restored only on the first transition from a stock-deducted state to Cancelled. The status transition and restoration share one transaction.
4. **Purchase received twice:** only Draft purchase orders can transition to Received; status check and stock increments run in one transaction. Subsequent requests are rejected without changing stock.
5. **Deactivated products:** products are soft-deactivated (`active=false`). Order items store product name, SKU and unit price snapshots, preserving history.
6. **AI unavailable:** AI is optional and isolated behind the backend route. All inventory, order, supplier and dashboard functionality remains available.
7. **No sales history:** reports return empty/zero values and the AI context explicitly says there is insufficient sales history; no trend is fabricated.

## API overview
- `POST /api/auth/login`, `GET /api/auth/me`
- `GET|POST|PATCH|DELETE /api/products`
- `GET|POST /api/inventory/movements`, `GET /api/inventory/low-stock`
- `GET|POST|PATCH /api/suppliers`
- `GET|POST /api/purchases`, `POST /api/purchases/:id/receive`, `POST /api/purchases/:id/cancel`
- `GET|POST /api/orders`, `GET /api/orders/:id`, `POST /api/orders/:id/status`
- `GET /api/dashboard?from=YYYY-MM-DD&to=YYYY-MM-DD`
- `POST /api/ai/ask`

All protected routes require `Authorization: Bearer <token>`. Admin-only operations are enforced server-side. See route source for request shapes.

## Database design
- `User` has a role (ADMIN/STAFF).
- `Product` has unique SKU, category, cost/selling prices, stock, minimum threshold and active flag.
- `Supplier` owns `PurchaseOrder`; each purchase has `PurchaseItem` rows linked to products.
- `CustomerOrder` owns `OrderItem` rows and `OrderStatusHistory`; item snapshots preserve historical details.
- `StockMovement` is an append-only audit trail linked to a product and optional user.
- Monetary values use MongoDB Decimal128. Stock-changing operations use MongoDB replica-set transactions and guarded updates.

## Production deployment
1. Provision MongoDB Atlas or a managed MongoDB replica set.
2. Deploy `backend` as a Node service; set `DATABASE_URL`, `JWT_SECRET`, `CLIENT_ORIGIN`, and optional AI key. Run `npx prisma db push` as the release command and `npm run seed` only if you intentionally need demo data.
3. Deploy `frontend` to Vercel/Netlify; set `VITE_API_URL` to the deployed API `/api` URL.
4. Configure HTTPS, restrictive CORS origin, strong unique secrets, database backups and monitoring.
5. Push source to GitHub and provide repository, web URL and API URL in submission.

## Scripts
Backend: `npm run dev`, `npm run build`, `npm start`, `npm run seed`, `npm run prisma:studio`.
Frontend: `npm run dev`, `npm run build`, `npm run preview`.

## Assumptions and limitations
- One business location/warehouse; multi-warehouse is outside the assessment scope.
- No payment gateway, tax invoicing or supplier payment workflow.
- Staff can view/create operational records; product/supplier/purchase administration and user administration are restricted as coded.
- AI output is advisory only and cannot mutate inventory or orders.
- This source bundle is configured for local execution; cloud URLs and credentials must be supplied by the candidate after deployment.

## AI tool usage note (customize honestly before submission)
AI assistance was used to scaffold and review portions of the application. The candidate should personally run the project, inspect the implementation, test the edge cases, and be prepared to explain the transaction, authorization and AI flows during the technical discussion.

# Velozity assessment — implementation checklist

| Assessment requirement | Implementation |
|---|---|
| Login/logout, Admin and Staff roles | JWT login, bcrypt hashes, protected routes and role middleware |
| Product create/view/edit/deactivate | `/api/products`; unique SKU; active flag; search by name/SKU/category |
| Stock-in, stock-out, adjustments | `/api/inventory/movements`; backend stock logic and movement audit records |
| Low-stock identification | Product `stock <= minStock`, shown on dashboard and AI context |
| Supplier details | Supplier create/list/edit; deletion blocked when purchase history exists |
| Purchase orders | Draft/Received/Cancelled; receipt is a one-time conditional state transition |
| Customer orders | Multiple items, server-side totals, stock check/decrement, status history |
| Duplicate order protection | Unique idempotency key; repeated key returns original order |
| Cancellation restoration | Conditional status transition and stock restoration in same transaction |
| Dashboard | Database-backed active product count, units, cost valuation, order count, low-stock, period revenue, top sellers |
| AI assistant | Backend-only OpenAI integration; current DB context; local fallback; read-only |
| Deployment | Docker MongoDB replica set, Dockerfiles, Prisma schema push, environment examples and deployment notes |

## Manual verification checklist

1. Sign in as Admin and confirm the dashboard loads seeded records.
2. Create a product with a new SKU; repeat the SKU and confirm the API rejects it.
3. Record Stock In, Stock Out and Adjustment; inspect Inventory movement history.
4. Attempt to stock out more than available; confirm the request fails and stock remains unchanged.
5. Create a purchase order, receive it, and click Receive again; confirm the second request is rejected and stock is added once.
6. Create an order with multiple products; confirm server-calculated totals and stock deduction.
7. Repeat the same `Idempotency-Key` against `POST /api/orders`; confirm the original order is returned without another deduction.
8. Cancel a Pending or Confirmed order; confirm stock is restored once. Repeat cancellation and confirm it is rejected.
9. Deactivate a product that appears in an older order; confirm the order item snapshot still shows its original name, SKU and price.
10. Remove `OPENAI_API_KEY` or make the provider unavailable; confirm the AI endpoint returns local analysis and the rest of the app remains operational.
11. With no order history, confirm the AI says sales history is insufficient rather than inventing trends.
12. Sign in as Staff; confirm Admin-only product, supplier and purchase actions are unavailable through the API as well as the UI.

## Important request examples

Create an order:

```http
POST /api/orders
Authorization: Bearer <token>
Idempotency-Key: <unique-client-generated-key>
Content-Type: application/json

{
  "customerName": "Sample Customer",
  "customerEmail": "customer@example.com",
  "items": [
    { "productId": "<product-id>", "quantity": 2 }
  ]
}
```

Record inventory movement:

```json
{
  "productId": "<product-id>",
  "type": "IN",
  "quantity": 10,
  "reason": "Supplier delivery"
}
```

AI question:

```json
{ "question": "Which products should I reorder first?" }
```

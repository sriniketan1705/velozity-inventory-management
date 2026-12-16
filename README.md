# Velozity Inventory Management System
## AI-Powered Inventory & Order Management

A full-stack inventory and order management application developed for the Velozity Global Solutions Full Stack Developer Assessment.

The application helps businesses manage products, inventory, suppliers, purchase orders, customer orders, and sales analytics through a centralized dashboard. It also includes an AI-powered inventory assistant that analyzes business data and provides useful insights.

## Technology Stack

- **Frontend:** React, TypeScript, Vite, React Router, Recharts, Lucide
- **Backend:** Node.js, Express.js, TypeScript
- **Database:** MongoDB
- **ORM:** Prisma
- **Authentication:** JWT, bcrypt
- **Validation:** Zod
- **Security:** Helmet, Role-Based Access Control (RBAC)
- **AI Integration:** Google Gemini API

## Key Features

### 1. Authentication & Authorization
- Admin and Staff login
- JWT-based authentication
- Password hashing using bcrypt
- Role-Based Access Control
- Protected API routes

### 2. Product Management
- Add, view, update and deactivate products
- Unique SKU validation
- Product search and filtering
- Stock quantity and price management
- Preserve historical order information

### 3. Inventory Management
- Stock In and Stock Out operations
- Stock adjustments
- Inventory movement history
- Low-stock alerts
- Minimum stock threshold management

### 4. Supplier Management
- Add and view suppliers
- Update supplier information
- Delete suppliers
- Maintain supplier contact details
- Track supplier purchase orders

### 5. Purchase Order Management
- Create purchase orders
- Add multiple products to an order
- Draft, Received and Cancelled statuses
- Automatically update inventory when an order is received
- Prevent duplicate stock updates

### 6. Customer Order Management
- Create customer orders with multiple products
- Validate available stock
- Automatically deduct stock
- Manage order statuses
- Restore stock when eligible orders are cancelled
- Maintain order history

### 7. Dashboard & Analytics
- Total products
- Total inventory units
- Low-stock products
- Order summaries
- Sales performance
- Recent orders
- Top-selling products
- Date-based sales reports

### 8. AI Inventory Assistant
- Integrated Google Gemini API
- Ask questions about inventory and sales
- Identify low-stock products
- Analyze top-selling products
- Provide reorder recommendations
- Generate insights using actual application data
- Handle AI provider failures without affecting core application functionality

## Project Structure

```text
velozity-inventory/
│
├── backend/
│   ├── prisma/
│   │   ├── schema.prisma
│   │   └── seed.ts
│   ├── src/
│   │   ├── middleware/
│   │   ├── routes/
│   │   ├── db.ts
│   │   ├── server.ts
│   │   └── utils.ts
│   ├── .env.example
│   └── package.json
│
├── frontend/
│   ├── src/
│   │   ├── App.tsx
│   │   ├── api.ts
│   │   ├── main.tsx
│   │   └── styles.css
│   ├── .env.example
│   └── package.json
│
├── docs/
│   ├── ASSESSMENT-CHECKLIST.md
│   ├── MONGODB-SETUP.md
│   └── TECHNICAL-DECISIONS.md
│
├── .gitignore
└── README.md
```

## Prerequisites

Install the following before running the application:

- Node.js 20 or later
- npm
- MongoDB Community Server
- MongoDB Shell (mongosh)
- Git

MongoDB must run as a replica set (`rs0`) because stock-changing operations use database transactions.

## Installation & Setup

### Step 1: Clone the Repository

```bash
git clone https://github.com/sriniketan1705/velozity-inventory-management.git
cd velozity-inventory-management
```

### Step 2: Configure MongoDB

Install and start MongoDB Community Server.

Configure a single-node replica set named `rs0` and initialize it using MongoDB Shell:

```javascript
rs.initiate()
```

Verify that the replica set is running:

```javascript
rs.status()
```

Ensure that the replica set primary state is `PRIMARY`.

### Step 3: Configure Backend

```bash
cd backend
npm install
```

Create a `.env` file using `.env.example` as a reference.

Configure the required environment variables:

```env
DATABASE_URL="mongodb://localhost:27017/velozity_inventory?replicaSet=rs0&directConnection=true"
JWT_SECRET="replace-with-a-strong-secret"
PORT=4000
CLIENT_ORIGIN="http://localhost:5173"
GEMINI_API_KEY="your-gemini-api-key"
GEMINI_MODEL="gemini-3.5-flash-lite"
```

Keep your API keys and secrets private. Never commit `.env` files to GitHub.

Generate Prisma Client and synchronize the database:

```bash
npx prisma generate
npx prisma db push
npm run seed
```

Start the backend:

```bash
npm run dev
```

Backend API:

`http://localhost:4000/api`

Health endpoint:

`http://localhost:4000/health`

### Step 4: Configure Frontend

Open another terminal from the project root:

```bash
cd frontend
npm install
```

Create a `.env` file using `.env.example` as a reference.

Configure:

```env
VITE_API_URL="http://localhost:4000/api"
```

Start the frontend:

```bash
npm run dev
```

Frontend URL:

`http://localhost:5173`

## Demo Login Credentials

**Admin Account**

- Email: `admin@velozity.demo`
- Password: `Admin@123`

**Staff Account**

- Email: `staff@velozity.demo`
- Password: `Staff@123`

These credentials are intended for local demonstration only. Change demo credentials and security secrets before production deployment.

## API Endpoints

| Module | Endpoint |
|---|---|
| Authentication | `POST /api/auth/login` |
| Authentication | `GET /api/auth/me` |
| Products | `/api/products` |
| Inventory | `/api/inventory/movements` |
| Low Stock | `/api/inventory/low-stock` |
| Suppliers | `/api/suppliers` |
| Purchase Orders | `/api/purchases` |
| Receive Purchase | `POST /api/purchases/:id/receive` |
| Customer Orders | `/api/orders` |
| Order Details | `GET /api/orders/:id` |
| Dashboard | `/api/dashboard` |
| AI Assistant | `POST /api/ai/ask` |

Protected endpoints require a valid JWT access token.

## Important Business Rules & Edge Cases

1. **Concurrent Orders:** Stock updates use guarded database operations to prevent negative inventory.
2. **Duplicate Orders:** Idempotency keys prevent repeated order submissions from deducting stock more than once.
3. **Order Cancellation:** Stock restoration happens only once during a valid cancellation transition.
4. **Duplicate Purchase Receiving:** A purchase order can increase stock only once.
5. **Deactivated Products:** Historical order details remain available through stored product snapshots.
6. **AI Service Failure:** The core application remains usable even if the AI provider is unavailable.
7. **No Sales History:** The application should display appropriate empty or zero values without generating fabricated sales trends.

## Database Design

The application uses MongoDB with Prisma ORM.

Main database models:

- User
- Product
- Supplier
- PurchaseOrder
- PurchaseItem
- CustomerOrder
- OrderItem
- OrderStatusHistory
- StockMovement

Stock-changing operations use MongoDB replica-set transactions to maintain data consistency.

## Security

- JWT authentication
- Password hashing with bcrypt
- Role-based API authorization
- Request validation using Zod
- Helmet security middleware
- Environment variables for sensitive configuration
- Protected backend API routes

## Deployment

For production deployment:

1. Configure a managed MongoDB replica set such as MongoDB Atlas.
2. Deploy the backend using a Node.js hosting platform.
3. Configure production environment variables.
4. Deploy the frontend using Vercel or Netlify.
5. Configure the frontend API URL to point to the deployed backend.
6. Enable HTTPS and configure production CORS settings.
7. Use strong secrets and secure database credentials.

Live application URLs will be added after deployment.

## Available Scripts

**Backend**

```bash
npm run dev
npm run build
npm start
npm run seed
npm run prisma:studio
```

**Frontend**

```bash
npm run dev
npm run build
npm run preview
```

## Assumptions & Limitations

- The application currently supports one business location.
- Payment gateway integration is not included.
- Supplier payment processing is outside the current scope.
- AI recommendations are advisory and do not directly modify business records.
- Production deployment requires separate cloud configuration and credentials.

## AI Assistance Disclosure

AI tools were used to assist with parts of the development and debugging process. The application should be tested and reviewed by the developer, who should understand the implementation, database transactions, authentication, authorization, and AI integration.

---

**Developed for the Velozity Global Solutions Full Stack Developer Assessment.**

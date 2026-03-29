# Full-Stack Exam (Node/Express + Next.js)

This repository contains:
- **Back end**: Node.js + Express using an MVC-ish structure (routes → controllers → services → models).
- **Front end**: Next.js (Pages Router) consuming the back-end API via `/api/*` rewrites.
- **Databases**:
  - **MongoDB**: products + some reporting data (Mongoose models).
  - **SQL** (SQLite by default, or MySQL/Postgres via URL): users + orders (Knex).

## Prerequisites

- Node.js (recommended: 18+)
- npm
- MongoDB (local install or Docker)
- Optional: Docker (for Mongo/MySQL containers)

## Installation

### 1) Back end dependencies

```bash
cd backend
npm install
```

Create your environment file:

```bash
copy .env.example .env
```

Update `.env` values as needed (see **Environment variables** below).

### 2) Front end dependencies

```bash
cd frontend
npm install
```

For local development (non-Docker), create `frontend/.env.local`:

```env
API_INTERNAL_BASE=http://localhost:4000
```

## Environment variables

### Back end (`backend/.env`)

From [backend/.env.example](file:///d:/KaushalamR2/backend/.env.example):

- `PORT` (default `4000`)
- `CORS_ORIGIN` (default `http://localhost:3000`)
- `JWT_SECRET` (required for real usage)
- `JWT_EXPIRY` (default `7d`)
- `BCRYPT_SALT_ROUNDS` (default `10`)
- `SQL_DATABASE_URL`
  - If empty/unset: uses SQLite at `backend/data.sqlite`
  - Examples:
    - Postgres: `postgres://user:pass@localhost:5432/examdb`
    - MySQL: `mysql2://examuser:mysql@localhost:3306/examdb`
- `MONGO_URI` (required to load/seed products)
  - Example: `mongodb://localhost:27017/examdb`

### Front end (`frontend/.env.local`)

- `API_INTERNAL_BASE`
  - Used by Next.js rewrites in [next.config.js](file:///d:/KaushalamR2/frontend/next.config.js) to proxy `/api/*` to the back end
  - Local example: `http://localhost:4000`
  - Docker example: `http://backend:4000`

- `NEXT_PUBLIC_API_BASE` (optional)
  - Used by SSR pages as the base URL for server-side fetches; when not set it falls back to the request host.

## Database setup

### MongoDB (Products)

Mongo is connected in [connectMongoAndSeed](file:///d:/KaushalamR2/backend/src/startup/mongo.js). When `MONGO_URI` is set:
- The server connects at startup
- Products are auto-seeded if the collection is empty

Quick start with Docker:

```bash
docker compose -f compose.mongo.yml up -d mongo
```

Then set:

```env
MONGO_URI=mongodb://localhost:27017/examdb
```

### SQL (Users + Orders)

SQL schema is created automatically at startup by [ensureSqlSchema](file:///d:/KaushalamR2/backend/src/startup/sql.js).

Tables created:
- `users` (id, email, password_hash, name, created_at)
- `orders` (id, user_id, total_amount, status, created_at)
- `order_items` (id, order_id, product_id, product_name, unit_price, quantity)

Default option (no setup): SQLite file at `backend/data.sqlite`.

If using MySQL or Postgres:
- Create a database (e.g. `examdb`)
- Set `SQL_DATABASE_URL` accordingly

MySQL container option:

```bash
docker compose -f compose.mysql.yml up -d mysql
```

Then point the backend at:

```env
SQL_DATABASE_URL=mysql2://examuser:mysql@localhost:3306/examdb
```

## Running the project

### Run back end (Node/Express)

```bash
cd backend
npm run dev
```

Back end runs on `http://localhost:4000` and exposes:
- `GET /api/health`
- `GET /api/products` and `GET /api/products/:id`
- `POST /api/auth/register`, `POST /api/auth/login`, `POST /api/auth/logout`, `GET /api/auth/me`
- `GET /api/cart`, cart item endpoints under `/api/cart/*`
- `POST /api/orders/checkout`, `GET /api/orders`
- reports under `/api/reports/*`

### Run front end (Next.js)

```bash
cd frontend
npm run dev
```

Front end runs on `http://localhost:3000`.

Important: for local dev, ensure `frontend/.env.local` contains:

```env
API_INTERNAL_BASE=http://localhost:4000
```

## Repository structure (brief)

### Root

- `backend/` Node/Express application
- `frontend/` Next.js application
- `compose.mongo.yml` Docker Compose for MongoDB
- `compose.mysql.yml` Docker Compose for MySQL (and optional backend/frontend services)

### Back end (`backend/src`) – MVC-ish layout

- `server.js` entrypoint (loads env, starts server, triggers DB startup)
- `app.js` Express app configuration + route mounting
- `routes/` Express routers (HTTP paths)
- `controllers/` request handlers (translate HTTP → service calls)
- `services/` business logic (auth, cart, orders, reports)
- `models/` data models (Mongo/Mongoose models)
- `middleware/` cross-cutting logic (JWT auth)
- `config/` database clients (Knex SQL client)
- `startup/` DB initialization (Mongo connect/seed, SQL schema creation)

### Front end (`frontend`)

- `pages/` Next.js pages (Products, Product detail, Cart, Orders, Reports, Login/Register)
- `src/services/api.ts` small fetch wrapper used by UI
- `styles/globals.css` global styling
- `next.config.js` rewrite `/api/*` to the back end

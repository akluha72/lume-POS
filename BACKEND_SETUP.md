# Backend Setup Guide for LUME POS System

## Why This Backend Stack?

I've set up a **Node.js + Express + TypeScript + PostgreSQL + Prisma** backend for you. Here's why this is perfect for beginners:

### ✅ **Same Language (TypeScript)**
- You're already using TypeScript in React
- No need to learn a new language
- Shared types between frontend and backend

### ✅ **Prisma ORM**
- Makes database work super easy
- Auto-generates TypeScript types
- Great developer experience

### ✅ **PostgreSQL**
- Industry-standard relational database
- Perfect for POS systems (orders, products, users)
- Free and open-source

### ✅ **Express**
- Most popular Node.js framework
- Tons of tutorials and examples
- Simple to understand

## Quick Start

### Step 1: Install PostgreSQL

**Windows (using Laragon):**
- Laragon already includes PostgreSQL! Just make sure it's running.

**Or download separately:**
- Download from: https://www.postgresql.org/download/windows/
- Or use Docker: `docker run --name postgres -e POSTGRES_PASSWORD=postgres -p 5432:5432 -d postgres`

### Step 2: Set Up Backend

```bash
# Navigate to backend folder
cd backend

# Install dependencies
npm install

# Create .env file (copy from .env.example)
# Edit .env and add your database URL:
# DATABASE_URL="postgresql://postgres:postgres@localhost:5432/lume_pos?schema=public"

# Generate Prisma client
npm run db:generate

# Create database tables
npm run db:push

# Start the server
npm run dev
```

### Step 3: Create Initial Admin User

```bash
# Using curl (or Postman)
curl -X POST http://localhost:3001/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Admin",
    "email": "admin@lume.com",
    "password": "admin123",
    "role": "ADMIN"
  }'
```

### Step 4: Connect Frontend

1. Add `.env` file to your React project root:
```
VITE_API_URL=http://localhost:3001/api
```

2. Update your `store.ts` to use the API instead of localStorage (see `src/services/api.ts` for examples)

## Project Structure

```
backend/
├── src/
│   ├── routes/          # API endpoints
│   │   ├── auth.ts      # Login, register
│   │   ├── products.ts  # Product CRUD
│   │   └── orders.ts    # Order management
│   ├── middleware/      # Auth middleware
│   └── server.ts        # Main server file
├── prisma/
│   └── schema.prisma    # Database schema (like a blueprint)
└── package.json
```

## How It Works

1. **Database Schema** (`prisma/schema.prisma`)
   - Defines your data structure (Users, Products, Orders)
   - Prisma converts this to actual database tables

2. **API Routes** (`src/routes/`)
   - Handle HTTP requests (GET, POST, PUT, DELETE)
   - Connect to database via Prisma

3. **Authentication**
   - Uses JWT (JSON Web Tokens)
   - Token stored in localStorage on frontend
   - Sent with each request in Authorization header

## API Endpoints Overview

### Authentication
- `POST /api/auth/login` - Login
- `POST /api/auth/register` - Create user
- `GET /api/auth/me` - Get current user

### Products
- `GET /api/products` - Get all products
- `POST /api/products` - Create product (Admin only)
- `PUT /api/products/:id` - Update product (Admin only)
- `DELETE /api/products/:id` - Delete product (Admin only)

### Orders
- `GET /api/orders` - Get all orders
- `POST /api/orders` - Create order
- `PATCH /api/orders/:id/status` - Update order status

## Next Steps

1. **Test the API**
   - Use Postman or curl to test endpoints
   - Or use `npm run db:studio` to view database

2. **Update Frontend**
   - Replace localStorage calls with API calls
   - Use the `src/services/api.ts` file as reference

3. **Add More Features**
   - Real-time updates (WebSockets)
   - File uploads for product images
   - Receipt generation
   - Payment processing

## Common Issues

**Database connection error:**
- Make sure PostgreSQL is running
- Check DATABASE_URL in .env file
- Verify username/password are correct

**Port already in use:**
- Change PORT in .env file
- Or stop the process using port 3001

**CORS errors:**
- Make sure FRONTEND_URL in .env matches your React app URL
- Default is `http://localhost:5173` (Vite default)

## Learning Resources

- **Express.js**: https://expressjs.com/
- **Prisma**: https://www.prisma.io/docs
- **PostgreSQL**: https://www.postgresql.org/docs/
- **JWT**: https://jwt.io/introduction

## Alternative: Supabase (Easier Option)

If you want something even easier, consider **Supabase**:
- No server setup needed
- Built-in authentication
- Real-time database
- Free tier available

But learning Node.js/Express is valuable for your career! 😊


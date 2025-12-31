# LUME POS Backend API

Backend API for the LUME Point of Sale System built with Node.js, Express, TypeScript, and PostgreSQL.

## Prerequisites

- Node.js 18+ installed
- PostgreSQL database installed and running
- npm or yarn package manager

## Setup Instructions

### 1. Install Dependencies

```bash
cd backend
npm install
```

### 2. Set Up Database

1. Create a PostgreSQL database:
```sql
CREATE DATABASE lume_pos;
```

2. Copy `.env.example` to `.env`:
```bash
cp .env.example .env
```

3. Update `.env` with your database credentials:
```
DATABASE_URL="postgresql://username:password@localhost:5432/lume_pos?schema=public"
JWT_SECRET="your-super-secret-jwt-key-change-this-in-production"
PORT=3001
FRONTEND_URL="http://localhost:5173"
```

### 3. Initialize Database Schema

```bash
# Generate Prisma Client
npm run db:generate

# Push schema to database
npm run db:push
```

### 4. Seed Initial Data (Optional)

You can create an initial admin user using the `/api/auth/register` endpoint or directly in the database.

Example using curl:
```bash
curl -X POST http://localhost:3001/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Admin User",
    "email": "admin@lume.com",
    "password": "admin123",
    "role": "ADMIN"
  }'
```

### 5. Run the Server

Development mode (with auto-reload):
```bash
npm run dev
```

Production mode:
```bash
npm run build
npm start
```

The server will run on `http://localhost:3001`

## API Endpoints

### Authentication
- `POST /api/auth/login` - Login user
- `POST /api/auth/register` - Register new user (for initial setup)
- `GET /api/auth/me` - Get current user info

### Products
- `GET /api/products` - Get all products (public)
- `GET /api/products/:id` - Get single product (public)
- `POST /api/products` - Create product (Admin only)
- `PUT /api/products/:id` - Update product (Admin only)
- `DELETE /api/products/:id` - Delete product (Admin only)

### Orders
- `GET /api/orders` - Get all orders (Staff only)
- `GET /api/orders/:id` - Get single order (Staff only)
- `POST /api/orders` - Create order (Public for QR, Auth for Cashier)
- `PATCH /api/orders/:id/status` - Update order status (Staff only)

## Database Management

### View Database in Browser
```bash
npm run db:studio
```
This opens Prisma Studio at `http://localhost:5555`

### Update Schema
1. Edit `prisma/schema.prisma`
2. Run `npm run db:push` to apply changes

## Project Structure

```
backend/
├── src/
│   ├── routes/          # API route handlers
│   ├── middleware/      # Express middleware (auth, etc.)
│   └── server.ts        # Main server file
├── prisma/
│   └── schema.prisma    # Database schema
├── package.json
└── tsconfig.json
```

## Connecting Frontend to Backend

In your React app, you'll need to:

1. Install axios or use fetch API
2. Update API calls to point to `http://localhost:3001/api`
3. Store JWT token from login response
4. Include token in Authorization header: `Bearer <token>`

Example:
```typescript
const response = await fetch('http://localhost:3001/api/products', {
  headers: {
    'Authorization': `Bearer ${token}`
  }
});
```

## Next Steps

1. Update your React frontend to use these API endpoints
2. Replace localStorage with API calls
3. Add error handling and loading states
4. Consider adding WebSocket support for real-time order updates


# Fynxx – Influencer-Brand Cashback Platform

A pilot-stage production system connecting influencers and brands for marketing via a cashback-based workflow.

## Architecture

```
fynx-pilotmode/
├── backend/          # Node.js + Express REST API
│   ├── prisma/       # Schema + seed
│   ├── src/
│   │   ├── config/       # DB, env config
│   │   ├── controllers/  # Route handlers
│   │   ├── middleware/    # Auth, validation, upload, errors
│   │   ├── routes/        # Express routers
│   │   ├── utils/         # JWT, audit, notify, helpers
│   │   └── validators/    # Zod schemas
│   └── uploads/      # Local file storage (dev)
├── frontend/         # Next.js 14 (App Router)
│   └── src/
│       ├── app/          # Pages (dashboard, admin)
│       ├── components/   # Shared UI components
│       └── lib/          # API client, store, utils
```

## Tech Stack

| Layer      | Tech                           |
|------------|--------------------------------|
| Frontend   | Next.js 14 (App Router), Tailwind CSS |
| Backend    | Node.js + Express.js           |
| Database   | PostgreSQL (Neon)              |
| ORM        | Prisma                         |
| Auth       | JWT (access + refresh tokens)  |
| Validation | Zod                            |
| State      | Zustand                        |
| Storage    | Local (dev) / Cloudflare R2 (prod) |

## Quick Start

### Prerequisites
- Node.js 18+
- PostgreSQL (or Neon account)

### 1. Backend Setup

```bash
cd backend
cp .env.example .env
# Edit .env with your DATABASE_URL and secrets

npm install
npx prisma generate
npx prisma db push
npm run db:seed       # Seeds admin user
npm run dev           # Starts on port 4000
```

### 2. Frontend Setup

```bash
cd frontend
npm install
npm run dev           # Starts on port 3000
```

### 3. Default Admin Credentials
- Email: `admin@fynxx.com`
- Password: `Admin@123456`

## API Reference

### Auth
| Method | Endpoint           | Auth | Description          |
|--------|-------------------|------|----------------------|
| POST   | /api/auth/signup   | No   | Register user        |
| POST   | /api/auth/login    | No   | Login, get tokens    |
| POST   | /api/auth/refresh  | No   | Refresh access token |
| POST   | /api/auth/logout   | No   | Invalidate refresh   |
| GET    | /api/auth/me       | Yes  | Get current user     |

### User Portal
| Method | Endpoint                          | Auth   | Description              |
|--------|----------------------------------|--------|--------------------------|
| GET    | /api/user/dashboard              | USER   | Dashboard summary        |
| PUT    | /api/user/profile                | ACTIVE | Update profile           |
| GET    | /api/user/notifications          | USER   | List notifications       |
| PATCH  | /api/user/notifications/:id/read | USER   | Mark notification read   |
| PATCH  | /api/user/notifications/read-all | USER   | Mark all read            |

### Brands
| Method | Endpoint                    | Auth   | Description          |
|--------|-----------------------------|--------|----------------------|
| GET    | /api/brands                 | ACTIVE | List active brands   |
| GET    | /api/brands/:id             | ACTIVE | Get brand detail     |
| POST   | /api/brands/:id/interest    | ACTIVE | Toggle interest      |

### Cashbacks
| Method | Endpoint               | Auth   | Description             |
|--------|----------------------|--------|-------------------------|
| POST   | /api/cashbacks        | ACTIVE | Submit cashback request |
| GET    | /api/cashbacks        | ACTIVE | List my cashbacks       |
| GET    | /api/cashbacks/:id    | ACTIVE | Get cashback detail     |

### Wallet
| Method | Endpoint                  | Auth   | Description              |
|--------|--------------------------|--------|--------------------------|
| GET    | /api/wallet/balance       | ACTIVE | Get balance              |
| GET    | /api/wallet/transactions  | ACTIVE | Transaction history      |
| POST   | /api/wallet/withdraw      | ACTIVE | Request withdrawal       |
| GET    | /api/wallet/withdrawals   | ACTIVE | My withdrawals           |

### Admin
| Method | Endpoint                            | Auth  | Description              |
|--------|-------------------------------------|-------|--------------------------|
| GET    | /api/admin/users                    | ADMIN | List users               |
| PATCH  | /api/admin/users/:id/review         | ADMIN | Approve/reject user      |
| GET    | /api/admin/cashbacks                | ADMIN | List all cashbacks       |
| GET    | /api/admin/cashbacks/:id            | ADMIN | Cashback detail          |
| PATCH  | /api/admin/cashbacks/:id/review     | ADMIN | Approve/reject cashback  |
| GET    | /api/admin/withdrawals              | ADMIN | List withdrawals         |
| PATCH  | /api/admin/withdrawals/:id/process  | ADMIN | Process withdrawal       |
| GET    | /api/admin/brands                   | ADMIN | List all brands          |
| POST   | /api/admin/brands                   | ADMIN | Create brand             |
| PUT    | /api/admin/brands/:id               | ADMIN | Update brand             |
| DELETE | /api/admin/brands/:id               | ADMIN | Deactivate brand         |
| GET    | /api/admin/analytics                | ADMIN | Dashboard analytics      |

## Key Design Decisions

1. **Ledger-based wallet**: Every wallet transaction records a running balance. No derived balances. Financial integrity preserved.

2. **Admin-driven verification**: Users cannot access protected features until admin approves. JWT is issued on login but middleware blocks non-ACTIVE users.

3. **Mandatory rejection reasons**: All rejections (user, cashback, withdrawal) require a reason string + admin ID + timestamp.

4. **Audit trail**: All admin actions logged to `audit_logs` table with action type, entity reference, and optional details JSON.

5. **Soft deletes**: Brands use soft delete (deletedAt + isActive flag). Financial records are never hard-deleted.

6. **Role separation**: `authenticate` → `authorize("ADMIN")` → route handler. User routes additionally check `requireActive`.

7. **File uploads**: Dev mode uses local disk. Production should swap to Cloudflare R2 (free tier: 10GB storage, 1M reads/month).

## Environment Variables

See `backend/.env.example` for the complete list.

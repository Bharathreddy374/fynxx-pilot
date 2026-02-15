# Supabase Setup Guide

## Migration Complete! ✅

Your backend has been migrated from **Neon + Cloudflare R2** to **Supabase (Database + Storage)**.

---

## What Changed

### 1. **Dependencies**
- ✅ Installed `@supabase/supabase-js`

### 2. **Configuration**
- **`.env.example`**: Replaced R2 config with Supabase
- **`config/index.js`**: Updated to use Supabase credentials

### 3. **Upload Middleware**
- **`middleware/upload.js`**: Now uploads directly to **Supabase Storage**
- Uses memory storage (no local `uploads/` folder needed)
- Returns public URLs automatically

### 4. **Routes Updated**
- `routes/cashback.routes.js`
- `routes/admin.routes.js`
- Added `uploadToSupabase` middleware after multer

### 5. **Controllers Updated**
- `controllers/cashback.controller.js`
- `controllers/admin.brands.controller.js`
- Now use `req.file.supabaseUrl` instead of local paths

---

## Setup Instructions

### Step 1: Create Supabase Project

1. Go to [supabase.com](https://supabase.com) and sign up/login
2. Click **"New Project"**
3. Fill in:
   - **Project Name**: `fynxx` (or your choice)
   - **Database Password**: (save this - you'll need it)
   - **Region**: Choose closest to your users
4. Wait 2-3 minutes for project creation

---

### Step 2: Get Database Connection String

1. In Supabase Dashboard, go to **Settings → Database**
2. Scroll to **Connection String → URI**
3. Copy the connection string (looks like):
   ```
   postgresql://postgres.[xxx]:[YOUR-PASSWORD]@aws-0-[region].pooler.supabase.com:6543/postgres
   ```
4. **Replace `[YOUR-PASSWORD]` with your actual database password**

---

### Step 3: Create Storage Bucket

1. In Supabase Dashboard, go to **Storage**
2. Click **"New bucket"**
3. Name it: `fynxx-uploads`
4. **Make it PUBLIC** (so users can access uploaded files)
5. Click **Create bucket**

---

### Step 4: Get Supabase API Credentials

1. Go to **Settings → API**
2. Copy these values:
   - **Project URL** (e.g., `https://xxxxx.supabase.co`)
   - **Anon/Public Key** (the long string starting with `eyJ...`)

---

### Step 5: Update Your `.env` File

Create/update `backend/.env` with:

```env
# Environment
NODE_ENV=development
PORT=4000

# Database (Supabase PostgreSQL)
DATABASE_URL="postgresql://postgres.[xxx]:[YOUR-PASSWORD]@aws-0-[region].pooler.supabase.com:6543/postgres"

# JWT
JWT_ACCESS_SECRET="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9A"
JWT_REFRESH_SECRET="rTknD9f3KxL2Qp8VZsM7HcA4NwYdEJmB6UeR0aI"
JWT_ACCESS_EXPIRES_IN="15m"
JWT_REFRESH_EXPIRES_IN="7d"

# CORS
CORS_ORIGIN="http://localhost:3000"

# Supabase Storage
SUPABASE_URL="https://xxxxx.supabase.co"
SUPABASE_ANON_KEY="eyJhbGc..."
SUPABASE_BUCKET_NAME="fynxx-uploads"

# Admin seed
ADMIN_EMAIL="admin@fynxx.com"
ADMIN_PASSWORD="Admin@123456"
```

---

### Step 6: Migrate Your Database

Run these commands in the `backend/` folder:

```bash
# Generate Prisma Client
npm run db:generate

# Push schema to Supabase
npm run db:push

# Seed initial data (creates admin user)
npm run db:seed
```

---

### Step 7: Test the Setup

```bash
npm run dev
```

Your backend should now:
- ✅ Connect to Supabase PostgreSQL
- ✅ Upload files to Supabase Storage
- ✅ Return public URLs for uploaded files

---

## Testing File Uploads

### Test Brand Logo Upload (Admin)
```bash
POST http://localhost:4000/api/admin/brands
Headers:
  Authorization: Bearer <admin-token>
  Content-Type: multipart/form-data
Body:
  logo: [file]
  name: "Test Brand"
  termsStory: "..."
  # etc.
```

### Test Invoice Upload (User)
```bash
POST http://localhost:4000/api/cashback
Headers:
  Authorization: Bearer <user-token>
  Content-Type: multipart/form-data
Body:
  invoice: [file]
  brandId: "xxx"
  socialPostUrl: "https://..."
```

---

## Troubleshooting

### "File upload failed"
- ✅ Check bucket name is `fynxx-uploads`
- ✅ Verify bucket is **PUBLIC**
- ✅ Confirm `SUPABASE_URL` and `SUPABASE_ANON_KEY` are correct

### "Connection refused"
- ✅ Check `DATABASE_URL` has correct password
- ✅ Ensure Supabase project is not paused (free tier auto-pauses after 1 week of inactivity)

### "Cannot find module @supabase/supabase-js"
```bash
cd backend
npm install
```

---

## Supabase Free Tier Limits

- **Database**: 500 MB
- **Storage**: 1 GB
- **Bandwidth**: 2 GB/month
- **API Requests**: 50,000/month

Perfect for small-scale projects! 🎉

---

## Optional: Clean Up Old Files

Since we're no longer using local storage, you can optionally remove the `backend/uploads/` folder (but keep `.gitkeep` if you want to track it in git).

---

## Need Help?

- [Supabase Docs](https://supabase.com/docs)
- [Supabase Storage Guide](https://supabase.com/docs/guides/storage)
- [Prisma + Supabase](https://www.prisma.io/docs/guides/deployment/deploying-to-supabase)

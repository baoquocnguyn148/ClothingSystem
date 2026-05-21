# Quick Start — Next.js (local & Vercel)

## Prerequisites

- Node.js 20+
- PostgreSQL (local) hoặc [Vercel Postgres](https://vercel.com/storage/postgres) / [Neon](https://neon.tech) (production)

## Local development

```powershell
cd d:\FashionStoreIS\fashion-store-frontend
npm install
```

Tạo `.env` (copy từ `.env.example`), sửa `DATABASE_URL`:

```env
DATABASE_URL=postgresql://postgres:PASSWORD@localhost:5432/fashionstore
JWT_SECRET=your-secret-at-least-32-characters-long
```

Đồng bộ schema & chạy:

```powershell
npm run db:push
npm run dev
```

Mở **http://localhost:3000** — API nội bộ tại `/api/*` (không cần server riêng).

### Biến môi trường (local)

| Biến | Mô tả |
|------|--------|
| `DATABASE_URL` | PostgreSQL connection string |
| `JWT_SECRET` | Ký JWT (≥ 32 ký tự) |
| `REFRESH_TOKEN_SECRET` | Tùy chọn, mặc định = `JWT_SECRET` |
| `BLOB_READ_WRITE_TOKEN` | Tùy chọn — upload ảnh qua Vercel Blob |

Không set `NEXT_PUBLIC_API_BASE_URL` → frontend dùng `/api` (khuyến nghị).

---

## Deploy lên Vercel

1. Push repo lên GitHub.
2. [vercel.com/new](https://vercel.com/new) → Import repository.
3. **Root Directory:** `fashion-store-frontend`
4. **Framework Preset:** Next.js (tự nhận)
5. **Environment Variables** (Production):

   | Name | Value |
   |------|--------|
   | `DATABASE_URL` | Connection string Postgres (Neon/Vercel Postgres/Supabase…) |
   | `JWT_SECRET` | Chuỗi bí mật ≥ 32 ký tự |
   | `REFRESH_TOKEN_SECRET` | (tùy chọn) |
   | `BLOB_READ_WRITE_TOKEN` | (tùy chọn) từ Vercel Blob |

6. Deploy.

Sau deploy, thêm (tùy chọn):

```env
NEXT_PUBLIC_SITE_URL=https://your-app.vercel.app
```

### Build trên Vercel

- `postinstall` chạy `prisma generate` tự động.
- Lần đầu: chạy migration/schema trên DB production (`npx prisma db push` local với `DATABASE_URL` production, hoặc dùng Prisma Migrate).

### Chatbot (Python)

Chatbot **không** chạy trên Vercel cùng app Next. Host riêng (Railway, Fly.io, VPS…) và set:

```env
BACKEND_API_URL=https://your-app.vercel.app
WEB_BASE_URL=https://your-app.vercel.app
GROQ_API_KEY=...
```

---

## Test API nhanh

```powershell
curl http://localhost:3000/api/catalog/products
```

---

## Gỡ lỗi

| Vấn đề | Cách xử lý |
|--------|------------|
| `Cannot find module @prisma/client` | `npm run db:generate` |
| API 401 / không đăng nhập | Kiểm tra `JWT_SECRET` trên Vercel |
| Build Vercel lỗi Prisma | Đảm bảo `DATABASE_URL` đã set trong Project Settings |
| Lag khi `npm run dev` | Xóa `.next`: `Remove-Item -Recurse -Force .next` |

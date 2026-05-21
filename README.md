# 🌟 BN STORE - E-Commerce Management Information System

**BN Store** là hệ thống thương mại điện tử thời trang hiện đại được xây dựng với kiến trúc Full-Stack, tích hợp AI Shopping Assistant và đầy đủ chức năng quản lý bán hàng.

---

## 📸 Giao diện Hệ thống

### 🏠 Homepage
- **Modern Minimalist Design** với Hero Banner ấn tượng
- **Responsive Navigation** với hamburger menu cho mobile
- **Product Grid** 4-cột với filtering và pagination
- **Interactive Elements** với smooth transitions

### 🛍️ Product Detail Page  
- **Image Gallery** với thumbnail navigation
- **Variant Selection** (Size/Color) với real-time stock check
- **Enhanced UI** với voucher display và pricing
- **Add to Cart** với quantity selector

### 🛒 Shopping Cart & Checkout
- **Sidebar Cart** với real-time updates
- **Multi-step Checkout** với address management
- **Payment Integration** với VNPAY
- **Order Tracking** với status updates

### 👤 User Account
- **Order History** với filtering và detail view
- **Profile Management** với avatar upload
- **Wishlist** với product management
- **Address Book** với default selection

---

## 🚀 Tính Năng Nổi Bật

### 🤖 AI Shopping Assistant
- **Bilingual Search** (Tiếng Việt & Tiếng Anh)
- **Size Recommendation** dựa trên chỉ số người dùng  
- **Order Tracking** qua mã vận đơn
- **Interactive Product Cards** với Markdown formatting
- **LangGraph Workflow** với agentic reasoning

### 🔐 Security & Authentication
- **JWT Authentication** với refresh tokens
- **Role-Based Access Control** (Admin, Staff, Customer)
- **File Upload Security** với Magic Bytes validation
- **Password Policies** với encryption

### 📊 Analytics & Reporting
- **Admin Dashboard** với real-time statistics
- **Sales Analytics** với visual charts
- **Customer Segmentation** (RFM Analysis)
- **Inventory Intelligence** với stock optimization
- **ETL Pipeline** cho data warehouse

### 🛠️ Advanced E-commerce
- **Inventory Management** với concurrency control
- **Order Processing** với automated stock deduction
- **Voucher System** với usage tracking
- **Multi-currency Support** (VND)
- **Return Management** với approval workflow

---

## 🏗️ Kiến Trúc Hệ Thống

### Backend (ASP.NET Core 10)
```
FashionStoreIS/
├── Controllers/           # API Endpoints
│   ├── Api/              # RESTful APIs
│   └── AdminApiController.cs
├── Services/             # Business Logic
│   ├── OrderApplicationService.cs
│   ├── InventoryService.cs
│   └── PaymentOrchestrationService.cs
├── Models/               # Database Entities
│   ├── Product.cs
│   ├── Order.cs
│   └── Banner.cs
├── Data/                 # Database Context
└── Middleware/           # Custom Middleware
```

### Frontend (Next.js 16 + React 19)
```
fashion-store-frontend/
├── src/
│   ├── app/              # App Router
│   │   ├── admin/        # Admin Dashboard
│   │   ├── products/     # Product Pages
│   │   └── account/      # User Account
│   ├── components/       # Reusable Components
│   │   ├── layout/       # Header, Footer
│   │   └── admin/        # Admin Components
│   ├── features/         # Feature Modules
│   │   ├── auth/         # Authentication
│   │   └── cart/         # Shopping Cart
│   └── lib/              # Utilities & API
```

### AI Chatbot (Python FastAPI)
```
chatbot/
├── main.py              # FastAPI Application
├── llm_client.py        # LLM Integration
├── tools.py             # Tool Functions
└── requirements.txt     # Dependencies
```

---

## 🛠️ Tech Stack

### Backend
- **.NET 10 SDK** với ASP.NET Core MVC
- **Entity Framework Core** với Code-First Migrations
- **PostgreSQL** (Production) + **SQLite** (Analytics)
- **Identity Framework** cho Authentication
- **JWT** cho API Security
- **Swagger/OpenAPI** cho API Documentation

### Frontend  
- **Next.js 16** với App Router
- **React 19** với TypeScript
- **TailwindCSS** cho Styling
- **Lucide React** cho Icons
- **React Hot Toast** cho Notifications
- **Axios** cho API Calls

### AI Chatbot
- **Python 3.11+** với FastAPI
- **LangChain** + **LangGraph** cho LLM Orchestration
- **Groq API** cho LLM Inference
- **CORS** cho Cross-Origin Communication

### Database
- **PostgreSQL** cho OLTP Operations
- **SQLite** cho Analytics Warehouse
- **Redis** cho Caching (Optional)

---

## 📋 Yêu Cầu Hệ Thống

### Prerequisites
- **.NET 10 SDK** hoặc mới hơn
- **Node.js 18+** và **npm/yarn**
- **Python 3.11+** và **pip**
- **PostgreSQL 13+** (hoặc sử dụng Docker)
- **Git** cho version control

### Recommended Tools
- **Visual Studio 2022** hoặc **VS Code**
- **Postman** cho API Testing
- **pgAdmin** cho Database Management
- **Docker Desktop** cho Containerization

---

## 🚀 Hướng Dẫn Cài Đặt

### 1. Clone Repository
```bash
git clone <repository-url>
cd FashionStoreIS
```

### 2. Backend Setup (.NET)

#### 2.1 Cài đặt Dependencies
```bash
cd FashionStoreIS/FashionStoreIS
dotnet restore
```

#### 2.2 Cấu hình Database
Mở file `appsettings.json` và cấu hình connection strings:

```json
{
  "ConnectionStrings": {
    "DefaultConnection": "Host=localhost;Database=fashionstore;Username=postgres;Password=your_password",
    "AnalyticsConnection": "Data Source=analytics.db"
  }
}
```

#### 2.3 Run Database Migrations
```bash
dotnet ef database update
```

#### 2.4 Seed Initial Data
```bash
dotnet run --project SeedTest.cs
```

#### 2.5 Start Backend Server
```bash
dotnet run
```
Backend sẽ chạy tại `https://localhost:7290`

### 3. Frontend Setup (Next.js)

#### 3.1 Cài đặt Dependencies
```bash
cd fashion-store-frontend
npm install
```

#### 3.2 Cấu hình Environment Variables
Tạo file `.env.local`:
```env
NEXT_PUBLIC_API_URL=http://localhost:7290
NEXT_PUBLIC_CHATBOT_URL=http://localhost:8000
```

#### 3.3 Start Frontend Server
```bash
npm run dev
```
Frontend sẽ chạy tại `http://localhost:3000`

### 4. AI Chatbot Setup (Python)

#### 4.1 Cài đặt Python Dependencies
```bash
cd chatbot
pip install -r requirements.txt
```

#### 4.2 Cấu hình Environment Variables
Tạo file `.env`:
```env
GROQ_API_KEY=your_groq_api_key
GROQ_MODEL=llama-3.1-8b-instant
BACKEND_API_URL=http://localhost:7290
```

#### 4.3 Start Chatbot Server
```bash
python main.py
```
Chatbot sẽ chạy tại `http://localhost:8000`

---

## 🔧 Tài Khoản Mặc Định

### Admin Account
- **Email:** `admin@bnstore.vn`
- **Password:** `Admin@123`
- **Role:** SuperAdmin

### Test Customer Account
- **Email:** `customer@bnstore.vn`  
- **Password:** `Customer@123`
- **Role:** Customer

---

## 📱 Truy Cập Hệ Thống

Sau khi khởi động tất cả services:

1. **Frontend User Interface:** `http://localhost:3000`
2. **Backend API:** `https://localhost:7290`
3. **API Documentation:** `https://localhost:7290/swagger`
4. **Admin Dashboard:** `http://localhost:3000/admin`
5. **AI Chatbot API:** `http://localhost:8000`

---

## 🎯 Hướng Dẫn Sử Dụng

### Đối với Người Dùng
1. **Đăng ký/Đăng nhập** tài khoản
2. **Duyệt sản phẩm** với filtering và search
3. **Thêm vào giỏ hàng** và checkout
4. **Theo dõi đơn hàng** trong account section
5. **Sử dụng AI Assistant** để tìm sản phẩm

### Đối với Admin
1. **Đăng nhập** với tài khoản admin
2. **Quản lý sản phẩm** (Create, Read, Update, Delete)
3. **Quản lý banner** trang chủ
4. **Xử lý đơn hàng** và cập nhật trạng thái
5. **Xem analytics** và reports
6. **Quản lý users** và permissions

---

## � Docker Deployment

### Development Environment
```bash
# Build và chạy tất cả services
docker-compose up -d

# Xem logs
docker-compose logs -f

# Dừng services
docker-compose down
```

### Production Deployment
```bash
# Build production images
docker build -t fashion-store-backend .
docker build -t fashion-store-frontend ./fashion-store-frontend
docker build -t fashion-store-chatbot ./chatbot

# Run với production configuration
docker-compose -f docker-compose.prod.yml up -d
```

---

## 🌐 Production Deployment (Vercel)

Ứng dụng chạy trên **Vercel** (Next.js full-stack). Chi tiết: [`QUICK_START.md`](./QUICK_START.md).

1. Import repo GitHub vào Vercel
2. **Root Directory:** `fashion-store-frontend`
3. Thêm env: `DATABASE_URL`, `JWT_SECRET` (và `BLOB_READ_WRITE_TOKEN` nếu upload ảnh)
4. Deploy

**Chatbot (Python):** host riêng (không qua Vercel), set `BACKEND_API_URL` và `WEB_BASE_URL` trỏ tới URL Vercel của bạn.

---

## 🔍 Troubleshooting

### Common Issues

#### Backend không start
```bash
# Kiểm tra .NET version
dotnet --version

# Clear NuGet cache
dotnet nuget locals all --clear

# Rebuild project
dotnet clean && dotnet build
```

#### Database connection errors
```bash
# Kiểm tra PostgreSQL service
pg_isready -h localhost -p 5432

# Test connection string
psql "Host=localhost;Database=fashionstore;Username=postgres;Password=your_password"
```

#### Frontend build errors
```bash
# Clear node modules
rm -rf node_modules package-lock.json
npm install

# Check Next.js version
npx next --version
```

#### Chatbot API errors
```bash
# Check Python version
python --version

# Verify dependencies
pip list

# Test API endpoint
curl http://localhost:8000/docs
```

---

## 📚 API Documentation

### Authentication Endpoints
```
POST /api/v1/auth/login      - User login
POST /api/v1/auth/register   - User registration  
POST /api/v1/auth/refresh    - Refresh token
POST /api/v1/auth/revoke     - Revoke token
```

### Catalog Endpoints
```
GET  /api/v1/catalog/products    - Get products
GET  /api/v1/catalog/categories  - Get categories
GET  /api/v1/catalog/banners     - Get banners
```

### Commerce Endpoints
```
GET  /api/v1/commerce/orders     - Get user orders
POST /api/v1/commerce/checkout   - Place order
GET  /api/v1/commerce/wishlist   - Get wishlist
```

### Admin Endpoints
```
GET  /api/v1/admin/dashboard     - Admin stats
GET  /api/v1/admin/banners       - Manage banners
GET  /api/v1/admin/orders        - Manage orders
```

Full API documentation available at: `https://localhost:7290/swagger`

---

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

---

## 📞 Hỗ Trợ

- **Email:** support@bnstore.vn
- **Documentation:** [SETUP.md](SETUP.md) - Hướng dẫn cài đặt chi tiết
- **Issues:** Report bugs qua GitHub Issues

---

**© 2026 BN Store - For Dreamers Only** 🚀

---

## 📖 Hướng Dẫn Nhanh

Để bắt đầu nhanh, hãy xem file [SETUP.md](SETUP.md) với hướng dẫn từng bước chi tiết!

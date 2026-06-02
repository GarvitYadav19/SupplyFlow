# 🪐 SupplyFlow — Premium Full-Stack Inventory & Order Management System

SupplyFlow is a complete, production-ready, enterprise-grade Full-Stack Inventory and Order Management platform. Engineered with a **Premium Futuristic Cinematic Dark UI** inspired by Linear, Raycast, and modern SaaS fintech products, it supports atomic stock-level controls, live invoices drafting, interactive charts, and multi-stage containerization.

---

## 🎨 Design Aesthetics & Visual Polish
SupplyFlow does not look like a student CRUD layout. It employs a premium design language:
* **Glassmorphic Depth**: Translucent panels (`backdrop-blur-md`) with high-fidelity borders (`rgba(255,255,255,0.08)`) and ambient soft glow backdrops.
* **Cinematic Colors**: Clean dark theme utilizing absolute pitch background (`#0a0a0a`), vibrant neon purple accents (`#6b62f2`), and sophisticated slate metallic gradients.
* **Interactive Micro-Animations**: Smooth counter rollups, interactive card hover lift translations, glowing loading skeletons, and Spring page transitions powered by Framer Motion.

---

## ⚡ Tech Stack Specifications

### Frontend
* **Core**: React.js 18 (Vite, fast compilation)
* **Styling**: Tailwind CSS & custom cinematic glass components
* **Animations**: Framer Motion
* **Routing**: React Router DOM 6
* **Data Visualizations**: Recharts (smooth area graphs & donut maps)
* **HTTP Client**: Axios
* **Notifications**: React Hot Toast

### Backend
* **Core**: Python 3.11 with FastAPI (high-performance asynchronous endpoints)
* **Database Layer**: SQLAlchemy 2.0 ORM
* **Validation**: Pydantic v2 schemas
* **Database Driver**: PostgreSQL (production) / SQLite (zero-config local backup)

### Containerization & Deployment
* **Orchestration**: Docker & Docker Compose (healthchecked multi-container ecosystem)
* **Production Options**: Vercel/Netlify (Frontend), Render/Railway/Neon PostgreSQL (Backend & Database)

---

## 📂 Architecture Structure
```
SupplyFlow/
├── backend/
│   ├── app/
│   │   ├── core/           # Config settings & env variables
│   │   ├── database/       # Database session local setup
│   │   ├── models/         # SQLAlchemy models (Product, Customer, Order, OrderItem)
│   │   ├── schemas/        # Pydantic validation & serialization schemas
│   │   ├── services/       # Core business logic layer (Stock verification, calculations)
│   │   ├── routes/         # REST API routers (Products, Customers, Orders, Analytics)
│   │   └── main.py         # Entry point, healthcheck & DB seed routes
│   ├── Dockerfile
│   └── requirements.txt
├── frontend/
│   ├── src/
│   │   ├── components/     # Glowing sidebar, Metric cards, Reusable modals
│   │   ├── pages/          # Dashboard (Charts), Products (CRUD), Customers, Sales Desk
│   │   ├── services/       # Axios API client integrations
│   │   ├── styles/         # Global custom scrollbars and glass theme (index.css)
│   │   ├── App.jsx         # Routes mappings
│   │   └── main.jsx        # Bootloader
│   ├── index.html
│   ├── tailwind.config.js
│   ├── postcss.config.js
│   ├── package.json
│   └── Dockerfile
├── docker-compose.yml
├── .gitignore
└── README.md
```

---

## ⚙️ Core Business Rules
SupplyFlow guarantees data integrity and security through rigorous back-end transactional logic:
1. **Unique SKUs**: Product SKU codes are converted to uppercase, stripped, and strictly checked for global uniqueness.
2. **Unique Emails**: Customer emails are verified for standard syntax and must be unique in the system.
3. **Atomic Stock Validations**: Drafting an order locks the product inventory, checking if requested quantity exceeds current supply. If stock is insufficient, the transaction fails completely and safely.
4. **Auto Stock Reductions**: Processing an order successfully automatically decrements warehouse stock counts. Deleting or canceling an order auto-replenishes the inventory.
5. **No Negative Inventories**: Validations ensure product counts and prices can never be negative.

---

## 📡 REST API Documentation

### Products Endpoint (`/api/products`)
* `POST /api/products` — Register a new inventory product.
* `GET /api/products` — Retrieve all active products (supports search by name/SKU and category filters).
* `GET /api/products/{id}` — Retrieve unique product records.
* `PUT /api/products/{id}` — Update price, quantity, or category.
* `DELETE /api/products/{id}` — Retire product from warehouse tracking.

### Customers Endpoint (`/api/customers`)
* `POST /api/customers` — Register a new enterprise client.
* `GET /api/customers` — Retrieve client list (supports name and email searches).
* `GET /api/customers/{id}` — Retrieve customer profile records.
* `DELETE /api/customers/{id}` — Remove customer file (cascades associated orders).

### Orders Endpoint (`/api/orders`)
* `POST /api/orders` — Create a new order (runs atomic stock checks and auto-reduces inventory).
* `GET /api/orders` — List order history.
* `GET /api/orders/{id}` — Retrieve detailed order invoice (joins product details).
* `DELETE /api/orders/{id}` — Revert a transaction and auto-restock item counts.

### Dashboard & Seeding (`/api/analytics`)
* `GET /api/analytics` — Gathers total counts, monthly revenue area trends, category share arrays, and critical low stock alerts.
* `POST /api/seed` — Resets tables and populates with realistic, beautiful futuristic tech items, global buyers, and past order records to show high-fidelity data on first boot.

---

## 🚀 Setup & Installation Guide

### Option A: Standard Local Setup

#### 1. Boot Backend
Ensure you have Python 3.10+ installed.
```bash
# Navigate to backend
cd backend

# Create virtual environment
python -m venv .venv
# Activate on Windows:
.venv\Scripts\activate
# Activate on macOS/Linux:
source .venv/bin/activate

# Install dependencies
pip install -r requirements.txt

# Start local server (Runs SQLite automatically at backend/inventory.db)
uvicorn app.main:app --reload --port 8000
```
API Documentation will now be active at: `http://localhost:8000/docs`

#### 2. Boot Frontend
Ensure you have Node.js 18+ installed.
```bash
# Navigate to frontend
cd frontend

# Install package dependencies
npm install

# Boot development server
npm run dev
```
Open your browser at `http://localhost:5173`. Click the **Seed Database** button in the top navigation or sidebar to load mock records instantly!

---

### Option B: High-Fidelity Containerization (Docker Compose)
To boot the complete production-grade PostgreSQL database, backend FastAPI service, and Nginx-powered React client in a single orchestrator command:

```bash
# Verify Docker is running, then in root directory run:
docker-compose up --build
```
This boots:
* **Web Client**: served by Nginx at `http://localhost`
* **API Service**: active at `http://localhost:8000`
* **PostgreSQL DB**: active at `http://localhost:5432` with named persistent volume data storage.

---

## 🎨 Premium Dashboard Visual Mockup
Once you run the database seed, your system is preloaded with:
1. **Total Revenue Card**: Showing `$64,400` with positive growth trajectory curves.
2. **Stock Indicators**: Dynamic alert logs tracking critical hardware items.
3. **Recharts Volumetric Trajectories**: Detailed multi-gradient areas visualizing month-by-month business billing growth.

---

## 🌐 Production Deployment Guide

### Prerequisites
- [GitHub](https://github.com) account
- [Neon](https://neon.tech) PostgreSQL database (free tier)
- [Render](https://render.com) account (free tier)
- [Netlify](https://netlify.com) account (free tier)
- [Docker Hub](https://hub.docker.com) account (optional, for container registry)

---

### Step 1: Neon PostgreSQL Setup

1. Create a new project at [console.neon.tech](https://console.neon.tech).
2. Copy the **Connection string** (pooled, with `?sslmode=require`).
3. Ensure the URL uses `postgresql://` (not `postgres://`). The backend auto-converts if needed.

Example:
```
postgresql://user:password@ep-xxx.us-east-2.aws.neon.tech/neondb?sslmode=require
```

---

### Step 2: Push to GitHub

```bash
git init
git add .
git commit -m "SupplyFlow: production-ready inventory & order management system"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/supplyflow.git
git push -u origin main
```

---

### Step 3: Deploy Backend on Render

1. Go to [dashboard.render.com](https://dashboard.render.com) → **New** → **Web Service**.
2. Connect your GitHub repo.
3. Configure:
   - **Root Directory**: `backend`
   - **Runtime**: Docker (uses `backend/Dockerfile`)
   - **Health Check Path**: `/health`
4. Set environment variables:

| Key | Value |
|-----|-------|
| `DATABASE_URL` | Your Neon connection string |
| `SECRET_KEY` | Random secure string |
| `ALLOWED_ORIGINS` | `https://YOUR-SITE.netlify.app` |
| `PORT` | `8000` |

5. Deploy. Note your Render URL, e.g. `https://supplyflow-api.onrender.com`.

Alternatively, use the included `render.yaml` Blueprint for one-click deploy.

---

### Step 4: Deploy Frontend on Netlify

1. Go to [app.netlify.com](https://app.netlify.com) → **Add new site** → **Import from Git**.
2. Connect GitHub and select the repo.
3. Configure build settings:
   - **Base directory**: `frontend`
   - **Build command**: `npm run build`
   - **Publish directory**: `frontend/dist`
4. Set environment variable:

| Key | Value |
|-----|-------|
| `VITE_API_BASE_URL` | `https://YOUR-RENDER-URL.onrender.com/api` |

5. Deploy. Update Render's `ALLOWED_ORIGINS` with your Netlify URL after first deploy.

The included `frontend/netlify.toml` handles SPA routing automatically.

---

### Step 5: Docker Hub (Optional)

Build and push the backend image:

```bash
docker build -t YOUR_DOCKERHUB_USERNAME/supplyflow-backend:latest ./backend
docker login
docker push YOUR_DOCKERHUB_USERNAME/supplyflow-backend:latest
```

Image URL: `https://hub.docker.com/r/YOUR_DOCKERHUB_USERNAME/supplyflow-backend`

---

### Step 6: Post-Deploy Verification

1. Open `https://YOUR-RENDER-URL.onrender.com/docs` — Swagger UI should load.
2. Open `https://YOUR-SITE.netlify.app` — Dashboard should show "API System Active".
3. Click **Seed Database** to populate demo data.
4. Test CRUD on Products, Customers, and Orders pages.

---

### Environment Variables Reference

**Backend (`backend/.env`)**

| Variable | Description |
|----------|-------------|
| `DATABASE_URL` | PostgreSQL connection string (Neon in prod, SQLite locally) |
| `SECRET_KEY` | Application secret key |
| `ALLOWED_ORIGINS` | Comma-separated CORS origins |
| `PORT` | Server port (default: 8000) |

**Frontend (`frontend/.env`)**

| Variable | Description |
|----------|-------------|
| `VITE_API_BASE_URL` | Backend API base URL ending in `/api` |

---

### Troubleshooting

| Issue | Fix |
|-------|-----|
| CORS errors | Add exact Netlify URL to `ALLOWED_ORIGINS` on Render |
| API Disconnected on frontend | Verify `VITE_API_BASE_URL` and redeploy Netlify |
| Render cold start (30s delay) | Free tier spins down after inactivity; first request wakes it |
| Database connection failed | Check Neon connection string includes `?sslmode=require` |
| Docker frontend can't reach API | Use `http://localhost:8000/api` as build arg (already in docker-compose) |

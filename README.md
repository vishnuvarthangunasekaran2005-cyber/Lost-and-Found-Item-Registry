# ReFind — Smart Lost & Found Item Registry

**ReFind** is a production-quality full-stack Lost & Found registry built with **Java 21 + Spring Boot 3.3**, **MongoDB**, and **React + TypeScript + Tailwind CSS**.

## Features
- **Public Registry & Search**: Live platform statistics, category browsing, keyword/city/date filtering, sorting, and pagination.
- **JWT Authentication & RBAC**: BCrypt-hashed passwords, `USER` and `ADMIN` roles, auth endpoint rate limiting, and protected routes.
- **Lost & Found Reporting**: Multi-image upload (Cloudinary REST API with local `./uploads` fallback), private identifying details, and verification questions.
- **Smart Matching Engine**: Weighted Java scoring algorithm comparing category (30%), location proximity (25%), date proximity (20%), and description similarity (25%) with duplicate prevention and real-time notifications.
- **Ownership Verification & Recovery State Machine**: Human-verified claims, private evidence access control, audit logs, and dual-party physical handover confirmation (`ACTIVE -> MATCHED -> CLAIMED -> RECOVERED`).
- **Real-Time Messaging & Notifications**: Spring WebSocket + STOMP with SockJS, read receipts, unread counts, and image attachments.
- **Admin Console**: User suspension, report moderation/flagging, and system audit logs.

## Windows 11 PowerShell Setup

### 1. Configure Environment Variables
```powershell
Copy-Item .env.example .env
```
Update `MONGODB_URI` (local MongoDB or MongoDB Atlas) and `JWT_SECRET` in `.env` or set them in your PowerShell session:
```powershell
$env:MONGODB_URI = "mongodb://localhost:27017/refind"
$env:JWT_SECRET = "ReplaceWithAStrongRandomSecretKeyAtLeast32CharsLong2026!"
```

### 2. Run with Docker Compose (Recommended)
```powershell
docker compose up --build
```
- Frontend: `http://localhost:3000`
- Backend API: `http://localhost:8080`

### 3. Run Locally (Without Docker)

**Backend:**
```powershell
cd backend
mvn spring-boot:run
```

**Frontend:**
```powershell
cd frontend
npm install
npm run dev
```
Open `http://localhost:5173`.

### 4. Run Tests & Production Build
```powershell
# Backend tests
cd backend
mvn test

# Frontend production build
cd ..\frontend
npm run build
```

## Development Seed Accounts
When `SEED_DATA_ENABLED=true` and the database is empty:
- **Admin**: `admin@refind.app` / `Admin@1234`
- **User A**: `alice@refind.app` / `Password@123`
- **User B**: `bob@refind.app` / `Password@123`

## Deployment Guide
- **Frontend (Vercel)**: Connect `frontend/`, set `VITE_API_BASE_URL` to your deployed backend URL, and deploy (`frontend/vercel.json` handles SPA rewrites).
- **Backend (Docker / Cloud Run / Render / Railway)**: Build `backend/Dockerfile` and set `MONGODB_URI`, `JWT_SECRET`, `CORS_ALLOWED_ORIGINS`, and optional `CLOUDINARY_*` / `MAIL_*` environment variables.

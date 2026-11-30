# 🚀 Deployment Guide — BSM Neuro Rehabilitation & Healthcare

This project is structured into **independent, deployment-ready folders**:
- 🌐 **`frontend/`** — React 18 + Vite + Tailwind CSS (Optimized for **Vercel**)
- ⚙️ **`backend/`** — Node.js + Express + Razorpay + MongoDB/In-Memory API (Optimized for **Render**)

---

## 📁 Repository Structure

```plaintext
remix-bsm-neuro-rehabilitation-&-healthcare/
├── frontend/                     # 🌐 Standalone Frontend (Vercel)
│   ├── src/                     # React components, pages, services
│   ├── public/                  # Assets, favicons, sitemaps, robots.txt
│   ├── index.html               # Main HTML entry
│   ├── vite.config.ts           # Vite bundler config
│   ├── tsconfig.json            # TypeScript configuration
│   ├── vercel.json              # Vercel SPA routing configuration
│   ├── package.json             # Frontend dependencies & scripts
│   └── .env.example             # Frontend environment template
│
├── backend/                      # ⚙️ Standalone Backend API (Render)
│   ├── src/
│   │   ├── server.js            # Express API entry point
│   │   ├── config/              # Database & Razorpay setup
│   │   ├── features/
│   │   │   ├── bookings/        # Bookings & Queue REST API
│   │   │   ├── payments/        # Razorpay Orders & Verification API
│   │   │   ├── video/           # Telehealth Google Meet rooms
│   │   │   └── whatsapp/        # WhatsApp dispatch service
│   │   └── models/              # Mongoose schemas (Booking, Patient)
│   ├── package.json             # Backend dependencies & scripts
│   └── .env.example             # Backend environment template
│
├── render.yaml                  # 🚀 Render Blueprint (1-Click Deployment)
├── package.json                 # Monorepo root scripts & workspace manager
└── DEPLOYMENT.md                # This deployment guide
```

---

## Part 1: Deploy Backend on Render (Render.com)

### Option A: 1-Click Blueprint (Recommended)
Because this repository includes a [`render.yaml`](./render.yaml) blueprint file:
1. Go to [Render Dashboard](https://dashboard.render.com).
2. Click **New +** ➔ **Blueprint**.
3. Connect your GitHub repository.
4. Render will automatically detect the settings:
   - **Root Directory**: `backend`
   - **Build Command**: `npm install`
   - **Start Command**: `node src/server.js`
   - **Health Check**: `/api/health`
5. Fill in the Secret Environment Variables:
   - `RAZORPAY_KEY_ID`: `rzp_live_TtiwQV19bzfeIx`
   - `RAZORPAY_KEY_SECRET`: `xLjG1L2v6QTIpVQqVrsnNTkI`
   - `FRONTEND_URL`: `https://your-frontend-app.vercel.app` (or `*`)
   - `MONGODB_URI`: *(Optional: Add MongoDB Atlas connection string, or leave blank to run in robust in-memory mode)*
6. Click **Apply**.
7. Once deployed, copy your backend URL (e.g. `https://bsm-hospital-backend.onrender.com`).

---

### Option B: Manual Web Service Setup on Render
1. Go to [dashboard.render.com](https://dashboard.render.com).
2. Click **New +** ➔ **Web Service** ➔ Connect your repository.
3. Configure the following fields:
   | Setting | Value |
   |---|---|
   | **Name** | `bsm-hospital-backend` |
   | **Region** | Singapore or closest to India |
   | **Root Directory** | `backend` |
   | **Runtime** | `Node` |
   | **Build Command** | `npm install` |
   | **Start Command** | `node src/server.js` |
   | **Plan** | Free |
4. Under **Environment Variables**, add:
   ```env
   NODE_ENV=production
   PORT=10000
   FRONTEND_URL=https://your-frontend-app.vercel.app
   RAZORPAY_KEY_ID=rzp_live_TtiwQV19bzfeIx
   RAZORPAY_KEY_SECRET=xLjG1L2v6QTIpVQqVrsnNTkI
   ```
5. Click **Deploy Web Service**.
6. Verify your backend is running by visiting:
   `https://your-backend.onrender.com/api/health`
   *(It will return `{"status":"ok","service":"BSM Neuro Rehab API",...}`)*

---

## Part 2: Deploy Frontend on Vercel (Vercel.com)

1. Go to [Vercel Dashboard](https://vercel.com/dashboard).
2. Click **Add New...** ➔ **Project**.
3. Import your GitHub repository.
4. In the **Configure Project** screen:
   - **Project Name**: `bsm-neuro-rehab` (or your choice)
   - **Framework Preset**: `Vite`
   - **Root Directory**: Click **Edit** and select **`frontend`**
   - **Build Command**: `npm run build` (Default)
   - **Output Directory**: `dist` (Default)
5. Expand **Environment Variables** and add:
   | Key | Value | Notes |
   |---|---|---|
   | `VITE_API_URL` | `https://your-backend.onrender.com` | Your Render backend URL |
   | `VITE_RAZORPAY_KEY_ID` | `rzp_live_TtiwQV19bzfeIx` | Live Razorpay key |
6. Click **Deploy**.
7. In ~30 seconds, your site will be live at `https://bsm-neuro-rehab.vercel.app`!

---

## Part 3: Local Development (Running Locally)

You can run both platforms using the root scripts or inside their respective folders:

### Option 1: From the Root Directory
```bash
# Terminal 1: Start Frontend on http://localhost:3000
npm run dev

# Terminal 2: Start Backend on http://localhost:5000
npm run server
```

### Option 2: From Respective Folders
```bash
# Frontend
cd frontend
npm run dev

# Backend
cd backend
npm run dev
```

---

## ✅ Deployment Checklist

- [x] `frontend/` has standalone `package.json`, `vite.config.ts`, `tsconfig.json`, and `vercel.json`
- [x] `backend/` has standalone `package.json` with all dependencies (`express`, `cors`, `razorpay`, `mongoose`, etc.)
- [x] Dynamic date validation prevents booking on past dates on both client and server
- [x] Live Razorpay payments fetch and display exact paid amounts without dummy simulation
- [x] Patient bookings and doctor queue status updates persist reliably
- [x] `render.yaml` enables 1-click deployment on Render
- [x] `vercel.json` enables SPA routing with zero 404 errors on page refresh

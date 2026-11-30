/**
 * backend/src/server.js
 * BSM Neuro Rehab Hospital — Express API Server
 * 
 * Port: 5000 (default) or process.env.PORT
 * 
 * Features:
 *  - Video consultation room creation & management
 *  - Razorpay payment order creation & verification
 *  - Real consultation booking management & queue board
 *  - WhatsApp notification dispatch (Twilio / Meta / wa.me)
 *  - MongoDB-ready (graceful fallback to in-memory when no DB)
 */
import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

import videoRoutes from './features/video/videoRoutes.js';
import paymentRoutes from './features/payments/paymentRoutes.js';
import whatsappRoutes from './features/whatsapp/whatsappRoutes.js';
import bookingRoutes from './features/bookings/bookingRoutes.js';
import doctorRoutes, { seedDoctorsIfEmpty } from './features/doctors/doctorRoutes.js';
import legalRoutes, { seedPoliciesIfEmpty } from './features/legal/legalRoutes.js';
import adminAuthRoutes from './features/auth/adminAuthRoutes.js';
import { connectDB } from './config/database.js';

// Setup __dirname for ES modules
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load .env from backend folder first, then workspace root
dotenv.config({ path: path.resolve(__dirname, '../.env') });
dotenv.config({ path: path.resolve(__dirname, '../../.env') });
dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// ── Middlewares ───────────────────────────────────────────────────────────────
const allowedOrigins = [
  'http://localhost:3000',
  'http://localhost:5173',
  process.env.FRONTEND_URL,
].filter(Boolean);

app.use(cors({
  origin: (origin, callback) => {
    // Allow requests with no origin (mobile apps, curl, Postman)
    if (!origin) return callback(null, true);
    // Allow any vercel.app, railway.app, custom domains, or localhost
    if (
      allowedOrigins.includes(origin) ||
      /^https:\/\/.*\.vercel\.app$/.test(origin) ||
      /^https:\/\/.*\.railway\.app$/.test(origin) ||
      /^https:\/\/.*\.up\.railway\.app$/.test(origin) ||
      origin.startsWith('http://localhost:') ||
      origin.startsWith('http://127.0.0.1:') ||
      process.env.NODE_ENV === 'production'
    ) {
      return callback(null, true);
    }
    // Fallback: allow to prevent breaking legitimate patient appointments
    return callback(null, true);
  },
  credentials: true
}));

// Raw body for Razorpay webhook signature verification
app.use('/api/payments/webhook', express.raw({ type: 'application/json' }));

// JSON parser for all other routes (supports compressed profile photo uploads)
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// ── Database Connection ───────────────────────────────────────────────────────
connectDB().then(() => {
  seedDoctorsIfEmpty();
  seedPoliciesIfEmpty();
});

// ── Root Endpoint ─────────────────────────────────────────────────────────────
app.get('/', (_req, res) => {
  res.json({
    status: 'online',
    service: 'BSM Neuro Rehab Hospital API',
    version: '1.0.0',
    documentation: {
      health: '/api/health',
      bookings: '/api/bookings',
      payments: '/api/payments',
      video: '/api/video'
    }
  });
});

// ── Health Check ──────────────────────────────────────────────────────────────
app.get(['/health', '/api/health'], (req, res) => {
  res.status(200).json({
    status: 'ok',
    service: 'BSM Neuro Rehab API',
    version: '1.0.0',
    timestamp: new Date().toISOString(),
    features: {
      video: true,
      payments: !!process.env.RAZORPAY_KEY_ID,
      whatsapp: !!(process.env.TWILIO_ACCOUNT_SID || process.env.WHATSAPP_API_TOKEN),
      database: !!process.env.MONGODB_URI
    }
  });
});

// ── Feature Routes ────────────────────────────────────────────────────────────
app.use('/api/auth', adminAuthRoutes);
app.use('/api/video', videoRoutes);
app.use('/api/payments', paymentRoutes);
app.use('/api/whatsapp', whatsappRoutes);
app.use('/api/bookings', bookingRoutes);
app.use('/api/doctors', doctorRoutes);
app.use('/api/legal', legalRoutes);

// ── Appointments (OPD Forwarding / Backward Compatibility) ────────────────────
app.post('/api/appointments', async (req, res, next) => {
  // Forward to bookingRoutes
  req.url = '/';
  req.body.type = 'in_clinic';
  bookingRoutes(req, res, next);
});

// ── 404 Handler ───────────────────────────────────────────────────────────────
app.use((req, res) => {
  res.status(404).json({ success: false, error: `Route ${req.method} ${req.path} not found` });
});

// ── Global Error Handler ──────────────────────────────────────────────────────
app.use((err, req, res, _next) => {
  console.error('Server Error:', err.message);
  res.status(500).json({ success: false, error: 'Internal server error' });
});

// ── Start Server ──────────────────────────────────────────────────────────────
if (process.env.VERCEL !== '1') {
  app.listen(PORT, '0.0.0.0', () => {
    console.log('\n🏥 BSM Neuro Rehab Hospital — Backend API');
    console.log('==========================================');
    console.log(`🚀 Server running at: http://localhost:${PORT}`);
    console.log(`📡 Health check:      http://localhost:${PORT}/api/health`);
    console.log(`📹 Video API:         http://localhost:${PORT}/api/video`);
    console.log(`💳 Payments API:      http://localhost:${PORT}/api/payments`);
    console.log(`📋 Bookings API:      http://localhost:${PORT}/api/bookings`);
    console.log(`📱 WhatsApp API:      http://localhost:${PORT}/api/whatsapp`);
    console.log(`🗄️  Database:         ${process.env.MONGODB_URI ? 'MongoDB' : 'In-memory (set MONGODB_URI to enable)'}`);
    console.log(`💳 Razorpay:         ${process.env.RAZORPAY_KEY_ID ? `✅ Live (${process.env.RAZORPAY_KEY_ID})` : '⚠️  Mock mode (set RAZORPAY_KEY_ID)'}`);
    console.log('==========================================\n');
  });
}

export default app;

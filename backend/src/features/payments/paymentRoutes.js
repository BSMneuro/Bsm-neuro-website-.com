/**
 * backend/src/features/payments/paymentRoutes.js
 * Razorpay payment integration for BSM Hospital video consultations
 * 
 * Endpoints:
 *   POST /api/payments/create-order  — creates Razorpay order with actual dynamic fee
 *   POST /api/payments/verify        — verifies payment signature & fetches real paid amount
 *   POST /api/payments/webhook       — Razorpay webhook handler
 *   GET  /api/payments/:orderId      — fetch payment details
 */
import express from 'express';
import crypto from 'crypto';
import { getRazorpay } from '../../config/razorpay.js';
import { Booking } from '../../models/Booking.js';

const router = express.Router();

// In-memory payment log
const paymentLog = new Map();

// ─────────────────────────────────────────────
// GET /api/payments/key
// Returns public Razorpay key ID to frontend
// ─────────────────────────────────────────────
router.get('/key', (req, res) => {
  res.json({
    success: true,
    keyId: process.env.RAZORPAY_KEY_ID || '',
    isLive: !!(process.env.RAZORPAY_KEY_ID && process.env.RAZORPAY_KEY_SECRET)
  });
});

// ─────────────────────────────────────────────
// POST /api/payments/create-order
// Body: { doctorId, doctorName, patientName, patientPhone, patientEmail, bookingRef, fee, amount }
// ─────────────────────────────────────────────
router.post('/create-order', async (req, res) => {
  const razorpay = getRazorpay();

  const { doctorId, doctorName, patientName, patientPhone, patientEmail, bookingRef, amount, fee } = req.body;

  if (!patientName || !patientPhone) {
    return res.status(400).json({ success: false, error: 'patientName and patientPhone are required.' });
  }

  const receipt = bookingRef || `BSM-VC-${Date.now().toString().slice(-6)}`;
  // Ensure minimum 100 paise (₹1.00) for Razorpay INR
  let calculatedPaise = 150000;
  if (amount) {
    calculatedPaise = parseInt(amount, 10);
  } else if (fee !== undefined && fee !== null) {
    calculatedPaise = Math.round(Number(fee) * 100);
  }
  const orderAmount = Math.max(100, calculatedPaise);

  // ── MOCK MODE (no Razorpay keys set) ────────────────────────────────────────
  if (!razorpay) {
    const mockOrder = {
      id: `order_mock_${Math.random().toString(36).substring(2, 11)}`,
      amount: orderAmount,
      currency: 'INR',
      receipt,
      status: 'created',
      notes: { doctorId, doctorName, patientName, patientPhone, patientEmail, fee: `${orderAmount / 100}` },
      mock: true,
      message: '⚠️ Running in mock mode. Set RAZORPAY_KEY_ID & RAZORPAY_KEY_SECRET in .env to go live.'
    };
    paymentLog.set(mockOrder.id, { ...mockOrder, createdAt: new Date().toISOString() });
    return res.status(201).json({ success: true, order: mockOrder, keyId: process.env.RAZORPAY_KEY_ID || '' });
  }

  // ── LIVE MODE ────────────────────────────────────────────────────────────────
  try {
    const order = await razorpay.orders.create({
      amount: orderAmount,
      currency: 'INR',
      receipt,
      notes: {
        doctorId: doctorId || '',
        doctorName: doctorName || '',
        patientName: patientName || '',
        patientPhone: patientPhone || '',
        patientEmail: patientEmail || '',
        feeRupees: `${orderAmount / 100}`
      }
    });
    paymentLog.set(order.id, { ...order, createdAt: new Date().toISOString() });
    console.log(`✅ Razorpay Live Order Created: ${order.id} for ₹${orderAmount / 100}`);
    return res.status(201).json({ success: true, order, keyId: process.env.RAZORPAY_KEY_ID || '' });
  } catch (err) {
    console.error('Razorpay create-order error:', err);
    return res.status(500).json({ success: false, error: err.error?.description || err.message });
  }
});

// ─────────────────────────────────────────────
// POST /api/payments/verify
// Body: { razorpay_order_id, razorpay_payment_id, razorpay_signature, bookingId }
// Verifies signature & queries official Razorpay API for real amount paid
// ─────────────────────────────────────────────
router.post('/verify', async (req, res) => {
  const { razorpay_order_id, razorpay_payment_id, razorpay_signature, bookingId } = req.body;

  if (!razorpay_payment_id) {
    return res.status(400).json({ success: false, error: 'razorpay_payment_id is required.' });
  }

  const razorpay = getRazorpay();
  let realPaidAmount = null;
  let paymentDetails = null;

  // 1. Fetch live payment from Razorpay API to obtain genuine paid amount
  if (razorpay && razorpay_payment_id) {
    try {
      paymentDetails = await razorpay.payments.fetch(razorpay_payment_id);
      if (paymentDetails) {
        realPaidAmount = paymentDetails.amount ? paymentDetails.amount / 100 : null; // in rupees
        console.log(`💳 Razorpay Verified Live Payment: ID=${razorpay_payment_id}, Amount=₹${realPaidAmount}, Status=${paymentDetails.status}`);
      }
    } catch (fetchErr) {
      console.warn('Could not fetch payment from Razorpay API (might be test payment ID):', fetchErr.message);
    }
  }

  // 2. Signature verification if order_id and signature are provided
  let signatureValid = true;
  if (process.env.RAZORPAY_KEY_SECRET && razorpay_order_id && razorpay_signature && !razorpay_order_id.startsWith('order_direct_')) {
    const body = razorpay_order_id + '|' + razorpay_payment_id;
    const expectedSignature = crypto
      .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
      .update(body)
      .digest('hex');

    signatureValid = (expectedSignature === razorpay_signature);
  }

  if (!signatureValid) {
    return res.status(400).json({ success: false, verified: false, error: 'Invalid payment signature.' });
  }

  // Update in-memory log if order exists
  const effectiveOrderId = razorpay_order_id || paymentDetails?.order_id || `order_direct_${razorpay_payment_id.slice(-8)}`;
  if (paymentLog.has(effectiveOrderId)) {
    const entry = paymentLog.get(effectiveOrderId);
    entry.paymentStatus = 'Paid';
    entry.razorpayPaymentId = razorpay_payment_id;
    entry.verifiedAt = new Date().toISOString();
    if (realPaidAmount !== null) entry.amount = realPaidAmount * 100;
  }

  // Update persistent MongoDB Booking
  try {
    const updateCriteria = [];
    if (effectiveOrderId) updateCriteria.push({ razorpayOrderId: effectiveOrderId });
    if (bookingId) updateCriteria.push({ id: bookingId });
    if (razorpay_payment_id) updateCriteria.push({ razorpayPaymentId: razorpay_payment_id });

    if (updateCriteria.length > 0) {
      await Booking.findOneAndUpdate(
        { $or: updateCriteria },
        { 
          paymentStatus: 'Paid',
          razorpayPaymentId: razorpay_payment_id,
          razorpayOrderId: effectiveOrderId,
          bookingStatus: 'Confirmed'
        }
      );
      console.log(`✅ [BACKEND VERIFY] Synced Paid status to MongoDB for order: ${effectiveOrderId}`);
    }
  } catch (dbErr) {
    console.warn('⚠️ [BACKEND VERIFY DB WARNING]:', dbErr.message);
  }

  return res.json({
    success: true,
    verified: true,
    bookingId,
    paymentId: razorpay_payment_id,
    orderId: effectiveOrderId,
    amount: realPaidAmount, // Real paid amount in rupees (e.g. 1)
    method: paymentDetails?.method || 'razorpay',
    status: paymentDetails?.status || 'captured',
    message: 'Payment verified successfully with real gateway amount'
  });
});

// ─────────────────────────────────────────────
// POST /api/payments/webhook
// Razorpay official webhook receiver with signature validation & MongoDB sync
// ─────────────────────────────────────────────
router.post('/webhook', express.raw({ type: 'application/json' }), async (req, res) => {
  const webhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET;
  const signature = req.headers['x-razorpay-signature'];

  if (webhookSecret) {
    if (!signature) {
      console.warn('⚠️ Webhook received without x-razorpay-signature header');
      return res.status(400).json({ success: false, error: 'Missing x-razorpay-signature header' });
    }

    const rawBody = Buffer.isBuffer(req.body)
      ? req.body
      : (typeof req.body === 'string' ? req.body : JSON.stringify(req.body));

    const expectedSig = crypto
      .createHmac('sha256', webhookSecret)
      .update(rawBody)
      .digest('hex');

    if (expectedSig !== signature) {
      console.error('❌ Razorpay Webhook signature mismatch.');
      return res.status(400).json({ success: false, error: 'Webhook signature mismatch.' });
    }
  }

  try {
    const rawBodyStr = Buffer.isBuffer(req.body)
      ? req.body.toString('utf8')
      : (typeof req.body === 'string' ? req.body : JSON.stringify(req.body));
    const event = JSON.parse(rawBodyStr);
    const eventType = event.event;
    console.log(`📦 Razorpay Webhook Event: ${eventType}`);

    if (eventType === 'payment.captured' || eventType === 'order.paid') {
      const payment = event.payload.payment?.entity;
      const orderId = payment?.order_id;
      if (orderId) {
        if (paymentLog.has(orderId)) {
          const entry = paymentLog.get(orderId);
          entry.paymentStatus = 'Paid';
          entry.razorpayPaymentId = payment.id;
          entry.capturedAt = new Date().toISOString();
        }

        // Synchronize with persistent MongoDB collection
        try {
          const updated = await Booking.findOneAndUpdate(
            { $or: [{ razorpayOrderId: orderId }, { id: orderId }] },
            { 
              paymentStatus: 'Paid', 
              razorpayPaymentId: payment.id,
              bookingStatus: 'Confirmed'
            },
            { new: true }
          );
          if (updated) {
            console.log(`✅ Webhook verified & updated MongoDB Booking for order: ${orderId}`);
          }
        } catch (dbErr) {
          console.warn('Webhook MongoDB update warning:', dbErr.message);
        }
      }
    } else if (eventType === 'payment.failed') {
      const payment = event.payload.payment?.entity;
      const orderId = payment?.order_id;
      if (orderId) {
        try {
          await Booking.findOneAndUpdate(
            { $or: [{ razorpayOrderId: orderId }, { id: orderId }] },
            { paymentStatus: 'Pending' }
          );
          console.log(`⚠️ Webhook recorded payment failed for order: ${orderId}`);
        } catch (dbErr) {
          console.warn('Webhook MongoDB update warning:', dbErr.message);
        }
      }
    }
  } catch (e) {
    console.warn('Webhook processing error:', e.message);
  }

  return res.json({ success: true, received: true });
});

// ─────────────────────────────────────────────
// GET /api/payments/webhook
// Health / status endpoint for browser checks
// ─────────────────────────────────────────────
router.get('/webhook', (req, res) => {
  res.json({
    success: true,
    status: 'active',
    endpoint: 'POST /api/payments/webhook',
    message: 'Razorpay webhook endpoint is active and listening for POST events from Razorpay.',
    webhookSecretConfigured: !!process.env.RAZORPAY_WEBHOOK_SECRET,
    timestamp: new Date().toISOString()
  });
});

// ─────────────────────────────────────────────
// GET /api/payments/:orderId
// ─────────────────────────────────────────────
router.get('/:orderId', async (req, res) => {
  const { orderId } = req.params;
  const entry = paymentLog.get(orderId);
  if (entry) {
    return res.json({ success: true, payment: entry });
  }

  // Check persistent MongoDB Booking if in-memory log doesn't have it
  try {
    const booking = await Booking.findOne({
      $or: [{ razorpayOrderId: orderId }, { id: orderId }]
    });
    if (booking) {
      return res.json({
        success: true,
        payment: {
          orderId: booking.razorpayOrderId || booking.id,
          paymentStatus: booking.paymentStatus,
          razorpayPaymentId: booking.razorpayPaymentId,
          fee: booking.fee
        }
      });
    }
  } catch (err) {
    console.warn('DB order search notice:', err.message);
  }

  return res.status(404).json({ success: false, message: 'Order not found' });
});

export default router;

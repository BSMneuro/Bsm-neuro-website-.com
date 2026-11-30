/**
 * backend/src/features/whatsapp/whatsappRoutes.js
 * WhatsApp notification & webhook endpoint
 *
 * Endpoints:
 *   GET  /api/whatsapp/webhook          — Meta webhook verification
 *   POST /api/whatsapp/webhook          — Incoming WhatsApp messages
 *   POST /api/whatsapp/send-confirmation — Send booking confirmation
 *   POST /api/whatsapp/send-reminder    — Send appointment reminder
 *   GET  /api/whatsapp/link/:phone      — Generate wa.me link
 */
import express from 'express';
import {
  MessageTemplates,
  sendNotification,
  generateWhatsAppLink
} from '../../services/whatsappService.js';

const router = express.Router();

// ── Meta WhatsApp Webhook Verification ──────────────────────────────────────
router.get('/webhook', (req, res) => {
  const { 'hub.mode': mode, 'hub.challenge': challenge, 'hub.verify_token': token } = req.query;

  if (mode === 'subscribe' && token === process.env.WHATSAPP_VERIFY_TOKEN) {
    console.log('✅ WhatsApp webhook verified');
    return res.status(200).send(challenge);
  }
  return res.status(403).json({ error: 'Verification failed' });
});

// ── Incoming Messages from Patients ─────────────────────────────────────────
router.post('/webhook', (req, res) => {
  const { entry } = req.body;
  if (!entry || !entry.length) return res.sendStatus(200);

  entry.forEach((e) => {
    const changes = e.changes || [];
    changes.forEach((c) => {
      const messages = c.value?.messages || [];
      messages.forEach((msg) => {
        const from = msg.from;
        const text = msg.text?.body || '';
        console.log(`📨 Incoming WhatsApp from ${from}: "${text}"`);

        // TODO: Parse text for appointment requests, booking queries, etc.
        // Auto-reply logic can be added here using the Meta Cloud API
      });
    });
  });

  return res.sendStatus(200);
});

// ── Send Booking Confirmation ────────────────────────────────────────────────
router.post('/send-confirmation', async (req, res) => {
  const { booking } = req.body;

  if (!booking || !booking.patientPhone) {
    return res.status(400).json({ success: false, error: 'booking.patientPhone is required' });
  }

  const message = MessageTemplates.bookingConfirmation(booking);
  const result = await sendNotification(booking.patientPhone, message);

  return res.json({
    success: true,
    mode: result.mode || (result.success ? 'twilio' : 'fallback'),
    result
  });
});

// ── Send Appointment Reminder ────────────────────────────────────────────────
router.post('/send-reminder', async (req, res) => {
  const { booking } = req.body;

  if (!booking || !booking.patientPhone) {
    return res.status(400).json({ success: false, error: 'booking.patientPhone is required' });
  }

  const message = MessageTemplates.appointmentReminder(booking);
  const result = await sendNotification(booking.patientPhone, message);

  return res.json({ success: true, result });
});

// ── Generate wa.me link ──────────────────────────────────────────────────────
router.get('/link/:phone', (req, res) => {
  const { phone } = req.params;
  const text = req.query.text || 'Hello BSM Neuro Rehab, I would like to inquire about a consultation.';
  const link = generateWhatsAppLink(phone, text);
  return res.json({ success: true, link, phone });
});

export default router;


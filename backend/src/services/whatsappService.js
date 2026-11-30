/**
 * backend/src/services/whatsappService.js
 * WhatsApp notification service for BSM Hospital
 * 
 * Supports two modes:
 *   1. wa.me link mode (zero API — current production use)
 *   2. Twilio WhatsApp API (recommended for automated notifications)
 *   3. Meta WhatsApp Business API (for scale)
 *
 * Setup Twilio:
 *   npm install twilio
 *   Set in .env:
 *     TWILIO_ACCOUNT_SID=ACxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
 *     TWILIO_AUTH_TOKEN=xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
 *     TWILIO_WHATSAPP_FROM=whatsapp:+14155238886  (Twilio sandbox)
 *
 * Setup Meta Business API:
 *   WHATSAPP_API_TOKEN=your_meta_business_api_token
 *   WHATSAPP_PHONE_NUMBER_ID=your_phone_number_id
 *   WHATSAPP_VERIFY_TOKEN=your_webhook_verify_token
 */

const HOSPITAL_NAME = 'BSM Neuro Rehab Hospital';
const HOSPITAL_PHONE = '+91 99826 55007';

// ─────────────────────────────────────────────
// Message Templates
// ─────────────────────────────────────────────
export const MessageTemplates = {
  bookingConfirmation: (booking) => `
🏥 *${HOSPITAL_NAME}* — Booking Confirmed!

📋 *Ref:* ${booking.id}
👨‍⚕️ *Doctor:* ${booking.doctorName}
📅 *Date:* ${booking.date} | ⏰ *Slot:* ${booking.timeSlot}
👤 *Patient:* ${booking.patientName}
💳 *Amount Paid:* ₹${booking.fee || 1500} via ${formatPaymentMethod(booking.paymentMethod)}

${booking.type === 'video' ? `🔗 *Your Google Meet Link:*\n${booking.meetLink}\n\n📱 Join from any device — no app needed.` : `📍 *Visit Address:*\nSuraji's Paradise, 76 Jamnapuri,\nMurlipura Scheme, Jaipur 302039`}

📞 Helpline: ${HOSPITAL_PHONE}
*Get well soon! — Team BSM* 🙏
`.trim(),

  appointmentReminder: (booking) => `
⏰ *Appointment Reminder — ${HOSPITAL_NAME}*

Your consultation with *${booking.doctorName}* is scheduled:
📅 *Date:* ${booking.date} | ⏰ *Time:* ${booking.timeSlot}

${booking.type === 'video' ? `🖥️ Join via Google Meet:\n${booking.meetLink}` : `📍 Visit us at:\nMurlipura Scheme, Jaipur 302039`}

Need to reschedule? Call: ${HOSPITAL_PHONE}
`.trim(),

  doctorNotification: (booking) => `
🔔 *New Consultation Booking*

👤 *Patient:* ${booking.patientName} (${booking.patientAge} Y / ${booking.patientGender})
📞 *Phone:* ${booking.patientPhone}
🩺 *Condition:* ${booking.medicalCondition || 'General Assessment'}
📅 *Date:* ${booking.date} | ⏰ *Slot:* ${booking.timeSlot}
💳 *Payment:* ${booking.paymentStatus} (₹${booking.fee})
📋 *Ref:* ${booking.id}
`.trim(),

  enquiryAcknowledgement: (name, phone) => `
🏥 *${HOSPITAL_NAME}*

Dear *${name}*, thank you for reaching out!

Our team will contact you on *${phone}* within 2 hours to schedule your consultation.

📞 Need immediate help? Call: ${HOSPITAL_PHONE}
🌐 Or visit: bsmneurorehab.in

*Team BSM Cares for You* 🙏
`.trim()
};

function formatPaymentMethod(method) {
  const map = {
    razorpay_upi: 'UPI',
    razorpay_card: 'Card',
    razorpay_netbanking: 'Net Banking',
    pay_at_clinic: 'Pay at Clinic'
  };
  return map[method] || method;
}

// ─────────────────────────────────────────────
// Generate wa.me link (Zero API — always works)
// ─────────────────────────────────────────────
export function generateWhatsAppLink(phone, message) {
  const cleaned = phone.replace(/[^\d]/g, '');
  const phoneWithCountry = cleaned.startsWith('91') ? cleaned : `91${cleaned}`;
  const encoded = encodeURIComponent(message);
  return `https://wa.me/${phoneWithCountry}?text=${encoded}`;
}

// ─────────────────────────────────────────────
// Send via Twilio (if configured)
// ─────────────────────────────────────────────
export async function sendWhatsAppTwilio(toPhone, message) {
  const { TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN, TWILIO_WHATSAPP_FROM } = process.env;

  if (!TWILIO_ACCOUNT_SID || !TWILIO_AUTH_TOKEN || !TWILIO_WHATSAPP_FROM) {
    console.warn('Twilio not configured — falling back to wa.me link mode.');
    const link = generateWhatsAppLink(toPhone, message);
    return { success: false, mock: true, link };
  }

  try {
    // Dynamic import to avoid crash when twilio not installed
    const twilio = (await import('twilio')).default;
    const client = twilio(TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN);
    const cleaned = toPhone.replace(/[^\d]/g, '');
    const to = `whatsapp:+${cleaned.startsWith('91') ? cleaned : '91' + cleaned}`;

    const result = await client.messages.create({
      from: TWILIO_WHATSAPP_FROM,
      to,
      body: message
    });

    return { success: true, sid: result.sid, to };
  } catch (err) {
    console.error('Twilio send error:', err.message);
    return { success: false, error: err.message };
  }
}

// ─────────────────────────────────────────────
// Primary send function — auto-selects best mode
// ─────────────────────────────────────────────
export async function sendNotification(toPhone, message) {
  if (process.env.TWILIO_ACCOUNT_SID) {
    return sendWhatsAppTwilio(toPhone, message);
  }
  // Fallback: return the wa.me link for the frontend to open
  const link = generateWhatsAppLink(toPhone, message);
  return { success: true, mode: 'wame_link', link };
}


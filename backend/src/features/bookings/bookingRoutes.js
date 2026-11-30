/**
 * backend/src/features/bookings/bookingRoutes.js
 * Comprehensive REST API for BSM Neuro Rehab Hospital Bookings & Patient Queue
 * Works with MongoDB Atlas when MONGODB_URI is provided, or in-memory store.
 */
import express from 'express';
import { Booking } from '../../models/Booking.js';
import { Patient } from '../../models/Patient.js';
import { isDBConnected } from '../../config/database.js';
import { requireAdminAuth } from '../../middleware/authMiddleware.js';

const router = express.Router();

// In-memory fallback stores
const memoryBookings = new Map();
const memoryPatients = new Map();

// Helper to get today's local date string YYYY-MM-DD
function getTodayString() {
  const d = new Date();
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

// ─────────────────────────────────────────────
// GET /api/bookings
// Returns all bookings sorted by most recent
// ─────────────────────────────────────────────
router.get('/', async (req, res) => {
  try {
    if (isDBConnected()) {
      try {
        const bookings = await Booking.find().sort({ createdAt: -1 });
        return res.json({ success: true, count: bookings.length, bookings });
      } catch (dbErr) {
        console.warn('⚠️ MongoDB query failed, falling back to memory store:', dbErr.message);
      }
    }

    const bookings = Array.from(memoryBookings.values()).sort((a, b) => {
      return new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime();
    });
    return res.json({ success: true, count: bookings.length, bookings });
  } catch (err) {
    console.error('Error fetching bookings:', err);
    return res.status(500).json({ success: false, error: err.message });
  }
});

// ─────────────────────────────────────────────
// POST /api/bookings
// Create a new consultation booking (OPD or Video)
// ─────────────────────────────────────────────
router.post('/', async (req, res) => {
  try {
    const {
      type = 'video',
      doctorId,
      doctorName,
      doctorTitle,
      patientName,
      patientPhone,
      patientEmail = '',
      patientAge = '35',
      patientGender = 'Other',
      medicalCondition = 'General Neurological Evaluation',
      date,
      timeSlot,
      fee = 1500,
      paymentStatus = 'Pending',
      paymentMethod = 'pay_at_clinic',
      razorpayPaymentId = null,
      razorpayOrderId = null,
      meetLink = '',
      inAppVideoRoomId = ''
    } = req.body;

    // Validate required fields
    if (!patientName || !patientName.trim()) {
      return res.status(400).json({ success: false, error: 'Patient name is required.' });
    }
    if (!patientPhone || !patientPhone.trim()) {
      return res.status(400).json({ success: false, error: 'Patient phone number is required.' });
    }
    if (!date) {
      return res.status(400).json({ success: false, error: 'Consultation date is required.' });
    }

    // STRICT VALIDATION: Prevent booking on past dates
    const today = getTodayString();
    if (date < today) {
      return res.status(400).json({
        success: false,
        error: `Cannot book an appointment for a past date (${date}). Please choose today (${today}) or an upcoming date.`
      });
    }

    const prefix = type === 'video' ? 'VC' : 'OPD';
    const bookingId = req.body.id || `BSM-${prefix}-${Math.floor(100000 + Math.random() * 900000)}`;

    const bookingData = {
      id: bookingId,
      type,
      doctorId: doctorId || 'dr-vikash-saini',
      doctorName: doctorName || 'Dr. Vikash Saini (PT)',
      doctorTitle: doctorTitle || 'Founder & Chief Neuro-Physiotherapist',
      patientName: patientName.trim(),
      patientPhone: patientPhone.trim(),
      patientEmail: patientEmail.trim(),
      patientAge,
      patientGender,
      medicalCondition,
      date,
      timeSlot: timeSlot || '04:30 PM',
      fee: Number(fee),
      paymentStatus,
      paymentMethod,
      razorpayPaymentId,
      razorpayOrderId,
      meetLink,
      inAppVideoRoomId: inAppVideoRoomId || `room-${bookingId.toLowerCase()}`,
      bookingStatus: 'Confirmed',
      clinicalNotes: '',
      createdAt: new Date().toISOString()
    };

    if (isDBConnected()) {
      try {
        const newBooking = new Booking(bookingData);
        await newBooking.save();

        // Upsert patient record in MongoDB
        try {
          await Patient.findOneAndUpdate(
            { phone: bookingData.patientPhone },
            {
              $set: {
                name: bookingData.patientName,
                email: bookingData.patientEmail,
                age: bookingData.patientAge,
                gender: bookingData.patientGender,
                assignedDoctor: bookingData.doctorName,
                lastVisitDate: bookingData.date,
                condition: bookingData.medicalCondition,
                status: 'Active'
              },
              $inc: { totalVisits: 1 },
              $setOnInsert: { firstVisitDate: bookingData.date }
            },
            { upsert: true, new: true }
          );
        } catch (patientErr) {
          console.warn('Patient upsert warning:', patientErr.message);
        }

        // Also keep in memory as cache
        memoryBookings.set(bookingId, bookingData);

        return res.status(201).json({ success: true, booking: newBooking });
      } catch (dbSaveErr) {
        console.error('Error saving to MongoDB, falling back to in-memory store:', dbSaveErr.message);
      }
    }

    // In-memory persistence (fallback or standalone)
    memoryBookings.set(bookingId, bookingData);

    // Update in-memory patient
    const existingPatient = memoryPatients.get(bookingData.patientPhone);
    if (existingPatient) {
      existingPatient.totalVisits += 1;
      existingPatient.lastVisitDate = bookingData.date;
      existingPatient.assignedDoctor = bookingData.doctorName;
    } else {
      memoryPatients.set(bookingData.patientPhone, {
        id: `PAT-00${memoryPatients.size + 1}`,
        name: bookingData.patientName,
        phone: bookingData.patientPhone,
        email: bookingData.patientEmail,
        age: bookingData.patientAge,
        gender: bookingData.patientGender,
        condition: bookingData.medicalCondition,
        firstVisitDate: bookingData.date,
        lastVisitDate: bookingData.date,
        totalVisits: 1,
        assignedDoctor: bookingData.doctorName,
        status: 'Active'
      });
    }

    return res.status(201).json({ success: true, booking: bookingData });
  } catch (err) {
    console.error('Error creating booking:', err);
    return res.status(500).json({ success: false, error: err.message });
  }
});

// ─────────────────────────────────────────────
// PATCH /api/bookings/:id/status
// Update queue status (Admin Only)
// ─────────────────────────────────────────────
router.patch('/:id/status', requireAdminAuth, async (req, res) => {
  try {
    const { id } = req.params;
    const { status, clinicalNotes } = req.body;

    const validStatuses = ['Confirmed', 'Waiting_Queue', 'In_Consultation', 'Completed', 'Cancelled'];
    if (status && !validStatuses.includes(status)) {
      return res.status(400).json({ success: false, error: `Invalid status. Must be one of: ${validStatuses.join(', ')}` });
    }

    if (isDBConnected()) {
      const updateFields = {};
      if (status) updateFields.bookingStatus = status;
      if (clinicalNotes !== undefined) updateFields.clinicalNotes = clinicalNotes;

      const updated = await Booking.findOneAndUpdate(
        { id },
        { $set: updateFields },
        { new: true }
      );

      if (!updated) {
        return res.status(404).json({ success: false, error: 'Booking not found.' });
      }
      return res.json({ success: true, booking: updated });
    }

    const existing = memoryBookings.get(id);
    if (!existing) {
      return res.status(404).json({ success: false, error: 'Booking not found in memory.' });
    }

    if (status) existing.bookingStatus = status;
    if (clinicalNotes !== undefined) existing.clinicalNotes = clinicalNotes;
    existing.updatedAt = new Date().toISOString();

    return res.json({ success: true, booking: existing });
  } catch (err) {
    console.error('Error updating booking status:', err);
    return res.status(500).json({ success: false, error: err.message });
  }
});

// ─────────────────────────────────────────────
// GET /api/bookings/patients
// Returns all patient records (Admin Only)
// ─────────────────────────────────────────────
router.get('/patients', requireAdminAuth, async (req, res) => {
  try {
    if (isDBConnected()) {
      const patients = await Patient.find().sort({ updatedAt: -1 });
      return res.json({ success: true, count: patients.length, patients });
    }
    const patients = Array.from(memoryPatients.values());
    return res.json({ success: true, count: patients.length, patients });
  } catch (err) {
    return res.status(500).json({ success: false, error: err.message });
  }
});

export default router;

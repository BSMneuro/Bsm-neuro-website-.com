import express from 'express';
import { 
  DOCTOR_MEET_LINKS, 
  getDoctorPermanentMeet, 
  getGoogleOAuth2Client, 
  getAuthUrl,
  createRealGoogleMeetRoom,
  deleteGoogleMeetEvent
} from '../../services/googleMeetService.js';
import { Doctor } from '../../models/Doctor.js';
import { isDBConnected } from '../../config/database.js';
import { requireAdminAuth } from '../../middleware/authMiddleware.js';

const router = express.Router();

// In-memory consultations room registry
const activeRooms = new Map();

/**
 * Generate a new live Google Meet link via Google Calendar API
 * POST /api/video/generate-meet
 */
router.post('/generate-meet', requireAdminAuth, async (req, res) => {
  try {
    const { doctorName } = req.body;
    const summary = doctorName ? `BSM Consultation Room — ${doctorName}` : 'BSM Neuro Rehab Consultation Room';
    const room = await createRealGoogleMeetRoom(summary);

    if (room && room.meetLink) {
      return res.json({
        success: true,
        meetLink: room.meetLink,
        meetCode: room.meetCode,
        eventId: room.eventId
      });
    }

    // High quality fallback if Google Token requires consent refresh
    return res.status(500).json({
      success: false,
      error: 'Google Meet API could not generate conference room. Please verify token.json or Google Calendar API access.'
    });
  } catch (err) {
    return res.status(500).json({ success: false, error: err.message });
  }
});

/**
 * Delete a Google Meet room by Event ID
 * DELETE /api/video/meet-event/:eventId
 */
router.delete('/meet-event/:eventId', requireAdminAuth, async (req, res) => {
  try {
    const { eventId } = req.params;
    const deleted = await deleteGoogleMeetEvent(eventId);
    return res.json({ success: deleted });
  } catch (err) {
    return res.status(500).json({ success: false, error: err.message });
  }
});

/**
 * Fetch permanent Meet links for all hospital doctors
 * GET /api/video/doctors-permanent-links
 */
router.get('/doctors-permanent-links', async (req, res) => {
  try {
    let result = { ...DOCTOR_MEET_LINKS };
    if (isDBConnected()) {
      const dbDocs = await Doctor.find({ isActive: true });
      for (const d of dbDocs) {
        if (d.permanentMeetCode) {
          result[d.id] = {
            name: d.name,
            role: d.title || d.role || 'Consultant',
            meetCode: d.permanentMeetCode,
            meetLink: d.meetLink || `https://meet.google.com/${d.permanentMeetCode}`,
            spaceName: `spaces/BSM-${d.id}`
          };
        }
      }
    }
    return res.json({
      success: true,
      hospital: 'BSM Neuro Rehabilitation & Healthcare',
      doctors: result
    });
  } catch (err) {
    return res.json({
      success: true,
      hospital: 'BSM Neuro Rehabilitation & Healthcare',
      doctors: DOCTOR_MEET_LINKS
    });
  }
});

/**
 * Fetch permanent Meet link for a specific doctor
 * GET /api/video/doctor/:doctorId/meet-link
 */
router.get('/doctor/:doctorId/meet-link', async (req, res) => {
  const { doctorId } = req.params;
  try {
    if (isDBConnected()) {
      const doc = await Doctor.findOne({ id: doctorId });
      // If doctor is deleted or inactive, forget their link
      if (!doc || !doc.isActive || !doc.permanentMeetCode) {
        return res.status(404).json({
          success: false,
          error: 'Doctor not found or has been removed from hospital faculty.'
        });
      }
      return res.json({
        success: true,
        doctorId,
        name: doc.name,
        role: doc.title || doc.role,
        meetCode: doc.permanentMeetCode,
        meetLink: doc.meetLink || `https://meet.google.com/${doc.permanentMeetCode}`
      });
    }
  } catch (err) {
    // fallback
  }

  const meetInfo = getDoctorPermanentMeet(doctorId);
  return res.json({
    success: true,
    doctorId,
    ...meetInfo
  });
});

/**
 * Get Google OAuth URL using credential.json config
 * GET /api/video/google-auth-url
 */
router.get('/google-auth-url', (req, res) => {
  try {
    const oauth2Client = getGoogleOAuth2Client();
    const url = getAuthUrl(oauth2Client);
    return res.json({ success: true, authUrl: url });
  } catch (err) {
    return res.status(500).json({ success: false, error: err.message });
  }
});

/**
 * Create or initialize a video consultation room (linking doctor permanent Google Meet)
 * POST /api/video/create-room
 */
router.post('/create-room', (req, res) => {
  try {
    const { doctorId, patientName, patientPhone, date, timeSlot } = req.body;
    const doctorMeet = getDoctorPermanentMeet(doctorId);
    const roomId = `room-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`;
    
    const roomData = {
      roomId,
      doctorId: doctorId || 'dr-vikash-saini',
      doctorName: doctorMeet.name,
      doctorRole: doctorMeet.role,
      meetLink: doctorMeet.meetLink,
      meetCode: doctorMeet.meetCode,
      patientName: patientName || 'Patient',
      patientPhone: patientPhone || '',
      date: date || new Date().toISOString().split('T')[0],
      timeSlot: timeSlot || '04:30 PM',
      status: 'active',
      createdAt: new Date().toISOString(),
      token: `tok_${Math.random().toString(36).substring(2, 10)}`
    };

    activeRooms.set(roomId, roomData);

    return res.status(201).json({
      success: true,
      message: 'Consultation room created with doctor permanent Google Meet link',
      room: roomData
    });
  } catch (error) {
    return res.status(500).json({ success: false, error: error.message });
  }
});

/**
 * Fetch consultation room status
 * GET /api/video/room/:roomId
 */
router.get('/room/:roomId', (req, res) => {
  const { roomId } = req.params;
  const room = activeRooms.get(roomId);
  
  if (!room) {
    return res.status(404).json({ success: false, message: 'Room not found or expired' });
  }

  return res.json({ success: true, room });
});

/**
 * End or close a consultation room
 * POST /api/video/end-call
 */
router.post('/end-call', (req, res) => {
  const { roomId } = req.body;
  if (roomId && activeRooms.has(roomId)) {
    const room = activeRooms.get(roomId);
    room.status = 'completed';
    room.endedAt = new Date().toISOString();
    return res.json({ success: true, message: 'Call ended successfully', room });
  }
  return res.status(404).json({ success: false, message: 'Room ID not found' });
});

export default router;

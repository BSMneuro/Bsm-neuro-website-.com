/**
 * backend/src/features/doctors/doctorRoutes.js
 * Comprehensive REST API for Doctor Management backed by MongoDB Atlas
 */
import express from 'express';
import { Doctor } from '../../models/Doctor.js';
import { isDBConnected } from '../../config/database.js';
import { requireAdminAuth } from '../../middleware/authMiddleware.js';
import { createRealGoogleMeetRoom, deleteGoogleMeetEvent } from '../../services/googleMeetService.js';

const router = express.Router();

// Fallback seed doctors if MongoDB is initializing
const DEFAULT_FACULTY = [
  {
    id: 'dr-vikash-saini',
    name: 'Dr. Vikas Saini (PT)',
    title: 'Senior Consultant – Neurophysiotherapy & Neurological Rehabilitation',
    role: 'Founder, Managing Director & Senior Consultant',
    qualifications: 'BPT, MPT (Neurology)',
    specialties: ['Stroke & Hemiplegia Rehab', 'Spinal Cord Injuries', 'Traumatic Brain Injuries', 'Individualized Neuro-Rehab'],
    whatTheyTreat: [
      'Brain Stroke Recovery & Hemiplegia',
      'Spinal Cord Injuries (Paraplegia/Quadriplegia)',
      'Traumatic Brain Injuries & Movement Disorders',
      'Paralysis, Spasticity & Balance Retraining',
      'Restoring Mobility & Functional Independence'
    ],
    videoConsultFee: 1000,
    permanentMeetCode: 'ccw-ijzj-snc',
    meetLink: 'https://meet.google.com/ccw-ijzj-snc',
    experience: '17+ Years of Experience',
    availability: 'Monday – Saturday: 9:00 AM – 7:00 PM',
    bio: "Specializes in neurological rehabilitation, including stroke, spinal cord injuries, traumatic brain injuries, and other neurological disorders.",
    department: 'neuro',
    roomNumber: 'OPD Room 101',
    isActive: true
  },
  {
    id: 'dr-anil-choudhary',
    name: 'Dr. Anil Chaudhary (PT)',
    title: 'Senior Consultant – Sports Physiotherapy & Injury Rehabilitation',
    role: 'Clinical Lead for Sports & Musculoskeletal Recovery',
    qualifications: 'BPT, MPT (Sports)',
    specialties: ['Sports Injury Rehabilitation', 'Musculoskeletal Disorders', 'Performance Recovery', 'Injury Prevention'],
    whatTheyTreat: [
      'Sports Injury Rehabilitation & ACL Tears',
      'Musculoskeletal Disorders & Joint Pain',
      'Strength, Mobility & Peak Performance Recovery',
      'Spine, Sciatica & Slip Disc Care',
      'Post-Surgical Joint & Ligament Rehab'
    ],
    videoConsultFee: 1000,
    permanentMeetCode: 'kej-khhb-you',
    meetLink: 'https://meet.google.com/kej-khhb-you',
    experience: '15+ Years of Experience',
    availability: 'Monday – Saturday: 9:00 AM – 7:00 PM',
    bio: 'Specializes in sports injury rehabilitation, musculoskeletal disorders, and performance recovery.',
    department: 'therapy',
    roomNumber: 'OPD Room 102',
    isActive: true
  },
  {
    id: 'dr-sandeep-sharma',
    name: 'Dr. Sandeep Sharma (PT)',
    title: 'Senior Consultant – Pediatric Physiotherapy & Developmental Rehabilitation',
    role: 'Clinical Consultant for Pediatric Development',
    qualifications: 'BPT, MPT, PDA',
    specialties: ['Pediatric Developmental Conditions', 'Motor Dysfunction Rehabilitation', 'Functional Movement Abilities', 'Sensory & Milestone Care'],
    whatTheyTreat: [
      'Pediatric Developmental Conditions & Delayed Milestones',
      'Cerebral Palsy, Autism & Motor Dysfunction',
      'Individualized Pediatric Physical Therapy',
      'Improving Movement Abilities & Long-Term Independence',
      'Sensory Gym & Functional Posture Retraining'
    ],
    videoConsultFee: 1000,
    permanentMeetCode: 'tna-fykz-etm',
    meetLink: 'https://meet.google.com/tna-fykz-etm',
    experience: '26+ Years of Experience',
    availability: 'Monday – Saturday: 9:00 AM – 7:00 PM',
    bio: 'Brings over 26 years of experience in physiotherapy and rehabilitation, with a focus on pediatric developmental conditions.',
    department: 'developmental',
    roomNumber: 'OPD Room 103',
    isActive: true
  },
  {
    id: 'mrs-anita-saini',
    name: 'Mrs. Anita Saini',
    title: 'Director At BSM and Mamatva Child Developmental Centre',
    role: 'Clinical Operations & Family Support',
    qualifications: 'Director, BSM Neuro Rehab and Mamatva Child Developmental Centre',
    specialties: ['Patient Advocacy', 'Rehab Pathway Coordination', 'Caregiver Counseling'],
    whatTheyTreat: [
      'Admission Guidance & Inpatient Planning',
      'Mamatva Child Development Enrolment',
      'Caregiver Counseling & Stress Respite',
      'Rehabilitation Package Estimation'
    ],
    videoConsultFee: 1000,
    permanentMeetCode: 'jzt-tndu-ooo',
    meetLink: 'https://meet.google.com/jzt-tndu-ooo',
    experience: '20+ Years Centre Leadership',
    availability: 'Monday – Saturday: 9:00 AM – 7:00 PM',
    bio: 'Leading administration and patient advocacy at BSM Neuro Rehab.',
    department: 'general',
    roomNumber: 'Admin Office',
    isActive: true
  }
];

// Helper to seed doctors if database collection is empty
export async function seedDoctorsIfEmpty() {
  if (!isDBConnected()) return;
  try {
    const count = await Doctor.countDocuments();
    if (count === 0) {
      console.log('🌱 Seeding initial 4 faculty doctors into MongoDB...');
      await Doctor.insertMany(DEFAULT_FACULTY);
      console.log('✅ Initial doctors successfully seeded in MongoDB.');
    }
  } catch (err) {
    console.warn('Doctor auto-seed note:', err.message);
  }
}

// ─────────────────────────────────────────────
// GET /api/doctors
// Fetch all doctors from MongoDB
// ─────────────────────────────────────────────
router.get('/', async (req, res) => {
  try {
    if (isDBConnected()) {
      let doctors = await Doctor.find({ isActive: true });
      if (doctors.length === 0) {
        await Doctor.insertMany(DEFAULT_FACULTY);
        doctors = await Doctor.find({ isActive: true });
      }
      return res.json({ success: true, count: doctors.length, doctors });
    }
    return res.json({ success: true, count: DEFAULT_FACULTY.length, doctors: DEFAULT_FACULTY });
  } catch (err) {
    return res.status(500).json({ success: false, error: err.message });
  }
});

// ─────────────────────────────────────────────
// POST /api/doctors
// Add a new doctor (Admin Only)
// ─────────────────────────────────────────────
router.post('/', requireAdminAuth, async (req, res) => {
  try {
    const docData = req.body;
    if (!docData.name) {
      return res.status(400).json({ success: false, error: 'Doctor name is required.' });
    }

    if (!docData.id) {
      docData.id = `dr-${docData.name.toLowerCase().replace(/[^a-z0-9]/g, '-')}`;
    }

    // Attempt to provision a live Google Meet room via Google Calendar API if not already provided
    if (!docData.permanentMeetCode) {
      try {
        const liveMeet = await createRealGoogleMeetRoom(`BSM Consultation — ${docData.name}`);
        if (liveMeet && liveMeet.meetCode) {
          docData.permanentMeetCode = liveMeet.meetCode;
          docData.meetLink = liveMeet.meetLink;
        }
      } catch (meetErr) {
        console.warn('Live Google Meet API room creation failed, falling back to clean format:', meetErr.message);
      }
    }

    if (!docData.permanentMeetCode) {
      const chars = 'abcdefghijklmnopqrstuvwxyz';
      const part1 = Array.from({ length: 3 }, () => chars[Math.floor(Math.random() * chars.length)]).join('');
      const part2 = Array.from({ length: 4 }, () => chars[Math.floor(Math.random() * chars.length)]).join('');
      const part3 = Array.from({ length: 3 }, () => chars[Math.floor(Math.random() * chars.length)]).join('');
      docData.permanentMeetCode = `${part1}-${part2}-${part3}`;
    }
    docData.meetLink = docData.meetLink || `https://meet.google.com/${docData.permanentMeetCode}`;
    docData.isActive = true;

    if (isDBConnected()) {
      const created = await Doctor.findOneAndUpdate(
        { id: docData.id },
        { $set: docData },
        { upsert: true, new: true }
      );
      return res.status(201).json({ success: true, doctor: created });
    }

    return res.status(201).json({ success: true, doctor: docData });
  } catch (err) {
    return res.status(500).json({ success: false, error: err.message });
  }
});

// ─────────────────────────────────────────────
// PUT /api/doctors/:id
// Update doctor details (Admin Only)
// ─────────────────────────────────────────────
router.put('/:id', requireAdminAuth, async (req, res) => {
  try {
    const { id } = req.params;
    const { _id, __v, createdAt, updatedAt, ...updates } = req.body;

    if (isDBConnected()) {
      const updated = await Doctor.findOneAndUpdate(
        { id },
        { $set: updates },
        { new: true }
      );
      if (!updated) {
        return res.status(404).json({ success: false, error: 'Doctor not found' });
      }
      return res.json({ success: true, doctor: updated });
    }

    return res.json({ success: true, doctor: { id, ...updates } });
  } catch (err) {
    return res.status(500).json({ success: false, error: err.message });
  }
});

// ─────────────────────────────────────────────
// DELETE /api/doctors/:id
// Remove / archive doctor and revoke their Meet link (Admin Only)
// ─────────────────────────────────────────────
router.delete('/:id', requireAdminAuth, async (req, res) => {
  try {
    const { id } = req.params;
    if (isDBConnected()) {
      const doc = await Doctor.findOne({ id });
      if (doc && doc.googleCalendarEventId) {
        // Automatically delete the Google Calendar event to free the meet resource
        await deleteGoogleMeetEvent(doc.googleCalendarEventId);
      }

      // Clear their meet link and mark inactive in MongoDB
      await Doctor.findOneAndUpdate(
        { id }, 
        { 
          $set: { 
            isActive: false, 
            permanentMeetCode: '', 
            meetLink: '',
            googleCalendarEventId: ''
          } 
        }
      );
      return res.json({ success: true, message: 'Doctor archived and Google Meet link deleted.' });
    }
    return res.json({ success: true, message: 'Doctor archived.' });
  } catch (err) {
    return res.status(500).json({ success: false, error: err.message });
  }
});

export default router;

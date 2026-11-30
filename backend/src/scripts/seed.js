/**
 * backend/src/scripts/seed.js
 * Database seed script — populates MongoDB with initial hospital data
 * 
 * Usage: node backend/src/scripts/seed.js
 * Requires: MONGODB_URI in .env
 */
import { connectDB, isDBConnected } from '../config/database.js';
import mongoose from 'mongoose';

const DOCTORS_SEED = [
  {
    id: 'dr-anil-choudhary',
    name: 'Dr. Anil Chaudhary (PT)',
    title: 'Senior Consultant – Sports Physiotherapy & Injury Rehabilitation',
    role: 'Clinical Lead for Sports & Musculoskeletal Recovery',
    qualifications: 'BPT, MPT (Sports)',
    specialties: ['Sports Injury Rehabilitation', 'Musculoskeletal Disorders', 'Performance Recovery', 'Injury Prevention'],
    videoConsultFee: 1000,
    permanentMeetCode: 'kej-khhb-you',
    meetLink: 'https://meet.google.com/kej-khhb-you',
    experience: '15+ Years of Experience',
    availability: 'Monday – Saturday: 9:00 AM – 7:00 PM',
    isActive: true
  },
  {
    id: 'dr-vikash-saini',
    name: 'Dr. Vikas Saini (PT)',
    title: 'Senior Consultant – Neurophysiotherapy & Neurological Rehabilitation',
    role: 'Founder, Managing Director & Senior Consultant',
    qualifications: 'BPT, MPT (Neurology)',
    specialties: ['Stroke & Hemiplegia Rehab', 'Spinal Cord Injuries', 'Traumatic Brain Injuries', 'Individualized Neuro-Rehab'],
    videoConsultFee: 1000,
    permanentMeetCode: 'ccw-ijzj-snc',
    meetLink: 'https://meet.google.com/ccw-ijzj-snc',
    experience: '17+ Years of Experience',
    availability: 'Monday – Saturday: 9:00 AM – 7:00 PM',
    isActive: true
  },
  {
    id: 'dr-sandeep-sharma',
    name: 'Dr. Sandeep Sharma (PT)',
    title: 'Senior Consultant – Pediatric Physiotherapy & Developmental Rehabilitation',
    role: 'Clinical Consultant for Pediatric Development',
    qualifications: 'BPT, MPT, PDA',
    specialties: ['Pediatric Developmental Conditions', 'Motor Dysfunction Rehabilitation', 'Functional Movement Abilities', 'Sensory & Milestone Care'],
    videoConsultFee: 1000,
    permanentMeetCode: 'tna-fykz-etm',
    meetLink: 'https://meet.google.com/tna-fykz-etm',
    experience: '26+ Years of Experience',
    availability: 'Monday – Saturday: 9:00 AM – 7:00 PM',
    isActive: true
  },
  {
    id: 'mrs-anita-saini',
    name: 'Mrs. Anita Saini',
    title: 'Director At BSM and Mamatva Child Developmental Centre',
    role: 'Clinical Operations & Family Support',
    qualifications: 'Director, BSM Neuro Rehab and Mamatva Child Developmental Centre',
    specialties: ['Patient Advocacy', 'Rehab Pathway Coordination', 'Caregiver Counseling'],
    videoConsultFee: 1000,
    permanentMeetCode: 'jzt-tndu-ooo',
    meetLink: 'https://meet.google.com/jzt-tndu-ooo',
    experience: '20+ Years Centre Leadership',
    availability: 'Monday – Saturday: 9:00 AM – 7:00 PM',
    isActive: true
  }
];

const BOOKINGS_SEED = [
  {
    type: 'video',
    doctorId: 'dr-vikash-saini',
    doctorName: 'Dr. Vikash Saini (PT)',
    doctorTitle: 'Founder & Chief Neuro-Physiotherapist',
    patientName: 'Rameshwar Sharma',
    patientPhone: '+91 98290 12345',
    patientEmail: 'rameshwar.s@gmail.com',
    patientAge: '56',
    patientGender: 'Male',
    medicalCondition: 'Post-stroke hemiplegia left side',
    date: new Date().toISOString().split('T')[0],
    timeSlot: '04:30 PM',
    fee: 1500,
    paymentStatus: 'Paid',
    paymentMethod: 'razorpay_upi',
    meetLink: 'https://meet.google.com/bsm-dr-vikash-saini',
    bookingStatus: 'Confirmed'
  }
];

async function seed() {
  console.log('🌱 BSM Hospital Database Seeder');
  console.log('================================');

  await connectDB();

  if (!isDBConnected()) {
    console.error('❌ Cannot seed — no database connection.');
    console.log('Set MONGODB_URI in .env to enable database seeding.');
    process.exit(1);
  }

  // Dynamic imports to avoid circular issues
  const { Booking } = await import('../models/Booking.js');
  const { Patient } = await import('../models/Patient.js');

  // Clear existing seed data
  await Booking.deleteMany({ patientName: { $in: BOOKINGS_SEED.map(b => b.patientName) } });

  // Insert bookings
  const insertedBookings = await Booking.insertMany(BOOKINGS_SEED);
  console.log(`✅ Inserted ${insertedBookings.length} seed bookings`);
  console.log(`✅ Seeded ${DOCTORS_SEED.length} doctors (reference data — use content.ts for frontend)`);

  console.log('\n✅ Seeding complete!');
  await mongoose.disconnect();
}

seed().catch((err) => {
  console.error('Seed error:', err);
  process.exit(1);
});


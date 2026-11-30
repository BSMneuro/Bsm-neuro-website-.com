/**
 * backend/src/models/Doctor.js
 * Mongoose schema for hospital doctors & clinical faculty
 */
import mongoose from 'mongoose';

const DoctorSchema = new mongoose.Schema({
  id: { type: String, required: true, unique: true, index: true },
  name: { type: String, required: true },
  title: { type: String, default: '' },
  role: { type: String, default: '' },
  qualifications: { type: String, default: '' },
  specialties: [{ type: String }],
  whatTheyTreat: [{ type: String }],
  videoConsultFee: { type: Number, default: 1000 },
  permanentMeetCode: { type: String, default: '' },
  meetLink: { type: String, default: '' },
  googleCalendarEventId: { type: String, default: '' },
  experience: { type: String, default: '' },
  availability: { type: String, default: 'Monday – Saturday: 9:00 AM – 7:00 PM | Sunday: 9:00 AM – 1:00 PM' },
  customWeekdaySlots: [{ type: String }],
  customSundaySlots: [{ type: String }],
  bio: { type: String, default: '' },
  image: { type: String, default: '' },
  department: { type: String, default: 'neuro' },
  roomNumber: { type: String, default: 'OPD Room 101' },
  isActive: { type: Boolean, default: true }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

export const Doctor = mongoose.models.Doctor || mongoose.model('Doctor', DoctorSchema);
export default Doctor;

/**
 * backend/src/models/Patient.js
 * Mongoose schema for patient records
 */
import mongoose from 'mongoose';

const PatientSchema = new mongoose.Schema({
  name: { type: String, required: true, index: true },
  phone: { type: String, required: true, unique: true, index: true },
  email: { type: String, default: '' },
  age: { type: String, default: '' },
  gender: { type: String, enum: ['Male', 'Female', 'Child', 'Other'], default: 'Other' },
  condition: { type: String, default: '' },
  firstVisitDate: { type: String, default: '' },
  lastVisitDate: { type: String, default: '' },
  totalVisits: { type: Number, default: 0 },
  assignedDoctor: { type: String, default: '' },
  status: { type: String, enum: ['Active', 'Discharged', 'Under-Evaluation'], default: 'Active' },
  medicalHistory: { type: String, default: '' },
  prescriptionNotes: { type: String, default: '' },
  // WhatsApp opt-in tracking
  whatsappOptIn: { type: Boolean, default: true }
}, {
  timestamps: true,
  toJSON: { virtuals: true }
});

export const Patient = mongoose.models.Patient || mongoose.model('Patient', PatientSchema);
export default Patient;


/**
 * backend/src/models/Booking.js
 * Mongoose schema for consultation bookings
 * Mirrors the BookingRecord interface in src/services/hospitalStore.ts
 * 
 * When MONGODB_URI is set, all bookings persist to MongoDB.
 * When not set, the Express API falls back to in-memory Map store.
 */
import mongoose from 'mongoose';

const BookingSchema = new mongoose.Schema({
  id: { type: String, unique: true, index: true },
  type: { type: String, enum: ['video', 'in_clinic'], required: true },
  doctorId: { type: String, required: true, index: true },
  doctorName: { type: String, required: true },
  doctorTitle: { type: String, default: '' },
  patientName: { type: String, required: true },
  patientPhone: { type: String, required: true },
  patientEmail: { type: String, default: '' },
  patientAge: { type: String, default: '' },
  patientGender: { type: String, enum: ['Male', 'Female', 'Child', 'Other'], default: 'Other' },
  medicalCondition: { type: String, default: 'General Consultation' },
  date: { type: String, required: true, index: true },
  timeSlot: { type: String, required: true },
  fee: { type: Number, default: 1500 },
  paymentStatus: { type: String, enum: ['Paid', 'Pending', 'Refunded'], default: 'Pending', index: true },
  paymentMethod: {
    type: String,
    enum: ['razorpay_upi', 'razorpay_card', 'razorpay_netbanking', 'pay_at_clinic'],
    default: 'pay_at_clinic'
  },
  razorpayPaymentId: { type: String, default: null },
  razorpayOrderId: { type: String, default: null },
  meetLink: { type: String, default: '' },
  inAppVideoRoomId: { type: String, default: '' },
  bookingStatus: {
    type: String,
    enum: ['Confirmed', 'Waiting_Queue', 'In_Consultation', 'Completed', 'Cancelled'],
    default: 'Confirmed',
    index: true
  },
  clinicalNotes: { type: String, default: '' },
  // WhatsApp notification tracking
  whatsappNotified: { type: Boolean, default: false },
  whatsappMessageId: { type: String, default: null }
}, {
  timestamps: true, // adds createdAt + updatedAt
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Auto-generate BSM booking ID if not set
BookingSchema.pre('save', function() {
  if (!this.id) {
    const prefix = this.type === 'video' ? 'VC' : 'OPD';
    this.id = `BSM-${prefix}-${Math.floor(100000 + Math.random() * 900000)}`;
  }
});

BookingSchema.index({ date: 1, doctorId: 1 });
BookingSchema.index({ patientPhone: 1 });

export const Booking = mongoose.models.Booking || mongoose.model('Booking', BookingSchema);
export default Booking;


/**
 * backend/src/models/LegalPolicy.js
 * Mongoose schema for dynamic Privacy Policy and Terms of Service
 */
import mongoose from 'mongoose';

const LegalPolicySchema = new mongoose.Schema({
  type: { 
    type: String, 
    required: true, 
    unique: true, 
    enum: ['privacy-policy', 'terms-and-conditions'] 
  },
  title: { type: String, required: true },
  content: { type: String, required: true },
  lastUpdated: { type: String, default: '30 October 2026' }
}, {
  timestamps: true
});

export const LegalPolicy = mongoose.models.LegalPolicy || mongoose.model('LegalPolicy', LegalPolicySchema);
export default LegalPolicy;

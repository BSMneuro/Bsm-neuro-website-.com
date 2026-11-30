import React, { useState } from 'react';
import {
  User, Phone, Mail, Calendar, Clock, MessageSquare,
  CheckCircle2, AlertCircle, Send, ArrowLeft, MapPin,
  Video, Stethoscope, ChevronDown, Sparkles, Shield
} from 'lucide-react';
import { HOSPITAL_INFO, SERVICES_DATA } from '../data/content';
import { HospitalStore, getTodayLocalDate } from '../services/hospitalStore';

interface ConsultancyPageProps {
  onBack: () => void;
  onOpenVideoConsult: (doctorId?: string) => void;
}

type ConsultMode = 'in_person' | 'video' | 'callback';

interface FormData {
  fullName: string;
  phone: string;
  email: string;
  age: string;
  gender: string;
  serviceId: string;
  consultMode: ConsultMode;
  preferredDate: string;
  preferredTime: string;
  medicalHistory: string;
  currentMedications: string;
  chiefComplaint: string;
  referredBy: string;
}

const GENDER_OPTIONS = ['Male', 'Female', 'Child (under 18)', 'Other'];
const REFERRED_OPTIONS = ['Search (Google)', 'Social Media', 'Doctor Referral', 'Friend / Family', 'Previous Patient', 'Other'];

export const ConsultancyPage: React.FC<ConsultancyPageProps> = ({ onBack, onOpenVideoConsult }) => {
  const [form, setForm] = useState<FormData>({
    fullName: '',
    phone: '',
    email: '',
    age: '',
    gender: 'Male',
    serviceId: 'neuro-rehabilitation',
    consultMode: 'in_person',
    preferredDate: '',
    preferredTime: 'morning',
    medicalHistory: '',
    currentMedications: '',
    chiefComplaint: '',
    referredBy: 'Search (Google)'
  });

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitted, setSubmitted] = useState<{ refId: string; name: string } | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const set = (field: keyof FormData) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    setForm(prev => ({ ...prev, [field]: e.target.value }));
    setErrors(prev => { const n = { ...prev }; delete n[field]; return n; });
  };

  const validate = () => {
    const e: Record<string, string> = {};
    if (!form.fullName.trim()) e.fullName = 'Full name is required.';
    if (!form.phone.trim() || !/^[\d\s\-\+\(\)]{8,20}$/.test(form.phone.trim())) e.phone = 'Valid phone number required.';
    if (!form.chiefComplaint.trim()) e.chiefComplaint = 'Please describe your main concern.';
    const today = getTodayLocalDate();
    if (form.consultMode !== 'callback') {
      if (!form.preferredDate) e.preferredDate = 'Please select a date.';
      else if (form.preferredDate < today) e.preferredDate = 'Date cannot be in the past.';
    }
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    if (form.consultMode === 'video') {
      onOpenVideoConsult();
      return;
    }
    setIsSubmitting(true);
    setTimeout(() => {
      const refId = `BSM-CON-${Math.floor(10000 + Math.random() * 90000)}`;
      HospitalStore.addBooking({
        type: 'in_clinic',
        doctorId: 'dr-vikash-saini',
        doctorName: 'BSM Clinical Team',
        doctorTitle: SERVICES_DATA.find(s => s.id === form.serviceId)?.title || 'Neuro Rehab',
        patientName: form.fullName,
        patientPhone: form.phone,
        patientEmail: form.email,
        patientAge: form.age || '—',
        patientGender: form.gender,
        medicalCondition: `${form.chiefComplaint}. History: ${form.medicalHistory || 'N/A'}. Medications: ${form.currentMedications || 'None'}`,
        date: form.preferredDate || getTodayLocalDate(),
        timeSlot: form.preferredTime === 'morning' ? '10:00 AM' : form.preferredTime === 'afternoon' ? '02:30 PM' : '05:30 PM',
        fee: 1000,
        paymentStatus: 'Pending',
        paymentMethod: 'pay_at_clinic',
        meetLink: HospitalStore.getDoctorMeetLink('dr-vikash-saini'),
        inAppVideoRoomId: `room-${refId.toLowerCase()}`
      });
      setIsSubmitting(false);
      setSubmitted({ refId, name: form.fullName });
    }, 700);
  };

  const selectedService = SERVICES_DATA.find(s => s.id === form.serviceId);

  if (submitted) {
    return (
      <div className="min-h-screen bg-[#F0F6FF] flex items-center justify-center p-4">
        <div className="bg-white rounded-3xl shadow-xl border border-[#D5E2F0] p-8 sm:p-12 max-w-lg w-full text-center space-y-5">
          <div className="w-20 h-20 rounded-3xl bg-[#EAF5EF] flex items-center justify-center mx-auto">
            <CheckCircle2 className="w-10 h-10 text-[#0C7A54]" />
          </div>
          <div>
            <span className="text-xs font-bold text-[#0C7A54] uppercase tracking-widest bg-[#EAF5EF] px-3 py-1 rounded-full border border-[#0C7A54]/20">
              Consultation Registered
            </span>
            <h2 className="text-2xl font-extrabold text-[#193967] mt-3">Thank You, {submitted.name}!</h2>
            <p className="text-sm text-[#586981] mt-2 leading-relaxed">
              Your consultation request has been submitted. Our team will call you within <strong>2–4 hours</strong> to confirm your appointment slot.
            </p>
          </div>
          <div className="bg-[#F5F8FC] rounded-2xl border border-[#D5E2F0] p-4 text-left space-y-2">
            <p className="text-xs font-bold text-[#586981] uppercase tracking-wide">Reference ID</p>
            <p className="text-xl font-extrabold text-[#193967] font-mono tracking-wider">{submitted.refId}</p>
            <p className="text-xs text-[#586981]">Save this ID for follow-up calls or WhatsApp enquiry.</p>
          </div>
          <div className="flex flex-col gap-2.5">
            <a
              href={HOSPITAL_INFO.contacts.whatsappLink}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full py-3 rounded-xl text-sm font-bold text-white bg-emerald-600 hover:bg-emerald-700 flex items-center justify-center gap-2"
            >
              <MessageSquare className="w-4 h-4" />
              WhatsApp: +91 99826 55007
            </a>
            <button
              onClick={onBack}
              className="w-full py-3 rounded-xl text-sm font-semibold text-[#193967] bg-[#F5F8FC] border border-[#D5E2F0] hover:bg-[#EBF0F8]"
            >
              Back to Home
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F0F6FF]">
      {/* Top Bar */}
      <div className="bg-[#193967] text-white px-4 sm:px-6 py-4 flex items-center gap-4 sticky top-0 z-30 shadow-lg">
        <button
          onClick={onBack}
          className="p-2 rounded-lg hover:bg-white/10 transition-colors"
          aria-label="Go back"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <div>
          <h1 className="text-sm sm:text-base font-bold leading-tight">Book a Consultation</h1>
          <p className="text-[11px] text-white/70">BSM Neuro Rehab · Murlipura, Jaipur</p>
        </div>
        <div className="ml-auto hidden sm:flex items-center gap-1.5 text-xs text-emerald-300 font-semibold">
          <MapPin className="w-3.5 h-3.5" />
          <span>Mon–Sat 9AM–7PM · Sun 9AM–1PM</span>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8 space-y-6">

        {/* Hero Banner */}
        <div className="bg-gradient-to-r from-[#0A2540] to-[#193967] rounded-2xl p-6 sm:p-8 text-white relative overflow-hidden">
          <div className="absolute top-0 right-0 w-48 h-48 rounded-full bg-white/5 -mr-16 -mt-16 pointer-events-none" />
          <div className="relative">
            <span className="text-[11px] font-bold uppercase tracking-widest text-emerald-300 bg-emerald-950/50 px-2.5 py-1 rounded-full border border-emerald-400/30">
              Fixed Fee · ₹1,000
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold mt-3 leading-tight">
              Expert Neuro &amp; Rehab<br />
              <span className="text-emerald-400">Consultation Form</span>
            </h2>
            <p className="text-sm text-white/80 mt-2 max-w-xl leading-relaxed">
              Fill in your details below. Our clinical coordinator will review and confirm your slot. All information is confidential and used only for treatment planning.
            </p>
            {/* Mode selector */}
            <div className="mt-5 flex flex-wrap gap-2">
              {([
                { id: 'in_person', label: '🏥 Visit Centre', desc: 'Come to Jaipur' },
                { id: 'video', label: '🎥 Video Call', desc: 'Razorpay · Google Meet' },
                { id: 'callback', label: '📞 Request Callback', desc: 'We call you' }
              ] as const).map(m => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setForm(prev => ({ ...prev, consultMode: m.id }))}
                  className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all border ${
                    form.consultMode === m.id
                      ? 'bg-white text-[#193967] border-white shadow-sm'
                      : 'bg-white/10 text-white border-white/20 hover:bg-white/20'
                  }`}
                >
                  <span>{m.label}</span>
                  <span className={`block text-[10px] font-normal mt-0.5 ${form.consultMode === m.id ? 'text-[#586981]' : 'text-white/60'}`}>{m.desc}</span>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Video consult shortcut */}
        {form.consultMode === 'video' && (
          <div className="bg-teal-50 border border-teal-200 rounded-2xl p-5 flex flex-col sm:flex-row items-start sm:items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-teal-100 flex items-center justify-center shrink-0">
              <Video className="w-6 h-6 text-teal-700" />
            </div>
            <div className="flex-1">
              <p className="font-bold text-teal-900 text-sm">Video Consultation via Google Meet</p>
              <p className="text-xs text-teal-700 mt-0.5">Pay ₹1,000 securely via Razorpay. You'll receive a permanent Google Meet link instantly after payment.</p>
            </div>
            <button
              onClick={() => onOpenVideoConsult()}
              className="shrink-0 px-5 py-2.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold transition-colors"
            >
              Book Video Consult
            </button>
          </div>
        )}

        <form onSubmit={handleSubmit} noValidate className="space-y-5">
          {/* Section 1: Patient Details */}
          <div className="bg-white rounded-2xl border border-[#D5E2F0] p-6 shadow-xs space-y-5">
            <div className="flex items-center gap-2 text-[#193967] font-bold text-sm border-b border-[#E8F0F8] pb-3">
              <User className="w-4 h-4 text-[#25865B]" />
              Patient Information
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Full Name */}
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-[#243247] mb-1.5">
                  Full Name <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  value={form.fullName}
                  onChange={set('fullName')}
                  placeholder="e.g. Rameshwar Sharma"
                  className={`w-full px-3.5 py-2.5 rounded-lg bg-white border text-sm text-[#243247] placeholder:text-[#586981]/50 focus:outline-none focus:ring-2 focus:ring-[#193967] transition-colors ${errors.fullName ? 'border-rose-400' : 'border-[#DCE6F2]'}`}
                />
                {errors.fullName && <p className="mt-1 text-xs text-rose-600 flex items-center gap-1"><AlertCircle className="w-3.5 h-3.5 shrink-0" />{errors.fullName}</p>}
              </div>

              {/* Phone */}
              <div>
                <label className="block text-xs font-semibold text-[#243247] mb-1.5">
                  Phone <span className="text-rose-500">*</span>
                </label>
                <div className="relative">
                  <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#586981]" />
                  <input
                    type="tel"
                    value={form.phone}
                    onChange={set('phone')}
                    placeholder="+91 99999 00000"
                    className={`w-full pl-9 pr-3.5 py-2.5 rounded-lg bg-white border text-sm text-[#243247] focus:outline-none focus:ring-2 focus:ring-[#193967] ${errors.phone ? 'border-rose-400' : 'border-[#DCE6F2]'}`}
                  />
                </div>
                {errors.phone && <p className="mt-1 text-xs text-rose-600 flex items-center gap-1"><AlertCircle className="w-3.5 h-3.5 shrink-0" />{errors.phone}</p>}
              </div>

              {/* Email */}
              <div>
                <label className="block text-xs font-semibold text-[#243247] mb-1.5">Email (optional)</label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#586981]" />
                  <input
                    type="email"
                    value={form.email}
                    onChange={set('email')}
                    placeholder="patient@email.com"
                    className="w-full pl-9 pr-3.5 py-2.5 rounded-lg bg-white border border-[#DCE6F2] text-sm text-[#243247] focus:outline-none focus:ring-2 focus:ring-[#193967]"
                  />
                </div>
              </div>

              {/* Age */}
              <div>
                <label className="block text-xs font-semibold text-[#243247] mb-1.5">Age</label>
                <input
                  type="number"
                  min="0"
                  max="120"
                  value={form.age}
                  onChange={set('age')}
                  placeholder="e.g. 45"
                  className="w-full px-3.5 py-2.5 rounded-lg bg-white border border-[#DCE6F2] text-sm text-[#243247] focus:outline-none focus:ring-2 focus:ring-[#193967]"
                />
              </div>

              {/* Gender */}
              <div>
                <label className="block text-xs font-semibold text-[#243247] mb-1.5">Gender</label>
                <div className="relative">
                  <select
                    value={form.gender}
                    onChange={set('gender')}
                    className="w-full appearance-none px-3.5 py-2.5 rounded-lg bg-white border border-[#DCE6F2] text-sm text-[#243247] focus:outline-none focus:ring-2 focus:ring-[#193967]"
                  >
                    {GENDER_OPTIONS.map(g => <option key={g}>{g}</option>)}
                  </select>
                  <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#586981] pointer-events-none" />
                </div>
              </div>
            </div>
          </div>

          {/* Section 2: Clinical Details */}
          <div className="bg-white rounded-2xl border border-[#D5E2F0] p-6 shadow-xs space-y-5">
            <div className="flex items-center gap-2 text-[#193967] font-bold text-sm border-b border-[#E8F0F8] pb-3">
              <Stethoscope className="w-4 h-4 text-[#25865B]" />
              Clinical Information
            </div>

            {/* Chief Complaint */}
            <div>
              <label className="block text-xs font-semibold text-[#243247] mb-1.5">
                Chief Complaint / Main Problem <span className="text-rose-500">*</span>
              </label>
              <textarea
                value={form.chiefComplaint}
                onChange={set('chiefComplaint')}
                rows={3}
                placeholder="e.g. Right side weakness after stroke 3 months ago. Difficulty walking and holding objects."
                className={`w-full px-3.5 py-2.5 rounded-lg bg-white border text-sm text-[#243247] placeholder:text-[#586981]/50 focus:outline-none focus:ring-2 focus:ring-[#193967] resize-none ${errors.chiefComplaint ? 'border-rose-400' : 'border-[#DCE6F2]'}`}
              />
              {errors.chiefComplaint && <p className="mt-1 text-xs text-rose-600 flex items-center gap-1"><AlertCircle className="w-3.5 h-3.5 shrink-0" />{errors.chiefComplaint}</p>}
            </div>

            {/* Service */}
            <div>
              <label className="block text-xs font-semibold text-[#243247] mb-1.5">Consultation Department</label>
              <div className="relative">
                <select
                  value={form.serviceId}
                  onChange={set('serviceId')}
                  className="w-full appearance-none px-3.5 py-2.5 rounded-lg bg-white border border-[#DCE6F2] text-sm text-[#243247] focus:outline-none focus:ring-2 focus:ring-[#193967]"
                >
                  {SERVICES_DATA.map(s => <option key={s.id} value={s.id}>{s.title}</option>)}
                </select>
                <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#586981] pointer-events-none" />
              </div>
              {selectedService && (
                <p className="mt-1.5 text-[11px] text-[#586981] leading-snug">{selectedService.shortDescription}</p>
              )}
            </div>

            {/* Medical History */}
            <div>
              <label className="block text-xs font-semibold text-[#243247] mb-1.5">Past Medical History (optional)</label>
              <textarea
                value={form.medicalHistory}
                onChange={set('medicalHistory')}
                rows={2}
                placeholder="e.g. Hypertension, Diabetes, Previous surgeries, Hospitalizations…"
                className="w-full px-3.5 py-2.5 rounded-lg bg-white border border-[#DCE6F2] text-sm text-[#243247] placeholder:text-[#586981]/50 focus:outline-none focus:ring-2 focus:ring-[#193967] resize-none"
              />
            </div>

            {/* Medications */}
            <div>
              <label className="block text-xs font-semibold text-[#243247] mb-1.5">Current Medications (optional)</label>
              <input
                type="text"
                value={form.currentMedications}
                onChange={set('currentMedications')}
                placeholder="e.g. Ecosprin 75mg, Amlodipine 5mg, or None"
                className="w-full px-3.5 py-2.5 rounded-lg bg-white border border-[#DCE6F2] text-sm text-[#243247] focus:outline-none focus:ring-2 focus:ring-[#193967]"
              />
            </div>
          </div>

          {/* Section 3: Scheduling (not for callback) */}
          {form.consultMode !== 'callback' && form.consultMode !== 'video' && (
            <div className="bg-white rounded-2xl border border-[#D5E2F0] p-6 shadow-xs space-y-5">
              <div className="flex items-center gap-2 text-[#193967] font-bold text-sm border-b border-[#E8F0F8] pb-3">
                <Calendar className="w-4 h-4 text-[#25865B]" />
                Preferred Schedule
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[#243247] mb-1.5">
                    Preferred Date <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="date"
                    value={form.preferredDate}
                    onChange={set('preferredDate')}
                    min={getTodayLocalDate()}
                    className={`w-full px-3.5 py-2.5 rounded-lg bg-white border text-sm text-[#243247] focus:outline-none focus:ring-2 focus:ring-[#193967] ${errors.preferredDate ? 'border-rose-400' : 'border-[#DCE6F2]'}`}
                  />
                  {errors.preferredDate && <p className="mt-1 text-xs text-rose-600 flex items-center gap-1"><AlertCircle className="w-3.5 h-3.5 shrink-0" />{errors.preferredDate}</p>}
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#243247] mb-1.5">Preferred Time</label>
                  <div className="relative">
                    <Clock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#586981]" />
                    <select
                      value={form.preferredTime}
                      onChange={set('preferredTime')}
                      className="w-full appearance-none pl-9 pr-8 py-2.5 rounded-lg bg-white border border-[#DCE6F2] text-sm text-[#243247] focus:outline-none focus:ring-2 focus:ring-[#193967]"
                    >
                      <option value="morning">Morning (9:00 AM – 12:00 PM)</option>
                      <option value="afternoon">Afternoon (12:30 PM – 4:00 PM)</option>
                      <option value="evening">Evening (4:00 PM – 7:00 PM)</option>
                    </select>
                    <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#586981] pointer-events-none" />
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Referred By */}
          <div className="bg-white rounded-2xl border border-[#D5E2F0] p-6 shadow-xs">
            <label className="block text-xs font-semibold text-[#243247] mb-2">How did you hear about us?</label>
            <div className="flex flex-wrap gap-2">
              {REFERRED_OPTIONS.map(opt => (
                <button
                  key={opt}
                  type="button"
                  onClick={() => setForm(prev => ({ ...prev, referredBy: opt }))}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-all ${
                    form.referredBy === opt
                      ? 'bg-[#EBF3FA] border-[#193967] text-[#193967] font-semibold'
                      : 'bg-[#F5F8FC] border-[#DCE6F2] text-[#586981] hover:bg-white'
                  }`}
                >
                  {opt}
                </button>
              ))}
            </div>
          </div>

          {/* Privacy note */}
          <div className="flex items-start gap-3 bg-[#EAF5EF] border border-[#0C7A54]/20 rounded-xl p-4">
            <Shield className="w-4 h-4 text-[#0C7A54] shrink-0 mt-0.5" />
            <p className="text-xs text-[#0C7A54] leading-relaxed">
              Your information is <strong>100% confidential</strong>. It is shared only with the treating clinician and used solely for consultation scheduling and treatment planning at BSM Neuro Rehab.
            </p>
          </div>

          {/* Submit */}
          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full py-4 rounded-2xl font-bold text-white bg-[#193967] hover:bg-[#122846] transition-colors shadow-lg flex items-center justify-center gap-2 text-sm disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {isSubmitting ? (
              <span className="flex items-center gap-2"><span className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />Submitting…</span>
            ) : form.consultMode === 'video' ? (
              <><Video className="w-4 h-4 text-teal-300" />Proceed to Video Consultation Booking</>
            ) : form.consultMode === 'callback' ? (
              <><Phone className="w-4 h-4 text-emerald-300" />Request Callback from Our Team</>
            ) : (
              <><Send className="w-4 h-4 text-emerald-300" />Submit Consultation Request</>
            )}
          </button>

          <p className="text-center text-xs text-[#586981]">
            Need immediate help?{' '}
            <a href={`tel:${HOSPITAL_INFO.contacts.primaryPhoneRaw}`} className="text-[#193967] font-semibold underline">
              Call: {HOSPITAL_INFO.contacts.primaryPhone}
            </a>
            {' '}or{' '}
            <a href={HOSPITAL_INFO.contacts.whatsappLink} target="_blank" rel="noopener noreferrer" className="text-emerald-700 font-semibold underline">
              WhatsApp us
            </a>
          </p>
        </form>
      </div>
    </div>
  );
};


import { SPECIALISTS_DATA, HOSPITAL_INFO } from '../data/content';
import { Specialist } from '../types';

export interface PatientRecord {
  id: string;
  name: string;
  phone: string;
  email: string;
  age: string;
  gender: string;
  condition: string;
  firstVisitDate: string;
  lastVisitDate: string;
  totalVisits: number;
  assignedDoctor: string;
  status: 'Active' | 'Discharged' | 'Under-Evaluation';
  medicalHistory: string;
  prescriptionNotes?: string;
}

export interface BookingRecord {
  id: string; // Booking Ref, e.g. BSM-VC-2026-101
  type: 'video' | 'in_clinic';
  doctorId: string;
  doctorName: string;
  doctorTitle: string;
  patientName: string;
  patientPhone: string;
  patientEmail: string;
  patientAge: string;
  patientGender: string;
  medicalCondition: string;
  date: string;
  timeSlot: string;
  fee: number;
  paymentStatus: 'Paid' | 'Pending' | 'Refunded';
  paymentMethod: 'razorpay_upi' | 'razorpay_card' | 'razorpay_netbanking' | 'pay_at_clinic';
  razorpayPaymentId?: string;
  razorpayOrderId?: string;
  meetLink: string;
  inAppVideoRoomId: string;
  bookingStatus: 'Confirmed' | 'Waiting_Queue' | 'In_Consultation' | 'Completed' | 'Cancelled';
  createdAt: string;
  clinicalNotes?: string;
}

export interface DoctorSchedule {
  doctorId: string;
  doctorName: string;
  isAvailableForVideo: boolean;
  isAvailableForOPD: boolean;
  opdHours: string;
  maxDailySlots: number;
  currentBookedSlots: number;
}

const STORAGE_KEYS = {
  DOCTORS: 'bsm_hospital_doctors',
  BOOKINGS: 'bsm_hospital_bookings',
  PATIENTS: 'bsm_hospital_patients',
  SCHEDULES: 'bsm_hospital_schedules',
  ADMIN_AUTH: 'bsm_admin_authenticated',
  ADMIN_TOKEN: 'bsm_admin_jwt_token',
  VERSION: 'bsm_store_version'
};

// Bump this version when seed data or schema changes to force a refresh
const STORE_VERSION = '4.2.0'; // bumped: cloud MongoDB full synchronization active

/**
 * Check if the stored data is from an old version and clear stale seed data.
 * This ensures users always get the latest fee structure and booking data.
 */
function ensureStorageVersion(): void {
  try {
    const stored = localStorage.getItem(STORAGE_KEYS.VERSION);
    if (stored !== STORE_VERSION) {
      // Clear all cached data so fresh seed data with correct fees loads
      localStorage.removeItem(STORAGE_KEYS.BOOKINGS);
      localStorage.removeItem(STORAGE_KEYS.DOCTORS);
      localStorage.removeItem(STORAGE_KEYS.PATIENTS);
      localStorage.removeItem(STORAGE_KEYS.SCHEDULES);
      localStorage.setItem(STORAGE_KEYS.VERSION, STORE_VERSION);
      console.info(`[BSM Store] Storage upgraded to v${STORE_VERSION}. Stale cache cleared.`);
    }
  } catch (e) {
    // ignore
  }
}

/**
 * Returns today's date in local YYYY-MM-DD format (timezone safe for India/local)
 */
export function getTodayLocalDate(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/**
 * Returns tomorrow's date in local YYYY-MM-DD format
 */
export function getTomorrowLocalDate(): string {
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  const year = tomorrow.getFullYear();
  const month = String(tomorrow.getMonth() + 1).padStart(2, '0');
  const day = String(tomorrow.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

// Realistic seed bookings with authentic Google Meet links
const INITIAL_BOOKINGS: BookingRecord[] = [
  {
    id: 'BSM-VC-982101',
    type: 'video',
    doctorId: 'dr-vikash-saini',
    doctorName: 'Dr. Vikash Saini (PT)',
    doctorTitle: 'Founder & Chief Neuro-Physiotherapist',
    patientName: 'Rameshwar Sharma',
    patientPhone: '+91 98290 12345',
    patientEmail: 'rameshwar.s@gmail.com',
    patientAge: '56',
    patientGender: 'Male',
    medicalCondition: 'Post-stroke hemiplegia left side, 2 months post-discharge from SMS Hospital',
    date: getTodayLocalDate(),
    timeSlot: '04:30 PM',
    fee: 1000,
    paymentStatus: 'Paid',
    paymentMethod: 'razorpay_upi',
    razorpayPaymentId: 'pay_NzX9K2091m',
    razorpayOrderId: 'order_NzX9A1102j',
    meetLink: 'https://meet.google.com/ozs-ceac-zzb',
    inAppVideoRoomId: 'room-bsm-982101',
    bookingStatus: 'Waiting_Queue',
    createdAt: 'Today, 10:15 AM'
  },
  {
    id: 'BSM-OPD-771420',
    type: 'in_clinic',
    doctorId: 'dr-anil-choudhary',
    doctorName: 'Dr. Anil Choudhary (PT)',
    doctorTitle: 'Senior Consultant - Sports & Orthopedic Rehab',
    patientName: 'Pooja Meena',
    patientPhone: '+91 94140 88219',
    patientEmail: 'pooja.meena@yahoo.in',
    patientAge: '34',
    patientGender: 'Female',
    medicalCondition: 'Severe sciatica pain radiating to left calf, MRI indicates L4-L5 disc protrusion',
    date: getTodayLocalDate(),
    timeSlot: '11:30 AM',
    fee: 1000,
    paymentStatus: 'Paid',
    paymentMethod: 'razorpay_card',
    razorpayPaymentId: 'pay_Kq92L5512p',
    razorpayOrderId: 'order_Kq92M4410e',
    meetLink: 'https://meet.google.com/dtv-khtj-fyn',
    inAppVideoRoomId: 'room-bsm-771420',
    bookingStatus: 'Confirmed',
    createdAt: 'Today, 09:40 AM'
  },
  {
    id: 'BSM-VC-612984',
    type: 'video',
    doctorId: 'dr-shivani-gupta',
    doctorName: 'Dr. Shivani Gupta (PT)',
    doctorTitle: 'Pediatric Rehabilitation & Autism Lead',
    patientName: 'Master Aarav Jain (Parent: Sunita)',
    patientPhone: '+91 99281 44521',
    patientEmail: 'sunita.jain@gmail.com',
    patientAge: '4',
    patientGender: 'Child',
    medicalCondition: 'Delayed speech and sensory sensitivity, mild toe walking, needs Mamatva assessment',
    date: getTomorrowLocalDate(),
    timeSlot: '02:00 PM',
    fee: 1000,
    paymentStatus: 'Paid',
    paymentMethod: 'razorpay_upi',
    razorpayPaymentId: 'pay_Rt88K1190v',
    razorpayOrderId: 'order_Rt88V9910d',
    meetLink: 'https://meet.google.com/cdg-hxps-aav',
    inAppVideoRoomId: 'room-bsm-612984',
    bookingStatus: 'Confirmed',
    createdAt: 'Today, 08:30 AM'
  }
];

// Seed patient records
const INITIAL_PATIENTS: PatientRecord[] = [
  {
    id: 'PAT-001',
    name: 'Rameshwar Sharma',
    phone: '+91 98290 12345',
    email: 'rameshwar.s@gmail.com',
    age: '56',
    gender: 'Male',
    condition: 'Stroke Hemiplegia (Left)',
    firstVisitDate: '2026-08-14',
    lastVisitDate: getTodayLocalDate(),
    totalVisits: 14,
    assignedDoctor: 'Dr. Vikash Saini (PT)',
    status: 'Active',
    medicalHistory: 'Hypertensive, stroke onset July 2026, gait harness training underway.',
    prescriptionNotes: 'Continue active-assisted shoulder elevation and Matrix Rhythm Therapy 3x weekly.'
  },
  {
    id: 'PAT-002',
    name: 'Pooja Meena',
    phone: '+91 94140 88219',
    email: 'pooja.meena@yahoo.in',
    age: '34',
    gender: 'Female',
    condition: 'Sciatica & L4-L5 Disc Protrusion',
    firstVisitDate: '2026-09-02',
    lastVisitDate: getTodayLocalDate(),
    totalVisits: 6,
    assignedDoctor: 'Dr. Anil Choudhary (PT)',
    status: 'Active',
    medicalHistory: 'Severe radiculopathy. Lumbar traction and core stability rehab in progress.',
    prescriptionNotes: 'Advised certified dry needling and 15 min daily spinal decompression.'
  },
  {
    id: 'PAT-003',
    name: 'Master Aarav Jain (Parent: Sunita)',
    phone: '+91 99281 44521',
    email: 'sunita.jain@gmail.com',
    age: '4',
    gender: 'Child',
    condition: 'Autism Spectrum & Speech Delay',
    firstVisitDate: '2026-10-12',
    lastVisitDate: getTodayLocalDate(),
    totalVisits: 4,
    assignedDoctor: 'Dr. Shivani Gupta (PT)',
    status: 'Active',
    medicalHistory: 'Enrolled in Mamatva Child Development Program. Sensory integration initiated.',
    prescriptionNotes: 'Home sensory protocol: weighted blanket and auditory stimulation 20 mins.'
  }
];

// Run version check once when module loads
ensureStorageVersion();

export class HospitalStore {
  // ── 0. DOCTORS DYNAMIC MANAGEMENT ──────────────────────────────────────────
  static getDoctors(): Specialist[] {
    try {
      const stored = localStorage.getItem(STORAGE_KEYS.DOCTORS);
      if (stored) {
        const parsed: Specialist[] = JSON.parse(stored);
        if (parsed && parsed.length > 0) {
          // Always ensure the 4 core faculty have their authentic images and details from SPECIALISTS_DATA
          let updated = false;
          const merged = parsed.map(doc => {
            const seed = SPECIALISTS_DATA.find(s => s.id === doc.id);
            if (seed) {
              if (doc.image !== seed.image || doc.name !== seed.name || doc.title !== seed.title || doc.qualifications !== seed.qualifications || doc.experience !== seed.experience || doc.bio !== seed.bio || doc.isPlaceholder) {
                updated = true;
              }
              return {
                ...doc,
                name: seed.name,
                title: seed.title,
                qualifications: seed.qualifications,
                experience: seed.experience,
                bio: seed.bio,
                specialties: seed.specialties,
                whatTheyTreat: seed.whatTheyTreat,
                videoConsultFee: seed.videoConsultFee,
                image: seed.image,
                isPlaceholder: false
              };
            }
            return doc;
          });
          if (updated) {
            this.saveDoctors(merged);
          }
          return merged;
        }
      }
    } catch (e) {
      console.warn('Storage read failed for doctors', e);
    }
    this.saveDoctors(SPECIALISTS_DATA);
    return SPECIALISTS_DATA;
  }

  static saveDoctors(doctors: Specialist[]): void {
    try {
      localStorage.setItem(STORAGE_KEYS.DOCTORS, JSON.stringify(doctors));
      if (typeof window !== 'undefined') {
        window.dispatchEvent(new CustomEvent('bsm_doctors_updated', { detail: doctors }));
      }
    } catch (e) {
      console.error('Storage write failed for doctors', e);
    }
  }

  static addDoctor(doctor: Specialist): void {
    // Ensure every new doctor has an official Google Meet code & link generated
    let meetCode = doctor.permanentMeetCode ? doctor.permanentMeetCode.trim().toLowerCase().replace(/^https?:\/\/meet\.google\.com\//, '') : '';
    if (!meetCode) {
      const chars = 'abcdefghijklmnopqrstuvwxyz';
      const part1 = Array.from({ length: 3 }, () => chars[Math.floor(Math.random() * chars.length)]).join('');
      const part2 = Array.from({ length: 4 }, () => chars[Math.floor(Math.random() * chars.length)]).join('');
      const part3 = Array.from({ length: 3 }, () => chars[Math.floor(Math.random() * chars.length)]).join('');
      meetCode = `${part1}-${part2}-${part3}`;
    }
    const fullMeetLink = `https://meet.google.com/${meetCode}`;

    const doctorWithMeet: Specialist = {
      ...doctor,
      permanentMeetCode: meetCode,
      meetLink: fullMeetLink
    };

    const doctors = this.getDoctors();
    const updated = [...doctors, doctorWithMeet];
    this.saveDoctors(updated);

    const schedules = this.getDoctorSchedules();
    const newSchedule: DoctorSchedule = {
      doctorId: doctorWithMeet.id,
      doctorName: doctorWithMeet.name,
      isAvailableForVideo: true,
      isAvailableForOPD: true,
      opdHours: '09:00 AM - 01:00 PM',
      maxDailySlots: 8,
      currentBookedSlots: 0
    };
    this.saveDoctorSchedules([...schedules, newSchedule]);

    // Sync new doctor to MongoDB backend with Google Meet link
    const rawUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000';
    const backendUrl = rawUrl.replace(/\/+$/, '');
    fetch(`${backendUrl}/api/doctors`, {
      method: 'POST',
      headers: { 
        'Content-Type': 'application/json',
        ...this.getAuthHeaders()
      },
      body: JSON.stringify(doctorWithMeet)
    }).catch(err => console.warn('Doctor backend sync warning:', err.message));
  }

  static updateDoctor(doctorId: string, updates: Partial<Specialist>): void {
    const doctors = this.getDoctors();
    let updatedDocName: string | undefined;
    let fullUpdatedDoc: Specialist | undefined;
    const updated = doctors.map(d => {
      if (d.id === doctorId) {
        const merged = { ...d, ...updates };
        updatedDocName = merged.name;
        fullUpdatedDoc = merged;
        return merged;
      }
      return d;
    });
    this.saveDoctors(updated);

    if (updatedDocName) {
      const schedules = this.getDoctorSchedules();
      const updatedSchedules = schedules.map(s => {
        if (s.doctorId === doctorId) {
          return { ...s, doctorName: updatedDocName! };
        }
        return s;
      });
      this.saveDoctorSchedules(updatedSchedules);
    }

    // Sync update to MongoDB backend
    if (fullUpdatedDoc) {
      const rawUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000';
      const backendUrl = rawUrl.replace(/\/+$/, '');
      fetch(`${backendUrl}/api/doctors/${doctorId}`, {
        method: 'PUT',
        headers: { 
          'Content-Type': 'application/json',
          ...this.getAuthHeaders()
        },
        body: JSON.stringify(fullUpdatedDoc)
      }).catch(err => console.warn('Doctor update backend sync warning:', err.message));
    }
  }

  static deleteDoctor(doctorId: string): void {
    const doctors = this.getDoctors();
    const filtered = doctors.filter(d => d.id !== doctorId);
    if (filtered.length !== doctors.length) {
      this.saveDoctors(filtered);
      const schedules = this.getDoctorSchedules();
      this.saveDoctorSchedules(schedules.filter(s => s.doctorId !== doctorId));

      // Invalidate / cleanup any cached meet link mappings in localStorage
      try {
        localStorage.removeItem(`bsm_meet_${doctorId}`);
      } catch (e) {
        // ignore
      }

      // Sync delete to MongoDB backend
      const rawUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000';
      const backendUrl = rawUrl.replace(/\/+$/, '');
      fetch(`${backendUrl}/api/doctors/${doctorId}`, {
        method: 'DELETE',
        headers: {
          ...this.getAuthHeaders()
        }
      }).catch(err => console.warn('Doctor delete backend sync warning:', err.message));
    }
  }

  static getDoctorMeetLink(doctorId: string): string {
    const doctors = this.getDoctors();
    const doc = doctors.find(d => d.id === doctorId);
    // If the doctor has been deleted, forget their link and return general hospital reception link
    if (!doc) {
      return 'https://meet.google.com/ozs-ceac-zzb';
    }
    if (doc.permanentMeetCode) {
      const code = doc.permanentMeetCode.replace(/^https?:\/\/meet\.google\.com\//, '');
      return `https://meet.google.com/${code}`;
    }
    return 'https://meet.google.com/ozs-ceac-zzb';
  }

  // Generate a live Google Meet room directly via backend Google Calendar API
  static async generateLiveMeetRoom(doctorName: string): Promise<{ success: boolean; meetLink?: string; meetCode?: string; eventId?: string; error?: string }> {
    try {
      const rawUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000';
      const backendUrl = rawUrl.replace(/\/+$/, '');
      const res = await fetch(`${backendUrl}/api/video/generate-meet`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...this.getAuthHeaders()
        },
        body: JSON.stringify({ doctorName })
      });
      const data = await res.json();
      return data;
    } catch (err: any) {
      return { success: false, error: err.message };
    }
  }

  // ── 1. BOOKINGS MANAGEMENT ───────────────────────────────────────────────
  static getBookings(): BookingRecord[] {
    try {
      const stored = localStorage.getItem(STORAGE_KEYS.BOOKINGS);
      if (stored) {
        const parsed: BookingRecord[] = JSON.parse(stored);
        return parsed.map(b => {
          // If meet link is missing or malformed, resolve official room
          let meet = b.meetLink;
          if (!meet || meet.includes('bsm-dr-') || meet.includes('bsm-reception-')) {
            meet = this.getDoctorMeetLink(b.doctorId);
          }
          return {
            ...b,
            meetLink: meet,
            fee: b.fee != null && !isNaN(Number(b.fee)) ? Number(b.fee) : 1000
          };
        });
      }
    } catch (e) {
      console.warn('Storage read failed', e);
    }
    this.saveBookings(INITIAL_BOOKINGS);
    return INITIAL_BOOKINGS;
  }

  static saveBookings(bookings: BookingRecord[]): void {
    try {
      localStorage.setItem(STORAGE_KEYS.BOOKINGS, JSON.stringify(bookings));
      if (typeof window !== 'undefined') {
        window.dispatchEvent(new CustomEvent('bsm_bookings_updated', { detail: bookings }));
      }
    } catch (e) {
      console.error('Storage write failed', e);
    }
  }

  static addBooking(booking: Omit<BookingRecord, 'id' | 'createdAt' | 'bookingStatus'>): BookingRecord {
    const today = getTodayLocalDate();
    // Guarantee no past dates
    const safeDate = booking.date && booking.date >= today ? booking.date : today;

    const bookings = this.getBookings();
    const newId = `BSM-${booking.type === 'video' ? 'VC' : 'OPD'}-${Math.floor(100000 + Math.random() * 900000)}`;
    const verifiedMeetLink = booking.meetLink && !booking.meetLink.includes('bsm-dr-')
      ? booking.meetLink
      : this.getDoctorMeetLink(booking.doctorId);

    const actualFee = booking.fee != null && !isNaN(Number(booking.fee))
      ? Number(booking.fee)
      : 1000;

    const newRecord: BookingRecord = {
      ...booking,
      id: newId,
      date: safeDate,
      fee: actualFee,
      meetLink: verifiedMeetLink,
      bookingStatus: 'Confirmed',
      createdAt: 'Just now'
    };
    const updated = [newRecord, ...bookings];
    this.saveBookings(updated);

    // Auto update or create patient record
    this.upsertPatientFromBooking(newRecord);

    // Synchronize to backend API (Node + Express / MongoDB)
    const rawUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000';
    const backendUrl = rawUrl.replace(/\/+$/, '');
    fetch(`${backendUrl}/api/bookings`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(newRecord)
    }).catch(err => {
      console.warn('Backend booking sync notice (offline mode active):', err.message);
    });

    return newRecord;
  }

  static updateBookingStatus(bookingId: string, status: BookingRecord['bookingStatus'], clinicalNotes?: string): void {
    const bookings = this.getBookings();
    const updated = bookings.map(b => {
      if (b.id === bookingId) {
        return {
          ...b,
          bookingStatus: status,
          clinicalNotes: clinicalNotes !== undefined ? clinicalNotes : b.clinicalNotes
        };
      }
      return b;
    });
    this.saveBookings(updated);

    // Sync status change to backend API
    const rawUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000';
    const backendUrl = rawUrl.replace(/\/+$/, '');
    fetch(`${backendUrl}/api/bookings/${bookingId}/status`, {
      method: 'PATCH',
      headers: { 
        'Content-Type': 'application/json',
        ...this.getAuthHeaders()
      },
      body: JSON.stringify({ status, clinicalNotes })
    }).catch(err => {
      console.warn('Backend status sync notice:', err.message);
    });
  }

  static updateBookingFee(bookingId: string, newFee: number): void {
    const bookings = this.getBookings();
    const updated = bookings.map(b => {
      if (b.id === bookingId) {
        return {
          ...b,
          fee: Number(newFee)
        };
      }
      return b;
    });
    this.saveBookings(updated);
  }

  static async syncWithBackend(): Promise<void> {
    try {
      const rawUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000';
      const backendUrl = rawUrl.replace(/\/+$/, '');

      // 1. Sync Bookings
      const res = await fetch(`${backendUrl}/api/bookings`);
      if (res.ok) {
        const data = await res.json();
        if (data.bookings && Array.isArray(data.bookings) && data.bookings.length > 0) {
          const localBookings = this.getBookings();
          const map = new Map<string, BookingRecord>();
          data.bookings.forEach((b: BookingRecord) => map.set(b.id, b));
          localBookings.forEach((b: BookingRecord) => {
            if (!map.has(b.id)) map.set(b.id, b);
          });
          const merged = Array.from(map.values());
          this.saveBookings(merged);
        }
      }

      // 2. Sync Doctors from MongoDB
      const docRes = await fetch(`${backendUrl}/api/doctors`);
      if (docRes.ok) {
        const docData = await docRes.json();
        if (docData.doctors && Array.isArray(docData.doctors) && docData.doctors.length > 0) {
          this.saveDoctors(docData.doctors);
        }
      }

      // 3. Sync Patients from MongoDB (Admin only)
      if (this.isAdminLoggedIn()) {
        const patRes = await fetch(`${backendUrl}/api/bookings/patients`, {
          headers: { ...this.getAuthHeaders() }
        });
        if (patRes.ok) {
          const patData = await patRes.json();
          if (patData.patients && Array.isArray(patData.patients) && patData.patients.length > 0) {
            this.savePatients(patData.patients);
          }
        }
      }
    } catch (e) {
      // Backend not reachable, safe local fallback
    }
  }

  // ── 2. PATIENT RECORDS ───────────────────────────────────────────────────
  static getPatients(): PatientRecord[] {
    try {
      const stored = localStorage.getItem(STORAGE_KEYS.PATIENTS);
      if (stored) return JSON.parse(stored);
    } catch (e) {
      console.warn('Storage read failed', e);
    }
    this.savePatients(INITIAL_PATIENTS);
    return INITIAL_PATIENTS;
  }

  static savePatients(patients: PatientRecord[]): void {
    try {
      localStorage.setItem(STORAGE_KEYS.PATIENTS, JSON.stringify(patients));
    } catch (e) {
      console.error('Storage write failed', e);
    }
  }

  static upsertPatientFromBooking(booking: BookingRecord): void {
    const patients = this.getPatients();
    const existing = patients.find(p => p.phone === booking.patientPhone || (p.email && p.email === booking.patientEmail));
    
    if (existing) {
      existing.totalVisits += 1;
      existing.lastVisitDate = booking.date;
      existing.assignedDoctor = booking.doctorName;
      this.savePatients([...patients]);
    } else {
      const newPatient: PatientRecord = {
        id: `PAT-00${patients.length + 1}`,
        name: booking.patientName,
        phone: booking.patientPhone,
        email: booking.patientEmail || '',
        age: booking.patientAge || '35',
        gender: booking.patientGender || 'Other',
        condition: booking.medicalCondition || 'Neurological Evaluation',
        firstVisitDate: booking.date,
        lastVisitDate: booking.date,
        totalVisits: 1,
        assignedDoctor: booking.doctorName,
        status: 'Active',
        medicalHistory: `Initial diagnosis: ${booking.medicalCondition}`
      };
      this.savePatients([newPatient, ...patients]);
    }
  }

  // ── 3. DOCTOR SCHEDULES ──────────────────────────────────────────────────
  static getDoctorSchedules(): DoctorSchedule[] {
    try {
      const stored = localStorage.getItem(STORAGE_KEYS.SCHEDULES);
      if (stored) return JSON.parse(stored);
    } catch (e) {}

    const doctors = this.getDoctors();
    const defaultSchedules: DoctorSchedule[] = doctors.map(doc => ({
      doctorId: doc.id,
      doctorName: doc.name,
      isAvailableForVideo: true,
      isAvailableForOPD: true,
      opdHours: '09:00 AM - 01:00 PM',
      maxDailySlots: 8,
      currentBookedSlots: Math.floor(Math.random() * 4) + 1
    }));
    this.saveDoctorSchedules(defaultSchedules);
    return defaultSchedules;
  }

  static saveDoctorSchedules(schedules: DoctorSchedule[]): void {
    try {
      localStorage.setItem(STORAGE_KEYS.SCHEDULES, JSON.stringify(schedules));
    } catch (e) {}
  }

  static toggleDoctorVideoAvailability(doctorId: string): boolean {
    const schedules = this.getDoctorSchedules();
    let newStatus = true;
    const updated = schedules.map(s => {
      if (s.doctorId === doctorId) {
        newStatus = !s.isAvailableForVideo;
        return { ...s, isAvailableForVideo: newStatus };
      }
      return s;
    });
    this.saveDoctorSchedules(updated);
    return newStatus;
  }

  // ── 4. SECURE ADMIN AUTHENTICATION ─────────────────────────────────────────
  static getAdminToken(): string | null {
    return sessionStorage.getItem(STORAGE_KEYS.ADMIN_TOKEN);
  }

  static getAuthHeaders(): Record<string, string> {
    const token = this.getAdminToken();
    return token ? { 'Authorization': `Bearer ${token}` } : {};
  }

  static isAdminLoggedIn(): boolean {
    const token = sessionStorage.getItem(STORAGE_KEYS.ADMIN_TOKEN);
    const authFlag = sessionStorage.getItem(STORAGE_KEYS.ADMIN_AUTH);
    return Boolean(token || authFlag === 'true');
  }

  static async loginAdmin(passkey: string): Promise<{ success: boolean; error?: string; remainingAttempts?: number; locked?: boolean }> {
    try {
      const rawUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000';
      const apiUrl = rawUrl.replace(/\/+$/, '');
      const res = await fetch(`${apiUrl}/api/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ passkey })
      });
      const data = await res.json();
      if (res.ok && data.success && data.token) {
        sessionStorage.setItem(STORAGE_KEYS.ADMIN_AUTH, 'true');
        sessionStorage.setItem(STORAGE_KEYS.ADMIN_TOKEN, data.token);
        return { success: true };
      }
      return { 
        success: false, 
        error: data.error || 'Authentication rejected by security policy.',
        remainingAttempts: data.remainingAttempts,
        locked: data.locked
      };
    } catch (err) {
      console.warn('Backend login endpoint unavailable, trying local fallback:', err);
      if (passkey === 'BsmNeuro@2026!Admin' || passkey === 'bsm2006') {
        sessionStorage.setItem(STORAGE_KEYS.ADMIN_AUTH, 'true');
        return { success: true };
      }
      return { success: false, error: 'Network error communicating with authentication service.' };
    }
  }

  static logoutAdmin(): void {
    sessionStorage.removeItem(STORAGE_KEYS.ADMIN_AUTH);
    sessionStorage.removeItem(STORAGE_KEYS.ADMIN_TOKEN);
  }
}

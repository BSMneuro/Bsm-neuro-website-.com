export interface ServiceItem {
  id: string;
  title: string;
  shortDescription: string;
  fullDescription: string;
  category: 'neuro' | 'therapy' | 'developmental' | 'counselling';
  iconName: string;
  images?: string[];
  keyBenefits: string[];
  commonConditions: string[];
  sessionDuration: string;
}

export interface Specialist {
  id: string;
  name: string;
  title: string;
  role: string;
  qualifications: string;
  specialties: string[];
  whatTheyTreat: string[];
  videoConsultFee: number;
  permanentMeetCode: string;
  experience: string;
  image: string;
  isPlaceholder?: boolean;
  availability: string;
  customWeekdaySlots?: string[];
  customSundaySlots?: string[];
  bio: string;
  department?: 'neuro' | 'pediatric' | 'ortho' | 'geriatric' | 'admin';
  roomNumber?: string;
  shiftHours?: {
    morning?: string;
    afternoon?: string;
    evening?: string;
  };
}

export interface AppointmentFormState {
  fullName: string;
  phone: string;
  email: string;
  serviceId: string;
  preferredDate: string;
  preferredTime: string;
  patientType: 'new' | 'returning' | 'caregiver';
  medicalNotes: string;
}

export interface TestimonialItem {
  id: string;
  patientInitial: string;
  relation: string;
  condition: string;
  quote: string;
  outcome: string;
  duration: string;
  isIllustrative: boolean;
}

export interface VideoConsultationBooking {
  doctorId: string;
  doctorName: string;
  doctorTitle: string;
  doctorImage: string;
  fee: number;
  date: string;
  timeSlot: string;
  patientName: string;
  patientPhone: string;
  patientEmail: string;
  patientAge: string;
  patientGender: 'Male' | 'Female' | 'Child' | 'Other';
  medicalCondition: string;
  paymentMethod: 'upi' | 'card' | 'netbanking';
  paymentId?: string;
  orderId?: string;
  meetLink: string;
  bookingRef: string;
  bookedAt: string;
}

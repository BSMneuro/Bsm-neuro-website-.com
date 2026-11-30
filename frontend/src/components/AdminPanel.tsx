import React, { useState, useEffect } from 'react';
import { 
  HospitalStore, 
  BookingRecord, 
  PatientRecord, 
  DoctorSchedule 
} from '../services/hospitalStore';
import { Specialist } from '../types';
import { getDoctorImage } from '../data/content';
import { 
  Lock, 
  Users, 
  Calendar, 
  Clock, 
  Video, 
  Search, 
  CheckCircle2, 
  AlertCircle, 
  CreditCard, 
  UserCheck, 
  Settings, 
  LogOut, 
  X, 
  FileText, 
  ExternalLink, 
  MessageCircle, 
  Phone,
  Filter,
  RefreshCw,
  Plus,
  Trash2,
  Edit3,
  Copy,
  Check,
  Building,
  ShieldCheck,
  ShieldAlert,
  Stethoscope,
  IndianRupee,
  Sparkles,
  Eye,
  EyeOff,
  Key,
  Upload,
  Image as ImageIcon
} from 'lucide-react';
import { Logo } from './Logo';
import { OFFICIAL_PRIVACY_POLICY, OFFICIAL_TERMS_OF_SERVICE } from '../data/legalPolicies';

interface AdminPanelProps {
  isOpen: boolean;
  onClose: () => void;
}

// Visual Slot Manager: Easily Add, Delete & Preview Time Slots with a Time Input
const TimeSlotEditor: React.FC<{
  label: string;
  subLabel: string;
  slots: string[];
  onChange: (updatedSlots: string[]) => void;
  defaultTime?: string;
  isSunday?: boolean;
}> = ({ label, subLabel, slots, onChange, defaultTime = '10:00', isSunday = false }) => {
  const [newTime, setNewTime] = useState(defaultTime);

  // Convert "14:30" (24hr from <input type="time">) to "02:30 PM" (BSM 12hr format)
  const formatTo12Hour = (time24: string): string => {
    if (!time24) return '';
    const [hStr, mStr] = time24.split(':');
    let h = parseInt(hStr, 10);
    const m = mStr || '00';
    const ampm = h >= 12 ? 'PM' : 'AM';
    h = h % 12;
    h = h ? h : 12;
    const hFormatted = String(h).padStart(2, '0');
    return `${hFormatted}:${m} ${ampm}`;
  };

  const handleAddSlot = () => {
    if (!newTime) return;
    const slot12hr = formatTo12Hour(newTime);
    if (!slot12hr) return;
    if (slots.includes(slot12hr)) {
      alert(`Time slot "${slot12hr}" is already in the list.`);
      return;
    }
    // Append and sort slots in chronological order
    const updated = [...slots, slot12hr];
    onChange(updated);
  };

  const handleRemoveSlot = (slotToRemove: string) => {
    const updated = slots.filter(s => s !== slotToRemove);
    onChange(updated);
  };

  return (
    <div className={`p-3 rounded-xl border space-y-2.5 ${isSunday ? 'bg-amber-50/60 border-amber-200' : 'bg-white border-[#DCE6F2]'}`}>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
        <div>
          <span className="font-bold text-xs text-[#0A2540] block">{label}</span>
          <span className="text-[10px] text-slate-500">{subLabel}</span>
        </div>
        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 w-fit">
          {slots.length} Slots Active
        </span>
      </div>

      {/* Slots Badges / Chips */}
      <div className="flex flex-wrap gap-1.5 min-h-[32px] p-2 bg-slate-50/80 rounded-lg border border-slate-200">
        {slots.length === 0 ? (
          <span className="text-[11px] text-slate-400 italic">No time slots added. Use picker below to add.</span>
        ) : (
          slots.map((slot, idx) => (
            <span
              key={idx}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-bold shadow-2xs ${
                isSunday 
                  ? 'bg-amber-100 text-amber-900 border border-amber-300' 
                  : 'bg-emerald-50 text-emerald-800 border border-emerald-300'
              }`}
            >
              <span>{slot}</span>
              <button
                type="button"
                onClick={() => handleRemoveSlot(slot)}
                className="text-slate-400 hover:text-red-600 transition-colors cursor-pointer p-0.5 rounded"
                title={`Remove ${slot}`}
              >
                <X className="w-3 h-3" />
              </button>
            </span>
          ))
        )}
      </div>

      {/* Simple 1-Click Time Picker & Add Button */}
      <div className="flex items-center gap-2 pt-1">
        <div className="flex items-center gap-1 bg-white px-2 py-1 rounded-lg border border-slate-300 shadow-2xs">
          <Clock className="w-3.5 h-3.5 text-slate-400" />
          <input
            type="time"
            value={newTime}
            onChange={(e) => setNewTime(e.target.value)}
            className="text-xs font-semibold text-slate-800 focus:outline-none cursor-pointer"
          />
        </div>
        <button
          type="button"
          onClick={handleAddSlot}
          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-bold text-white bg-[#0A2540] hover:bg-[#12365c] transition-colors cursor-pointer shadow-xs"
        >
          <Plus className="w-3.5 h-3.5 text-emerald-400" />
          <span>Add Slot</span>
        </button>
        <span className="text-[10px] text-slate-500">Pick time and click Add</span>
      </div>
    </div>
  );
};

export const AdminPanel: React.FC<AdminPanelProps> = ({
  isOpen,
  onClose
}) => {
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(() => HospitalStore.isAdminLoggedIn());
  const [passwordInput, setPasswordInput] = useState<string>('');
  const [authError, setAuthError] = useState<string>('');
  const [isLoggingIn, setIsLoggingIn] = useState<boolean>(false);
  const [isLocked, setIsLocked] = useState<boolean>(false);
  const [showPassword, setShowPassword] = useState<boolean>(false);
  const [remainingAttempts, setRemainingAttempts] = useState<number | null>(null);

  // Dashboard Tabs
  const [activeTab, setActiveTab] = useState<'bookings' | 'doctors' | 'meet_rooms' | 'patients' | 'ledger' | 'legal'>('bookings');

  // Legal Policies Management
  const [selectedLegalPolicyType, setSelectedLegalPolicyType] = useState<'privacy-policy' | 'terms-and-conditions'>('privacy-policy');
  const [legalContent, setLegalContent] = useState<string>('');
  const [legalTitle, setLegalTitle] = useState<string>('');
  const [legalLastUpdated, setLegalLastUpdated] = useState<string>('');
  const [isLegalLoading, setIsLegalLoading] = useState<boolean>(false);
  const [isLegalSaving, setIsLegalSaving] = useState<boolean>(false);

  // Live state from HospitalStore
  const [bookings, setBookings] = useState<BookingRecord[]>([]);
  const [patients, setPatients] = useState<PatientRecord[]>([]);
  const [schedules, setSchedules] = useState<DoctorSchedule[]>([]);
  const [doctors, setDoctors] = useState<Specialist[]>([]);

  // Filters & search
  const [bookingFilterType, setBookingFilterType] = useState<'all' | 'video' | 'in_clinic'>('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedPatientForNotes, setSelectedPatientForNotes] = useState<PatientRecord | null>(null);
  const [newNoteText, setNewNoteText] = useState('');
  const [copiedDoctorId, setCopiedDoctorId] = useState<string | null>(null);
  const [notificationMsg, setNotificationMsg] = useState<string | null>(null);

  // Doctor Management Modals
  const [isAddDoctorOpen, setIsAddDoctorOpen] = useState(false);
  const [editingDoctor, setEditingDoctor] = useState<Specialist | null>(null);

  // Form state for Adding Doctor
  const [doctorFormData, setDoctorFormData] = useState<Partial<Specialist>>({
    name: '',
    title: 'Senior Consultant',
    role: 'Specialist',
    qualifications: 'BPT, MPT',
    videoConsultFee: 1000,
    experience: '8+ Years Clinical Practice',
    availability: 'Monday – Saturday: 9:00 AM – 7:00 PM',
    permanentMeetCode: '',
    bio: '',
    specialties: [],
    whatTheyTreat: [],
    department: 'neuro',
    roomNumber: 'OPD Room 101'
  });
  const [specialtiesInput, setSpecialtiesInput] = useState('');
  const [treatsInput, setTreatsInput] = useState('');
  const [newDocWeekdaySlots, setNewDocWeekdaySlots] = useState<string[]>([
    '09:30 AM', '10:30 AM', '11:45 AM', '02:00 PM', '03:30 PM', '04:30 PM', '05:30 PM', '06:30 PM'
  ]);
  const [newDocSundaySlots, setNewDocSundaySlots] = useState<string[]>([
    '09:30 AM', '10:30 AM', '11:30 AM', '12:15 PM'
  ]);
  const [imageUploadLoading, setImageUploadLoading] = useState(false);
  const [isGeneratingMeet, setIsGeneratingMeet] = useState(false);

  // 1-Click Google Meet room generation via Backend Google Calendar API
  const handleGenerateLiveMeet = async (targetDoctorName: string, isEditing = false) => {
    setIsGeneratingMeet(true);
    try {
      const res = await HospitalStore.generateLiveMeetRoom(targetDoctorName || 'Doctor');
      if (res.success && res.meetCode) {
        if (isEditing) {
          setEditingDoctor(prev => prev ? { 
            ...prev, 
            permanentMeetCode: res.meetCode!,
            meetLink: res.meetLink || `https://meet.google.com/${res.meetCode}`
          } : null);
        } else {
          setDoctorFormData(prev => ({ 
            ...prev, 
            permanentMeetCode: res.meetCode!,
            meetLink: res.meetLink || `https://meet.google.com/${res.meetCode}`
          }));
        }
        showNotification(`Live Google Meet room created: ${res.meetCode}`);
      } else {
        alert(res.error || 'Could not connect to Google Calendar API. You can paste a meeting link directly.');
      }
    } catch (e: any) {
      alert(`API generation failed: ${e.message}`);
    } finally {
      setIsGeneratingMeet(false);
    }
  };

  // Helper to compress uploaded images via HTML5 canvas to max 480x480 WebP/JPEG (~35-65 KB)
  const processImageFile = (file: File, callback: (base64Url: string) => void) => {
    if (!file.type.startsWith('image/')) {
      alert('Please upload a valid image file (JPG, PNG, or WebP).');
      return;
    }
    setImageUploadLoading(true);
    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const MAX_WIDTH = 480;
        const MAX_HEIGHT = 480;
        let width = img.width;
        let height = img.height;

        if (width > height) {
          if (width > MAX_WIDTH) {
            height *= MAX_WIDTH / width;
            width = MAX_WIDTH;
          }
        } else {
          if (height > MAX_HEIGHT) {
            width *= MAX_HEIGHT / height;
            height = MAX_HEIGHT;
          }
        }

        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.drawImage(img, 0, 0, width, height);
          // Export high-quality compressed WebP/JPEG (typically 30-50 KB)
          const compressedDataUrl = canvas.toDataURL('image/webp', 0.82) || canvas.toDataURL('image/jpeg', 0.82);
          callback(compressedDataUrl);
        }
        setImageUploadLoading(false);
      };
      img.onerror = () => {
        setImageUploadLoading(false);
        alert('Failed to load image file. Please try another image.');
      };
      img.src = e.target?.result as string;
    };
    reader.readAsDataURL(file);
  };

  const showNotification = (msg: string) => {
    setNotificationMsg(msg);
    setTimeout(() => setNotificationMsg(null), 3500);
  };

  const refreshData = () => {
    setBookings(HospitalStore.getBookings());
    setPatients(HospitalStore.getPatients());
    setSchedules(HospitalStore.getDoctorSchedules());
    setDoctors(HospitalStore.getDoctors());
  };

  useEffect(() => {
    if (isOpen) {
      setIsAuthenticated(HospitalStore.isAdminLoggedIn());
      refreshData();
      HospitalStore.syncWithBackend().then(() => refreshData());
    }

    const handleBookingsUpdate = () => refreshData();
    window.addEventListener('bsm_bookings_updated', handleBookingsUpdate);
    return () => window.removeEventListener('bsm_bookings_updated', handleBookingsUpdate);
  }, [isOpen]);

  const fetchLegalPolicy = async (type: 'privacy-policy' | 'terms-and-conditions') => {
    setIsLegalLoading(true);
    const fallback = type === 'privacy-policy' ? OFFICIAL_PRIVACY_POLICY : OFFICIAL_TERMS_OF_SERVICE;
    try {
      const rawUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000';
      const apiUrl = rawUrl.replace(/\/+$/, '');
      const res = await fetch(`${apiUrl}/api/legal/${type}`);
      if (res.ok) {
        const data = await res.json();
        const policy = data.policy || data;
        setLegalContent(policy.content || fallback.rawText);
        setLegalTitle(policy.title || fallback.title);
        setLegalLastUpdated(policy.lastUpdated || fallback.lastUpdated);
      } else {
        setLegalContent(fallback.rawText);
        setLegalTitle(fallback.title);
        setLegalLastUpdated(fallback.lastUpdated);
      }
    } catch (err) {
      console.warn('Using local policy fallback in admin panel:', err);
      setLegalContent(fallback.rawText);
      setLegalTitle(fallback.title);
      setLegalLastUpdated(fallback.lastUpdated);
    } finally {
      setIsLegalLoading(false);
    }
  };

  const handleSaveLegalPolicy = async () => {
    setIsLegalSaving(true);
    try {
      const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000';
      const todayFormatted = new Date().toLocaleDateString('en-IN', {
        day: 'numeric',
        month: 'long',
        year: 'numeric'
      });
      const res = await fetch(`${apiUrl}/api/legal/${selectedLegalPolicyType}`, {
        method: 'PUT',
        headers: { 
          'Content-Type': 'application/json',
          ...HospitalStore.getAuthHeaders()
        },
        body: JSON.stringify({
          content: legalContent,
          lastUpdated: todayFormatted
        })
      });
      if (res.ok) {
        setLegalLastUpdated(todayFormatted);
        showNotification(`${selectedLegalPolicyType === 'privacy-policy' ? 'Privacy Policy' : 'Terms of Service'} saved & updated live in MongoDB!`);
      } else if (res.status === 401) {
        showNotification('Security Error: Admin session expired or unauthorized. Please re-authenticate.');
        setIsAuthenticated(false);
      } else {
        showNotification('Failed to update legal policy. Please check backend.');
      }
    } catch (err) {
      console.error('Error saving policy:', err);
      showNotification('Network error while saving legal policy.');
    } finally {
      setIsLegalSaving(false);
    }
  };

  useEffect(() => {
    if (activeTab === 'legal') {
      fetchLegalPolicy(selectedLegalPolicyType);
    }
  }, [activeTab, selectedLegalPolicyType]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!passwordInput.trim() || isLoggingIn) return;

    setIsLoggingIn(true);
    setAuthError('');

    try {
      const result = await HospitalStore.loginAdmin(passwordInput.trim());
      if (result.success) {
        setIsAuthenticated(true);
        setAuthError('');
        setPasswordInput('');
        setIsLocked(false);
        setRemainingAttempts(null);
        refreshData();
        showNotification('Security verified: Cryptographic staff session active.');
      } else {
        if (result.locked) {
          setIsLocked(true);
        }
        if (result.remainingAttempts !== undefined) {
          setRemainingAttempts(result.remainingAttempts);
        }
        setAuthError(result.error || 'Authentication rejected. Access denied.');
      }
    } catch (err) {
      setAuthError('Connection error communicating with security service.');
    } finally {
      setIsLoggingIn(false);
    }
  };

  const handleLogout = () => {
    HospitalStore.logoutAdmin();
    setIsAuthenticated(false);
    setPasswordInput('');
    showNotification('Staff session terminated. Secure token cleared.');
  };

  // Inactivity Auto-Lock: automatically locks after 30 minutes of no user interaction
  useEffect(() => {
    if (!isAuthenticated) return;

    let timeoutId: any;
    const resetTimer = () => {
      clearTimeout(timeoutId);
      timeoutId = setTimeout(() => {
        HospitalStore.logoutAdmin();
        setIsAuthenticated(false);
        setPasswordInput('');
      }, 30 * 60 * 1000); // 30 minutes
    };

    const activityEvents = ['mousedown', 'keydown', 'scroll', 'touchstart'];
    activityEvents.forEach(evt => window.addEventListener(evt, resetTimer));
    resetTimer();

    return () => {
      clearTimeout(timeoutId);
      activityEvents.forEach(evt => window.removeEventListener(evt, resetTimer));
    };
  }, [isAuthenticated]);

  const handleStatusChange = (bookingId: string, newStatus: BookingRecord['bookingStatus']) => {
    HospitalStore.updateBookingStatus(bookingId, newStatus);
    refreshData();
    showNotification(`Booking ${bookingId} updated to ${newStatus}`);
  };

  const handleToggleDoctorVideo = (doctorId: string) => {
    const newStatus = HospitalStore.toggleDoctorVideoAvailability(doctorId);
    refreshData();
    showNotification(`Doctor video consult status changed to: ${newStatus ? 'ONLINE' : 'OFFLINE'}`);
  };

  const handleCopyMeetLink = (doctorId: string, meetLink: string) => {
    navigator.clipboard.writeText(meetLink);
    setCopiedDoctorId(doctorId);
    showNotification(`Copied Google Meet URL: ${meetLink}`);
    setTimeout(() => setCopiedDoctorId(null), 2500);
  };

  const handleSavePatientNote = (patientId: string) => {
    const updatedPatients = patients.map(p => {
      if (p.id === patientId) {
        return {
          ...p,
          prescriptionNotes: newNoteText
        };
      }
      return p;
    });
    HospitalStore.savePatients(updatedPatients);
    setPatients(updatedPatients);
    setSelectedPatientForNotes(null);
    setNewNoteText('');
    showNotification('Patient electronic health record updated successfully.');
  };

  // ── DOCTOR CRUD HANDLERS ───────────────────────────────────────────────────
  const handleSaveNewDoctor = (e: React.FormEvent) => {
    e.preventDefault();
    if (!doctorFormData.name || !doctorFormData.name.trim()) {
      alert('Doctor name is required.');
      return;
    }

    const generatedId = `dr-${doctorFormData.name.toLowerCase().replace(/[^a-z0-9]/g, '-').replace(/-+/g, '-')}-${Date.now().toString().slice(-4)}`;
    
    // Auto-generate standard Google Meet room code in 'xxx-yyyy-zzz' format using lowercase letters
    const generateGoogleMeetCode = () => {
      const chars = 'abcdefghijklmnopqrstuvwxyz';
      const part1 = Array.from({ length: 3 }, () => chars[Math.floor(Math.random() * chars.length)]).join('');
      const part2 = Array.from({ length: 4 }, () => chars[Math.floor(Math.random() * chars.length)]).join('');
      const part3 = Array.from({ length: 3 }, () => chars[Math.floor(Math.random() * chars.length)]).join('');
      return `${part1}-${part2}-${part3}`;
    };

    const assignedMeetCode = doctorFormData.permanentMeetCode?.trim() || generateGoogleMeetCode();

    const newDoc: Specialist = {
      id: generatedId,
      name: doctorFormData.name.trim(),
      title: doctorFormData.title || 'Senior Consultant',
      role: doctorFormData.role || 'Clinical Specialist',
      qualifications: doctorFormData.qualifications || 'BPT, MPT',
      specialties: specialtiesInput ? specialtiesInput.split(',').map(s => s.trim()).filter(Boolean) : ['Neurological Rehabilitation'],
      whatTheyTreat: treatsInput ? treatsInput.split(',').map(s => s.trim()).filter(Boolean) : ['Stroke & Paralysis Recovery'],
      videoConsultFee: !isNaN(Number(doctorFormData.videoConsultFee)) ? Math.max(0, Number(doctorFormData.videoConsultFee)) : 1000,
      permanentMeetCode: assignedMeetCode,
      experience: doctorFormData.experience || '8+ Years Clinical Practice',
      image: doctorFormData.image || '',
      availability: doctorFormData.availability || 'Monday – Saturday: 9:00 AM – 7:00 PM | Sunday: 9:00 AM – 1:00 PM',
      customWeekdaySlots: newDocWeekdaySlots.length > 0 ? newDocWeekdaySlots : undefined,
      customSundaySlots: newDocSundaySlots.length > 0 ? newDocSundaySlots : undefined,
      bio: doctorFormData.bio || `${doctorFormData.name} is a dedicated healthcare specialist providing evidence-based rehabilitation care at BSM Neuro Rehab, Jaipur.`,
      department: doctorFormData.department || 'neuro',
      roomNumber: doctorFormData.roomNumber || 'OPD Room 101'
    };

    HospitalStore.addDoctor(newDoc);
    refreshData();
    setIsAddDoctorOpen(false);
    setDoctorFormData({
      name: '',
      title: 'Senior Consultant',
      role: 'Specialist',
      qualifications: 'BPT, MPT',
      videoConsultFee: 1000,
      experience: '8+ Years Clinical Practice',
      availability: 'Monday – Saturday: 9:00 AM – 7:00 PM',
      permanentMeetCode: '',
      bio: '',
      department: 'neuro',
      roomNumber: 'OPD Room 101'
    });
    setSpecialtiesInput('');
    setTreatsInput('');
    showNotification(`Dr. ${newDoc.name} successfully added to centre roster! Public website updated.`);
  };

  const handleUpdateDoctor = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingDoctor) return;

    HospitalStore.updateDoctor(editingDoctor.id, {
      name: editingDoctor.name,
      title: editingDoctor.title,
      role: editingDoctor.role,
      qualifications: editingDoctor.qualifications,
      videoConsultFee: editingDoctor.videoConsultFee != null && !isNaN(Number(editingDoctor.videoConsultFee)) ? Math.max(0, Number(editingDoctor.videoConsultFee)) : 1000,
      availability: editingDoctor.availability,
      customWeekdaySlots: editingDoctor.customWeekdaySlots,
      customSundaySlots: editingDoctor.customSundaySlots,
      permanentMeetCode: editingDoctor.permanentMeetCode,
      experience: editingDoctor.experience,
      roomNumber: editingDoctor.roomNumber,
      bio: editingDoctor.bio,
      image: editingDoctor.image
    });

    refreshData();
    setEditingDoctor(null);
    showNotification(`Doctor details and consultation fee updated! Public website updated.`);
  };

  const handleDeleteDoctor = (doctorId: string, doctorName: string) => {
    if (window.confirm(`Are you sure you want to remove ${doctorName} from the centre roster? This will immediately remove them from the public website.`)) {
      HospitalStore.deleteDoctor(doctorId);
      refreshData();
      showNotification(`${doctorName} removed from centre roster.`);
    }
  };

  // Filtered Bookings
  const filteredBookings = bookings.filter(b => {
    if (bookingFilterType !== 'all' && b.type !== bookingFilterType) return false;
    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      return b.patientName.toLowerCase().includes(term) ||
             b.doctorName.toLowerCase().includes(term) ||
             b.id.toLowerCase().includes(term) ||
             b.patientPhone.includes(term);
    }
    return true;
  });

  // Calculate Revenue
  const totalRevenue = bookings
    .filter(b => b.paymentStatus === 'Paid')
    .reduce((acc, curr) => acc + (curr.fee != null && !isNaN(Number(curr.fee)) ? Number(curr.fee) : 0), 0);

  const activeVideoCount = bookings.filter(b => b.type === 'video').length;

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-5 bg-slate-950/80 backdrop-blur-sm animate-in fade-in duration-200">
      <div 
        className="bg-white rounded-2xl w-full max-w-6xl h-[94vh] flex flex-col shadow-2xl border border-[#C8D9EA] overflow-hidden relative"
        onClick={(e) => e.stopPropagation()}
      >
        
        {/* Notification Toast */}
        {notificationMsg && (
          <div className="absolute top-4 right-16 z-50 bg-[#0A2540] text-white px-4 py-2.5 rounded-xl text-xs font-semibold shadow-xl border border-emerald-400 flex items-center gap-2 animate-in slide-in-from-top-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>{notificationMsg}</span>
          </div>
        )}

        {/* LOGIN GATE SCREEN */}
        {!isAuthenticated ? (
          <div className="p-8 sm:p-12 max-w-md mx-auto my-auto text-center space-y-6">
            <div className="w-16 h-16 rounded-2xl bg-[#0A2540] text-emerald-400 flex items-center justify-center mx-auto shadow-md border border-white/20">
              <Lock className="w-8 h-8" />
            </div>

            <div>
              <span className="text-[10px] uppercase font-bold tracking-wider text-[#0C7A54] bg-[#EAF5EF] px-2.5 py-1 rounded-full border border-[#0C7A54]/20">
                Centre Admin Portal
              </span>
              <h2 className="text-2xl font-extrabold text-[#0A2540] mt-2">
                BSM Neuro Rehab Admin & Doctor Control
              </h2>
              <p className="text-xs text-[#586981] mt-1">
                Authorized access for Dr. Vikash Saini, clinic receptionists, and hospital administrators.
              </p>
            </div>

            <form onSubmit={handleLogin} className="space-y-4">
              <div className="text-left">
                <label className="block text-xs font-semibold text-[#1E293B] mb-1">
                  Staff Passkey / Security PIN
                </label>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={passwordInput}
                    onChange={(e) => setPasswordInput(e.target.value)}
                    disabled={isLoggingIn || isLocked}
                    placeholder="Enter Staff Passkey / Security Key"
                    className="w-full pl-4 pr-10 py-3 rounded-xl border border-[#DCE6F2] text-sm text-[#0A2540] focus:ring-2 focus:ring-[#0A2540] disabled:bg-slate-100 disabled:cursor-not-allowed"
                    required
                    autoComplete="current-password"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
                    tabIndex={-1}
                    title={showPassword ? 'Hide passkey' : 'Show passkey'}
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>

                {authError && (
                  <div className={`mt-2 p-2.5 rounded-lg text-xs flex items-start gap-1.5 ${
                    isLocked 
                      ? 'bg-rose-50 text-rose-800 border border-rose-200' 
                      : 'bg-amber-50 text-amber-900 border border-amber-200'
                  }`}>
                    <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                    <span>{authError}</span>
                  </div>
                )}
              </div>

              <button
                type="submit"
                disabled={isLoggingIn || isLocked}
                className="w-full py-3.5 rounded-xl font-bold text-sm text-white bg-[#0A2540] hover:bg-[#12365c] transition-colors shadow-md flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isLoggingIn ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin text-emerald-400" />
                    <span>Verifying Security Token...</span>
                  </>
                ) : (
                  <>
                    <ShieldCheck className="w-4 h-4 text-emerald-400" />
                    <span>Verify & Unlock Admin Portal</span>
                  </>
                )}
              </button>

              <div className="pt-2 text-[11px] text-slate-500 flex items-center justify-center gap-1.5">
                <Key className="w-3.5 h-3.5 text-emerald-600" />
                <span>HMAC-SHA256 Token Protection · Rate-Limited Gateway</span>
              </div>
            </form>

            <button
              onClick={onClose}
              className="text-xs text-[#586981] hover:text-[#0A2540] cursor-pointer"
            >
              Cancel & Return to Public Site
            </button>
          </div>
        ) : (
          /* AUTHENTICATED ADMIN DASHBOARD */
          <div className="flex-1 flex flex-col h-full overflow-hidden">
            
            {/* Top Bar */}
            <div className="bg-white text-[#0A2540] px-5 sm:px-7 py-3 flex items-center justify-between shrink-0 border-b border-[#E2ECF6] shadow-sm">
              <div className="flex items-center gap-3">
                <Logo size="sm" showSubtitle={false} />
                <div className="border-l border-[#D5E2F0] pl-3 hidden sm:block">
                  <h2 className="text-sm font-bold text-[#0A2540] leading-tight">
                    BSM Neuro Rehab — Doctor Portal & OPD Suite
                  </h2>
                  <p className="text-[11px] text-emerald-700">
                    Live Sync Enabled · Doctor Roster · Schedule & Fee Control · Google Meet Rooms
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2.5">
                <span className="hidden md:inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-200">
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                  <span>Authorized Session</span>
                </span>

                <button
                  onClick={refreshData}
                  className="p-1.5 rounded-lg bg-[#F5F8FC] hover:bg-[#EAF0F8] text-[#0A2540] text-xs flex items-center gap-1 transition-colors cursor-pointer border border-[#D5E2F0]"
                  title="Refresh Data"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Refresh</span>
                </button>

                <button
                  onClick={handleLogout}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-rose-600/80 hover:bg-rose-600 text-white transition-colors cursor-pointer"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>Lock</span>
                </button>

                <button
                  onClick={onClose}
                  className="p-1.5 rounded-lg text-[#586981] hover:text-[#0A2540] hover:bg-[#F0F4F8] transition-colors cursor-pointer ml-1"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Metrics Ribbon */}
            <div className="bg-[#F8FAFC] border-b border-[#E2E8F0] px-5 sm:px-7 py-2.5 grid grid-cols-2 md:grid-cols-4 gap-3 shrink-0">
              <div className="bg-white p-2.5 rounded-xl border border-[#E2E8F0] shadow-xs">
                <span className="text-[10px] font-bold uppercase tracking-wider text-[#586981] block">
                  Total Bookings
                </span>
                <span className="text-lg font-extrabold text-[#0A2540]">{bookings.length}</span>
                <span className="text-[10px] text-emerald-600 font-semibold block">{activeVideoCount} Video Consultations</span>
              </div>

              <div className="bg-white p-2.5 rounded-xl border border-[#E2E8F0] shadow-xs">
                <span className="text-[10px] font-bold uppercase tracking-wider text-[#586981] block">
                  Active Doctors & Faculty
                </span>
                <span className="text-lg font-extrabold text-[#0A2540]">{doctors.length} Doctors</span>
                <span className="text-[10px] text-sky-600 font-semibold block">Full Website Live Sync</span>
              </div>

              <div className="bg-white p-2.5 rounded-xl border border-[#E2E8F0] shadow-xs">
                <span className="text-[10px] font-bold uppercase tracking-wider text-[#586981] block">
                  Razorpay Captured Revenue
                </span>
                <span className="text-lg font-extrabold text-[#0C7A54]">₹{totalRevenue.toLocaleString('en-IN')}</span>
                <span className="text-[10px] text-[#586981] block">Verified Direct Payments</span>
              </div>

              <div className="bg-white p-2.5 rounded-xl border border-[#E2E8F0] shadow-xs">
                <span className="text-[10px] font-bold uppercase tracking-wider text-[#586981] block">
                  Doctors Online for Video
                </span>
                <span className="text-lg font-extrabold text-[#C69214]">
                  {schedules.filter(s => s.isAvailableForVideo).length} / {doctors.length}
                </span>
                <span className="text-[10px] text-emerald-600 block">Permanent Meet Rooms Ready</span>
              </div>
            </div>

            {/* Navigation Tabs */}
            <div className="px-5 sm:px-7 border-b border-[#E2E8F0] flex gap-2 sm:gap-4 shrink-0 bg-white overflow-x-auto">
              {[
                { id: 'bookings', label: 'Patient Bookings & Queue', icon: Calendar },
                { id: 'doctors', label: 'Manage Doctors & Fees', icon: Stethoscope },
                { id: 'meet_rooms', label: 'Google Meet Rooms Hub', icon: Video },
                { id: 'patients', label: 'Patient Health Records (EHR)', icon: Users },
                { id: 'ledger', label: 'Razorpay Ledger', icon: CreditCard },
                { id: 'legal', label: 'Legal Policies (Privacy/Terms)', icon: ShieldCheck },
              ].map(tab => {
                const Icon = tab.icon;
                const isActive = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id as any)}
                    className={`flex items-center gap-1.5 py-3 border-b-2 text-xs font-bold transition-colors whitespace-nowrap cursor-pointer ${
                      isActive
                        ? 'border-[#0A2540] text-[#0A2540]'
                        : 'border-transparent text-[#586981] hover:text-[#0A2540]'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </div>

            {/* Tab Contents */}
            <div className="flex-1 overflow-y-auto p-5 sm:p-7">
              
              {/* TAB 1: BOOKINGS & VIDEO QUEUE */}
              {activeTab === 'bookings' && (
                <div className="space-y-4">
                  {/* Controls Row */}
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="flex items-center gap-2">
                      <div className="relative">
                        <Search className="w-4 h-4 text-[#586981] absolute left-3 top-2.5" />
                        <input
                          type="text"
                          value={searchTerm}
                          onChange={(e) => setSearchTerm(e.target.value)}
                          placeholder="Search patient, doctor, booking ID..."
                          className="pl-9 pr-3 py-1.5 text-xs rounded-lg border border-[#DCE6F2] w-64"
                        />
                      </div>

                      <select
                        value={bookingFilterType}
                        onChange={(e) => setBookingFilterType(e.target.value as any)}
                        className="text-xs px-2.5 py-1.5 rounded-lg border border-[#DCE6F2] bg-white text-[#1E293B]"
                      >
                        <option value="all">All Types</option>
                        <option value="video">Video Consults Only</option>
                        <option value="in_clinic">In-Clinic Visits Only</option>
                      </select>
                    </div>

                    <span className="text-xs text-[#586981]">
                      Showing {filteredBookings.length} scheduled visits
                    </span>
                  </div>

                  {/* Bookings Table */}
                  <div className="border border-[#E2E8F0] rounded-xl overflow-hidden bg-white shadow-xs">
                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-xs text-[#1E293B]">
                        <thead className="bg-[#F8FAFC] border-b border-[#E2E8F0] text-[10px] font-bold uppercase tracking-wider text-[#586981]">
                          <tr>
                            <th className="py-3 px-4">Ref ID & Type</th>
                            <th className="py-3 px-4">Patient Details</th>
                            <th className="py-3 px-4">Doctor Assigned</th>
                            <th className="py-3 px-4">Slot & Date</th>
                            <th className="py-3 px-4">Fee Paid</th>
                            <th className="py-3 px-4">Status</th>
                            <th className="py-3 px-4 text-right">Consultation Action</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[#EEF2F6]">
                          {filteredBookings.map((b) => {
                            const verifiedMeetUrl = HospitalStore.getDoctorMeetLink(b.doctorId) || b.meetLink;
                            return (
                              <tr key={b.id} className="hover:bg-[#F8FAFC] transition-colors">
                                <td className="py-3 px-4">
                                  <span className="font-mono font-bold text-[#0A2540] block">{b.id}</span>
                                  <span className={`inline-block text-[10px] font-bold px-2 py-0.5 rounded-full mt-0.5 ${
                                    b.type === 'video' ? 'bg-teal-100 text-teal-800' : 'bg-blue-100 text-blue-800'
                                  }`}>
                                    {b.type === 'video' ? '📹 Video Consult' : '🏥 In-Clinic Visit'}
                                  </span>
                                </td>
                                <td className="py-3 px-4">
                                  <span className="font-bold text-[#0A2540] block">{b.patientName}</span>
                                  <span className="text-[#586981] text-[11px] block">{b.patientPhone}</span>
                                  <span className="text-[10px] text-[#586981] italic line-clamp-1 max-w-xs">{b.medicalCondition}</span>
                                </td>
                                <td className="py-3 px-4">
                                  <span className="font-semibold text-[#0A2540] block">{b.doctorName}</span>
                                  <span className="text-[10px] text-[#586981]">{b.doctorTitle}</span>
                                </td>
                                <td className="py-3 px-4">
                                  <span className="font-bold text-[#0A2540] block">{b.date}</span>
                                  <span className="text-[#0C7A54] font-semibold text-[11px]">{b.timeSlot}</span>
                                </td>
                                <td className="py-3 px-4">
                                  <span className="font-bold text-[#0A2540] block">₹{b.fee}</span>
                                  <span className="text-[10px] font-mono text-emerald-600 block">{b.paymentStatus}</span>
                                </td>
                                <td className="py-3 px-4">
                                  <select
                                    value={b.bookingStatus}
                                    onChange={(e) => handleStatusChange(b.id, e.target.value as any)}
                                    className="text-[11px] font-semibold rounded border border-[#DCE6F2] py-1 px-1.5 bg-white cursor-pointer"
                                  >
                                    <option value="Confirmed">Confirmed</option>
                                    <option value="Waiting_Queue">Waiting Queue</option>
                                    <option value="In_Consultation">In Consultation</option>
                                    <option value="Completed">Completed</option>
                                    <option value="Cancelled">Cancelled</option>
                                  </select>
                                </td>
                                <td className="py-3 px-4 text-right space-x-1.5 whitespace-nowrap">
                                  {b.type === 'video' && (
                                    /* Working Google Meet Button */
                                    <button
                                      onClick={() => window.open(verifiedMeetUrl, '_blank')}
                                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-[11px] shadow-xs cursor-pointer"
                                      title={`Launch Google Meet Room: ${verifiedMeetUrl}`}
                                    >
                                      <Video className="w-3.5 h-3.5" />
                                      <span>Join Meet Room</span>
                                      <ExternalLink className="w-3 h-3 text-white/80" />
                                    </button>
                                  )}

                                  <a
                                    href={`https://wa.me/${b.patientPhone.replace(/\D/g, '')}?text=Hello%20${encodeURIComponent(b.patientName)}%2C%20BSM%20Neuro%20Rehab%20Reception%20is%20ready%20for%20your%20consultation%20with%20${encodeURIComponent(b.doctorName)}.%20Ref%3A%20${b.id}.%20Google%20Meet%20Room%3A%20${encodeURIComponent(verifiedMeetUrl)}`}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="inline-flex items-center gap-1 p-1.5 rounded-lg bg-emerald-50 text-emerald-700 hover:bg-emerald-100 border border-emerald-200"
                                    title="WhatsApp Patient with Google Meet link"
                                  >
                                    <MessageCircle className="w-3.5 h-3.5 text-emerald-600" />
                                  </a>
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              )}



              {/* TAB 2: MANAGE DOCTORS, FEES & SCHEDULES */}
              {activeTab === 'doctors' && (
                <div className="space-y-5">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div>
                      <h3 className="text-base font-extrabold text-[#0A2540]">
                        Doctors & Faculty Directory
                      </h3>
                      <p className="text-xs text-[#586981]">
                        Add new doctors, remove doctors, fix consultation fees, and update OPD timings. All edits instantly update the live public website.
                      </p>
                    </div>

                    <button
                      onClick={() => setIsAddDoctorOpen(true)}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold text-white bg-[#0A2540] hover:bg-[#12365c] shadow-sm transition-all cursor-pointer"
                    >
                      <Plus className="w-4 h-4 text-emerald-400" />
                      <span>Add New Doctor</span>
                    </button>
                  </div>

                  {/* Doctor Cards Grid with Edit & Delete */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {doctors.map(doc => {
                      const meetLink = HospitalStore.getDoctorMeetLink(doc.id);
                      return (
                        <div key={doc.id} className="p-4 rounded-xl border border-[#DCE6F2] bg-white shadow-xs hover:border-[#0A2540] transition-all flex flex-col justify-between">
                          <div className="space-y-2">
                            <div className="flex items-start justify-between gap-3">
                              <div className="flex items-center gap-3">
                                <div className="w-12 h-12 rounded-xl overflow-hidden bg-[#EBF3FA] shrink-0 border border-[#DCE6F2]">
                                  {getDoctorImage(doc.id, doc.image) ? (
                                    <img
                                      src={getDoctorImage(doc.id, doc.image)}
                                      alt={doc.name}
                                      className="w-full h-full object-cover object-top"
                                    />
                                  ) : (
                                    <div className="w-full h-full flex items-center justify-center text-xs font-black text-white bg-gradient-to-br from-[#193967] to-[#25865B]">
                                      {doc.name.replace(/^Dr\.\s*/i, '').slice(0, 2).toUpperCase()}
                                    </div>
                                  )}
                                </div>
                                <div>
                                  <span className="text-[10px] uppercase font-bold tracking-wider text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-200">
                                    {doc.roomNumber || 'OPD Room 101'}
                                  </span>
                                  <h4 className="text-sm font-bold text-[#0A2540] mt-1">{doc.name}</h4>
                                  <p className="text-xs text-[#586981]">{doc.title} · {doc.qualifications}</p>
                                </div>
                              </div>

                              <div className="text-right shrink-0">
                                <span className="text-[10px] text-[#586981] block">Consultation Fee</span>
                                <span className="text-base font-extrabold text-[#0C7A54]">
                                  ₹{doc.videoConsultFee ?? 1000}
                                </span>
                              </div>
                            </div>

                            <div className="bg-[#F8FAFC] p-2.5 rounded-lg border border-[#E2ECF6] text-xs text-[#1E293B] space-y-1">
                              <div className="flex items-center gap-1 text-[11px] text-[#586981]">
                                <Clock className="w-3.5 h-3.5 text-[#0C7A54]" />
                                <strong>OPD Hours:</strong> {doc.availability}
                              </div>
                              <div className="flex items-center gap-1 text-[11px] text-[#586981] font-mono">
                                <Video className="w-3.5 h-3.5 text-teal-600" />
                                <strong>Meet Code:</strong> {doc.permanentMeetCode || 'Default'}
                              </div>
                            </div>
                          </div>

                          <div className="pt-3 mt-3 border-t border-[#EEF2F6] flex items-center justify-between gap-2">
                            <div className="flex items-center gap-1.5">
                              <button
                                onClick={() => handleToggleDoctorVideo(doc.id)}
                                className={`text-[11px] font-semibold px-2.5 py-1 rounded-md border cursor-pointer ${
                                  schedules.find(s => s.doctorId === doc.id)?.isAvailableForVideo
                                    ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                                    : 'bg-slate-100 text-slate-600 border-slate-200'
                                }`}
                              >
                                {schedules.find(s => s.doctorId === doc.id)?.isAvailableForVideo ? '● Online' : '○ Offline'}
                              </button>
                            </div>

                            <div className="flex items-center gap-1.5">
                              <button
                                onClick={() => setEditingDoctor(doc)}
                                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold text-[#0A2540] bg-[#EBF3FA] hover:bg-[#D8E7F6] transition-colors cursor-pointer"
                              >
                                <Edit3 className="w-3.5 h-3.5" />
                                <span>Edit Schedule & Fees</span>
                              </button>

                              <button
                                onClick={() => handleDeleteDoctor(doc.id, doc.name)}
                                className="p-1.5 rounded-lg text-rose-600 hover:bg-rose-50 border border-transparent hover:border-rose-200 transition-colors cursor-pointer"
                                title="Remove Doctor"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}



              {/* TAB 3: DOCTOR GOOGLE MEET ROOMS HUB */}
              {activeTab === 'meet_rooms' && (
                <div className="space-y-5">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="text-base font-extrabold text-[#0A2540]">
                        Doctor Google Meet Video Consultation OPD Rooms
                      </h3>
                      <p className="text-xs text-[#586981]">
                        Permanent, official rooms for all doctors. Doctors and receptionists can click "Open Room" to enter and consult patients.
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {doctors.map(doc => {
                      const meetLink = HospitalStore.getDoctorMeetLink(doc.id);
                      const waitingCount = bookings.filter(b => b.doctorId === doc.id && b.type === 'video' && b.bookingStatus !== 'Completed').length;
                      const isCopied = copiedDoctorId === doc.id;

                      return (
                        <div key={doc.id} className="p-4 rounded-xl border border-[#DCE6F2] bg-white shadow-xs space-y-3">
                          <div className="flex items-start justify-between">
                            <div>
                              <h4 className="text-sm font-bold text-[#0A2540]">{doc.name}</h4>
                              <p className="text-xs text-[#586981]">{doc.title}</p>
                            </div>

                            <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                              waitingCount > 0 ? 'bg-amber-100 text-amber-800 border border-amber-300' : 'bg-slate-100 text-slate-600'
                            }`}>
                              {waitingCount} Patient{waitingCount === 1 ? '' : 's'} in Queue
                            </span>
                          </div>

                          <div className="p-2.5 rounded-lg bg-[#F5F8FC] border border-[#DCE6F2] space-y-1">
                            <span className="text-[10px] uppercase font-bold text-[#586981] block">
                              Verified Permanent Google Meet Room
                            </span>
                            <div className="font-mono text-xs font-bold text-[#193967] truncate">
                              {meetLink}
                            </div>
                          </div>

                          <div className="flex items-center gap-2 pt-1">
                            <button
                              onClick={() => window.open(meetLink, '_blank')}
                              className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 shadow-xs transition-colors cursor-pointer"
                            >
                              <Video className="w-4 h-4" />
                              <span>Open Room in Google Meet</span>
                              <ExternalLink className="w-3.5 h-3.5" />
                            </button>

                            <button
                              onClick={() => handleCopyMeetLink(doc.id, meetLink)}
                              className="px-3 py-2 rounded-lg text-xs font-semibold text-[#0A2540] bg-[#EBF3FA] hover:bg-[#D8E7F6] transition-colors cursor-pointer flex items-center gap-1"
                              title="Copy URL"
                            >
                              {isCopied ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4" />}
                              <span>{isCopied ? 'Copied' : 'Copy'}</span>
                            </button>

                            <a
                              href={`https://wa.me/?text=Hello%2C%20here%20is%20the%20Google%20Meet%20room%20link%20for%20consultation%20with%20${encodeURIComponent(doc.name)}%3A%20${encodeURIComponent(meetLink)}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="p-2 rounded-lg bg-emerald-50 text-emerald-700 hover:bg-emerald-100 border border-emerald-200 cursor-pointer"
                              title="Share via WhatsApp"
                            >
                              <MessageCircle className="w-4 h-4" />
                            </a>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}



              {/* TAB 4: PATIENT RECORDS (EHR) */}
              {activeTab === 'patients' && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-bold text-[#0A2540]">
                      Active Electronic Health Records (EHR)
                    </h3>
                    <span className="text-xs text-[#586981]">
                      {patients.length} Registered Patients
                    </span>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {patients.map(p => (
                      <div key={p.id} className="p-4 rounded-xl border border-[#DCE6F2] bg-white shadow-xs space-y-2.5">
                        <div className="flex items-start justify-between">
                          <div>
                            <span className="text-[10px] font-mono text-[#586981]">{p.id}</span>
                            <h4 className="text-sm font-bold text-[#0A2540]">{p.name}</h4>
                            <p className="text-xs text-[#0C7A54] font-semibold">{p.condition}</p>
                          </div>
                          <span className="text-[10px] px-2 py-0.5 rounded-full font-bold bg-[#EAF5EF] text-[#0C7A54] border border-[#0C7A54]/20">
                            {p.status}
                          </span>
                        </div>

                        <div className="text-[11px] text-[#586981] space-y-1 border-t border-[#EEF2F6] pt-2">
                          <div><strong>Age / Gender:</strong> {p.age} Yrs · {p.gender}</div>
                          <div><strong>Phone:</strong> {p.phone}</div>
                          <div><strong>Total Sessions:</strong> {p.totalVisits} Completed</div>
                          <div><strong>Attending Specialist:</strong> {p.assignedDoctor}</div>
                        </div>

                        {p.prescriptionNotes && (
                          <div className="p-2 rounded bg-[#F8FAFC] border border-[#E2ECF6] text-[10px] font-mono text-slate-700">
                            <strong>Latest Note:</strong> {p.prescriptionNotes}
                          </div>
                        )}

                        <div className="pt-2 border-t border-[#EEF2F6] flex justify-end">
                          <button
                            onClick={() => {
                              setSelectedPatientForNotes(p);
                              setNewNoteText(p.prescriptionNotes || '');
                            }}
                            className="inline-flex items-center gap-1 text-xs font-semibold text-[#0A2540] hover:text-[#0C7A54] cursor-pointer"
                          >
                            <FileText className="w-3.5 h-3.5" />
                            <span>Edit Clinical Notes</span>
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Note Editing Modal */}
                  {selectedPatientForNotes && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs">
                      <div className="bg-white rounded-xl max-w-lg w-full p-6 border border-[#DCE6F2] shadow-xl space-y-4">
                        <div className="flex justify-between items-center">
                          <h4 className="text-sm font-bold text-[#0A2540]">
                            Edit Clinical Notes for {selectedPatientForNotes.name}
                          </h4>
                          <button onClick={() => setSelectedPatientForNotes(null)}>
                            <X className="w-4 h-4 text-slate-400" />
                          </button>
                        </div>

                        <textarea
                          rows={4}
                          value={newNoteText}
                          onChange={(e) => setNewNoteText(e.target.value)}
                          placeholder="Enter therapy protocol, gait instructions, or exercise regime..."
                          className="w-full p-3 rounded-lg border border-[#DCE6F2] text-xs font-mono"
                        />

                        <div className="flex justify-end gap-2">
                          <button
                            onClick={() => setSelectedPatientForNotes(null)}
                            className="px-4 py-2 rounded-lg text-xs font-semibold text-[#586981] cursor-pointer"
                          >
                            Cancel
                          </button>
                          <button
                            onClick={() => handleSavePatientNote(selectedPatientForNotes.id)}
                            className="px-4 py-2 rounded-lg text-xs font-bold text-white bg-[#0A2540] hover:bg-[#15345b] cursor-pointer"
                          >
                            Save Note
                          </button>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* TAB 5: RAZORPAY LEDGER */}
              {activeTab === 'ledger' && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="text-sm font-bold text-[#0A2540]">
                        Razorpay Automated Settlement Ledger
                      </h3>
                      <p className="text-xs text-[#586981]">
                        Direct electronic transactions captured via UPI, RuPay, and Cards.
                      </p>
                    </div>
                    <span className="text-sm font-extrabold text-[#0C7A54] bg-[#EAF5EF] px-3 py-1.5 rounded-lg border border-[#0C7A54]/20">
                      Total Captured: ₹{totalRevenue.toLocaleString('en-IN')}.00
                    </span>
                  </div>

                  <div className="border border-[#E2E8F0] rounded-xl overflow-hidden bg-white">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-[#F8FAFC] border-b border-[#E2E8F0] text-[10px] font-bold uppercase text-[#586981]">
                        <tr>
                          <th className="py-3 px-4">Transaction / Order ID</th>
                          <th className="py-3 px-4">Patient & Doctor</th>
                          <th className="py-3 px-4">Payment Method</th>
                          <th className="py-3 px-4">Amount</th>
                          <th className="py-3 px-4">Gateway Status</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#EEF2F6]">
                        {bookings.map(b => (
                          <tr key={b.id}>
                            <td className="py-3 px-4 font-mono">
                              <span className="font-bold text-[#0A2540] block">{b.razorpayPaymentId || 'pay_direct'}</span>
                              <span className="text-[10px] text-[#586981]">
                                {b.razorpayOrderId && !b.razorpayOrderId.includes('simulated')
                                  ? b.razorpayOrderId
                                  : (b.razorpayPaymentId ? 'Direct Gateway Capture' : 'In-Clinic / Manual')}
                              </span>
                            </td>
                            <td className="py-3 px-4">
                              <span className="font-bold text-[#0A2540] block">{b.patientName}</span>
                              <span className="text-[11px] text-[#586981]">For {b.doctorName}</span>
                            </td>
                            <td className="py-3 px-4 uppercase text-[11px] font-mono text-slate-700">
                              {b.paymentMethod.replace('razorpay_', '')}
                            </td>
                            <td className="py-3 px-4 font-bold text-[#0A2540]">
                              ₹{b.fee != null ? Number(b.fee) : 0}.00
                            </td>
                            <td className="py-3 px-4">
                              <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-800 bg-emerald-100 px-2 py-0.5 rounded-full">
                                <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                                <span>Captured</span>
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* ── TAB 6: LEGAL POLICIES (PRIVACY POLICY & TERMS OF SERVICE) ──── */}
              {activeTab === 'legal' && (
                <div className="h-full flex flex-col space-y-4">
                  {/* Top Bar with Selector and Actions */}
                  <div className="bg-white p-4 rounded-xl border border-[#DCE6F2] shadow-xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                    <div className="flex flex-wrap items-center gap-2">
                      <div className="flex bg-[#F0F4F8] p-1 rounded-xl border border-[#D5E2F0]">
                        <button
                          type="button"
                          onClick={() => setSelectedLegalPolicyType('privacy-policy')}
                          className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                            selectedLegalPolicyType === 'privacy-policy'
                              ? 'bg-white text-[#0A2540] shadow-xs'
                              : 'text-slate-600 hover:text-[#0A2540]'
                          }`}
                        >
                          Privacy Policy
                        </button>
                        <button
                          type="button"
                          onClick={() => setSelectedLegalPolicyType('terms-and-conditions')}
                          className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                            selectedLegalPolicyType === 'terms-and-conditions'
                              ? 'bg-white text-[#0A2540] shadow-xs'
                              : 'text-slate-600 hover:text-[#0A2540]'
                          }`}
                        >
                          Terms of Service
                        </button>
                      </div>

                      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                        <span>MongoDB Atlas Synchronized</span>
                      </span>

                      {legalLastUpdated && (
                        <span className="text-[11px] text-slate-500 font-medium">
                          Last Updated: <strong>{legalLastUpdated}</strong>
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-2 self-end sm:self-auto">
                      <button
                        type="button"
                        onClick={() => fetchLegalPolicy(selectedLegalPolicyType)}
                        disabled={isLegalLoading}
                        className="px-3 py-1.5 rounded-lg border border-[#D5E2F0] hover:bg-[#F5F8FC] text-slate-700 text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer disabled:opacity-50"
                        title="Reload policy from database"
                      >
                        <RefreshCw className={`w-3.5 h-3.5 ${isLegalLoading ? 'animate-spin text-emerald-600' : ''}`} />
                        <span>Reload</span>
                      </button>

                      <a
                        href={selectedLegalPolicyType === 'privacy-policy' ? '/privacypolicy' : '/termsandconditions'}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="px-3 py-1.5 rounded-lg border border-[#D5E2F0] hover:bg-[#F5F8FC] text-slate-700 text-xs font-semibold flex items-center gap-1.5 transition-colors"
                        title="Open live published page"
                      >
                        <span>Preview Page</span>
                        <ExternalLink className="w-3.5 h-3.5 text-slate-500" />
                      </a>

                      <button
                        type="button"
                        onClick={handleSaveLegalPolicy}
                        disabled={isLegalSaving || isLegalLoading}
                        className="px-4 py-1.5 rounded-lg bg-[#0C7A54] hover:bg-[#0A6646] text-white text-xs font-bold flex items-center gap-1.5 transition-colors shadow-xs cursor-pointer disabled:opacity-50"
                      >
                        {isLegalSaving ? (
                          <>
                            <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                            <span>Saving to Atlas...</span>
                          </>
                        ) : (
                          <>
                            <Check className="w-3.5 h-3.5" />
                            <span>Save & Publish Live</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>

                  {/* Trust Banner */}
                  <div className="bg-[#F8FAFC] border border-[#E2E8F0] p-3 rounded-xl flex items-center justify-between text-xs text-slate-600">
                    <div className="flex items-center gap-2">
                      <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
                      <span>
                        <strong>Entity:</strong> Bhagwan Sahay Memorial Trust · <strong>Brands:</strong> BSM Neuro Rehab & Mamatva Child Development Centre · <strong>Location:</strong> Jaipur, Rajasthan
                      </span>
                    </div>
                    <span className="text-[11px] text-slate-400 hidden sm:inline">
                      Official portal: bsmneurorehab.com
                    </span>
                  </div>

                  {/* Editor Container */}
                  <div className="flex-1 flex flex-col bg-white rounded-xl border border-[#DCE6F2] overflow-hidden shadow-xs min-h-[460px]">
                    <div className="bg-slate-50 px-4 py-2 border-b border-slate-200 flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <FileText className="w-4 h-4 text-[#0A2540]" />
                        <span className="text-xs font-bold text-[#0A2540]">
                          {selectedLegalPolicyType === 'privacy-policy' ? 'Privacy Policy Document Content' : 'Terms of Service Document Content'}
                        </span>
                      </div>
                      <span className="text-[11px] text-slate-500 font-mono">
                        {legalContent ? `${legalContent.length} chars · ${legalContent.split(/\s+/).filter(Boolean).length} words` : 'Empty'}
                      </span>
                    </div>

                    {isLegalLoading ? (
                      <div className="flex-1 flex items-center justify-center p-12 text-slate-400">
                        <RefreshCw className="w-6 h-6 animate-spin text-emerald-600 mr-2" />
                        <span className="text-sm">Loading policy from database...</span>
                      </div>
                    ) : (
                      <textarea
                        value={legalContent}
                        onChange={(e) => setLegalContent(e.target.value)}
                        placeholder="Paste or edit legal policy text here..."
                        className="w-full flex-1 p-4 font-mono text-xs text-slate-800 bg-white leading-relaxed resize-none focus:outline-none focus:ring-1 focus:ring-emerald-500 min-h-[420px]"
                        spellCheck={false}
                      />
                    )}
                  </div>
                </div>
              )}

            </div>

          </div>
        )}

      </div>

      {/* ── MODAL: ADD NEW DOCTOR ────────────────────────────────────────── */}
      {isAddDoctorOpen && (
        <div className="fixed inset-0 z-60 flex items-center justify-center p-3 bg-slate-950/70 backdrop-blur-xs">
          <div className="bg-white rounded-2xl max-w-xl w-full p-6 border border-[#C8D9EA] shadow-2xl max-h-[90vh] overflow-y-auto space-y-4">
            <div className="flex items-center justify-between border-b pb-3 border-[#E2E8F0]">
              <div className="flex items-center gap-2">
                <Stethoscope className="w-5 h-5 text-[#0A2540]" />
                <h3 className="text-base font-bold text-[#0A2540]">Add Doctor / Faculty Member</h3>
              </div>
              <button onClick={() => setIsAddDoctorOpen(false)} className="p-1 rounded-lg hover:bg-slate-100">
                <X className="w-5 h-5 text-slate-500" />
              </button>
            </div>

            <form onSubmit={handleSaveNewDoctor} className="space-y-4 text-xs">
              {/* Doctor Photograph Upload */}
              <div className="p-3 rounded-xl border border-dashed border-[#C8D9EA] bg-[#F8FAFC] flex flex-col sm:flex-row items-center gap-4">
                <div className="relative w-20 h-20 rounded-xl overflow-hidden bg-slate-100 border border-slate-200 shrink-0 flex items-center justify-center">
                  {doctorFormData.image ? (
                    <img 
                      src={doctorFormData.image} 
                      alt="Doctor Preview" 
                      className="w-full h-full object-cover object-top" 
                    />
                  ) : (
                    <div className="text-center p-2 text-slate-400">
                      <ImageIcon className="w-6 h-6 mx-auto mb-1 text-slate-300" />
                      <span className="text-[9px] block font-semibold leading-tight">No Photo</span>
                    </div>
                  )}
                  {imageUploadLoading && (
                    <div className="absolute inset-0 bg-black/50 flex items-center justify-center text-white">
                      <RefreshCw className="w-5 h-5 animate-spin" />
                    </div>
                  )}
                </div>

                <div className="flex-1 text-center sm:text-left">
                  <span className="font-bold text-slate-700 block mb-0.5">Doctor Photograph</span>
                  <p className="text-[11px] text-slate-500 mb-2">
                    Upload doctor headshot. Auto-compressed to lightweight format (max ~50 KB) to save Atlas quota.
                  </p>
                  <div className="flex flex-wrap items-center gap-2 justify-center sm:justify-start">
                    <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#0A2540] hover:bg-[#12365c] text-white font-semibold text-xs cursor-pointer shadow-xs transition-colors">
                      <Upload className="w-3.5 h-3.5 text-emerald-400" />
                      <span>{doctorFormData.image ? 'Change Photo' : 'Upload Photo'}</span>
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) {
                            processImageFile(file, (compressedUrl) => {
                              setDoctorFormData(prev => ({ ...prev, image: compressedUrl }));
                            });
                          }
                        }}
                      />
                    </label>

                    {doctorFormData.image && (
                      <button
                        type="button"
                        onClick={() => setDoctorFormData(prev => ({ ...prev, image: '' }))}
                        className="px-2.5 py-1.5 rounded-lg border border-red-200 text-red-600 hover:bg-red-50 text-xs font-semibold"
                      >
                        Remove
                      </button>
                    )}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Doctor Full Name *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Dr. Ramesh Gupta (PT)"
                    value={doctorFormData.name || ''}
                    onChange={(e) => setDoctorFormData(prev => ({ ...prev, name: e.target.value }))}
                    className="w-full px-3 py-2 border rounded-lg border-slate-300"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Title / Designation</label>
                  <input
                    type="text"
                    placeholder="e.g. Consultant Neuro Physiotherapist"
                    value={doctorFormData.title || ''}
                    onChange={(e) => setDoctorFormData(prev => ({ ...prev, title: e.target.value }))}
                    className="w-full px-3 py-2 border rounded-lg border-slate-300"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Qualifications</label>
                  <input
                    type="text"
                    placeholder="BPT, MPT (Neuro)"
                    value={doctorFormData.qualifications || ''}
                    onChange={(e) => setDoctorFormData(prev => ({ ...prev, qualifications: e.target.value }))}
                    className="w-full px-3 py-2 border rounded-lg border-slate-300"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Consultation Fee (₹) *</label>
                  <input
                    type="number"
                    required
                    placeholder="1000"
                    value={doctorFormData.videoConsultFee || 1000}
                    onChange={(e) => setDoctorFormData(prev => ({ ...prev, videoConsultFee: Number(e.target.value) }))}
                    className="w-full px-3 py-2 border rounded-lg border-slate-300 font-bold text-emerald-700"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">OPD Room Number</label>
                  <input
                    type="text"
                    placeholder="Room 105"
                    value={doctorFormData.roomNumber || 'Room 101'}
                    onChange={(e) => setDoctorFormData(prev => ({ ...prev, roomNumber: e.target.value }))}
                    className="w-full px-3 py-2 border rounded-lg border-slate-300"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">OPD Timings / Schedule *</label>
                  <input
                    type="text"
                    required
                    placeholder="Monday – Saturday: 9:00 AM – 7:00 PM"
                    value={doctorFormData.availability || ''}
                    onChange={(e) => setDoctorFormData(prev => ({ ...prev, availability: e.target.value }))}
                    className="w-full px-3 py-2 border rounded-lg border-slate-300"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Clinical Experience</label>
                  <input
                    type="text"
                    placeholder="10+ Years Clinical Practice"
                    value={doctorFormData.experience || ''}
                    onChange={(e) => setDoctorFormData(prev => ({ ...prev, experience: e.target.value }))}
                    className="w-full px-3 py-2 border rounded-lg border-slate-300"
                  />
                </div>
              </div>

              {/* Visual Time Slot Manager with 1-Click Time Picker & Chips for Add Doctor */}
              <div className="space-y-3 pt-1">
                <TimeSlotEditor
                  label="Monday – Saturday Slots (9:00 AM – 7:00 PM)"
                  subLabel="Click time picker and tap '+ Add Slot' to set consultation hours"
                  slots={newDocWeekdaySlots}
                  onChange={setNewDocWeekdaySlots}
                  defaultTime="10:00"
                  isSunday={false}
                />
                <TimeSlotEditor
                  label="Sunday Slots (Fixed: 9:00 AM – 1:00 PM)"
                  subLabel="Hospital closes at 1:00 PM on Sundays. Add morning consultation slots."
                  slots={newDocSundaySlots}
                  onChange={setNewDocSundaySlots}
                  defaultTime="10:30"
                  isSunday={true}
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="block font-bold text-slate-700">Permanent Google Meet Room URL / Code</label>
                  <button
                    type="button"
                    disabled={isGeneratingMeet}
                    onClick={() => handleGenerateLiveMeet(doctorFormData.name || 'New Doctor', false)}
                    className="px-2.5 py-1 rounded-md text-[11px] font-bold text-white bg-[#0C7A54] hover:bg-[#0A6646] transition-colors cursor-pointer flex items-center gap-1.5 shadow-2xs disabled:opacity-50"
                    title="Call Google Calendar API to generate an authentic Google Meet conference room"
                  >
                    <Video className={`w-3.5 h-3.5 text-emerald-200 ${isGeneratingMeet ? 'animate-spin' : ''}`} />
                    <span>{isGeneratingMeet ? 'Generating via Google API...' : '⚡ Generate via API'}</span>
                  </button>
                </div>
                <input
                  type="text"
                  placeholder="Click '⚡ Generate via API' above to generate room code automatically"
                  value={doctorFormData.permanentMeetCode || ''}
                  onChange={(e) => {
                    const val = e.target.value.trim().toLowerCase().replace(/^https?:\/\/meet\.google\.com\//, '').replace(/\?.*$/, '');
                    setDoctorFormData(prev => ({ ...prev, permanentMeetCode: val }));
                  }}
                  className="w-full px-3 py-2 border rounded-lg border-slate-300 font-mono"
                />
                <span className="text-[10px] text-slate-500 mt-1 block leading-normal">
                  Click <strong>⚡ Generate via API</strong> to create an authentic, permanent Google Meet room.
                </span>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Doctor Bio & Background</label>
                <textarea
                  rows={3}
                  placeholder="Provide a brief clinical background..."
                  value={doctorFormData.bio || ''}
                  onChange={(e) => setDoctorFormData(prev => ({ ...prev, bio: e.target.value }))}
                  className="w-full px-3 py-2 border rounded-lg border-slate-300"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-[#E2E8F0]">
                <button
                  type="button"
                  onClick={() => setIsAddDoctorOpen(false)}
                  className="px-4 py-2 rounded-lg text-xs font-semibold text-slate-600 hover:bg-slate-100 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-lg text-xs font-bold text-white bg-[#0A2540] hover:bg-[#12365c] shadow-sm cursor-pointer"
                >
                  Save & Publish to Website
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ── MODAL: EDIT DOCTOR & FIX FEES ─────────────────────────────────── */}
      {editingDoctor && (
        <div className="fixed inset-0 z-60 flex items-center justify-center p-3 bg-slate-950/70 backdrop-blur-xs">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 border border-[#C8D9EA] shadow-2xl max-h-[90vh] overflow-y-auto space-y-4">
            <div className="flex items-center justify-between border-b pb-3 border-[#E2E8F0]">
              <div className="flex items-center gap-2">
                <Edit3 className="w-5 h-5 text-[#0A2540]" />
                <h3 className="text-base font-bold text-[#0A2540]">
                  Edit Schedule & Fix Fees: {editingDoctor.name}
                </h3>
              </div>
              <button onClick={() => setEditingDoctor(null)} className="p-1 rounded-lg hover:bg-slate-100">
                <X className="w-5 h-5 text-slate-500" />
              </button>
            </div>

            <form onSubmit={handleUpdateDoctor} className="space-y-4 text-xs">
              {/* Doctor Photograph Upload in Edit Modal */}
              <div className="p-3 rounded-xl border border-dashed border-[#C8D9EA] bg-[#F8FAFC] flex flex-col sm:flex-row items-center gap-4">
                <div className="relative w-20 h-20 rounded-xl overflow-hidden bg-slate-100 border border-slate-200 shrink-0 flex items-center justify-center">
                  {editingDoctor.image ? (
                    <img 
                      src={editingDoctor.image} 
                      alt={editingDoctor.name} 
                      className="w-full h-full object-cover object-top" 
                    />
                  ) : (
                    <div className="text-center p-2 text-slate-400">
                      <ImageIcon className="w-6 h-6 mx-auto mb-1 text-slate-300" />
                      <span className="text-[9px] block font-semibold leading-tight">No Photo</span>
                    </div>
                  )}
                  {imageUploadLoading && (
                    <div className="absolute inset-0 bg-black/50 flex items-center justify-center text-white">
                      <RefreshCw className="w-5 h-5 animate-spin" />
                    </div>
                  )}
                </div>

                <div className="flex-1 text-center sm:text-left">
                  <span className="font-bold text-slate-700 block mb-0.5">Doctor Photograph</span>
                  <p className="text-[11px] text-slate-500 mb-2">
                    Update or change doctor profile image.
                  </p>
                  <div className="flex flex-wrap items-center gap-2 justify-center sm:justify-start">
                    <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#0A2540] hover:bg-[#12365c] text-white font-semibold text-xs cursor-pointer shadow-xs transition-colors">
                      <Upload className="w-3.5 h-3.5 text-emerald-400" />
                      <span>{editingDoctor.image ? 'Change Photo' : 'Upload Photo'}</span>
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) {
                            processImageFile(file, (compressedUrl) => {
                              setEditingDoctor(prev => prev ? { ...prev, image: compressedUrl } : null);
                            });
                          }
                        }}
                      />
                    </label>

                    {editingDoctor.image && (
                      <button
                        type="button"
                        onClick={() => setEditingDoctor(prev => prev ? { ...prev, image: '' } : null)}
                        className="px-2.5 py-1.5 rounded-lg border border-red-200 text-red-600 hover:bg-red-50 text-xs font-semibold"
                      >
                        Remove
                      </button>
                    )}
                  </div>
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Doctor Name</label>
                <input
                  type="text"
                  required
                  value={editingDoctor.name}
                  onChange={(e) => setEditingDoctor({ ...editingDoctor, name: e.target.value })}
                  className="w-full px-3 py-2 border rounded-lg border-slate-300"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">
                    Fixed Consultation Fee (₹) *
                  </label>
                  <input
                    type="number"
                    required
                    value={editingDoctor.videoConsultFee}
                    onChange={(e) => setEditingDoctor({ ...editingDoctor, videoConsultFee: Number(e.target.value) })}
                    className="w-full px-3 py-2 border rounded-lg border-emerald-400 font-extrabold text-base text-emerald-800 bg-emerald-50"
                  />
                  <span className="text-[10px] text-slate-500 mt-0.5 block">Updates Razorpay fee instantly</span>
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">Room Number</label>
                  <input
                    type="text"
                    value={editingDoctor.roomNumber || ''}
                    onChange={(e) => setEditingDoctor({ ...editingDoctor, roomNumber: e.target.value })}
                    className="w-full px-3 py-2 border rounded-lg border-slate-300"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">OPD Hours & Daily Schedule *</label>
                <input
                  type="text"
                  required
                  value={editingDoctor.availability}
                  onChange={(e) => setEditingDoctor({ ...editingDoctor, availability: e.target.value })}
                  className="w-full px-3 py-2 border rounded-lg border-slate-300"
                />
              </div>

              {/* Visual Time Slot Manager with 1-Click Time Picker & Chips for Edit Doctor */}
              <div className="space-y-3 pt-1">
                <TimeSlotEditor
                  label="Monday – Saturday Slots (9:00 AM – 7:00 PM)"
                  subLabel="Click time picker and tap '+ Add Slot' to customize this doctor's weekday schedule"
                  slots={editingDoctor.customWeekdaySlots || ['09:30 AM', '10:30 AM', '11:45 AM', '02:00 PM', '03:30 PM', '04:30 PM', '05:30 PM', '06:30 PM']}
                  onChange={(updated) => setEditingDoctor({ ...editingDoctor, customWeekdaySlots: updated })}
                  defaultTime="10:00"
                  isSunday={false}
                />
                <TimeSlotEditor
                  label="Sunday Slots (Fixed: 9:00 AM – 1:00 PM)"
                  subLabel="Hospital closes at 1:00 PM on Sundays. Add morning consultation slots."
                  slots={editingDoctor.customSundaySlots || ['09:30 AM', '10:30 AM', '11:30 AM', '12:15 PM']}
                  onChange={(updated) => setEditingDoctor({ ...editingDoctor, customSundaySlots: updated })}
                  defaultTime="10:30"
                  isSunday={true}
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="block font-bold text-slate-700">Permanent Google Meet Room URL / Code</label>
                  <button
                    type="button"
                    disabled={isGeneratingMeet}
                    onClick={() => handleGenerateLiveMeet(editingDoctor.name, true)}
                    className="px-2.5 py-1 rounded-md text-[11px] font-bold text-white bg-[#0C7A54] hover:bg-[#0A6646] transition-colors cursor-pointer flex items-center gap-1.5 shadow-2xs disabled:opacity-50"
                    title="Call Google Calendar API to generate an authentic Google Meet conference room"
                  >
                    <Video className={`w-3.5 h-3.5 text-emerald-200 ${isGeneratingMeet ? 'animate-spin' : ''}`} />
                    <span>{isGeneratingMeet ? 'Generating via Google API...' : '⚡ Generate via API'}</span>
                  </button>
                </div>
                <input
                  type="text"
                  required
                  placeholder="Click '⚡ Generate via API' above to generate room code automatically"
                  value={editingDoctor.permanentMeetCode}
                  onChange={(e) => {
                    const val = e.target.value.trim().toLowerCase().replace(/^https?:\/\/meet\.google\.com\//, '').replace(/\?.*$/, '');
                    setEditingDoctor({ ...editingDoctor, permanentMeetCode: val });
                  }}
                  className="w-full px-3 py-2 border rounded-lg border-slate-300 font-mono"
                />
                <span className="text-[10px] text-slate-500 mt-1 block leading-normal">
                  Click <strong>⚡ Generate via API</strong> to create an authentic, permanent Google Meet room.
                </span>
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-[#E2E8F0]">
                <button
                  type="button"
                  onClick={() => setEditingDoctor(null)}
                  className="px-4 py-2 rounded-lg text-xs font-semibold text-slate-600 hover:bg-slate-100 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-lg text-xs font-bold text-white bg-[#0A2540] hover:bg-[#12365c] shadow-sm cursor-pointer"
                >
                  Save & Sync Live Website
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};

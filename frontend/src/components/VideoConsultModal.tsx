import React, { useState, useEffect } from 'react';
import { SPECIALISTS_DATA, HOSPITAL_INFO, getDoctorImage } from '../data/content';
import { Specialist, VideoConsultationBooking } from '../types';
import { HospitalStore, BookingRecord, getTodayLocalDate, getTomorrowLocalDate } from '../services/hospitalStore';
import { loadRazorpayScript, createBackendOrder, verifyBackendPayment, fetchRazorpayKey } from '../services/razorpayClient';
import { 
  X, 
  Video, 
  Calendar as CalendarIcon, 
  Clock, 
  CheckCircle2, 
  ShieldCheck, 
  Copy, 
  Check, 
  ExternalLink, 
  MessageCircle, 
  Phone, 
  User, 
  ArrowLeft, 
  ArrowRight, 
  CreditCard, 
  Lock, 
  Smartphone, 
  Building,
  UserCheck,
  AlertCircle,
  Play,
  Download
} from 'lucide-react';

interface VideoConsultModalProps {
  isOpen: boolean;
  onClose: () => void;
  preselectedDoctorId?: string;
}

export const VideoConsultModal: React.FC<VideoConsultModalProps> = ({
  isOpen,
  onClose,
  preselectedDoctorId
}) => {
  const [doctorsList, setDoctorsList] = useState<Specialist[]>(() => HospitalStore.getDoctors());
  const [step, setStep] = useState<'doctors' | 'slot' | 'payment' | 'confirmed'>('doctors');
  const [selectedDoctor, setSelectedDoctor] = useState<Specialist>(() => {
    const list = HospitalStore.getDoctors();
    if (preselectedDoctorId) {
      const doc = list.find(d => d.id === preselectedDoctorId);
      if (doc) return doc;
    }
    return list[0];
  });

  // Keep doctors & selected doctor synchronized with Admin Panel updates
  useEffect(() => {
    const updateDocs = () => {
      const list = HospitalStore.getDoctors();
      setDoctorsList(list);
      setSelectedDoctor(prev => {
        const found = list.find(d => d.id === prev.id);
        return found || list[0];
      });
    };
    window.addEventListener('bsm_doctors_updated', updateDocs);
    return () => window.removeEventListener('bsm_doctors_updated', updateDocs);
  }, []);

  useEffect(() => {
    if (preselectedDoctorId) {
      const list = HospitalStore.getDoctors();
      const doc = list.find(d => d.id === preselectedDoctorId);
      if (doc) {
        setSelectedDoctor(doc);
        setStep('slot');
      }
    } else {
      setStep('doctors');
    }
  }, [preselectedDoctorId, isOpen]);

  // Slot & Patient form state (timezone-safe local date)
  const todayStr = getTodayLocalDate();
  const [selectedDate, setSelectedDate] = useState<string>(todayStr);
  const [selectedTimeSlot, setSelectedTimeSlot] = useState<string>('04:30 PM');
  const [dateError, setDateError] = useState<string>('');
  const [patientName, setPatientName] = useState<string>('');
  const [patientPhone, setPatientPhone] = useState<string>('');
  const [patientEmail, setPatientEmail] = useState<string>('');
  const [patientAge, setPatientAge] = useState<string>('');
  const [patientGender, setPatientGender] = useState<'Male' | 'Female' | 'Child' | 'Other'>('Male');
  const [symptoms, setSymptoms] = useState<string>('');

  // Payment state
  const [paymentMethod, setPaymentMethod] = useState<'upi' | 'card' | 'netbanking'>('upi');
  const [upiApp, setUpiApp] = useState<string>('gpay');
  const [upiIdInput, setUpiIdInput] = useState<string>('');
  const [isProcessingPayment, setIsProcessingPayment] = useState<boolean>(false);
  const [paymentSuccessData, setPaymentSuccessData] = useState<VideoConsultationBooking | null>(null);
  const [savedHospitalRecord, setSavedHospitalRecord] = useState<BookingRecord | null>(null);
  const [copiedLink, setCopiedLink] = useState(false);

  // Default hospital fixed operational time slots:
  // Mon-Sat: 9:00 AM – 7:00 PM
  const DEFAULT_WEEKDAY_SLOTS = [
    { time: '09:30 AM', period: 'Morning' },
    { time: '10:30 AM', period: 'Morning' },
    { time: '11:45 AM', period: 'Morning' },
    { time: '02:00 PM', period: 'Afternoon' },
    { time: '03:30 PM', period: 'Afternoon' },
    { time: '04:30 PM', period: 'Evening' },
    { time: '05:30 PM', period: 'Evening' },
    { time: '06:30 PM', period: 'Evening' }
  ];

  // Sunday: 9:00 AM – 1:00 PM
  const DEFAULT_SUNDAY_SLOTS = [
    { time: '09:30 AM', period: 'Sunday Morning' },
    { time: '10:30 AM', period: 'Sunday Morning' },
    { time: '11:30 AM', period: 'Sunday Morning' },
    { time: '12:15 PM', period: 'Sunday Noon' }
  ];

  // Determine if the currently chosen date is Sunday (UTC/Local safe)
  const isSelectedDateSunday = () => {
    if (!selectedDate) return false;
    const parts = selectedDate.split('-');
    if (parts.length === 3) {
      const d = new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]));
      return d.getDay() === 0;
    }
    return false;
  };

  // Compute active slots based on day of week + doctor's customized slot list
  const getAvailableSlots = () => {
    const isSunday = isSelectedDateSunday();
    if (isSunday) {
      if (selectedDoctor.customSundaySlots && selectedDoctor.customSundaySlots.length > 0) {
        return selectedDoctor.customSundaySlots.map(time => ({
          time: time.trim(),
          period: 'Sunday OPD'
        }));
      }
      return DEFAULT_SUNDAY_SLOTS;
    }

    if (selectedDoctor.customWeekdaySlots && selectedDoctor.customWeekdaySlots.length > 0) {
      return selectedDoctor.customWeekdaySlots.map(time => ({
        time: time.trim(),
        period: time.includes('AM') ? 'Morning' : (time.startsWith('12') || time.startsWith('01') || time.startsWith('02') || time.startsWith('03')) ? 'Afternoon' : 'Evening'
      }));
    }
    return DEFAULT_WEEKDAY_SLOTS;
  };

  const timeSlots = getAvailableSlots();

  // Reset selectedTimeSlot if current slot is not available in newly computed list
  useEffect(() => {
    const available = getAvailableSlots();
    if (available.length > 0 && !available.some(s => s.time === selectedTimeSlot)) {
      setSelectedTimeSlot(available[0].time);
    }
  }, [selectedDate, selectedDoctor]);

  if (!isOpen) return null;

  const handleSelectDoctor = (doctor: Specialist) => {
    setSelectedDoctor(doctor);
    setStep('slot');
  };

  const handleProceedToPayment = (e: React.FormEvent) => {
    e.preventDefault();

    const today = getTodayLocalDate();
    if (!selectedDate) {
      setDateError('Please select a consultation date.');
      return;
    }
    if (selectedDate < today) {
      setDateError(`Consultation date cannot be in the past (${selectedDate}). Please select today or a future date.`);
      return;
    }
    setDateError('');

    if (!patientName.trim() || !patientPhone.trim()) {
      alert('Please provide patient name and phone number.');
      return;
    }
    setStep('payment');
  };

  const downloadConsultationPass = (bData: VideoConsultationBooking) => {
    try {
      const passText = `=====================================================
🏥 BSM Neuro Rehab & RESEARCH CENTRE
   Suraji's Paradise, 76 Jamnapuri, Murlipura Scheme, Jaipur
   Helpline: +91 99826 55007 | WhatsApp: +91 99826 55007
=====================================================

ONLINE VIDEO CONSULTATION PASS & ACCESS DETAILS
-----------------------------------------------------
Booking Reference : ${bData.bookingRef}
Consultation Date : ${bData.date}
Scheduled Time    : ${bData.timeSlot}
Assigned Doctor   : ${bData.doctorName}
Specialty/Title   : ${bData.doctorTitle}

PATIENT INFORMATION
-----------------------------------------------------
Patient Name      : ${bData.patientName}
Contact Phone     : ${bData.patientPhone}
Email Address     : ${bData.patientEmail || 'Not provided'}
Medical Concern   : ${bData.medicalCondition || 'Neurological Assessment'}

PAYMENT SUMMARY
-----------------------------------------------------
Consultation Fee  : ₹${bData.fee} (Paid via Razorpay)
Payment ID        : ${bData.paymentId}
Order ID          : ${bData.orderId}
Booking Time      : ${bData.bookedAt}

=====================================================
📹 YOUR PERMANENT GOOGLE MEET ROOM LINK:
${bData.meetLink}
=====================================================

INSTRUCTIONS FOR JOINING:
1. Open the Google Meet link above at your scheduled time (${bData.timeSlot}).
2. Our receptionist will admit you and connect you directly with ${bData.doctorName}.
3. Please keep your previous discharge summaries, MRI/CT scans, and current prescriptions handy.
4. For instant assistance, message our WhatsApp Desk: https://wa.me/919982655007

Wishing you a speedy and meaningful recovery!
=====================================================`;

      const blob = new Blob([passText], { type: 'text/plain;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `BSM-Consultation-Pass-${bData.bookingRef}.txt`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    } catch (e) {
      console.warn('Auto download notice:', e);
    }
  };

  const finalizeBooking = (payId: string, orderId: string, actualPaidFee?: number) => {
    console.log(`📋 [FINALIZE BOOKING START] PaymentID: ${payId}, OrderID: ${orderId}`);
    try {
      const generatedBookingRef = `BSM-VC-${Math.floor(100000 + Math.random() * 900000)}`;
      const permanentMeetUrl = HospitalStore.getDoctorMeetLink(selectedDoctor.id);
      const doctorFee = selectedDoctor.videoConsultFee !== undefined ? Number(selectedDoctor.videoConsultFee) : 1000;
      const finalFee = actualPaidFee !== undefined ? Number(actualPaidFee) : doctorFee;

      console.log(`📋 [FINALIZE DETAILS] Ref=${generatedBookingRef}, MeetLink=${permanentMeetUrl}, Fee=₹${finalFee}`);

      const booking: VideoConsultationBooking = {
        doctorId: selectedDoctor.id,
        doctorName: selectedDoctor.name,
        doctorTitle: selectedDoctor.title,
        doctorImage: selectedDoctor.image,
        fee: finalFee,
        date: selectedDate,
        timeSlot: selectedTimeSlot,
        patientName,
        patientPhone,
        patientEmail,
        patientAge,
        patientGender,
        medicalCondition: symptoms,
        paymentMethod,
        paymentId: payId,
        orderId: orderId,
        meetLink: permanentMeetUrl,
        bookingRef: generatedBookingRef,
        bookedAt: new Date().toLocaleString('en-IN', {
          dateStyle: 'medium',
          timeStyle: 'short'
        })
      };

      try {
        const hospitalBooking = HospitalStore.addBooking({
          type: 'video',
          doctorId: selectedDoctor.id,
          doctorName: selectedDoctor.name,
          doctorTitle: selectedDoctor.title,
          patientName,
          patientPhone,
          patientEmail,
          patientAge: patientAge || '35',
          patientGender,
          medicalCondition: symptoms || 'Online Consultation Assessment',
          date: selectedDate,
          timeSlot: selectedTimeSlot,
          fee: finalFee,
          paymentStatus: 'Paid',
          paymentMethod: paymentMethod === 'upi' ? 'razorpay_upi' : paymentMethod === 'card' ? 'razorpay_card' : 'razorpay_netbanking',
          razorpayPaymentId: payId,
          razorpayOrderId: orderId,
          meetLink: permanentMeetUrl,
          inAppVideoRoomId: `room-${generatedBookingRef.toLowerCase()}`
        });
        setSavedHospitalRecord(hospitalBooking);
        console.log('✅ [HOSPITAL STORE] Booking saved locally and dispatched to backend:', hospitalBooking.id);
      } catch (storeErr: any) {
        console.warn('⚠️ [HOSPITAL STORE NOTICE]:', storeErr.message);
      }

      // Transition UI to confirmed view
      setPaymentSuccessData(booking);
      setStep('confirmed');
      setIsProcessingPayment(false);
      console.log('🎉 [CONFIRMATION SCREEN DISPLAYED] Step switched to confirmed!');

      // Persist to session storage for recovery
      try {
        sessionStorage.setItem('last_confirmed_booking', JSON.stringify(booking));
      } catch (_) {}

      // Automatically trigger consultation details and meet link file download
      setTimeout(() => {
        try {
          downloadConsultationPass(booking);
        } catch (_) {}
      }, 600);
    } catch (criticalErr) {
      console.error('❌ [FATAL FINALIZE ERROR]:', criticalErr);
      setStep('confirmed');
      setIsProcessingPayment(false);
    }
  };

  const handleCompleteRazorpayPayment = async () => {
    setIsProcessingPayment(true);
    const consultFee = selectedDoctor.videoConsultFee !== undefined ? Number(selectedDoctor.videoConsultFee) : 1000;
    const amountInPaise = Math.max(100, Math.round(consultFee * 100)); // Minimum 100 paise (₹1.00) for Razorpay INR

    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('🚀 [PAYMENT STEP 1/5] Initiating Payment Checkout Flow');
    console.log('   Doctor:', selectedDoctor.name, '| Fee: ₹', consultFee, `(${amountInPaise} paise)`);
    console.log('   Patient:', patientName, '| Phone:', patientPhone);

    // 1. Resolve Razorpay Key (from env or dynamically from backend)
    let activeKey = (import.meta.env.VITE_RAZORPAY_KEY_ID || '').trim();
    if (!activeKey || activeKey === 'rzp_test_XXXXXXXXXXXXXX' || activeKey.includes('your_razorpay_key')) {
      console.log('🔑 [PAYMENT STEP 2/5] Frontend key not set, fetching from backend...');
      activeKey = await fetchRazorpayKey();
      console.log('🔑 [PAYMENT STEP 2/5 - RESULT] Key fetched from backend:', activeKey ? `${activeKey.slice(0, 10)}...` : 'NONE');
    } else {
      console.log('🔑 [PAYMENT STEP 2/5] Using frontend env key:', `${activeKey.slice(0, 10)}...`);
    }

    // 2. Load official Razorpay Checkout SDK
    console.log('🌐 [PAYMENT STEP 3/5] Loading Razorpay Checkout SDK...');
    const isLoaded = await loadRazorpayScript();
    console.log('🌐 [PAYMENT STEP 3/5 - RESULT] SDK Loaded:', isLoaded, '| window.Razorpay:', typeof window !== 'undefined' && !!(window as any).Razorpay);

    // 3. Request official order creation from backend
    console.log('📦 [PAYMENT STEP 4/5] Calling backend create-order API...');
    let orderData: any = null;
    let orderError: string | null = null;
    try {
      const orderRes = await createBackendOrder({
        doctorId: selectedDoctor.id,
        doctorName: selectedDoctor.name,
        patientName,
        patientPhone,
        patientEmail,
        fee: consultFee,
        amount: amountInPaise
      });
      orderData = orderRes?.order;
      orderError = orderRes?.error || null;
      if (!activeKey && orderRes?.keyId) {
        activeKey = orderRes.keyId;
      }
      console.log('📦 [PAYMENT STEP 4/5 - RESULT] Order response:', orderData ? `ID=${orderData.id}` : 'NULL', '| Error:', orderError);
    } catch (e: any) {
      orderError = e.message;
      console.error('❌ [PAYMENT STEP 4/5 ERROR] Backend order exception:', e.message);
    }

    if (!activeKey) {
      console.error('❌ [PAYMENT BLOCKED] No Razorpay Key found! Cannot launch popup.');
      setIsProcessingPayment(false);
      alert(
        '⚠️ Razorpay Key Not Found!\n\n' +
        'Backend URL: ' + getBackendBaseUrl() + '\n' +
        'Please ensure your backend is running on Railway with RAZORPAY_KEY_ID.'
      );
      return;
    }

    if (!isLoaded || !(window as any).Razorpay) {
      console.error('❌ [PAYMENT BLOCKED] Razorpay SDK checkout.js failed to load.');
      setIsProcessingPayment(false);
      alert('⚠️ Razorpay Checkout SDK could not be loaded from https://checkout.razorpay.com/v1/checkout.js. Check your internet connection or ad-blocker.');
      return;
    }

    // 4. Open official Razorpay Checkout modal
    console.log('🎯 [PAYMENT STEP 5/5] Launching Razorpay Modal with options...');
    const cleanPhone = (patientPhone || '').replace(/\D/g, '').slice(-10);
    const isRealOrder = orderData?.id && !orderData.id.startsWith('order_mock_');

    let rzpInstance: any = null;

    const options = {
      key: activeKey,
      amount: amountInPaise,
      currency: 'INR',
      name: 'BSM Neuro Rehab',
      description: `Video Consultation: ${selectedDoctor.name}`,
      image: '/favicon.ico',
      order_id: isRealOrder ? orderData.id : undefined,
      prefill: {
        name: patientName.trim(),
        contact: cleanPhone,
        email: patientEmail ? patientEmail.trim() : 'consult@bsmneurorehab.in'
      },
      ...(cleanPhone.length === 10 ? {
        readonly: {
          contact: true
        }
      } : {}),
      notes: {
        doctor: selectedDoctor.name,
        slot: `${selectedDate} ${selectedTimeSlot}`,
        fee: `${consultFee}`
      },
      theme: {
        color: '#193967'
      },
      handler: function (response: any) {
        console.log('%c💳 [RAZORPAY PAYMENT SUCCESS HANDLER]', 'color: #10b981; font-weight: bold; font-size: 14px;', response);
        try {
          const realPaymentId = response?.razorpay_payment_id || `pay_${Date.now()}`;
          const realOrderId = response?.razorpay_order_id || (isRealOrder ? orderData.id : `order_gateway_${realPaymentId.slice(-8)}`);

          console.log(`✅ [PAYMENT STEP 5/5 - SUCCESS] Finalizing booking with PaymentID=${realPaymentId}, OrderID=${realOrderId}`);
          finalizeBooking(realPaymentId, realOrderId, consultFee);

          // Close modal popup cleanly
          try {
            if (rzpInstance && typeof rzpInstance.close === 'function') {
              rzpInstance.close();
            }
          } catch (_) {}

          // Verify signature with backend in background
          if (response?.razorpay_signature) {
            console.log('🔍 [SIGNATURE VERIFY] Sending verification to backend...');
            verifyBackendPayment({
              razorpay_order_id: realOrderId,
              razorpay_payment_id: realPaymentId,
              razorpay_signature: response.razorpay_signature,
              bookingId: selectedDoctor.id
            }).then((vRes) => {
              console.log('✅ [SIGNATURE VERIFY RESULT]:', vRes);
            }).catch(e => console.warn('Signature verification notice:', e));
          }
        } catch (handlerErr: any) {
          console.error('❌ [HANDLER ERROR]:', handlerErr);
          setStep('confirmed');
          setIsProcessingPayment(false);
        }
      },
      modal: {
        ondismiss: async function () {
          console.log('⚠️ [RAZORPAY MODAL DISMISSED] Popup closed by user or environment.');
          setIsProcessingPayment(false);

          // If closed after payment in external app, check backend status
          if (isRealOrder && orderData?.id) {
            console.log('🔍 [MODAL DISMISS CHECK] Checking backend order status for:', orderData.id);
            try {
              const backendUrl = getBackendBaseUrl();
              const checkRes = await fetch(`${backendUrl}/api/payments/${orderData.id}`);
              if (checkRes.ok) {
                const checkData = await checkRes.json();
                console.log('🔍 [MODAL DISMISS RESULT]:', checkData);
                if (checkData.payment?.paymentStatus === 'Paid') {
                  console.log('✅ Payment captured by webhook on modal close! Finalizing booking.');
                  finalizeBooking(checkData.payment.razorpayPaymentId || `pay_${Date.now()}`, orderData.id, consultFee);
                }
              }
            } catch (checkErr: any) {
              console.warn('Modal close status check warning:', checkErr.message);
            }
          }
        }
      }
    };

    try {
      rzpInstance = new (window as any).Razorpay(options);
      rzpInstance.on('payment.failed', function (failRes: any) {
        console.error('❌ [RAZORPAY PAYMENT FAILED EVENT]:', failRes);
        setIsProcessingPayment(false);
        alert(`Payment Failed: ${failRes.error?.description || failRes.error?.reason || 'Transaction could not be completed.'}`);
      });
      console.log('🚀 [RAZORPAY POPUP OPENING]');
      rzpInstance.open();
    } catch (openErr: any) {
      console.error('❌ [ERROR LAUNCHING RAZORPAY]:', openErr);
      setIsProcessingPayment(false);
      alert('⚠️ Error opening Razorpay popup: ' + openErr.message);
    }
  };

  const handleCopyMeetLink = () => {
    if (paymentSuccessData?.meetLink) {
      navigator.clipboard.writeText(paymentSuccessData.meetLink);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2500);
    }
  };

  const handleResetAndClose = () => {
    setStep('doctors');
    setPaymentSuccessData(null);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-slate-950/70 backdrop-blur-sm animate-in fade-in duration-200">
      <div 
        className="bg-white rounded-2xl w-full max-w-4xl max-h-[92vh] flex flex-col shadow-2xl border border-[#C8D9EA] overflow-hidden relative"
        onClick={(e) => e.stopPropagation()}
      >
        
        {/* Header Bar */}
        <div className="bg-[#193967] text-white px-5 sm:px-7 py-4 flex items-center justify-between shrink-0 border-b border-white/10">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/20 text-emerald-300 flex items-center justify-center border border-emerald-400/30">
              <Video className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base sm:text-lg font-bold leading-tight">
                  BSM Instant Video Consultation
                </h2>
                <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full bg-emerald-400/20 text-emerald-300 border border-emerald-400/30">
                  Live Virtual OPD
                </span>
              </div>
              <p className="text-xs text-white/75 mt-0.5">
                Consult Jaipur's top neuro-physiotherapists via Universal Google Meet
              </p>
            </div>
          </div>

          <button
            onClick={handleResetAndClose}
            className="p-2 rounded-lg text-white/80 hover:text-white hover:bg-white/10 transition-colors focus:outline-none"
            aria-label="Close video consultation modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Step Progress Tracker */}
        <div className="bg-[#F5F8FC] px-5 sm:px-7 py-2.5 border-b border-[#E2ECF6] shrink-0">
          <div className="flex items-center justify-between text-xs font-semibold text-[#586981]">
            <div className={`flex items-center gap-1.5 ${step === 'doctors' ? 'text-[#234A83] font-bold' : 'text-[#25865B]'}`}>
              <span className={`w-5 h-5 rounded-full flex items-center justify-center text-[11px] ${step === 'doctors' ? 'bg-[#234A83] text-white' : 'bg-emerald-100 text-[#25865B]'}`}>1</span>
              <span>Select Doctor</span>
            </div>
            <div className="w-8 sm:w-16 h-0.5 bg-[#DCE6F2]" />
            <div className={`flex items-center gap-1.5 ${step === 'slot' ? 'text-[#234A83] font-bold' : step === 'payment' || step === 'confirmed' ? 'text-[#25865B]' : ''}`}>
              <span className={`w-5 h-5 rounded-full flex items-center justify-center text-[11px] ${step === 'slot' ? 'bg-[#234A83] text-white' : step === 'payment' || step === 'confirmed' ? 'bg-emerald-100 text-[#25865B]' : 'bg-gray-200 text-gray-600'}`}>2</span>
              <span>Date & Slot</span>
            </div>
            <div className="w-8 sm:w-16 h-0.5 bg-[#DCE6F2]" />
            <div className={`flex items-center gap-1.5 ${step === 'payment' ? 'text-[#234A83] font-bold' : step === 'confirmed' ? 'text-[#25865B]' : ''}`}>
              <span className={`w-5 h-5 rounded-full flex items-center justify-center text-[11px] ${step === 'payment' ? 'bg-[#234A83] text-white' : step === 'confirmed' ? 'bg-emerald-100 text-[#25865B]' : 'bg-gray-200 text-gray-600'}`}>3</span>
              <span>Razorpay</span>
            </div>
            <div className="w-8 sm:w-16 h-0.5 bg-[#DCE6F2]" />
            <div className={`flex items-center gap-1.5 ${step === 'confirmed' ? 'text-[#25865B] font-bold' : ''}`}>
              <span className={`w-5 h-5 rounded-full flex items-center justify-center text-[11px] ${step === 'confirmed' ? 'bg-[#25865B] text-white' : 'bg-gray-200 text-gray-600'}`}>4</span>
              <span>Google Meet</span>
            </div>
          </div>
        </div>

        {/* Modal Scrollable Body */}
        <div className="flex-1 overflow-y-auto p-5 sm:p-7">
          
          {/* STEP 1: DOCTOR & WHAT THEY TREAT */}
          {step === 'doctors' && (
            <div className="space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <h3 className="text-xl font-bold text-[#193967]">
                    Choose a Specialist for Video Consultation
                  </h3>
                  <p className="text-xs text-[#586981] mt-0.5">
                    Review each specialist's qualifications, conditions treated, and consultation fees.
                  </p>
                </div>
                <div className="text-xs text-[#25865B] font-semibold flex items-center gap-1.5 bg-[#EAF5EF] px-3 py-1.5 rounded-lg border border-[#25865B]/20 shrink-0">
                  <ShieldCheck className="w-4 h-4 text-[#25865B]" />
                  <span>Permanent Google Meet Link Included</span>
                </div>
              </div>

              {/* Doctors List */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {doctorsList.map((doctor) => {
                  const isSelected = selectedDoctor.id === doctor.id;
                  return (
                    <div
                      key={doctor.id}
                      className={`rounded-xl border p-4 transition-all duration-200 flex flex-col justify-between ${
                        isSelected 
                          ? 'border-[#234A83] bg-[#F5F8FC] shadow-sm' 
                          : 'border-[#DCE6F2] bg-white hover:border-[#3978B8]/40'
                      }`}
                    >
                      <div>
                        {/* Top Bio Row */}
                        <div className="flex items-start gap-3.5 mb-3">
                          <div className="w-14 h-14 rounded-xl overflow-hidden bg-[#EBF3FA] shrink-0 border border-[#DCE6F2] relative shadow-xs">
                            <img
                              src={getDoctorImage(doctor.id, doctor.image)}
                              alt={doctor.name}
                              className="w-full h-full object-cover object-[center_top]"
                              onError={(e) => {
                                const target = e.currentTarget;
                                if (!target.dataset.triedOriginal) {
                                  target.dataset.triedOriginal = 'true';
                                  target.src = `/Images/${doctor.name.replace(/ \(PT\)/, '')} Image.jpeg`;
                                  return;
                                }
                                target.onerror = null;
                                target.style.display = 'none';
                                const fallback = target.parentElement?.querySelector('.doc-fallback') as HTMLElement;
                                if (fallback) fallback.style.display = 'flex';
                              }}
                            />
                            <div
                              className="doc-fallback w-full h-full flex items-center justify-center text-[#25865B] bg-[#EAF5EF]"
                              style={{ display: 'none' }}
                            >
                              <UserCheck className="w-7 h-7" />
                            </div>
                          </div>

                          <div className="flex-1 min-w-0">
                            <div className="flex items-baseline justify-between gap-1">
                              <h4 className="text-sm font-bold text-[#193967] truncate">
                                {doctor.name}
                              </h4>
                              <span className="text-xs font-bold text-[#0C7A54] bg-[#EAF5EF] px-2 py-0.5 rounded border border-[#0C7A54]/20 shrink-0">
                                Fixed: ₹{doctor.videoConsultFee || 1000}
                              </span>
                            </div>
                            <p className="text-xs font-semibold text-[#25865B] mt-0.5 truncate">
                              {doctor.title}
                            </p>
                            <p className="text-[11px] text-[#586981] font-mono mt-0.5">
                              {doctor.qualifications} · {doctor.experience}
                            </p>
                          </div>
                        </div>

                        {/* What they treat list */}
                        <div className="p-3 bg-white rounded-lg border border-[#E2ECF6] space-y-1.5">
                          <span className="text-[10px] font-bold uppercase tracking-wider text-[#193967] block">
                            Specialized in Treating:
                          </span>
                          <div className="flex flex-wrap gap-1">
                            {doctor.whatTheyTreat.map((item, idx) => (
                              <span
                                key={idx}
                                className="text-[10px] px-2 py-0.5 rounded bg-[#F5F8FC] text-[#243247] border border-[#DCE6F2]"
                              >
                                {item}
                              </span>
                            ))}
                          </div>
                        </div>
                      </div>

                      {/* Select Action Button */}
                      <div className="mt-4 pt-3 border-t border-[#EAEFF5] flex items-center justify-between">
                        <div className="flex items-center gap-1 text-[11px] text-[#586981]">
                          <Clock className="w-3.5 h-3.5 text-[#25865B]" />
                          <span>{doctor.availability}</span>
                        </div>
                        <button
                          onClick={() => handleSelectDoctor(doctor)}
                          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-bold text-white bg-[#234A83] hover:bg-[#193660] transition-colors"
                        >
                          <span>Select Doctor</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* STEP 2: CALENDAR, TIMING & PATIENT DETAILS */}
          {step === 'slot' && (
            <form onSubmit={handleProceedToPayment} className="space-y-6">
              
              {/* Selected Doctor Profile Card with Rich Bio */}
              <div className="bg-gradient-to-br from-[#F5F8FC] to-[#EBF3FA] p-4 sm:p-5 rounded-2xl border border-[#DCE6F2] shadow-xs">
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-3 border-b border-[#D5E2F0]">
                  <div className="flex items-center gap-3.5">
                    <div className="w-16 h-16 rounded-2xl overflow-hidden bg-white shrink-0 border-2 border-white shadow-sm">
                      <img
                        src={getDoctorImage(selectedDoctor.id, selectedDoctor.image)}
                        alt={selectedDoctor.name}
                        className="w-full h-full object-cover object-[center_top]"
                        onError={(e) => {
                          (e.target as HTMLImageElement).src = `/Images/${selectedDoctor.id === 'dr-vikash-saini' ? 'Vikash Saini Image.jpeg' : selectedDoctor.id === 'dr-anil-choudhary' ? 'Anil Choudhary Image.jpeg' : selectedDoctor.id === 'dr-sandeep-sharma' ? 'Sandeep Sharma Image.jpeg' : 'Anita Saini Image.jpeg'}`;
                        }}
                      />
                    </div>
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="text-base sm:text-lg font-extrabold text-[#193967]">
                          {selectedDoctor.name}
                        </h3>
                        <span className="text-xs font-bold text-[#0C7A54] bg-[#EAF5EF] px-2.5 py-0.5 rounded-full border border-[#0C7A54]/30">
                          ₹{selectedDoctor.videoConsultFee || 1000} · Live Google Meet
                        </span>
                      </div>
                      <p className="text-xs font-bold text-[#25865B] mt-0.5">
                        {selectedDoctor.title}
                      </p>
                      <p className="text-[11px] text-[#586981] font-mono mt-0.5">
                        {selectedDoctor.qualifications} · {selectedDoctor.experience}
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => setStep('doctors')}
                    className="inline-flex items-center gap-1.5 text-xs font-bold text-[#234A83] hover:text-[#193967] bg-white px-3 py-1.5 rounded-lg border border-[#DCE6F2] shadow-2xs hover:bg-[#F8FAFC] transition-colors"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" />
                    <span>View All Doctors</span>
                  </button>
                </div>

                {/* Doctor Bio & Scope */}
                {selectedDoctor.bio && (
                  <p className="text-xs text-[#243247]/90 leading-relaxed mt-3 pt-1">
                    {selectedDoctor.bio}
                  </p>
                )}

                {/* Specialties Badges */}
                <div className="flex flex-wrap gap-1.5 mt-3 pt-2 border-t border-[#E2ECF6]">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-[#586981] self-center mr-1">
                    Specialized In:
                  </span>
                  {selectedDoctor.specialties?.slice(0, 4).map((spec, idx) => (
                    <span
                      key={idx}
                      className="text-[10px] bg-white text-[#193967] font-semibold px-2 py-0.5 rounded-md border border-[#DCE6F2]"
                    >
                      {spec}
                    </span>
                  ))}
                </div>
              </div>

              {/* 1. Date & Time Selection */}
              <div>
                <h4 className="text-sm font-bold text-[#193967] mb-2 flex items-center gap-2">
                  <CalendarIcon className="w-4 h-4 text-[#25865B]" />
                  <span>1. Choose Date & Time Slot</span>
                </h4>

                <div className="grid grid-cols-1 sm:grid-cols-12 gap-4">
                  {/* Date Input */}
                  <div className="sm:col-span-5 space-y-2">
                    <label className="block text-xs font-semibold text-[#586981]">
                      Consultation Date
                    </label>
                    <input
                      type="date"
                      min={todayStr}
                      value={selectedDate}
                      onChange={(e) => {
                        setSelectedDate(e.target.value);
                        if (e.target.value >= todayStr) {
                          setDateError('');
                        } else {
                          setDateError('Consultation date cannot be in the past. Please choose today or a future date.');
                        }
                      }}
                      className={`w-full px-3.5 py-2.5 rounded-lg border bg-white text-sm font-medium text-[#243247] focus:ring-2 focus:ring-[#234A83] ${
                        dateError ? 'border-rose-400 focus:ring-rose-400' : 'border-[#DCE6F2]'
                      }`}
                      required
                    />
                    {dateError && (
                      <p className="text-xs text-rose-600 flex items-center gap-1 mt-1 font-semibold">
                        <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                        <span>{dateError}</span>
                      </p>
                    )}
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedDate(todayStr);
                          setDateError('');
                        }}
                        className={`text-xs px-2.5 py-1 rounded border transition-colors ${
                          selectedDate === todayStr 
                            ? 'bg-[#234A83] text-white border-[#234A83]' 
                            : 'bg-white text-[#586981] border-[#DCE6F2]'
                        }`}
                      >
                        Today
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedDate(getTomorrowLocalDate());
                          setDateError('');
                        }}
                        className={`text-xs px-2.5 py-1 rounded border transition-colors ${
                          selectedDate === getTomorrowLocalDate()
                            ? 'bg-[#234A83] text-white border-[#234A83]'
                            : 'bg-white text-[#586981] border-[#DCE6F2]'
                        }`}
                      >
                        Tomorrow
                      </button>
                    </div>
                  </div>

                  {/* Time Slot Picker */}
                  <div className="sm:col-span-7 space-y-2">
                    <div className="flex items-center justify-between">
                      <label className="block text-xs font-semibold text-[#586981]">
                        Available Time Slots
                      </label>
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                        isSelectedDateSunday() 
                          ? 'bg-amber-100 text-amber-800 border border-amber-300' 
                          : 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                      }`}>
                        {isSelectedDateSunday() ? 'Sunday Hours: 9:00 AM – 1:00 PM' : 'Mon–Sat: 9:00 AM – 7:00 PM'}
                      </span>
                    </div>
                    <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
                      {timeSlots.map((slot) => {
                        const isChosen = selectedTimeSlot === slot.time;
                        return (
                          <button
                            type="button"
                            key={slot.time}
                            onClick={() => setSelectedTimeSlot(slot.time)}
                            className={`py-2 px-1 text-center rounded-lg border text-xs font-medium transition-all ${
                              isChosen
                                ? 'bg-[#25865B] text-white border-[#25865B] font-bold shadow-xs'
                                : 'bg-white text-[#243247] border-[#DCE6F2] hover:bg-[#F5F8FC]'
                            }`}
                          >
                            <div>{slot.time}</div>
                            <div className={`text-[9px] ${isChosen ? 'text-emerald-100' : 'text-[#586981]'}`}>{slot.period}</div>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </div>

              {/* 2. Patient Details Form */}
              <div className="pt-2">
                <h4 className="text-sm font-bold text-[#193967] mb-3 flex items-center gap-2">
                  <User className="w-4 h-4 text-[#25865B]" />
                  <span>2. Patient Information (For Medical Record & Meeting Link)</span>
                </h4>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-[#243247] mb-1">
                      Patient Full Name <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      value={patientName}
                      onChange={(e) => setPatientName(e.target.value)}
                      placeholder="e.g. Rameshwar Sharma"
                      className="w-full px-3.5 py-2.5 rounded-lg border border-[#DCE6F2] text-sm text-[#243247] focus:ring-2 focus:ring-[#234A83]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-[#243247] mb-1">
                      WhatsApp / Mobile Number <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="tel"
                      required
                      value={patientPhone}
                      onChange={(e) => setPatientPhone(e.target.value)}
                      placeholder="e.g. +91 99826 55007"
                      className="w-full px-3.5 py-2.5 rounded-lg border border-[#DCE6F2] text-sm text-[#243247] focus:ring-2 focus:ring-[#234A83]"
                    />
                    <span className="text-[10px] text-[#586981] mt-0.5 block">
                      Google Meet link and receipt will be dispatched here.
                    </span>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-[#243247] mb-1">
                      Email Address (Optional)
                    </label>
                    <input
                      type="email"
                      value={patientEmail}
                      onChange={(e) => setPatientEmail(e.target.value)}
                      placeholder="e.g. patient@gmail.com"
                      className="w-full px-3.5 py-2.5 rounded-lg border border-[#DCE6F2] text-sm text-[#243247] focus:ring-2 focus:ring-[#234A83]"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block text-xs font-semibold text-[#243247] mb-1">
                        Age
                      </label>
                      <input
                        type="text"
                        value={patientAge}
                        onChange={(e) => setPatientAge(e.target.value)}
                        placeholder="e.g. 54 yrs"
                        className="w-full px-3 py-2.5 rounded-lg border border-[#DCE6F2] text-sm text-[#243247] focus:ring-2 focus:ring-[#234A83]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#243247] mb-1">
                        Gender
                      </label>
                      <select
                        value={patientGender}
                        onChange={(e) => setPatientGender(e.target.value as any)}
                        className="w-full px-3 py-2.5 rounded-lg border border-[#DCE6F2] text-sm text-[#243247] bg-white focus:ring-2 focus:ring-[#234A83]"
                      >
                        <option value="Male">Male</option>
                        <option value="Female">Female</option>
                        <option value="Child">Child</option>
                        <option value="Other">Other</option>
                      </select>
                    </div>
                  </div>
                </div>

                <div className="mt-4">
                  <label className="block text-xs font-semibold text-[#243247] mb-1">
                    Describe Condition, Stroke Date, or Symptoms for the Doctor
                  </label>
                  <textarea
                    rows={2}
                    value={symptoms}
                    onChange={(e) => setSymptoms(e.target.value)}
                    placeholder="e.g. Post-stroke left side weakness for 2 months, looking for home exercise guidance and recovery protocol..."
                    className="w-full px-3.5 py-2.5 rounded-lg border border-[#DCE6F2] text-sm text-[#243247] focus:ring-2 focus:ring-[#234A83]"
                  />
                </div>
              </div>

              {/* Action button */}
              <div className="pt-4 border-t border-[#E2ECF6] flex items-center justify-between">
                <div>
                  <span className="text-xs text-[#586981] block">Total Payable:</span>
                  <span className="text-xl font-extrabold text-[#193967]">
                    {selectedDoctor.videoConsultFee === 0 ? 'FREE' : `₹${selectedDoctor.videoConsultFee}`}
                  </span>
                </div>

                <button
                  type="submit"
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-xl text-sm font-bold text-white bg-[#234A83] hover:bg-[#193660] shadow-md transition-colors"
                >
                  <span>Proceed to Payment</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>

            </form>
          )}

          {/* STEP 3: RAZORPAY PAYMENT SCREEN */}
          {step === 'payment' && (
            <div className="max-w-xl mx-auto bg-white rounded-2xl border border-[#D5E2F0] shadow-lg overflow-hidden">
              
              {/* Razorpay Brand Header */}
              <div className="bg-[#0C2340] text-white p-5 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <img
                    src={getDoctorImage(selectedDoctor.id, selectedDoctor.image)}
                    alt={selectedDoctor.name}
                    className="w-11 h-11 rounded-xl object-cover object-[center_top] border border-white/20 shadow-xs"
                    onError={(e) => {
                      (e.target as HTMLImageElement).src = `/Images/${selectedDoctor.id === 'dr-vikash-saini' ? 'Vikash Saini Image.jpeg' : selectedDoctor.id === 'dr-anil-choudhary' ? 'Anil Choudhary Image.jpeg' : selectedDoctor.id === 'dr-sandeep-sharma' ? 'Sandeep Sharma Image.jpeg' : 'Anita Saini Image.jpeg'}`;
                    }}
                  />
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-base tracking-tight">BSM Neuro Rehab</span>
                      <span className="text-[10px] bg-emerald-500/30 text-emerald-300 px-1.5 py-0.5 rounded font-mono">
                        Verified Merchant
                      </span>
                    </div>
                    <p className="text-xs text-slate-300 mt-0.5">
                      Teleconsultation · {selectedDoctor.name}
                    </p>
                  </div>
                </div>
                
                {/* Razorpay badge */}
                <div className="text-right">
                  <div className="inline-flex items-center gap-1 bg-[#1A385E] px-2.5 py-1 rounded-md text-[11px] font-semibold text-sky-200">
                    <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                    <span>Razorpay Verified</span>
                  </div>
                  <p className="text-lg font-extrabold text-white mt-1">
                    ₹{(selectedDoctor.videoConsultFee !== undefined ? selectedDoctor.videoConsultFee : 1000).toLocaleString('en-IN')}.00
                  </p>
                </div>
              </div>

              {/* Patient & Appointment Details Summary */}
              <div className="bg-[#F8FAFC] px-6 py-3.5 border-b border-[#E2ECF6] flex flex-wrap items-center justify-between gap-3 text-xs">
                <div>
                  <span className="text-slate-500 block text-[11px]">Patient Name</span>
                  <span className="font-bold text-[#193967]">{patientName} ({patientAge || '35'} Y / {patientGender})</span>
                </div>
                <div>
                  <span className="text-slate-500 block text-[11px]">Contact</span>
                  <span className="font-bold text-[#193967]">{patientPhone}</span>
                </div>
                <div>
                  <span className="text-slate-500 block text-[11px]">Date & Slot</span>
                  <span className="font-bold text-[#25865B]">{selectedDate} at {selectedTimeSlot}</span>
                </div>
              </div>

              {/* Razorpay Direct Checkout Prompt */}
              <div className="p-6 space-y-5">
                <div className="bg-[#EBF3FA] p-4 rounded-xl border border-[#D0E2F2] flex items-start gap-3">
                  <div className="p-2 rounded-lg bg-[#234A83] text-white shrink-0 mt-0.5">
                    <CreditCard className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-[#193967] uppercase tracking-wide">
                      Official Razorpay Gateway
                    </h4>
                    <p className="text-xs text-[#486284] mt-0.5 leading-relaxed">
                      Click below to open the official Razorpay checkout modal supporting <strong>Google Pay, PhonePe, Paytm, All Debit/Credit Cards & NetBanking</strong>.
                    </p>
                  </div>
                </div>

                {/* Pay Button */}
                <div className="pt-2">
                  <button
                    onClick={handleCompleteRazorpayPayment}
                    disabled={isProcessingPayment}
                    className="w-full inline-flex items-center justify-center gap-2 py-4 px-4 rounded-xl font-bold text-white bg-[#0C2340] hover:bg-[#15345b] shadow-lg hover:shadow-xl transition-all disabled:opacity-75 cursor-pointer text-sm"
                  >
                    {isProcessingPayment ? (
                      <>
                        <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                        <span>Connecting with Razorpay...</span>
                      </>
                    ) : (
                      <>
                        <Lock className="w-4 h-4 text-emerald-400" />
                        <span>
                          Proceed to Pay ₹{(selectedDoctor.videoConsultFee !== undefined ? selectedDoctor.videoConsultFee : 1000).toLocaleString('en-IN')} via Razorpay
                        </span>
                      </>
                    )}
                  </button>

                  <div className="flex items-center justify-center gap-4 mt-3.5 text-[11px] text-[#586981]">
                    <span className="flex items-center gap-1">
                      <Lock className="w-3.5 h-3.5 text-[#25865B]" />
                      256-bit Bank Grade SSL
                    </span>
                    <span>•</span>
                    <span>Instant Token Generation</span>
                    <span>•</span>
                    <span>RBI & NPCI Compliant</span>
                  </div>
                </div>

              </div>

            </div>
          )}

          {/* STEP 4: PERMANENT GOOGLE MEET ROOM & RECEPTIONIST QUEUE */}
          {step === 'confirmed' && paymentSuccessData && (
            <div className="space-y-6">
              
              {/* Top Success Banner */}
              <div className="p-5 rounded-2xl bg-[#EAF5EF] border border-[#25865B]/30 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-start gap-3.5">
                  <div className="w-12 h-12 rounded-xl bg-emerald-600 text-white flex items-center justify-center shrink-0 shadow-sm">
                    <CheckCircle2 className="w-7 h-7" />
                  </div>
                  <div>
                    <span className="text-xs font-bold text-[#25865B] uppercase tracking-wider">
                      Consultation Confirmed · Booking ID: {paymentSuccessData.bookingRef}
                    </span>
                    <h3 className="text-xl font-extrabold text-[#193967] mt-0.5">
                      Your Video Consultation is Ready!
                    </h3>
                    <p className="text-xs text-[#586981] mt-1">
                      Scheduled for <strong>{paymentSuccessData.date}</strong> at <strong>{paymentSuccessData.timeSlot}</strong> with <strong>{paymentSuccessData.doctorName}</strong>.
                    </p>
                  </div>
                </div>

                <div className="text-right shrink-0">
                  <span className="text-[11px] text-[#586981] block">Payment Received</span>
                  <span className="text-sm font-mono font-bold text-[#193967]">{paymentSuccessData.paymentId}</span>
                </div>
              </div>

              {/* GOOGLE MEET EXCLUSIVE CONSULTATION ACCESS */}
              <div className="p-6 rounded-2xl bg-gradient-to-br from-[#0A2540] to-[#153b66] text-white shadow-xl flex flex-col justify-between relative overflow-hidden border border-[#234A83]">
                <div className="relative z-10 space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-emerald-400/20 flex items-center justify-center text-emerald-300 border border-emerald-400/30">
                        <Video className="w-5 h-5" />
                      </div>
                      <div>
                        <span className="text-[11px] uppercase font-bold tracking-wider text-emerald-300">
                          Official Video Consultation Gateway
                        </span>
                        <h4 className="text-base font-bold text-white">
                          Permanent Google Meet Consultation Room
                        </h4>
                      </div>
                    </div>
                    <span className="text-[11px] px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-300 font-bold border border-emerald-500/30 self-start sm:self-auto">
                      ● Official Room Active
                    </span>
                  </div>

                  <p className="text-xs text-white/80 leading-relaxed">
                    Your consultation is confirmed with <strong>{paymentSuccessData.doctorName}</strong>. You can join the secure Google Meet session on any phone, tablet, or laptop browser with high definition audio and video.
                  </p>

                  <div className="bg-black/30 p-3 rounded-xl border border-white/10 flex items-center justify-between gap-3">
                    <div className="font-mono text-xs text-emerald-300 truncate">
                      {paymentSuccessData.meetLink}
                    </div>
                    <span className="text-[10px] text-white/60 shrink-0 font-medium hidden sm:inline">
                      Encrypted End-to-End
                    </span>
                  </div>
                </div>

                <div className="pt-5 relative z-10 flex flex-col sm:flex-row items-center gap-3">
                  <a
                    href={paymentSuccessData.meetLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full sm:flex-1 inline-flex items-center justify-center gap-2 py-3 px-4 rounded-xl text-xs font-bold text-slate-950 bg-emerald-400 hover:bg-emerald-300 shadow-md transition-all active:scale-95 cursor-pointer"
                  >
                    <Video className="w-4 h-4 fill-current" />
                    <span>Open & Join Google Meet Now</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>

                  <button
                    onClick={() => downloadConsultationPass(paymentSuccessData)}
                    className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 py-3 px-4 rounded-xl text-xs font-bold text-slate-950 bg-amber-400 hover:bg-amber-300 transition-colors shadow-sm cursor-pointer"
                    title="Download Consultation Pass & Meet Link file"
                  >
                    <Download className="w-4 h-4" />
                    <span>Download Pass</span>
                  </button>

                  <button
                    onClick={handleCopyMeetLink}
                    className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 py-3 px-4 rounded-xl text-xs font-semibold text-white bg-white/10 hover:bg-white/20 border border-white/20 transition-colors cursor-pointer"
                  >
                    {copiedLink ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
                    <span>{copiedLink ? 'Link Copied!' : 'Copy Room Link'}</span>
                  </button>
                </div>

                <div className="absolute -bottom-8 -right-8 w-44 h-44 rounded-full bg-emerald-500/10 blur-2xl pointer-events-none" />
              </div>

              {/* RECEPTIONIST DESK LIVE QUEUE INSTRUCTION */}
              <div className="p-5 rounded-2xl bg-[#F5F8FC] border border-[#D5E2F0] space-y-3">
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#193967]">
                  <UserCheck className="w-4 h-4 text-[#25865B]" />
                  <span>BSM Virtual Receptionist Desk & Queue</span>
                </div>

                <div className="space-y-2 text-xs text-[#243247]">
                  <div className="p-3 bg-white rounded-xl border border-[#E2ECF6] flex items-start gap-3">
                    <div className="w-2 h-2 rounded-full bg-emerald-500 mt-1.5 shrink-0 animate-ping" />
                    <div>
                      <strong className="text-[#193967]">Live Queue Coordination:</strong>
                      <p className="text-[#586981] mt-0.5 leading-relaxed">
                        At your consultation time ({paymentSuccessData.timeSlot}), our clinical receptionist will verify your check-in, enter the Google Meet room, admit you, and patch you directly with {paymentSuccessData.doctorName}.
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                    <a
                      href={`https://wa.me/919982655007?text=Hello%20BSM%20Reception%2C%20I%20have%20booked%20Video%20Consultation%20with%20${encodeURIComponent(paymentSuccessData.doctorName)}%20at%20${paymentSuccessData.timeSlot}%20on%20${paymentSuccessData.date}.%20Booking%20Ref%3A%20${paymentSuccessData.bookingRef}.%20Please%20confirm%20my%20entry.`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 transition-colors shadow-xs"
                    >
                      <MessageCircle className="w-4 h-4" />
                      <span>Send to My WhatsApp (+91 99826 55007)</span>
                    </a>

                    <a
                      href={`tel:${HOSPITAL_INFO.contacts.primaryPhoneRaw}`}
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold text-[#234A83] bg-white border border-[#DCE6F2] hover:bg-[#F5F8FC]"
                    >
                      <Phone className="w-3.5 h-3.5 text-[#25865B]" />
                      <span>Helpline: +91 99826 55007</span>
                    </a>
                  </div>
                </div>
              </div>

              {/* Consultation Summary Breakdown */}
              <div className="p-4 rounded-xl bg-white border border-[#DCE6F2] grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                <div>
                  <span className="text-[#586981] block">Patient Name</span>
                  <span className="font-bold text-[#193967]">{paymentSuccessData.patientName}</span>
                </div>
                <div>
                  <span className="text-[#586981] block">Contact Phone</span>
                  <span className="font-bold text-[#193967]">{paymentSuccessData.patientPhone}</span>
                </div>
                <div>
                  <span className="text-[#586981] block">Date & Time</span>
                  <span className="font-bold text-[#25865B]">{paymentSuccessData.date} · {paymentSuccessData.timeSlot}</span>
                </div>
                <div>
                  <span className="text-[#586981] block">Consultation Fee</span>
                  <span className="font-bold text-[#193967]">₹{paymentSuccessData.fee} (Paid via Razorpay)</span>
                </div>
              </div>

              {/* Done button */}
              <div className="flex justify-end pt-2">
                <button
                  onClick={handleResetAndClose}
                  className="px-6 py-2.5 rounded-xl text-xs font-bold text-white bg-[#193967] hover:bg-[#122846] transition-colors"
                >
                  Done & Back to Website
                </button>
              </div>

            </div>
          )}

        </div>

      </div>
    </div>
  );
};

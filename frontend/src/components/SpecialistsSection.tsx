import React, { useState, useEffect } from 'react';
import { HospitalStore } from '../services/hospitalStore';
import { Specialist } from '../types';
import { getDoctorImage } from '../data/content';
import { 
  Calendar, 
  UserCheck, 
  Clock, 
  Video, 
  MessageCircle, 
  Phone, 
  ArrowRight, 
  ShieldCheck, 
  MapPin, 
  Stethoscope, 
  Award, 
  CheckCircle2, 
  ExternalLink,
  Filter,
  Sparkles,
  ChevronRight,
  CalendarDays
} from 'lucide-react';

interface SpecialistsSectionProps {
  onBookConsultation: (specialistName?: string) => void;
  onOpenVideoConsult: (doctorId?: string) => void;
}

export const SpecialistsSection: React.FC<SpecialistsSectionProps> = ({ 
  onBookConsultation,
  onOpenVideoConsult
}) => {
  const [specialists, setSpecialists] = useState<Specialist[]>(() => HospitalStore.getDoctors());
  const [activeView, setActiveView] = useState<'directory' | 'schedule'>('directory');
  const [filterDept, setFilterDept] = useState<string>('all');

  // Generate real upcoming dates (Next 7 working days)
  const getUpcomingDates = () => {
    const list = [];
    let cur = new Date();
    while (list.length < 7) {
      // 0 = Sunday. If hospital operates Mon-Sat:
      const dayOfWeek = cur.getDay();
      if (dayOfWeek !== 0) { // Exclude Sunday for primary OPD roster
        const dateStr = cur.toISOString().split('T')[0];
        const dayName = cur.toLocaleDateString('en-IN', { weekday: 'short' });
        const dayFormatted = cur.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
        list.push({
          dateStr,
          dayName,
          dayFormatted,
          fullDay: cur.toLocaleDateString('en-IN', { weekday: 'long' })
        });
      }
      cur = new Date(cur.getTime() + 86400000);
    }
    return list;
  };

  const upcomingDates = getUpcomingDates();
  const [selectedDateObj, setSelectedDateObj] = useState(upcomingDates[0]);

  // Listen to live doctor additions/updates/deletions from AdminPanel
  useEffect(() => {
    const handleDoctorsUpdate = () => {
      setSpecialists(HospitalStore.getDoctors());
    };

    window.addEventListener('bsm_doctors_updated', handleDoctorsUpdate);
    return () => window.removeEventListener('bsm_doctors_updated', handleDoctorsUpdate);
  }, []);

  const filteredSpecialists = specialists.filter((s) => {
    if (filterDept === 'all') return true;
    if (filterDept === 'neuro') {
      return s.department === 'neuro' || s.id.includes('vikash') || s.id.includes('sandeep') || s.id.includes('vijesh') || s.id.includes('krishan');
    }
    if (filterDept === 'pediatric') {
      return s.department === 'pediatric' || s.id.includes('shivani') || s.id.includes('ashok');
    }
    if (filterDept === 'ortho') {
      return s.department === 'ortho' || s.id.includes('anil') || s.id.includes('sangeeta');
    }
    if (filterDept === 'admin') {
      return s.department === 'admin' || s.id.includes('anita');
    }
    return true;
  });

  // Time-wise Clinical Shifts for Schedule Calendar
  const SHIFTS = [
    {
      id: 'morning',
      name: 'Morning Shift: Stroke, Paralysis & Clinical OPD',
      timeRange: '08:30 AM – 12:30 PM',
      icon: '🌅',
      badge: 'In-Person OPD & Intake',
      description: 'Comprehensive neurological assessment, overhead harness gait training, spasticity evaluation, and inpatient therapy.',
      availableSlotCount: '12 Slots / Doctor'
    },
    {
      id: 'afternoon',
      name: 'Afternoon Shift: Dedicated Google Meet Video Consultations',
      timeRange: '01:00 PM – 04:00 PM',
      icon: '☀️',
      badge: 'Official Google Meet Online',
      description: 'Live HD video consultations directly via Google Meet. Dedicated MRI review, second opinions, and home exercise guidance.',
      availableSlotCount: '6 Video Slots / Doctor'
    },
    {
      id: 'evening',
      name: 'Evening Shift: Pediatric therapy ',
      timeRange: '04:30 PM – 08:00 PM',
      icon: '🌆',
      badge: 'Advanced Therapy Suites',
      description: 'Certified dry needling, Matrix Rhythm Therapy (MaRhyThe), Mamatva sensory gym therapy, and geriatric fall prevention.',
      availableSlotCount: '8 Slots / Doctor'
    }
  ];

  return (
    <section id="specialists" className="py-16 bg-[#F5F8FC] border-b border-[#E3EAF2]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
          <div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[#193967] tracking-tight">
              Expert Physiotherapy Consultation
            </h2>
            <p className="mt-1 text-xs sm:text-sm text-[#586981] max-w-2xl">
              Meet our neuro, ortho , spine &amp; pediatric rehabilitation specialists in Jaipur or consult online via Google Meet.
            </p>

            {/* Doctor Faculty Avatars Quick Strip in Header Div */}
            <div className="flex flex-wrap items-center gap-3 pt-3">
              <div className="flex -space-x-2.5 overflow-hidden">
                {specialists.slice(0, 4).map((doc) => (
                  <img
                    key={doc.id}
                    src={getDoctorImage(doc.id, doc.image)}
                    alt={doc.name}
                    className="inline-block w-9 h-9 rounded-full ring-2 ring-white object-cover object-top shadow-xs"
                    onError={(e) => {
                      const target = e.currentTarget;
                      if (!target.dataset.triedOriginal) {
                        target.dataset.triedOriginal = 'true';
                        target.src = `/Images/${doc.name.replace(/ \(PT\)/, '')} Image.jpeg`;
                      }
                    }}
                  />
                ))}
              </div>
              <div className="text-xs">
                <span className="font-bold text-[#193967] block">Dr. Vikash  · Dr. Anil  · Dr. Sandeep  · Mrs. Anita</span>
              </div>
            </div>
          </div>

          {/* Universal View Switcher (Faculty Directory vs Schedule Calendar) */}
          <div className="flex items-center p-1 bg-white rounded-xl border border-[#D5E2F0] shadow-xs shrink-0">
            <button
              onClick={() => setActiveView('directory')}
              className={`flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold rounded-lg transition-all cursor-pointer ${
                activeView === 'directory'
                  ? 'bg-[#193967] text-white shadow-xs'
                  : 'text-[#586981] hover:text-[#193967]'
              }`}
            >
              <UserCheck className="w-3.5 h-3.5" />
              <span>Specialist Faculty ({specialists.length})</span>
            </button>

            <button
              onClick={() => setActiveView('schedule')}
              className={`flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold rounded-lg transition-all cursor-pointer ${
                activeView === 'schedule'
                  ? 'bg-[#193967] text-white shadow-xs'
                  : 'text-[#586981] hover:text-[#193967]'
              }`}
            >
              <CalendarDays className="w-3.5 h-3.5" />
              <span>Date & Timewise Schedule</span>
            </button>
          </div>
        </div>

        {/* Department Filters */}
        <div className="flex flex-wrap items-center gap-2 mb-8">
          <span className="text-xs font-bold text-[#586981] flex items-center gap-1 mr-1">
            <Filter className="w-3.5 h-3.5" />
            <span>Filter:</span>
          </span>
          {[
            { id: 'all', label: `All Faculty (${specialists.length})` },
            { id: 'neuro', label: 'Stroke & Paralysis Team' },
            { id: 'pediatric', label: 'Mamatva Child Developmental Centre' },
            { id: 'ortho', label: 'Sports & Spine Rehab' },
            { id: 'admin', label: 'Clinical Admin & Support' },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setFilterDept(tab.id)}
              className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-all cursor-pointer ${
                filterDept === tab.id
                  ? 'bg-[#193967] text-white shadow-xs'
                  : 'bg-white text-[#243247] hover:bg-[#EBF3FA] border border-[#D5E2F0]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* ── VIEW 1: SPECIALIST DIRECTORY ─────────────────────────────────── */}
        {activeView === 'directory' && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 animate-in fade-in duration-300">
            {filteredSpecialists.map((specialist) => (
              <div
                key={specialist.id}
                className="bg-white rounded-2xl border border-[#DCE6F2] hover:border-[#193967] transition-all duration-200 shadow-sm hover:shadow-lg flex flex-col justify-between overflow-hidden group"
              >
                <div className="flex flex-col flex-1">
                  {/* Doctor Photo & Badges */}
                  <div className="relative aspect-[4/4.2] w-full bg-gradient-to-b from-[#F5F8FC] to-[#E2ECF6] overflow-hidden border-b border-[#EEF2F6]">
                    {getDoctorImage(specialist.id, specialist.image) ? (
                      <img
                        src={getDoctorImage(specialist.id, specialist.image)}
                        alt={specialist.name}
                        className="w-full h-full object-cover object-[center_top] group-hover:scale-105 transition-transform duration-300"
                        referrerPolicy="no-referrer"
                        onError={(e) => {
                          const target = e.currentTarget;
                          if (!target.dataset.triedOriginal) {
                            target.dataset.triedOriginal = 'true';
                            target.src = `/Images/${specialist.name.replace(/ \(PT\)/, '')} Image.jpeg`;
                            return;
                          }
                          target.onerror = null;
                          target.style.display = 'none';
                          const fallback = target.parentElement?.querySelector('.img-fallback') as HTMLElement;
                          if (fallback) fallback.style.display = 'flex';
                        }}
                      />
                    ) : null}

                    {/* Image Fallback for doctors without a photograph */}
                    <div
                      className="img-fallback w-full h-full flex flex-col items-center justify-center p-4 text-center bg-gradient-to-b from-[#F5F8FC] to-[#EBF3FA]"
                      style={{ display: getDoctorImage(specialist.id, specialist.image) ? 'none' : 'flex' }}
                    >
                      <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-[#193967] to-[#25865B] text-white flex items-center justify-center font-black text-xl mb-2 shadow-md">
                        {specialist.name.replace(/^Dr\.\s*/i, '').slice(0, 2).toUpperCase()}
                      </div>
                      <span className="text-xs font-bold text-[#193967]">{specialist.name}</span>
                      <span className="text-[10px] text-[#586981] mt-0.5 max-w-[180px] truncate">{specialist.title}</span>
                    </div>

                    {/* Experience Badge */}
                    <div className="absolute top-2.5 left-2.5 bg-white/95 backdrop-blur-xs px-2 py-0.5 rounded-md text-[10px] font-bold text-[#193967] shadow-xs border border-[#DCE6F2]">
                      {specialist.experience}
                    </div>

                    {/* Room Badge */}
                    <div className="absolute top-2.5 right-2.5 bg-[#0A2540] text-emerald-300 px-2 py-0.5 rounded-md text-[10px] font-bold shadow-xs">
                      {specialist.roomNumber || 'Room 101'}
                    </div>

                    {/* Google Meet Exclusive Tag */}
                    <div className="absolute bottom-2.5 right-2.5 bg-emerald-700/95 text-white backdrop-blur-xs px-2 py-0.5 rounded-md text-[10px] font-bold shadow-xs flex items-center gap-1 border border-emerald-400/30">
                      <Video className="w-3 h-3 text-emerald-300" />
                      <span>Google Meet</span>
                    </div>
                  </div>

                  {/* Doctor Content */}
                  <div className="p-4 space-y-3 flex-1 flex flex-col justify-between">
                    <div className="space-y-2.5">
                      {/* Name, Fee & Role */}
                      <div className="min-h-[64px]">
                        <div className="flex items-start justify-between gap-2">
                          <h3 className="text-sm font-extrabold text-[#193967] group-hover:text-[#234A83] transition-colors leading-tight">
                            {specialist.name}
                          </h3>
                          <span className="text-xs font-extrabold text-[#25865B] shrink-0">
                            ₹{specialist.videoConsultFee !== undefined ? specialist.videoConsultFee : 1000}
                          </span>
                        </div>
                        <p className="text-[11px] font-semibold text-[#25865B] mt-0.5 leading-tight">
                          {specialist.title}
                        </p>
                        <p className="text-[10px] text-[#586981] font-mono mt-0.5">
                          {specialist.qualifications}
                        </p>
                      </div>

                      {/* Bio */}
                      <p className="text-xs text-[#586981] line-clamp-2 min-h-[34px] leading-relaxed">
                        {specialist.bio}
                      </p>


                      {/* Specialties Pills */}
                      <div className="space-y-1.5 pt-1 min-h-[56px]">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-[#586981] block">
                          Core Clinical Focus:
                        </span>
                        <div className="flex flex-wrap gap-1">
                          {specialist.specialties.slice(0, 3).map((spec, i) => (
                            <span
                              key={i}
                              className="text-[10px] bg-[#F5F8FC] border border-[#DCE6F2] text-[#243247] px-2 py-0.5 rounded-md leading-tight"
                            >
                              {spec}
                            </span>
                          ))}
                        </div>
                      </div>

                      {/* Timings */}
                      <div className="flex items-center gap-1.5 text-[11px] text-[#586981] bg-[#F8FAFC] p-2 rounded-lg border border-[#E2ECF6] min-h-[36px]">
                        <Clock className="w-3.5 h-3.5 text-[#25865B] shrink-0" />
                        <span className="truncate">{specialist.availability}</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Direct Action Buttons */}
                <div className="p-4 pt-0 space-y-2 mt-auto">
                  <button
                    onClick={() => onOpenVideoConsult(specialist.id)}
                    className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl text-xs font-bold text-white bg-[#0A2540] hover:bg-[#15345b] shadow-xs transition-all active:scale-95 cursor-pointer"
                  >
                    <Video className="w-3.5 h-3.5 text-emerald-400" />
                    <span>Google Meet Consult (₹{specialist.videoConsultFee !== undefined ? specialist.videoConsultFee : 1000})</span>
                  </button>

                  <button
                    onClick={() => onBookConsultation(specialist.name)}
                    className="w-full inline-flex items-center justify-center gap-1 px-3 py-2 rounded-xl text-xs font-semibold text-[#193967] bg-[#EBF3FA] hover:bg-[#D8E7F6] border border-[#D0E2F2] transition-colors cursor-pointer"
                  >
                    <Calendar className="w-3.5 h-3.5 text-[#193967]" />
                    <span>Book In-Person Visit</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* ── VIEW 2: DATEWISE & TIMEWISE OPD & GOOGLE MEET SCHEDULE CALENDAR ── */}
        {activeView === 'schedule' && (
          <div className="space-y-6 animate-in fade-in duration-300">
            
            {/* Real Date Selector Buttons (Next 7 working days) */}
            <div className="bg-white p-4 rounded-2xl border border-[#DCE6F2] shadow-xs space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-[#193967] flex items-center gap-1.5">
                  <CalendarDays className="w-4 h-4 text-[#25865B]" />
                  <span>Select Consultation Date:</span>
                </span>
                <span className="text-xs font-bold text-[#25865B] bg-[#EAF5EF] px-3 py-1 rounded-full border border-[#25865B]/20">
                  {selectedDateObj.fullDay}, {selectedDateObj.dayFormatted}
                </span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-7 gap-2 pt-1">
                {upcomingDates.map((d) => {
                  const isSelected = selectedDateObj.dateStr === d.dateStr;
                  return (
                    <button
                      key={d.dateStr}
                      onClick={() => setSelectedDateObj(d)}
                      className={`p-3 rounded-xl border text-center transition-all cursor-pointer ${
                        isSelected
                          ? 'bg-[#193967] text-white border-[#193967] shadow-md scale-102'
                          : 'bg-[#F8FAFC] text-[#243247] hover:bg-[#EBF3FA] border-[#E2ECF6]'
                      }`}
                    >
                      <span className="block text-[11px] uppercase tracking-wider font-semibold opacity-80">
                        {d.dayName}
                      </span>
                      <span className="block text-sm font-extrabold mt-0.5">
                        {d.dayFormatted}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Doctors Available Ribbon in Clinical Schedule */}
            <div className="bg-white p-4 rounded-2xl border border-[#DCE6F2] shadow-xs">
              <div className="flex items-center justify-between mb-3 border-b border-[#F0F4F8] pb-2">
                <span className="text-xs font-bold text-[#193967] uppercase tracking-wider">
                  Specialists on Duty ({selectedDateObj.dayFormatted})
                </span>
                <span className="text-[11px] font-semibold text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-200">
                  OPD &amp; Google Meet Active
                </span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                {specialists.map((doc) => (
                  <div key={doc.id} className="flex items-center gap-3 p-2.5 rounded-xl bg-[#F8FAFC] border border-[#E2ECF6] hover:border-[#193967] transition-colors">
                    <img
                      src={getDoctorImage(doc.id, doc.image)}
                      alt={doc.name}
                      className="w-12 h-12 rounded-xl object-cover object-[center_top] border border-[#DCE6F2] shadow-xs shrink-0"
                      onError={(e) => {
                        const target = e.currentTarget;
                        if (!target.dataset.triedOriginal) {
                          target.dataset.triedOriginal = 'true';
                          target.src = `/Images/${doc.name.replace(/ \(PT\)/, '')} Image.jpeg`;
                        }
                      }}
                    />
                    <div className="min-w-0">
                      <span className="text-[9px] font-bold text-emerald-700 bg-emerald-100 px-1.5 py-0.5 rounded">
                        {doc.roomNumber || 'Room 101'}
                      </span>
                      <h4 className="text-xs font-bold text-[#193967] truncate mt-0.5">{doc.name}</h4>
                      <p className="text-[10px] text-[#586981] truncate">{doc.title}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Timewise Shifts Breakdown */}
            <div className="space-y-5">
              {SHIFTS.map((shift) => (
                <div 
                  key={shift.id}
                  className="bg-white rounded-2xl border border-[#DCE6F2] shadow-xs overflow-hidden"
                >
                  {/* Shift Header Ribbon */}
                  <div className="bg-gradient-to-r from-[#0A2540] to-[#14365d] text-white px-5 py-4 flex flex-col md:flex-row md:items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <span className="text-2xl">{shift.icon}</span>
                      <div>
                        <div className="flex items-center gap-2">
                          <h3 className="text-sm font-bold text-white leading-tight">
                            {shift.name}
                          </h3>

                        </div>
                       
                      </div>
                    </div>

                    <div className="flex items-center gap-2 self-start md:self-auto shrink-0">
                      <div className="inline-flex items-center gap-1.5 bg-white/10 px-3 py-1.5 rounded-xl text-xs font-bold text-white">
                        <Clock className="w-3.5 h-3.5 text-emerald-400" />
                        <span>{shift.timeRange}</span>
                      </div>
                    </div>
                  </div>

                  {/* Doctors on Duty during this shift for selected Date */}
                  <div className="p-4 sm:p-5">
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                      {filteredSpecialists.map((doc) => (
                        <div 
                          key={`${shift.id}-${doc.id}`}
                          className="p-4 rounded-xl border border-[#E2ECF6] bg-[#F8FAFC] hover:bg-white hover:border-[#193967] transition-all flex flex-col justify-between"
                        >
                          <div className="space-y-2">
                            <div className="flex items-start justify-between gap-2">
                              <div className="flex items-center gap-2.5">
                                <div className="w-12 h-12 rounded-xl overflow-hidden bg-[#EBF3FA] shrink-0 border border-[#DCE6F2] shadow-xs">
                                  <img
                                    src={getDoctorImage(doc.id, doc.image)}
                                    alt={doc.name}
                                    className="w-full h-full object-cover object-[center_top]"
                                    onError={(e) => {
                                      const target = e.currentTarget;
                                      if (!target.dataset.triedOriginal) {
                                        target.dataset.triedOriginal = 'true';
                                        target.src = `/Images/${doc.name.replace(/ \(PT\)/, '')} Image.jpeg`;
                                      }
                                    }}
                                  />
                                </div>
                                <div>
                                  <span className="text-[10px] font-bold text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded-md">
                                    {doc.roomNumber || 'Room 101'}
                                  </span>
                                  <h4 className="text-xs font-bold text-[#193967] mt-0.5">{doc.name}</h4>
                                  <p className="text-[11px] text-[#586981]">{doc.title}</p>
                                </div>
                              </div>

                              <div className="text-right shrink-0">
                                <span className="text-xs font-bold text-[#25865B] block">
                                  ₹{doc.videoConsultFee !== undefined ? doc.videoConsultFee : 1000}
                                </span>
                                <span className="text-[10px] text-slate-400">Fixed Fee</span>
                              </div>
                            </div>

                            <p className="text-[11px] text-slate-600 line-clamp-1 italic">
                              {doc.specialties[0]} · {doc.qualifications}
                            </p>

                            <div className="text-[10px] font-medium text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-md border border-emerald-100 flex items-center justify-between">
                              <span>Slot Availability:</span>
                              <span className="font-bold">{shift.availableSlotCount}</span>
                            </div>
                          </div>

                          <div className="pt-3 mt-3 border-t border-[#E2ECF6] flex items-center gap-2">
                            {shift.id === 'afternoon' ? (
                              <button
                                onClick={() => onOpenVideoConsult(doc.id)}
                                className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 transition-colors shadow-xs cursor-pointer"
                              >
                                <Video className="w-3.5 h-3.5" />
                                <span>Book Google Meet ({selectedDateObj.dayFormatted})</span>
                              </button>
                            ) : (
                              <button
                                onClick={() => onBookConsultation(doc.name)}
                                className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg text-xs font-bold text-white bg-[#0A2540] hover:bg-[#12365c] transition-colors cursor-pointer"
                              >
                                <Calendar className="w-3.5 h-3.5 text-emerald-400" />
                                <span>Book OPD ({selectedDateObj.dayFormatted})</span>
                              </button>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                </div>
              ))}
            </div>

          </div>
        )}

        {/* Clinical Quality Assurance Banner */}


      </div>


    </section>
  );
};

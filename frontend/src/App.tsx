import React, { useState, useEffect } from 'react';
import { Header } from './components/Header';
import { Hero } from './components/Hero';
import { ServicesSection } from './components/ServicesSection';
import { AboutSection } from './components/AboutSection';
import { SpecialistsSection } from './components/SpecialistsSection';
import { PatientHubSection } from './components/PatientHubSection';
import { AppointmentSection } from './components/AppointmentSection';
import { Footer } from './components/Footer';
import { VideoConsultModal } from './components/VideoConsultModal';
import { AdminPanel } from './components/AdminPanel';
import { ConsultancyPage } from './components/ConsultancyPage';
import { LegalPageView } from './components/LegalPageView';
import { Calendar, MessageCircle, Video, ShieldCheck, Star, Award, Users, MapPin } from 'lucide-react';
import { HOSPITAL_INFO } from './data/content';
import { HospitalStore } from './services/hospitalStore';

export default function App() {
  const [activeSection, setActiveSection] = useState('home');
  const [selectedServiceForBooking, setSelectedServiceForBooking] = useState('neuro-rehabilitation');
  const [showFloatingBar, setShowFloatingBar] = useState(false);
  const [showConsultancyPage, setShowConsultancyPage] = useState(false);
  const [activeLegalPage, setActiveLegalPage] = useState<'privacy-policy' | 'terms-and-conditions' | null>(() => {
    if (typeof window !== 'undefined') {
      const path = (window.location.pathname + window.location.hash).toLowerCase();
      if (path.includes('privacy')) return 'privacy-policy';
      if (path.includes('terms') || path.includes('condition')) return 'terms-and-conditions';
    }
    return null;
  });

  // Listen to browser forward/back buttons & URL changes
  useEffect(() => {
    const handlePopState = () => {
      const path = (window.location.pathname + window.location.hash).toLowerCase();
      if (path.includes('privacy')) setActiveLegalPage('privacy-policy');
      else if (path.includes('terms') || path.includes('condition')) setActiveLegalPage('terms-and-conditions');
      else setActiveLegalPage(null);

      if (path === '/admin' || path === '/admin/' || path === '/staff-portal' || path === '#admin') {
        setIsAdminPanelOpen(true);
      } else if (!path.includes('privacy') && !path.includes('terms') && !path.includes('condition')) {
        setIsAdminPanelOpen(false);
      }
    };

    // Secret shortcut: Ctrl+Shift+A or Ctrl+Alt+A to discreetly toggle admin panel for clinic staff
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && (e.shiftKey || e.altKey) && (e.key === 'A' || e.key === 'a')) {
        e.preventDefault();
        setIsAdminPanelOpen(prev => {
          if (!prev) {
            window.history.pushState({}, '', '/admin');
            return true;
          } else {
            window.history.pushState({}, '', '/');
            return false;
          }
        });
      }
    };

    window.addEventListener('popstate', handlePopState);
    window.addEventListener('hashchange', handlePopState);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('popstate', handlePopState);
      window.removeEventListener('hashchange', handlePopState);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, []);
  
  // Video Consultation modal state
  const [isVideoConsultOpen, setIsVideoConsultOpen] = useState(false);
  const [selectedDoctorForVideo, setSelectedDoctorForVideo] = useState<string | undefined>(undefined);

  // Admin & Schedule Panel state with direct URL /admin support
  const [isAdminPanelOpen, setIsAdminPanelOpen] = useState<boolean>(() => {
    if (typeof window !== 'undefined') {
      const path = (window.location.pathname + window.location.hash).toLowerCase();
      return path === '/admin' || path === '/admin/' || path === '/staff-portal' || path === '#admin';
    }
    return false;
  });

  const handleOpenAdminPanel = () => {
    window.history.pushState({}, '', '/admin');
    setIsAdminPanelOpen(true);
  };

  const handleCloseAdminPanel = () => {
    setIsAdminPanelOpen(false);
    if (typeof window !== 'undefined') {
      const path = window.location.pathname.toLowerCase();
      if (path === '/admin' || path === '/admin/' || path === '/staff-portal') {
        window.history.pushState({}, '', '/');
      }
    }
  };

  // Sync with MongoDB backend on initial mount
  useEffect(() => {
    HospitalStore.syncWithBackend();
  }, []);

  useEffect(() => {
    const handleScroll = () => {
      setShowFloatingBar(window.scrollY > 350);

      const sections = ['home', 'services', 'specialists', 'about', 'patient-hub', 'contact'];
      const scrollPos = window.scrollY + 200;

      for (const sectionId of sections) {
        const el = document.getElementById(sectionId);
        if (el) {
          const top = el.offsetTop;
          const height = el.offsetHeight;
          if (scrollPos >= top && scrollPos < top + height) {
            setActiveSection(sectionId);
            break;
          }
        }
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleScrollToBooking = (serviceId?: string) => {
    if (serviceId) {
      setSelectedServiceForBooking(serviceId);
    }
    setShowConsultancyPage(false);
    setTimeout(() => {
      const contactSection = document.getElementById('contact');
      if (contactSection) {
        contactSection.scrollIntoView({ behavior: 'smooth' });
      }
    }, 50);
  };

  const handleScrollToServices = () => {
    const servicesSection = document.getElementById('services');
    if (servicesSection) {
      servicesSection.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleOpenVideoConsult = (doctorId?: string) => {
    setSelectedDoctorForVideo(doctorId);
    setIsVideoConsultOpen(true);
  };

  const handleCloseVideoConsult = () => {
    setIsVideoConsultOpen(false);
    setSelectedDoctorForVideo(undefined);
  };

  const navigateToLegal = (type: 'privacy-policy' | 'terms-and-conditions') => {
    const url = type === 'privacy-policy' ? '/privacypolicy' : '/termsandconditions';
    window.history.pushState({}, '', url);
    setActiveLegalPage(type);
  };

  const navigateToHome = () => {
    window.history.pushState({}, '', '/');
    setActiveLegalPage(null);
  };

  // If viewing Privacy Policy or Terms of Service
  if (activeLegalPage) {
    return (
      <LegalPageView
        type={activeLegalPage}
        onBack={navigateToHome}
        onSwitchType={navigateToLegal}
      />
    );
  }

  // If consultancy page is open, render it full-screen
  if (showConsultancyPage) {
    return (
      <>
        <ConsultancyPage
          onBack={() => setShowConsultancyPage(false)}
          onOpenVideoConsult={(doctorId) => {
            setShowConsultancyPage(false);
            handleOpenVideoConsult(doctorId);
          }}
        />
        <VideoConsultModal
          isOpen={isVideoConsultOpen}
          onClose={handleCloseVideoConsult}
          preselectedDoctorId={selectedDoctorForVideo}
        />
      </>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC] text-[#1E293B] font-sans w-full max-w-full overflow-x-hidden">
      
      {/* Primary Apollo-Style Header with WhatsApp, Video Consult & Book Visit */}
      <Header
        onBookAppointment={() => handleScrollToBooking()}
        onOpenVideoConsult={() => handleOpenVideoConsult()}
        onOpenAdminPanel={handleOpenAdminPanel}
        onOpenConsultancy={() => setShowConsultancyPage(true)}
        activeSection={activeSection}
      />

      {/* Main Content Sections (Apollo Hospitals Layout) */}
      <main className="flex-1 w-full max-w-full overflow-x-hidden">
        {/* 1. Hero Section with Quick Action Hub */}
        <Hero
          onBookAppointment={() => handleScrollToBooking()}
          onOpenVideoConsult={() => handleOpenVideoConsult()}
          onExploreServices={handleScrollToServices}
        />

        {/* Clinical Authority & Popularity Trust Ticker (Apollo / Top Hospital Style) */}
        <div className="bg-[#193967] text-white border-y border-[#345887] py-3.5 px-4">
          <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-4 text-xs font-medium">
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              <span className="font-bold text-emerald-300 uppercase tracking-wider text-[11px]">
                Accreditation & Trust:
              </span>
              <span className="text-white/90">
                Bhagwan Sahay Memorial Trust · Est. 2006 · Jaipur, Rajasthan
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-6 text-white/80">
              <div className="flex items-center gap-1.5">
                <Star className="w-3.5 h-3.5 text-amber-300 fill-amber-300" />
                <span className="font-bold text-white">4.9 / 5.0</span>
                <span>(3,400+ Verified Patient Reviews)</span>
              </div>
              <div className="hidden sm:flex items-center gap-1.5">
                <Users className="w-3.5 h-3.5 text-emerald-300" />
                <span className="font-bold text-white">15,000+</span>
                <span>Rehabilitations Completed</span>
              </div>
              <div className="hidden md:flex items-center gap-1.5">
                <Award className="w-3.5 h-3.5 text-blue-300" />
                <span>Advanced Neuro-Rehabilitation & Neuroplasticity Protocols</span>
              </div>
            </div>
          </div>
        </div>

        {/* 2. Specialized Care Departments (Apollo-Style) */}
        <ServicesSection
          onSelectServiceForBooking={(serviceId) => handleScrollToBooking(serviceId)}
          onOpenVideoConsult={() => handleOpenVideoConsult()}
        />

        {/* 3. Doctors & Specialist Faculty (Fixed ₹1,000 consultation) */}
        <SpecialistsSection
          onBookConsultation={() => handleScrollToBooking()}
          onOpenVideoConsult={(doctorId) => handleOpenVideoConsult(doctorId)}
        />

        {/* 4. Why BSM & Hospital Background */}
        <AboutSection />

        {/* 6. Compact Tabbed Patient Hub (Technologies, Pathway, Stories & FAQs) */}
        <PatientHubSection
          onBookAppointment={() => handleScrollToBooking()}
          onOpenVideoConsult={() => handleOpenVideoConsult()}
        />

        {/* 7. Contact & Hospital Visit Appointment Booking */}
        <AppointmentSection
          initialServiceId={selectedServiceForBooking}
        />
      </main>

      {/* Footer */}
      <Footer 
        onOpenAdminPanel={handleOpenAdminPanel}
        onNavigateLegal={navigateToLegal}
      />

      {/* Floating Action Dock (WhatsApp + Video Consult + Book Visit) */}
      {showFloatingBar && (
        <div className="fixed bottom-4 right-4 z-40 flex items-center gap-2 animate-in fade-in slide-in-from-bottom-3 duration-200 shadow-xl rounded-full bg-slate-900/60 p-1.5 backdrop-blur-md border border-white/20">
          
          {/* WhatsApp */}
          <a
            href={HOSPITAL_INFO.contacts.whatsappLink}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-full bg-emerald-600 text-white font-bold text-xs shadow-md hover:bg-emerald-700 transition-colors"
            aria-label="WhatsApp BSM Neuro Rehab"
            title="Chat on WhatsApp (+91 99826 55007)"
          >
            <MessageCircle className="w-4 h-4 text-emerald-100" />
            <span className="hidden md:inline">WhatsApp</span>
          </a>

          {/* Video Consult Online (Fixed ₹1,000) */}
          <button
            onClick={() => handleOpenVideoConsult()}
            className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-full bg-teal-600 text-white font-bold text-xs shadow-md hover:bg-teal-700 transition-colors"
            aria-label="Online Video Consultation"
            title="Instant Video Consult (Fixed ₹1,000)"
          >
            <Video className="w-4 h-4 text-teal-200" />
            <span className="hidden sm:inline">Video Consult (₹1,000)</span>
            <span className="sm:hidden">Video</span>
          </button>

          {/* Google Maps & Hospital Location */}
          <a
            href="https://www.google.com/maps/place/BSM+Neuro+Rehab/@26.976335,75.7631687,17z/data=!3m1!4b1!4m6!3m5!1s0x396db36492a9fc21:0x8226791fa020c91b!8m2!3d26.976335!4d75.7631687!16s%2Fg%2F11h03fq30b?hl=en-IN&entry=ttu"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-[#0A2540] text-white font-bold text-xs shadow-md hover:bg-[#122846] transition-colors"
            aria-label="Google Maps Location"
          >
            <MapPin className="w-4 h-4 text-emerald-300" />
            <span>Google Maps</span>
          </a>
        </div>
      )}

      {/* Full-Screen Video Consultation Modal (Doctors -> Calendar -> Razorpay -> Universal Google Meet) */}
      <VideoConsultModal
        isOpen={isVideoConsultOpen}
        onClose={handleCloseVideoConsult}
        preselectedDoctorId={selectedDoctorForVideo}
      />

      {/* Dedicated Password-Protected Hospital Admin & Doctor Schedule Panel */}
      {isAdminPanelOpen && (
        <AdminPanel
          isOpen={isAdminPanelOpen}
          onClose={handleCloseAdminPanel}
        />
      )}

    </div>
  );
}

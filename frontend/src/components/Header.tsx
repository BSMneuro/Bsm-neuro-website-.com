import React, { useState, useEffect } from 'react';
import { Logo, MamatvaLogo } from './Logo';
import { Phone, Clock, MapPin, Menu, X, Calendar, ChevronRight, MessageCircle, Video } from 'lucide-react';
import { HOSPITAL_INFO } from '../data/content';

interface HeaderProps {
  onBookAppointment: () => void;
  onOpenVideoConsult: () => void;
  onOpenAdminPanel?: () => void;
  onOpenConsultancy?: () => void;
  activeSection: string;
}

export const Header: React.FC<HeaderProps> = ({ 
  onBookAppointment, 
  onOpenVideoConsult, 
  onOpenAdminPanel,
  onOpenConsultancy,
  activeSection 
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 40);
    };
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const navLinks = [
    { name: 'Home', href: '#home' },
    { name: 'Specialties', href: '#services' },
    { name: 'Doctors', href: '#specialists' },
    { name: 'Why BSM', href: '#about' },
    { name: 'Patient Hub', href: '#patient-hub' },
    { name: 'Contact', href: '#contact' },
  ];

  const handleNavClick = (href: string) => {
    setMobileMenuOpen(false);
    const element = document.querySelector(href);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <header 
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        scrolled 
          ? 'bg-white shadow-md border-b border-[#E3EAF2]' 
          : 'bg-[#0A1A32]/95 backdrop-blur-md shadow-lg border-b border-white/10'
      }`}
    >
      {/* Top Utility Bar (Apollo Hospitals Style) */}
      <div 
        className={`hidden lg:block text-xs py-2 px-6 transition-colors duration-300 border-b ${
          scrolled 
            ? 'bg-[#F5F8FC] border-[#E3EAF2] text-[#243247] font-medium' 
            : 'bg-[#061224] border-white/10 text-white font-medium'
        }`}
      >
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-6">
            <div className="flex items-center gap-1.5">
              <MapPin className={`w-3.5 h-3.5 ${scrolled ? 'text-[#25865B]' : 'text-emerald-400'}`} />
              <span>Suraji's Paradise, 76 Jamnapuri, Murlipura Scheme, Jaipur (Raj.)</span>
            </div>
            <div className="flex items-center gap-1.5">
              <Clock className={`w-3.5 h-3.5 ${scrolled ? 'text-[#3978B8]' : 'text-blue-300'}`} />
              <span>Mon – Sat: 9:00 AM – 7:00 PM · Sun: 9:00 AM – 1:00 PM</span>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <span className="text-[11px] font-semibold text-emerald-400 bg-emerald-950/40 px-2 py-0.5 rounded border border-emerald-400/30">
              ● Online Teleconsultations Live
            </span>
            <span className="text-gray-300">|</span>
            <a 
              href={`tel:${HOSPITAL_INFO.contacts.primaryPhoneRaw}`}
              className={`flex items-center gap-1 font-semibold transition-colors ${
                scrolled 
                  ? 'text-[#234A83] hover:text-[#25865B]' 
                  : 'text-white hover:text-emerald-300'
              }`}
            >
              <Phone className={`w-3.5 h-3.5 ${scrolled ? 'text-[#25865B]' : 'text-emerald-400'}`} />
              <span>Helpline: +91 99826 55007 , 0141-4364977</span>
            </a>
          </div>
        </div>
      </div>

      {/* Main Navigation Bar */}
      <div className={`transition-all duration-300 ${scrolled ? 'border-b border-[#EEF2F6]' : 'border-b border-white/10'}`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between gap-4">
          
          {/* Left: BSM Hospital Logo */}
          <a 
            href="#home" 
            className="focus:outline-none focus-visible:ring-2 focus-visible:ring-[#25865B] rounded-xl shrink-0 transition-transform active:scale-[0.98]"
            aria-label="BSM Neuro Rehab Home"
          >
            <div className={`transition-all duration-300 rounded-xl flex items-center ${
              scrolled 
                ? 'p-1 bg-transparent' 
                : 'bg-white/95 backdrop-blur-md px-2 py-1 shadow-sm border border-white/70 hover:bg-white'
            }`}>
              <Logo size="sm" />
            </div>
          </a>

          {/* Desktop Navigation Links */}
          <nav className="hidden lg:flex items-center gap-3.5 xl:gap-5 2xl:gap-6 mx-auto">
            {navLinks.map((link) => {
              const isActive = activeSection === link.href.substring(1);
              return (
                <button
                  key={link.name}
                  onClick={() => handleNavClick(link.href)}
                  className={`relative py-2 px-1 text-xs xl:text-sm font-bold transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#25865B] rounded whitespace-nowrap cursor-pointer ${
                    scrolled
                      ? isActive 
                        ? 'text-[#25865B] font-extrabold' 
                        : 'text-[#193967] hover:text-[#25865B]'
                      : isActive
                        ? 'text-emerald-400 font-extrabold'
                        : 'text-white hover:text-emerald-300 drop-shadow-sm'
                  }`}
                >
                  {link.name}
                  {isActive && (
                    <span className={`absolute bottom-0 left-0 right-0 h-0.5 rounded-full ${
                      scrolled ? 'bg-[#25865B]' : 'bg-emerald-400 shadow-xs'
                    }`} />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Desktop Right Cluster: Action Buttons + Mamatva Logo (Hidden on mobile) */}
          <div className="hidden sm:flex items-center gap-2 xl:gap-2.5 shrink-0">
            {/* WhatsApp */}
            <a
              href={HOSPITAL_INFO.contacts.whatsappLink}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-1.5 px-2.5 py-2 rounded-xl text-xs font-bold text-emerald-800 bg-emerald-50 hover:bg-emerald-100 border border-emerald-300 transition-colors shadow-xs"
              title="Chat on WhatsApp (+91 99826 55007)"
            >
              <MessageCircle className="w-4 h-4 text-emerald-600 shrink-0" />
              <span className="hidden 2xl:inline">WhatsApp</span>
            </a>

            {/* Video Consult */}
            <button
              onClick={onOpenVideoConsult}
              className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold text-white bg-teal-600 hover:bg-teal-700 shadow-sm border border-teal-500/30 transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-400 active:scale-95 cursor-pointer"
              title="Consult Doctors Online via Google Meet"
            >
              <Video className="w-3.5 h-3.5 text-teal-200 shrink-0" />
              <span className="whitespace-nowrap">Video Consult</span>
            </button>

            {/* Google Maps Location */}
            <a
              href="https://www.google.com/maps/place/BSM+Neuro+Rehab/@26.976335,75.7631687,17z/data=!3m1!4b1!4m6!3m5!1s0x396db36492a9fc21:0x8226791fa020c91b!8m2!3d26.976335!4d75.7631687!16s%2Fg%2F11h03fq30b?hl=en-IN&entry=ttu"
              target="_blank"
              rel="noopener noreferrer"
              className={`inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold transition-all duration-200 shadow-md focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 active:scale-95 cursor-pointer ${
                scrolled
                  ? 'text-white bg-[#0C7A54] hover:bg-[#095e40] focus-visible:ring-[#0C7A54] shadow-emerald-900/20'
                  : 'text-white bg-[#0C7A54] hover:bg-[#095e40] border border-emerald-300/40 shadow-emerald-950/40 focus-visible:ring-emerald-400'
              }`}
              title="Locate BSM Neuro Rehab on Google Maps"
            >
              <MapPin className="w-3.5 h-3.5 text-emerald-200 shrink-0" />
              <span className="whitespace-nowrap">Location</span>
            </a>

            {/* Mirror Right: Mamatva Logo */}
            <a
              href="#about"
              className="hidden lg:flex items-center focus:outline-none focus-visible:ring-2 focus-visible:ring-[#6D28D9] rounded-xl shrink-0 transition-transform active:scale-[0.98] ml-1"
              aria-label="Mamatva Child Development Centre"
              title="Mamatva Child Development Centre - Paediatric & Autism Care"
            >
              <div className={`transition-all duration-300 rounded-xl flex items-center ${
                scrolled
                  ? 'p-1 bg-transparent'
                  : 'bg-white/95 backdrop-blur-md px-2 py-1 shadow-sm border border-white/70 hover:bg-white'
              }`}>
                <MamatvaLogo size="sm" showSubtitle={true} />
              </div>
            </a>
          </div>

          {/* Clean Mobile Right End: ONLY the Hamburger Menu Button (No overflowing buttons) */}
          <div className="flex sm:hidden items-center shrink-0">
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className={`p-2.5 rounded-xl border transition-all focus:outline-none active:scale-95 shadow-xs ${
                scrolled 
                  ? 'bg-white text-[#193967] border-[#DCE6F2] hover:bg-[#F5F8FC]' 
                  : 'bg-[#0E1E38]/90 text-white border-white/20 hover:bg-[#0E1E38]'
              }`}
              aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            >
              {mobileMenuOpen ? (
                <X className="w-6 h-6 text-rose-400" />
              ) : (
                <Menu className="w-6 h-6 text-emerald-400" />
              )}
            </button>
          </div>

          {/* Tablet Hamburger Button (Between sm and lg) */}
          <div className="hidden sm:flex lg:hidden items-center shrink-0">
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className={`p-2 rounded-xl border transition-all focus:outline-none active:scale-95 shadow-xs ${
                scrolled 
                  ? 'bg-white text-[#193967] border-[#DCE6F2] hover:bg-[#F5F8FC]' 
                  : 'bg-[#0E1E38]/90 text-white border-white/20 hover:bg-[#0E1E38]'
              }`}
              aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            >
              {mobileMenuOpen ? (
                <X className="w-5 h-5 text-rose-400" />
              ) : (
                <Menu className="w-5 h-5 text-emerald-400" />
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden bg-white text-[#243247] border-b border-[#E3EAF2] shadow-xl animate-in slide-in-from-top duration-200">
          <div className="px-4 pt-3 pb-6 space-y-2">
            {navLinks.map((link) => (
              <button
                key={link.name}
                onClick={() => handleNavClick(link.href)}
                className="w-full flex items-center justify-between py-2.5 px-3 text-left text-sm font-semibold text-[#243247] hover:bg-[#F5F8FC] hover:text-[#193967] rounded-md transition-colors"
              >
                <span>{link.name}</span>
                <ChevronRight className="w-4 h-4 text-[#586981]" />
              </button>
            ))}

            {/* Mobile Mamatva Partner Badge */}
            <div className="pt-2 pb-1 flex items-center justify-center border-t border-[#EEF2F6]">
              <a
                href="#about"
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center gap-2 p-2 rounded-xl bg-purple-50/80 border border-purple-200"
              >
                <img
                  src="/Mamatva Logo.jpeg"
                  alt="Mamatva Child Development Centre"
                  className="w-7 h-7 rounded-lg object-cover"
                />
                <div className="text-left leading-tight">
                  <span className="text-xs font-bold text-[#6D28D9] block">Mamatva Child Development Centre</span>
                  <span className="text-[10px] text-[#586981]">Associated Paediatric & Autism Wing</span>
                </div>
              </a>
            </div>

            <div className="pt-2 flex flex-col gap-2.5">
              {/* Video Consult action */}
              <button
                onClick={() => {
                  setMobileMenuOpen(false);
                  onOpenVideoConsult();
                }}
                className="w-full flex items-center justify-center gap-2 py-3 px-4 rounded-xl text-sm font-bold text-white bg-teal-600 hover:bg-teal-700 transition-colors shadow-sm"
              >
                <Video className="w-4 h-4 text-teal-200" />
                <span>Consult Doctor Online (Video Consult)</span>
              </button>

              {/* Google Maps Location */}
              <a
                href="https://www.google.com/maps/place/BSM+Neuro+Rehab/@26.976335,75.7631687,17z/data=!3m1!4b1!4m6!3m5!1s0x396db36492a9fc21:0x8226791fa020c91b!8m2!3d26.976335!4d75.7631687!16s%2Fg%2F11h03fq30b?hl=en-IN&entry=ttu"
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => setMobileMenuOpen(false)}
                className="w-full flex items-center justify-center gap-2 py-3 px-4 rounded-xl text-sm font-bold text-white bg-[#193967] hover:bg-[#122846] transition-colors"
              >
                <MapPin className="w-4 h-4 text-emerald-300" />
                <span>Google Maps Location</span>
              </a>

              {/* WhatsApp direct */}
              <a
                href={HOSPITAL_INFO.contacts.whatsappLink}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl text-xs font-bold text-emerald-800 bg-emerald-100 hover:bg-emerald-200 transition-colors"
              >
                <MessageCircle className="w-4 h-4 text-emerald-600" />
                <span>WhatsApp Desk: +91 99826 55007</span>
              </a>
            </div>
          </div>
        </div>
      )}
    </header>
  );
};

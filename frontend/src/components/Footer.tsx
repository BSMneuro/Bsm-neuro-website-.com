import React, { useState } from 'react';
import { Logo } from './Logo';
import { Phone, Mail, MapPin, ArrowUp, MessageCircle, ExternalLink, Lock, Instagram, Shield, Code2, Users, X, Heart } from 'lucide-react';
import { HOSPITAL_INFO } from '../data/content';

interface FooterProps {
  onOpenAdminPanel?: () => void;
  onNavigateLegal?: (type: 'privacy-policy' | 'terms-and-conditions') => void;
}

export const Footer: React.FC<FooterProps> = ({ onOpenAdminPanel, onNavigateLegal }) => {
  const [clickCount, setClickCount] = useState(0);
  const [showAdminTrigger, setShowAdminTrigger] = useState(false);
  const [showDevModal, setShowDevModal] = useState(false);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Secret activation: clicking 5 times on the copyright symbol or footer badge reveals the admin access button
  const handleSecretClick = () => {
    const nextCount = clickCount + 1;
    setClickCount(nextCount);
    if (nextCount >= 5) {
      setShowAdminTrigger(true);
      setClickCount(0);
    }
  };

  return (
    <footer className="bg-[#1A3763] text-white pt-16 pb-12 border-t-4 border-[#25865B]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

        {/* 4-Column Footer Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 pb-12 border-b border-white/10">
          
          {/* Col 1: Brand Info (5 cols) */}
          <div className="lg:col-span-5 space-y-4">
            <div className="bg-white p-3 rounded-xl inline-block shadow-sm">
              <Logo size="md" />
            </div>
            <p className="text-xs text-white/85 leading-relaxed max-w-sm mt-3">
              <strong>BSM Neuro Rehab</strong> (BSM Physiotherapy & Rehabilitation Centre / Mamatva Child Development Centre), founded in 2006 under the Bhagwan Sahay Memorial Trust. Premier rehabilitation center in Jaipur, Rajasthan.
            </p>
            <div className="pt-2 text-xs text-white/80 space-y-2">
              <div className="flex items-start gap-2">
                <MapPin className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                <a
                  href="https://www.google.com/maps/place/BSM+Neuro+Rehab/@26.976335,75.7631687,17z/data=!3m1!4b1!4m6!3m5!1s0x396db36492a9fc21:0x8226791fa020c91b!8m2!3d26.976335!4d75.7631687!16s%2Fg%2F11h03fq30b?hl=en-IN&entry=ttu"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:underline hover:text-white"
                >
                  Suraji's Paradise, 76 Jamnapuri, Murlipura Scheme, Jaipur (Raj.) 302039
                </a>
              </div>
              <div className="flex items-center gap-2">
                <Phone className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>+91 99826 55007 · 0141-4364977</span>
              </div>
              <div className="flex items-center gap-2">
                <MessageCircle className="w-4 h-4 text-emerald-400 shrink-0" />
                <a href={HOSPITAL_INFO.contacts.whatsappLink} target="_blank" rel="noopener noreferrer" className="hover:underline">
                  WhatsApp Support: +91 99826 55007
                </a>
              </div>
              <div className="flex items-center gap-2">
                <Mail className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>bsmneuro@gmail.com</span>
              </div>
              <div className="flex items-center gap-2.5 pt-1">
                <span className="text-white/60 text-xs">Instagram:</span>
                <a
                  href="https://www.instagram.com/bsm_neuro?dmpr=YjJldnhubzg1bzBv"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-xs text-pink-300 hover:text-white transition-colors"
                >
                  <Instagram className="w-3.5 h-3.5" />
                  <span>@bsm_neuro</span>
                </a>
                <span className="text-white/30">·</span>
                <a
                  href="https://www.instagram.com/mamatva_bsm?avpt=ZmdzYXR1MWFibjB2"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-xs text-pink-300 hover:text-white transition-colors"
                >
                  <Instagram className="w-3.5 h-3.5" />
                  <span>@mamatva_bsm</span>
                </a>
              </div>
            </div>
          </div>

          {/* Col 2: Clinical Programs (3 cols) */}
          <div className="lg:col-span-3 space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-emerald-300">
              Specialized Departments
            </h4>
            <ul className="space-y-2 text-xs text-white/80">
              <li><a href="#services" className="hover:text-white transition-colors">Neuro Rehabilitation & Paralysis</a></li>
              <li><a href="#services" className="hover:text-white transition-colors">Mamatva Child Development Centre</a></li>
              <li><a href="#services" className="hover:text-white transition-colors">Cerebral Palsy & Autism Care</a></li>
              <li><a href="#services" className="hover:text-white transition-colors">Sports & Orthopedic Physiotherapy</a></li>
              <li><a href="#services" className="hover:text-white transition-colors">Sciatica & Slip Disc Relief (CDN)</a></li>
              <li><a href="#services" className="hover:text-white transition-colors">Speech, Dysphagia & ADL Therapy</a></li>
            </ul>
          </div>

          {/* Col 3: Navigation & Official Domains (2 cols) */}
          <div className="lg:col-span-2 space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-emerald-300">
              Quick Links
            </h4>
            <ul className="space-y-2 text-xs text-white/80">
              <li><a href="#home" className="hover:text-white transition-colors">Home</a></li>
              <li><a href="#about" className="hover:text-white transition-colors">About BSM Hospital</a></li>
              <li><a href="#specialists" className="hover:text-white transition-colors">Doctors & Faculty</a></li>
              <li><a href="#journey" className="hover:text-white transition-colors">Treatment Pathway</a></li>
              <li><a href="#resources" className="hover:text-white transition-colors">Patient FAQs</a></li>
              <li><a href="#contact" className="hover:text-white transition-colors">Book Consultation</a></li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigateLegal ? onNavigateLegal('privacy-policy') : (window.location.href = '/privacypolicy')}
                  className="hover:text-white transition-colors cursor-pointer text-left text-xs text-white/80"
                >
                  Privacy Policy
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigateLegal ? onNavigateLegal('terms-and-conditions') : (window.location.href = '/termsandconditions')}
                  className="hover:text-white transition-colors cursor-pointer text-left text-xs text-white/80"
                >
                  Terms of Service
                </button>
              </li>
            </ul>
            <div className="pt-2 text-[11px] text-white/60 space-y-1">
              <p className="font-semibold text-white/80">Official Portals:</p>
              <a href="https://bsmneurorehab.com" target="_blank" rel="noopener noreferrer" className="flex items-center gap-1 hover:text-white">
                <span>bsmneurorehab.com</span>
                <ExternalLink className="w-3 h-3" />
              </a>
              <a href="https://bsmneurorehab.in" target="_blank" rel="noopener noreferrer" className="flex items-center gap-1 hover:text-white">
                <span>bsmneurorehab.in</span>
                <ExternalLink className="w-3 h-3" />
              </a>
            </div>
          </div>

          {/* Col 4: Facility Hours & Scroll to Top (2 cols) */}
          <div className="lg:col-span-2 space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-emerald-300">
              Centre Timings
            </h4>
            <div className="text-xs text-white/80 space-y-1 leading-relaxed">
              <p><strong>Mon – Sat:</strong><br />9:00 AM – 7:00 PM</p>
              <p><strong>Sunday:</strong><br />9:00 AM – 1:00 PM</p>
              
            </div>
            <button
              onClick={scrollToTop}
              className="mt-3 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-white/10 hover:bg-white/20 text-xs text-white transition-colors"
            >
              <ArrowUp className="w-3.5 h-3.5 text-emerald-300" />
              <span>Back to Top</span>
            </button>
          </div>

        </div>

        {/* Bottom Strip */}
        <div className="pt-8 flex flex-col md:flex-row items-center justify-between text-xs text-white/60 gap-4">
          <p className="flex items-center gap-1 select-none">
            {/* Discreet secret trigger: clicking 5 times reveals the admin gateway */}
            <span 
              onClick={handleSecretClick} 
              className="cursor-default select-none hover:text-white/80 transition-colors"
              title=""
            >
              ©
            </span>{' '}
            {new Date().getFullYear()} BSM Neuro Rehab (BSM Physiotherapy & Rehabilitation Centre). All rights reserved.
            {showAdminTrigger && onOpenAdminPanel && (
              <button
                onClick={onOpenAdminPanel}
                className="ml-2 inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-semibold bg-amber-500/20 text-amber-300 border border-amber-500/30 hover:bg-amber-500/30 transition-all cursor-pointer animate-fadeIn"
                title="Admin Gateway"
              >
                <Lock className="w-2.5 h-2.5 text-amber-400" />
                <span>Admin Gateway</span>
              </button>
            )}
          </p>
          
          {/* Elegant Social Pill Links in Bottom Bar */}
          <div className="flex items-center gap-3">
            <span className="text-[11px] text-white/50 uppercase tracking-wider font-semibold">Follow:</span>
            <a
              href="https://www.instagram.com/bsm_neuro?dmpr=YjJldnhubzg1bzBv"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 hover:bg-gradient-to-r hover:from-purple-600 hover:via-pink-600 hover:to-orange-500 text-white/90 hover:text-white transition-all duration-200 text-xs font-medium border border-white/10"
              title="BSM Neuro Rehab on Instagram"
            >
              <Instagram className="w-3.5 h-3.5 text-pink-400 group-hover:text-white" />
              <span>@bsm_neuro</span>
            </a>
            <a
              href="https://www.instagram.com/mamatva_bsm?avpt=ZmdzYXR1MWFibjB2"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 hover:bg-gradient-to-r hover:from-purple-600 hover:via-pink-600 hover:to-orange-500 text-white/90 hover:text-white transition-all duration-200 text-xs font-medium border border-white/10"
              title="Mamatva Child Development on Instagram"
            >
              <Instagram className="w-3.5 h-3.5 text-pink-400 group-hover:text-white" />
              <span>@mamatva_bsm</span>
            </a>
          </div>

          <div className="flex flex-wrap items-center gap-3 text-white/60">
            <button
              type="button"
              onClick={() => onNavigateLegal ? onNavigateLegal('privacy-policy') : (window.location.href = '/privacypolicy')}
              className="hover:text-white hover:underline transition-colors cursor-pointer"
            >
              Privacy Policy
            </button>
            <span>•</span>
            <button
              type="button"
              onClick={() => onNavigateLegal ? onNavigateLegal('terms-and-conditions') : (window.location.href = '/termsandconditions')}
              className="hover:text-white hover:underline transition-colors cursor-pointer"
            >
              Terms of Service
            </button>
            <span>•</span>
            <span>Jaipur, Rajasthan, India</span>
          </div>
        </div>

        {/* Developer Mark: SACH (Siddharth, Abhyuday, Chitra, Hardik) */}
        <div className="mt-6 pt-4 border-t border-white/5 flex flex-col sm:flex-row items-center justify-between gap-3 text-[11px] text-white/40">
          <div className="flex items-center gap-2">
            <span>Crafted & engineered with</span>
            <span className="text-rose-400">❤</span>
            <span>by</span>
            <button
              type="button"
              onClick={() => setShowDevModal(true)}
              className="group inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-gradient-to-r from-emerald-500/15 via-teal-500/15 to-cyan-500/15 hover:from-emerald-500/30 hover:via-teal-500/30 hover:to-cyan-500/30 border border-emerald-400/30 hover:border-emerald-300 text-emerald-300 hover:text-white transition-all font-mono font-bold tracking-widest text-xs cursor-pointer shadow-sm hover:shadow-emerald-500/25 active:scale-95"
              title="Click to view developers (SACH)"
            >
              <Code2 className="w-3.5 h-3.5 text-emerald-400 group-hover:rotate-12 transition-transform" />
              <span>SACH</span>
            </button>
          </div>
          <div>
            <button
              type="button"
              onClick={() => setShowDevModal(true)}
              className="inline-flex items-center gap-1.5 text-white/45 hover:text-emerald-300 transition-colors cursor-pointer hover:underline text-xs"
            >
              <Users className="w-3.5 h-3.5 text-emerald-400/70" />
              <span>Meet the Developers</span>
            </button>
          </div>
        </div>

      </div>

      {/* Developer Details Modal */}
      {showDevModal && (
        <div 
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-md animate-fadeIn"
          onClick={() => setShowDevModal(false)}
        >
          <div 
            className="relative w-full max-w-md bg-gradient-to-b from-[#132A4D] via-[#0E203B] to-[#091527] border border-emerald-500/30 rounded-2xl p-6 shadow-2xl text-white overflow-hidden animate-scaleUp"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Ambient aesthetic glow */}
            <div className="absolute -top-14 -right-14 w-36 h-36 bg-emerald-500/20 rounded-full blur-2xl pointer-events-none" />
            <div className="absolute -bottom-14 -left-14 w-36 h-36 bg-cyan-500/20 rounded-full blur-2xl pointer-events-none" />

            {/* Modal Header */}
            <div className="flex items-start justify-between pb-4 border-b border-white/10 relative z-10">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-emerald-400 to-teal-600 flex items-center justify-center font-mono font-black text-lg text-white shadow-lg shadow-emerald-500/30 border border-emerald-300/40">
                  SACH
                </div>
                <div>
                  <h3 className="font-bold text-base text-white flex items-center gap-1.5">
                    Engineering Team
                  </h3>
                  <p className="text-xs text-emerald-400 font-mono font-semibold tracking-wider">
                    Team SACH
                  </p>
                </div>
              </div>
              <button 
                type="button"
                onClick={() => setShowDevModal(false)}
                className="text-white/60 hover:text-white p-1.5 rounded-lg hover:bg-white/10 transition-colors cursor-pointer"
                title="Close"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Developers List */}
            <div className="my-5 space-y-2.5 relative z-10">
              <p className="text-[11px] font-semibold text-white/50 uppercase tracking-wider">Developers</p>
              
              {[
                { name: 'Siddharth Kumar', role: 'Full-Stack Developer & Architecture', letter: 'S' },
                { name: 'Abhyuday Jain', role: 'Full-Stack Developer & Features', letter: 'A' },
                { name: 'Chitra Saini', role: 'Frontend & UI/UX Developer', letter: 'C' },
                { name: 'Hardik Mathur', role: 'Backend & Systems Integration', letter: 'H' },
              ].map((dev) => (
                <div 
                  key={dev.name} 
                  className="flex items-center justify-between p-3 rounded-xl bg-white/5 hover:bg-white/10 border border-white/5 hover:border-emerald-500/30 transition-all"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-emerald-500/30 to-teal-500/20 text-emerald-300 border border-emerald-400/30 flex items-center justify-center font-bold text-sm font-mono shadow-sm">
                      {dev.letter}
                    </div>
                    <div>
                      <p className="font-semibold text-sm text-white/95">{dev.name}</p>
                      <p className="text-[11px] text-white/55">{dev.role}</p>
                    </div>
                  </div>
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-300 border border-emerald-500/20">
                    Dev
                  </span>
                </div>
              ))}
            </div>

            {/* Contact Information */}
            <div className="pt-4 border-t border-white/10 space-y-2.5 relative z-10">
              <div className="flex items-center justify-between">
                <p className="text-[11px] font-semibold text-white/50 uppercase tracking-wider">Direct Contact</p>
                <span className="text-xs font-mono font-bold text-emerald-400">9142017698</span>
              </div>
              <div className="flex flex-col sm:flex-row gap-2">
                <a
                  href="tel:9142017698"
                  className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-semibold text-xs transition-all shadow-md shadow-emerald-700/30 cursor-pointer active:scale-98"
                >
                  <Phone className="w-3.5 h-3.5" />
                  <span>Call: 9142017698</span>
                </a>
                <a
                  href="https://wa.me/919142017698"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-white font-semibold text-xs transition-all cursor-pointer active:scale-98"
                >
                  <MessageCircle className="w-3.5 h-3.5 text-emerald-400" />
                  <span>WhatsApp Chat</span>
                </a>
              </div>
            </div>

            {/* Footer Tagline */}
            <p className="mt-4 text-center text-[11px] text-white/40 relative z-10 flex items-center justify-center gap-1">
              <span>Engineered with excellence for BSM Neuro Rehab</span>
            </p>
          </div>
        </div>
      )}
    </footer>
  );
};

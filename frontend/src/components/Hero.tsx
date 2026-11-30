import React from 'react';
import { Calendar, ArrowRight, Video, MessageCircle, MapPin, Award } from 'lucide-react';
import { HOSPITAL_INFO } from '../data/content';

interface HeroProps {
  onBookAppointment: () => void;
  onOpenVideoConsult: () => void;
  onExploreServices: () => void;
}

const HERO_IMAGE_PATH = '/src/assets/images/bsm_hero_rehab_1792760492626.jpg';

export const Hero: React.FC<HeroProps> = ({ 
  onBookAppointment, 
  onOpenVideoConsult, 
  onExploreServices 
}) => {
  return (
    <section 
      id="home" 
      className="relative w-full overflow-hidden bg-[#0C1A30]"
      aria-label="BSM Neuro Rehab Hero"
    >
      {/* 1. Background Image Layer with Professional Hospital Overlay */}
      <div className="absolute inset-0 w-full h-full overflow-hidden z-0 pointer-events-none select-none bg-[#0C1A30]">
        <img
          src={HERO_IMAGE_PATH}
          alt="BSM Neuro Rehab Hospital Rehabilitation Center"
          className="w-full h-full object-cover object-[center_35%]"
        />
        {/* Dark contrast gradient overlays for clear legibility */}
        <div className="absolute inset-0 bg-gradient-to-r from-[#0C1A30]/95 via-[#0C1A30]/75 to-[#0C1A30]/35" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0C1A30]/95 via-transparent to-[#0C1A30]/40" />
      </div>

      {/* 2. Main Hero Content & Apollo Action Cards */}
      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-32 sm:pt-36 lg:pt-40 pb-16 lg:pb-20">
        
        {/* Top Hero Headline Block */}
        <div className="max-w-4xl space-y-4 mb-10 sm:mb-12">
          
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-emerald-950/80 border border-emerald-400/50 text-xs sm:text-sm font-bold uppercase tracking-wider text-emerald-300 backdrop-blur-md shadow-sm">
            <Award className="w-4 h-4 text-emerald-400" />
            <span>EST. 2006 · 20+ YEARS OF REHABILITATION EXCELLENCE</span>
          </div>

          <h1 className="text-3xl sm:text-5xl lg:text-6xl font-extrabold text-white tracking-tight leading-[1.12]">
            Every Step Forward{' '}
            <span className="text-emerald-400 block sm:inline">Matters.</span>
          </h1>

          <p className="text-lg sm:text-2xl font-bold text-white/95 tracking-tight leading-snug">
            Empowering Recovery. Inspiring Independence.
          </p>

          <p className="text-sm sm:text-base lg:text-lg text-white/85 leading-relaxed max-w-3xl">
            Specialised Neuro, Paediatric &amp; Orthopaedic Rehabilitation to restore movement, improve function, and enhance quality of life.
          </p>

          <div className="flex items-center gap-2 text-xs sm:text-sm text-white/80 pt-2">
            <MapPin className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>Jaipur (Rajasthan)</span>
          </div>
        </div>

        {/* 3. APOLLO HOSPITALS SIGNATURE QUICK ACTION CARDS */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          
          {/* Action 1: Google Maps Directions */}
          <a
            href="https://www.google.com/maps/place/BSM+Neuro+Rehab/@26.976335,75.7631687,17z/data=!3m1!4b1!4m6!3m5!1s0x396db36492a9fc21:0x8226791fa020c91b!8m2!3d26.976335!4d75.7631687!16s%2Fg%2F11h03fq30b?hl=en-IN&entry=ttu"
            target="_blank"
            rel="noopener noreferrer"
            className="group p-5 rounded-2xl bg-white text-left shadow-lg hover:shadow-xl transition-all duration-200 border-2 border-transparent hover:border-[#193967] flex flex-col justify-between"
          >
            <div>
              <div className="w-12 h-12 rounded-xl bg-[#EBF3FA] text-[#193967] flex items-center justify-center mb-3 group-hover:scale-105 transition-transform">
                <MapPin className="w-6 h-6 text-[#25865B]" />
              </div>
              <h3 className="text-base font-bold text-[#193967] group-hover:text-[#25865B] transition-colors">
                Google Maps Location
              </h3>
              <p className="text-xs text-[#586981] mt-1 leading-normal">
                Visit our center in Murlipura Scheme, Jaipur. Get live driving directions and GPS routes.
              </p>
            </div>
            <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs font-bold text-[#193967]">
              <span>Get Directions</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </div>
          </a>

          {/* Action 2: Online Teleconsultation */}
          <button
            onClick={onOpenVideoConsult}
            className="group p-5 rounded-2xl bg-[#0A2540] text-left shadow-lg hover:shadow-xl transition-all duration-200 border-2 border-transparent hover:border-emerald-400 flex flex-col justify-between"
          >
            <div>
              <div className="flex items-center justify-between mb-3">
                <div className="w-12 h-12 rounded-xl bg-white/10 text-emerald-300 flex items-center justify-center group-hover:scale-105 transition-transform">
                  <Video className="w-6 h-6" />
                </div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-300 bg-emerald-950/60 px-2.5 py-1 rounded-full border border-emerald-400/30">
                  Live OPD
                </span>
              </div>
              <h3 className="text-base font-bold text-white group-hover:text-emerald-300 transition-colors">
                Consult Doctor Online
              </h3>
              <p className="text-xs text-slate-300 mt-1 leading-normal">
                Instant video consult via permanent Google Meet link. Pay safely with Razorpay.
              </p>
            </div>
            <div className="mt-4 pt-3 border-t border-white/10 flex items-center justify-between text-xs font-bold text-emerald-300">
              <span>Google Meet · Fixed ₹1000</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </div>
          </button>

          {/* Action 3: Mamatva Child Development Wing */}
          <a
            href="#services"
            className="group p-5 rounded-2xl bg-white text-left shadow-lg hover:shadow-xl transition-all duration-200 border-2 border-transparent hover:border-[#25865B] flex flex-col justify-between"
          >
            <div>
              <div className="w-12 h-12 rounded-xl bg-[#EAF5EF] text-[#25865B] flex items-center justify-center mb-3 group-hover:scale-105 transition-transform">
                <span className="text-xl">✨</span>
              </div>
              <h3 className="text-base font-bold text-[#193967] group-hover:text-[#25865B] transition-colors">
                Mamatva Child Developmental Centre
              </h3>
              <p className="text-xs text-[#586981] mt-1 leading-normal">
                OPD consultation are available with expert physiotherapists.
              </p>
            </div>
            <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs font-bold text-[#25865B]">
              <span>Pediatric Wing</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </div>
          </a>

          {/* Action 4: WhatsApp Desk */}
          <a
            href={HOSPITAL_INFO.contacts.whatsappLink}
            target="_blank"
            rel="noopener noreferrer"
            className="group p-5 rounded-2xl bg-[#0F8A5F] text-left shadow-lg hover:shadow-xl transition-all duration-200 border-2 border-transparent hover:border-white/30 flex flex-col justify-between"
          >
            <div>
              <div className="w-12 h-12 rounded-xl bg-white/20 text-white flex items-center justify-center mb-3 group-hover:scale-105 transition-transform">
                <MessageCircle className="w-6 h-6" />
              </div>
              <h3 className="text-base font-bold text-white">
                WhatsApp Desk
              </h3>
              <p className="text-xs text-emerald-100 mt-1 leading-normal">
                Connect instantly with reception for report reviews, package estimates &amp; guidance.
              </p>
            </div>
            <div className="mt-4 pt-3 border-t border-emerald-500/60 flex items-center justify-between text-xs font-bold text-white">
              <span>+91 99826 55007</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </div>
          </a>

        </div>

        {/* 4. Key Stats Bar */}
        <div className="p-4 rounded-xl bg-black/40 backdrop-blur-md border border-white/10 grid grid-cols-2 md:grid-cols-4 gap-4 text-white text-center">
          <div className="p-2">
            <span className="text-2xl lg:text-3xl font-extrabold text-emerald-400 block">20+</span>
            <span className="text-xs text-white/80 font-medium">Years Clinical Excellence</span>
          </div>
          <div className="p-2 border-l border-white/10">
            <span className="text-2xl lg:text-3xl font-extrabold text-white block">15,000+</span>
            <span className="text-xs text-white/80 font-medium">Recovered Patients</span>
          </div>
          <div className="p-2 border-l border-white/10">
            <span className="text-2xl lg:text-3xl font-extrabold text-emerald-400 block">15+</span>
            <span className="text-xs text-white/80 font-medium">Therapy Modalities</span>
          </div>
          <div className="p-2 border-l border-white/10">
            <span className="text-2xl lg:text-3xl font-extrabold text-white block">4.9 ★</span>
            <span className="text-xs text-white/80 font-medium">Patient Satisfaction</span>
          </div>
        </div>

      </div>
    </section>
  );
};

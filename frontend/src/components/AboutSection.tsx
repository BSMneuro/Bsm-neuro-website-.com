import React, { useRef, useEffect } from 'react';
import { UserCheck, Stethoscope, HeartPulse, CheckCircle2, Award, Building2, Sparkles } from 'lucide-react';
import { HOSPITAL_INFO } from '../data/content';

const PRIMARY_VIDEO_SOURCE = '/videos/hero_patient_rehab.mp4';
const FALLBACK_VIDEO_SOURCE = '/videos/IMG_2673.MP4';

export const AboutSection: React.FC = () => {
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    video.muted = true;
    video.defaultMuted = true;
    video.playsInline = true;
    video.setAttribute('playsinline', '');
    video.setAttribute('webkit-playsinline', '');
    video.setAttribute('muted', '');
    video.play().catch(() => {});

    const onFirstInteraction = () => {
      video.play().catch(() => {});
      window.removeEventListener('click', onFirstInteraction);
      window.removeEventListener('touchstart', onFirstInteraction);
      window.removeEventListener('scroll', onFirstInteraction);
    };
    window.addEventListener('click', onFirstInteraction, { once: true });
    window.addEventListener('touchstart', onFirstInteraction, { once: true });
    window.addEventListener('scroll', onFirstInteraction, { once: true });

    return () => {
      window.removeEventListener('click', onFirstInteraction);
      window.removeEventListener('touchstart', onFirstInteraction);
      window.removeEventListener('scroll', onFirstInteraction);
    };
  }, []);
  return (
    <section id="about" className="py-20 bg-white border-b border-[#E3EAF2]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
          
          {/* Left Column: Authentic Healthcare Portrait Video & Stats Framing */}
          <div className="lg:col-span-5 relative order-2 lg:order-1 flex flex-col justify-between">
            <div className="relative flex-1 flex flex-col rounded-3xl overflow-hidden border border-[#D5E2F0] shadow-lg bg-[#0C1A30]">
              {/* Portrait video container filling the vertical height */}
              <div className="relative flex-1 min-h-[460px] sm:min-h-[520px] lg:min-h-[580px] w-full overflow-hidden bg-black">
                <video
                  ref={videoRef}
                  src={PRIMARY_VIDEO_SOURCE}
                  autoPlay
                  muted
                  loop
                  playsInline
                  preload="auto"
                  className="w-full h-full object-cover object-center"
                >
                  <source src={PRIMARY_VIDEO_SOURCE} type="video/mp4" />
                  <source src={FALLBACK_VIDEO_SOURCE} type="video/mp4" />
                </video>

                {/* Subtle top/bottom gradient overlay for professional depth */}
                <div className="absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-black/40 to-transparent pointer-events-none" />
                <div className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[#0C1A30] via-[#0C1A30]/60 to-transparent pointer-events-none" />

                {/* Live Clinic Badge */}
                <div className="absolute top-4 left-4 z-10 flex items-center gap-2 px-3 py-1.5 rounded-full bg-black/60 backdrop-blur-md border border-white/20 text-white text-xs font-semibold">
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                  <span>BSM Neuro Rehab Centre</span>
                </div>
              </div>

              {/* Bottom Info bar */}
              <div className="p-4 bg-[#F5F8FC] border-t border-[#E2ECF6] shrink-0">
                <div className="flex items-center justify-between text-xs text-[#586981]">
                  <span className="font-bold text-[#234A83]">Patient Rehabilitation & Recovery</span>
                  <span className="font-medium text-[#25865B]">Murlipura, Jaipur</span>
                </div>
              </div>
            </div>

            {/* Real Stats Badge Overlay */}
            <div className="mt-4 p-3 sm:p-4 rounded-2xl bg-[#F5F8FC] border border-[#D5E2F0] grid grid-cols-3 gap-2 text-center shadow-sm shrink-0">
              <div className="p-2 sm:p-2.5 bg-white rounded-xl border border-[#E2ECF6] shadow-2xs">
                <span className="text-xl sm:text-2xl font-black text-[#234A83] block">20+</span>
                <span className="text-[10px] sm:text-xs text-[#586981] uppercase font-bold tracking-wider">Years Exp.</span>
              </div>
              <div className="p-2 sm:p-2.5 bg-white rounded-xl border border-[#E2ECF6] shadow-2xs">
                <span className="text-xl sm:text-2xl font-black text-[#25865B] block">15k+</span>
                <span className="text-[10px] sm:text-xs text-[#586981] uppercase font-bold tracking-wider">Patients</span>
              </div>
              <div className="p-2 sm:p-2.5 bg-white rounded-xl border border-[#E2ECF6] shadow-2xs">
                <span className="text-xl sm:text-2xl font-black text-[#3978B8] block">10+</span>
                <span className="text-[10px] sm:text-xs text-[#586981] uppercase font-bold tracking-wider">Specialists</span>
              </div>
            </div>

            {/* Subtle background organic accent */}
            <div className="absolute -top-4 -left-4 w-28 h-28 rounded-full bg-[#EAF5EF] -z-10" />
            <div className="absolute -bottom-6 -right-6 w-32 h-32 rounded-full border border-[#3978B8]/20 -z-10" />
          </div>

          {/* Right Column: Mission, Real Foundation & The 3 Core Pillars */}
          <div className="lg:col-span-7 space-y-6 order-1 lg:order-2">
            
            <div className="flex items-center gap-2 text-xs font-semibold tracking-wider uppercase text-[#25865B]">
              <span className="w-2 h-2 rounded-full bg-[#25865B]" />
              <span>About BSM Neuro Rehab</span>
            </div>

            <h2 className="text-3xl sm:text-4xl font-extrabold text-[#234A83] tracking-tight leading-tight">
              20+ Years of Specialized Neuro-Rehabilitation in Jaipur
            </h2>

            <p className="text-base sm:text-lg text-[#243247]/90 leading-relaxed">
              Established in 2006, <strong>BSM Neuro Rehab &amp; Mamatva Child Development Center</strong> brings 20+ years of excellence in neurological and pediatric rehabilitation.
            </p>

            <p className="text-sm sm:text-base text-[#586981] leading-relaxed">
              Under the expert leadership of <strong>Dr. Vikas Saini</strong>, we have provided rehabilitation care to <strong>15000+ patients</strong> using advanced equipment and evidence-based therapies.
            </p>

            <p className="text-sm sm:text-base text-[#586981] leading-relaxed">
              Our Director, <strong>Mrs. Anita Saini</strong>, leads patient advocacy, compassionate care, and efficient rehabilitation management.
            </p>

            <p className="text-sm sm:text-base text-[#586981] leading-relaxed">
              We specialize in neurorehabilitation, pediatric therapy, and personalized rehabilitation programs to improve mobility, independence, and quality of life.
            </p>

            <p className="text-sm sm:text-base text-[#586981] leading-relaxed">
              With positive patient reviews and dedicated specialists, we also offer online physiotherapy consultations and telerehabilitation, bringing expert care closer to your home.
            </p>

            {/* Three Real Clinical Pillars */}
            <div className="mt-8 space-y-4 pt-2">
              
              {/* Pillar 1: Advanced Technology & Patient-Centered Care */}
              <div className="flex items-start gap-4 p-4 rounded-xl bg-[#F5F8FC] border border-[#E2ECF6] transition-colors hover:border-[#3978B8]/30">
                <div className="w-10 h-10 rounded-lg bg-[#EBF3FA] flex items-center justify-center text-[#234A83] shrink-0 mt-0.5">
                  <Stethoscope className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-[#234A83]">1. Advanced Technology & Patient-Centered Care</h3>
                  <p className="text-xs sm:text-sm text-[#586981] mt-1 leading-normal">
                    We use advanced rehabilitation equipment and modern therapy techniques to improve mobility, strength, and independence. We also guide caregivers throughout recovery and offer free transportation within a 10 km radius.
                  </p>
                </div>
              </div>

              {/* Pillar 2: Evidence-Based Rehabilitation Practices */}
              <div className="flex items-start gap-4 p-4 rounded-xl bg-[#F5F8FC] border border-[#E2ECF6] transition-colors hover:border-[#25865B]/30">
                <div className="w-10 h-10 rounded-lg bg-[#EAF5EF] flex items-center justify-center text-[#25865B] shrink-0 mt-0.5">
                  <Sparkles className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-[#234A83]">2. Evidence-Based Rehabilitation Practices</h3>
                  <p className="text-xs sm:text-sm text-[#586981] mt-1 leading-normal">
                    Our rehabilitation programs follow evidence-based practices and personalized treatment plans to ensure safe, effective, and goal-oriented patient care.
                  </p>
                </div>
              </div>

              {/* Pillar 3: Continuous Clinical Training & Excellence */}
              <div className="flex items-start gap-4 p-4 rounded-xl bg-[#F5F8FC] border border-[#E2ECF6] transition-colors hover:border-[#3978B8]/30">
                <div className="w-10 h-10 rounded-lg bg-[#EBF3FA] flex items-center justify-center text-[#3978B8] shrink-0 mt-0.5">
                  <HeartPulse className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-[#234A83]">
                    3. Continuous Clinical Training & Excellence
                  </h3>
                  <p className="text-xs sm:text-sm text-[#586981] mt-1 leading-normal">
                    Our clinicians regularly participate in advanced workshops, clinical training programs, and national and international conferences to stay updated with the latest rehabilitation techniques.
                  </p>
                </div>
              </div>

            </div>



          </div>

        </div>

      </div>
    </section>
  );
};

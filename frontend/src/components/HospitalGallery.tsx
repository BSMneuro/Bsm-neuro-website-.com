import React, { useState } from 'react';
import { 
  Camera, 
  MapPin, 
  Sparkles, 
  Search, 
  CheckCircle2, 
  ChevronDown, 
  ChevronUp, 
  Globe, 
  Upload, 
  Award, 
  Layers,
  ArrowRight
} from 'lucide-react';

interface HospitalGalleryProps {
  onBookAppointment: () => void;
  onOpenVideoConsult: () => void;
}

export const HospitalGallery: React.FC<HospitalGalleryProps> = ({
  onBookAppointment,
  onOpenVideoConsult
}) => {
  const [showSeoGuide, setShowSeoGuide] = useState(false);

  const galleryItems = [
    {
      id: 'gait-suite',
      title: 'Overhead Suspension Gait Suite',
      facility: 'Neuro-Rehabilitation Pavilion',
      description: 'Advanced body-weight supported harness system enabling stroke and spinal trauma patients to safely relearn independent reciprocal gait.',
      image: '/src/assets/images/bsm_hero_rehab_1792760492626.jpg',
      tag: 'Gait Re-Education',
      spot: 'Hero Banner & Gait Rehab Suite',
      altRecommendation: 'BSM Neuro Rehab Hospital Jaipur Overhead Suspension Gait Training Suite for Stroke and Paralysis Patients'
    },
    {
      id: 'mamatva-gym',
      title: 'Mamatva Sensory Integration Gym',
      facility: 'Pediatric & Autism Wing',
      description: 'Custom multi-sensory therapy gym with vestibular swings, sensory tunnels, and motor coordination equipment for Cerebral Palsy & ASD children.',
      image: '/src/assets/images/bsm_about_care_1792760494162.jpg',
      tag: 'Child Development',
      spot: 'Mamatva Pediatric Wing',
      altRecommendation: 'Mamatva Child Development Centre Jaipur Multi-Sensory Integration Play Gym for Autism and Cerebral Palsy'
    },
    {
      id: 'consultation-suite',
      title: 'Neurological Consultation Suite',
      facility: 'Chief Consultant Wing',
      description: 'Private clinical evaluation room for comprehensive neurological motor mapping, reflex testing, and family recovery roadmap design.',
      image: '/src/assets/images/bsm_specialist_dr1_1792760494546.jpg',
      tag: 'Dr. Vikash Saini (MPT Neuro)',
      spot: 'Chief Neurologist OPD Desk',
      altRecommendation: 'Dr. Vikash Saini Senior Neuro-Physiotherapist Conducting Neurological Assessment at BSM Hospital Jaipur'
    },
    {
      id: 'ortho-spine',
      title: 'Sports & Musculoskeletal Rehab Suite',
      facility: 'Spine & Sports Wing',
      description: 'Non-surgical spinal decompression, manual joint mobilization, and Certified Dry Needling for chronic sciatica, slip disc, and athlete recovery.',
      image: '/src/assets/images/bsm_specialist_dr2_1792760494807.jpg',
      tag: 'Sports & Spine',
      spot: 'Spine Decompression Suite',
      altRecommendation: 'Certified Dry Needling and Spine Decompression Suite for Sciatica and Slip Disc at BSM Jaipur'
    }
  ];

  return (
    <section className="py-16 bg-white border-b border-[#E3EAF2] overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 mb-8">
          <div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 text-[#0C7A54] border border-[#0C7A54]/30 text-xs font-bold uppercase tracking-wider mb-2">
              <Camera className="w-3.5 h-3.5 text-[#0C7A54]" />
              <span>Scenic Clinical Facilities & Technology</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[#0A2540] tracking-tight">
              A Picturesque View of Our Hospital & Wings
            </h2>
            <p className="mt-1 text-xs sm:text-sm text-[#586981] max-w-2xl">
              Experience the healing environment at Suraji's Paradise, 76 Jamnapuri, Murlipura Scheme, Jaipur. Engineered for tranquil patient recovery and maximum clinical efficacy.
            </p>
          </div>

          {/* Interactive Google SEO Blueprint Button */}
          <button
            onClick={() => setShowSeoGuide(!showSeoGuide)}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold text-[#0A2540] bg-[#F8FAFC] hover:bg-[#EBF3FA] border border-[#D5E2F0] transition-colors self-start lg:self-auto shadow-xs"
          >
            <Search className="w-4 h-4 text-[#0C7A54]" />
            <span>{showSeoGuide ? 'Hide Image SEO Blueprint' : 'View Image SEO & Google Reach Guide'}</span>
            {showSeoGuide ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </button>
        </div>

        {/* Picturesque Visual Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {galleryItems.map((item) => (
            <div
              key={item.id}
              className="group rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0] overflow-hidden shadow-sm hover:shadow-md hover:border-[#0A2540] transition-all duration-300 flex flex-col justify-between"
            >
              <div>
                {/* Image Frame with Scenic Frosted Glass Overlay */}
                <div className="relative aspect-4/3 w-full overflow-hidden bg-slate-900">
                  <img
                    src={item.image}
                    alt={item.altRecommendation}
                    className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500 opacity-90"
                    referrerPolicy="no-referrer"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-black/20" />

                  {/* Top Location Tag */}
                  <div className="absolute top-2.5 left-2.5 bg-black/50 backdrop-blur-md px-2 py-0.5 rounded-md text-[10px] font-bold text-white flex items-center gap-1 border border-white/20">
                    <MapPin className="w-3 h-3 text-emerald-400" />
                    <span>Murlipura, Jaipur</span>
                  </div>

                  {/* Bottom Category Badge */}
                  <div className="absolute bottom-2.5 left-2.5 right-2.5 flex items-center justify-between text-white">
                    <span className="text-[11px] font-bold drop-shadow-sm truncate">
                      {item.facility}
                    </span>
                    <span className="text-[10px] bg-emerald-500/90 text-slate-950 font-bold px-1.5 py-0.5 rounded shrink-0">
                      {item.tag}
                    </span>
                  </div>
                </div>

                {/* Content */}
                <div className="p-4 space-y-1.5">
                  <h3 className="text-sm font-bold text-[#0A2540] group-hover:text-[#0C7A54] transition-colors">
                    {item.title}
                  </h3>
                  <p className="text-xs text-[#586981] leading-relaxed line-clamp-2">
                    {item.description}
                  </p>
                </div>
              </div>

              {/* Recommended Image Spot Badge */}
              <div className="p-4 pt-0">
                <div className="p-2 rounded-lg bg-white border border-[#E2E8F0] text-[10px] text-[#586981] flex items-center justify-between">
                  <span>Target Spot: <strong>{item.spot}</strong></span>
                  <span className="text-emerald-700 font-bold">1200×800 WebP</span>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* EXPANDABLE GOOGLE SEO & MAXIMUM REACH MASTER GUIDE */}
        {showSeoGuide && (
          <div className="mt-8 p-6 sm:p-8 rounded-2xl bg-[#0A2540] text-white shadow-xl border border-white/10 animate-in fade-in duration-300">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center border border-emerald-400/30">
                <Globe className="w-5 h-5" />
              </div>
              <div>
                <span className="text-xs font-bold text-emerald-400 uppercase tracking-wider">
                  BSM Hospital Search Optimization Blueprint
                </span>
                <h3 className="text-lg sm:text-xl font-bold text-white">
                  How To Achieve Maximum Reach & Top 3 Google Local Rank
                </h3>
              </div>
            </div>

            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed max-w-3xl mb-6">
              To rank #1 in Jaipur for search terms like <em>"Best Neuro Rehab Hospital in Jaipur"</em>, <em>"Paralysis Treatment Murlipura"</em>, and <em>"Autism Child Therapy Centre"</em>, follow these 4 technical image directives:
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
              
              {/* Step 1 */}
              <div className="p-4 rounded-xl bg-white/10 border border-white/15 space-y-2">
                <div className="flex items-center gap-2 text-emerald-300 font-bold">
                  <span className="w-5 h-5 rounded-full bg-emerald-500/30 flex items-center justify-center text-[11px]">1</span>
                  <span>Keyword File Naming</span>
                </div>
                <p className="text-slate-300 leading-relaxed">
                  Never upload generic camera names (e.g., <code>IMG_9821.jpg</code>). Name files with target keyword + location:
                  <code className="block mt-1 p-1 bg-black/40 rounded text-emerald-300 text-[10px]">
                    bsm-neuro-rehab-hospital-jaipur-stroke-paralysis.webp
                  </code>
                </p>
              </div>

              {/* Step 2 */}
              <div className="p-4 rounded-xl bg-white/10 border border-white/15 space-y-2">
                <div className="flex items-center gap-2 text-emerald-300 font-bold">
                  <span className="w-5 h-5 rounded-full bg-emerald-500/30 flex items-center justify-center text-[11px]">2</span>
                  <span>EXIF GPS Geo-Tagging</span>
                </div>
                <p className="text-slate-300 leading-relaxed">
                  Embed exact coordinates into the photo EXIF data before uploading to signal geographic proximity:
                  <span className="block mt-1 font-mono text-[10px] text-emerald-300">
                    Lat: 26.9634° N, Long: 75.7684° E (Murlipura Scheme, Jaipur 302039)
                  </span>
                </p>
              </div>

              {/* Step 3 */}
              <div className="p-4 rounded-xl bg-white/10 border border-white/15 space-y-2">
                <div className="flex items-center gap-2 text-emerald-300 font-bold">
                  <span className="w-5 h-5 rounded-full bg-emerald-500/30 flex items-center justify-center text-[11px]">3</span>
                  <span>WebP Format & Dimensions</span>
                </div>
                <p className="text-slate-300 leading-relaxed">
                  Use modern WebP format under 200KB per image. Recommended sizes:
                  <span className="block mt-1 text-[10px] text-slate-200">
                    • Hero Visual: 1920×1080px (16:9)<br />
                    • Doctor Cards: 800×800px (1:1)<br />
                    • Treatment Suites: 1200×800px (3:2)
                  </span>
                </p>
              </div>

              {/* Step 4 */}
              <div className="p-4 rounded-xl bg-white/10 border border-white/15 space-y-2">
                <div className="flex items-center gap-2 text-emerald-300 font-bold">
                  <span className="w-5 h-5 rounded-full bg-emerald-500/30 flex items-center justify-center text-[11px]">4</span>
                  <span>Google Business Profile Sync</span>
                </div>
                <p className="text-slate-300 leading-relaxed">
                  Upload the identical photos to your verified <strong>Google Business Profile</strong> (BSM Neuro Rehab Hospital). Google's algorithm correlates image similarity to award the Local 3-Pack badge.
                </p>
              </div>

            </div>

            <div className="mt-6 pt-4 border-t border-white/15 flex flex-wrap items-center justify-between gap-4 text-xs">
              <span className="text-slate-300">
                Pre-configured with Schema.org <code>Hospital</code> & <code>MedicalSpecialty</code> JSON-LD metadata for Googlebot.
              </span>
              <button
                onClick={() => setShowSeoGuide(false)}
                className="px-4 py-2 rounded-lg bg-emerald-500 text-slate-950 font-bold hover:bg-emerald-400 transition-colors"
              >
                Close Directives Guide
              </button>
            </div>
          </div>
        )}

      </div>
    </section>
  );
};


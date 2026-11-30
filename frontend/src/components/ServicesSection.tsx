import React, { useState, useEffect } from 'react';
import { SERVICES_DATA } from '../data/content';
import { ServiceItem } from '../types';
import { 
  Activity, 
  Brain, 
  HandMetal, 
  MessageSquare, 
  Sparkles, 
  HeartHandshake, 
  ArrowRight, 
  Check, 
  X, 
  Calendar, 
  Clock, 
  Info,
  Video,
  ChevronRight
} from 'lucide-react';

interface ServicesSectionProps {
  onSelectServiceForBooking: (serviceId: string) => void;
  onOpenVideoConsult: () => void;
}

interface ServiceCardImageProps {
  images?: string[];
  title: string;
  duration: string;
  icon: React.ReactNode;
}

const ServiceCardImage: React.FC<ServiceCardImageProps> = ({ images, title, duration, icon }) => {
  const [currentIndex, setCurrentIndex] = useState(0);

  useEffect(() => {
    if (!images || images.length <= 1) return;
    const interval = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % images.length);
    }, 3200);
    return () => clearInterval(interval);
  }, [images]);

  if (!images || images.length === 0) {
    return (
      <div className="flex items-center justify-between mb-3">
        <div className="w-10 h-10 rounded-xl bg-white group-hover:bg-[#EBF3FA] transition-colors flex items-center justify-center shadow-xs border border-[#E2ECF6]">
          {icon}
        </div>
        <div className="flex items-center gap-1 text-[11px] font-semibold text-[#586981] bg-white px-2 py-0.5 rounded-full border border-[#DCE6F2]">
          <Clock className="w-3 h-3 text-[#25865B]" />
          <span>{duration}</span>
        </div>
      </div>
    );
  }

  return (
    <div className="relative w-full h-44 sm:h-48 rounded-xl overflow-hidden mb-3.5 bg-slate-100 shadow-xs border border-[#E2ECF6]/80 group/img">
      {/* Slides with smooth crossfade animation */}
      {images.map((src, idx) => (
        <img
          key={src}
          src={src}
          alt={`${title} - visual ${idx + 1}`}
          loading="lazy"
          className={`absolute inset-0 w-full h-full object-cover object-center transition-all duration-1000 ease-in-out group-hover:scale-105 ${
            idx === currentIndex ? 'opacity-100 scale-100 z-0' : 'opacity-0 scale-102 pointer-events-none'
          }`}
        />
      ))}

      {/* Gentle dark gradient for badge contrast */}
      <div className="absolute inset-x-0 top-0 h-14 bg-gradient-to-b from-black/45 via-black/15 to-transparent pointer-events-none z-10" />
      <div className="absolute inset-x-0 bottom-0 h-10 bg-gradient-to-t from-black/50 via-black/20 to-transparent pointer-events-none z-10" />

      {/* Floating Category Icon (top-left) */}
      <div className="absolute top-2.5 left-2.5 w-8 h-8 rounded-lg bg-white/95 backdrop-blur-md flex items-center justify-center shadow-md border border-white/60 text-[#193967] z-20 transition-transform group-hover:scale-105">
        {icon}
      </div>

      {/* Floating Duration Badge (top-right) */}
      <div className="absolute top-2.5 right-2.5 flex items-center gap-1 text-[11px] font-bold text-[#193967] bg-white/95 backdrop-blur-md px-2.5 py-0.5 rounded-full shadow-md border border-white/60 z-20">
        <Clock className="w-3 h-3 text-[#25865B]" />
        <span>{duration}</span>
      </div>

      {/* Multiple Images Indicator (dots at bottom center) */}
      {images.length > 1 && (
        <div className="absolute bottom-2 left-1/2 -translate-x-1/2 flex items-center gap-1.5 z-20 px-2 py-0.5 rounded-full bg-black/40 backdrop-blur-xs">
          {images.map((_, idx) => (
            <button
              key={idx}
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setCurrentIndex(idx);
              }}
              className={`h-1.5 rounded-full transition-all duration-300 ${
                idx === currentIndex ? 'w-4 bg-white shadow-xs' : 'w-1.5 bg-white/60 hover:bg-white'
              }`}
              aria-label={`View photo ${idx + 1}`}
            />
          ))}
        </div>
      )}

      {/* Multiple Images Counter Badge (bottom-right) */}
      {images.length > 1 && (
        <div className="absolute bottom-2 right-2 text-[10px] font-bold text-white/95 bg-black/50 backdrop-blur-xs px-2 py-0.5 rounded-md z-20 pointer-events-none">
          {currentIndex + 1}/{images.length}
        </div>
      )}
    </div>
  );
};

export const ServicesSection: React.FC<ServicesSectionProps> = ({ 
  onSelectServiceForBooking,
  onOpenVideoConsult
}) => {
  const [activeCategory, setActiveCategory] = useState<string>('all');
  const [selectedService, setSelectedService] = useState<ServiceItem | null>(null);

  const getServiceIcon = (iconName: string) => {
    switch (iconName) {
      case 'Brain':
        return <Brain className="w-5 h-5 text-[#193967]" />;
      case 'Activity':
        return <Activity className="w-5 h-5 text-[#25865B]" />;
      case 'HandMetal':
        return <HandMetal className="w-5 h-5 text-[#3978B8]" />;
      case 'MessageSquare':
        return <MessageSquare className="w-5 h-5 text-[#193967]" />;
      case 'Sparkles':
        return <Sparkles className="w-5 h-5 text-[#25865B]" />;
      case 'HeartHandshake':
        return <HeartHandshake className="w-5 h-5 text-[#3978B8]" />;
      default:
        return <Activity className="w-5 h-5 text-[#193967]" />;
    }
  };




  const filteredServices = SERVICES_DATA.filter((svc) => {
    if (activeCategory === 'all') return true;
    return svc.category === activeCategory;
  });

  return (
    <section id="services" className="py-16 bg-white border-b border-[#E3EAF2]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Header (Apollo Style) */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
          <div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[#193967] tracking-tight">
              Specialized Care Departments
            </h2>
          </div>

          {/* Category Filter Buttons */}
          <div className="flex flex-wrap gap-1.5 shrink-0">
            {[
              { id: 'all', label: 'All Specialties' },
              { id: 'neuro', label: 'Neuro & Paralysis' },
              { id: 'therapy', label: 'Spine & Sports' },
              { id: 'developmental', label: 'Pediatrics' },
            ].map((cat) => (
              <button
                key={cat.id}
                onClick={() => setActiveCategory(cat.id)}
                className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-all ${
                  activeCategory === cat.id
                    ? 'bg-[#193967] text-white shadow-xs'
                    : 'bg-[#F5F8FC] text-[#243247] hover:bg-[#EBF3FA] border border-[#D5E2F0]'
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>
        </div>

        {/* Services Cards Grid (Apollo Style with Interactive Image Animation) */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredServices.map((service) => (
            <div
              key={service.id}
              className="group bg-[#F5F8FC] hover:bg-white rounded-2xl border border-[#DCE6F2] hover:border-[#193967] p-4 sm:p-5 flex flex-col justify-between transition-all duration-200 hover:shadow-md relative overflow-hidden"
            >
              <div>
                {/* Visual Image Showcase / Animated Slideshow */}
                <ServiceCardImage 
                  images={service.images} 
                  title={service.title} 
                  duration={service.sessionDuration} 
                  icon={getServiceIcon(service.iconName)} 
                />

                {/* Service Title */}
                <h3 className="text-base font-bold text-[#193967] group-hover:text-[#25865B] transition-colors line-clamp-1">
                  {service.title}
                </h3>

                {/* Short Description (2 lines) & Read More */}
                <p className="mt-2 text-xs text-[#586981] leading-relaxed line-clamp-2">
                  {service.shortDescription}
                </p>
                <button
                  type="button"
                  onClick={() => setSelectedService(service)}
                  className="mt-1.5 inline-flex items-center gap-0.5 text-[11px] font-bold text-[#193967] hover:text-[#25865B] transition-colors cursor-pointer"
                >
                  <span>Read More</span>
                  <ChevronRight className="w-3 h-3" />
                </button>
              </div>

              {/* Action Buttons: Video Consult & Book Visit */}
              <div className="mt-5 pt-3 border-t border-[#EAEFF5] flex items-center justify-end gap-1.5">
                  <button
                    onClick={onOpenVideoConsult}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-bold text-teal-800 bg-teal-50 hover:bg-teal-100 border border-teal-200 transition-colors"
                    title="Video Consult"
                  >
                    <Video className="w-3 h-3 text-teal-600" />
                    <span>Video</span>
                  </button>

                  <button
                    onClick={() => onSelectServiceForBooking(service.id)}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-bold text-white bg-[#193967] hover:bg-[#122846] transition-colors shadow-xs"
                  >
                    <span>Book Visit</span>
                    <ArrowRight className="w-3 h-3" />
                  </button>
              </div>
            </div>
          ))}
        </div>

      </div>

      {/* Clinical Details Modal */}
      {selectedService && (
        <div 
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in"
          onClick={() => setSelectedService(null)}
        >
          <div 
            className="bg-white rounded-2xl max-w-xl w-full max-h-[90vh] overflow-y-auto border border-[#C8D9EA] shadow-xl p-6 relative"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={() => setSelectedService(null)}
              className="absolute top-4 right-4 p-2 rounded-lg text-[#586981] hover:bg-[#F5F8FC]"
            >
              <X className="w-5 h-5" />
            </button>

            {selectedService.images && selectedService.images.length > 0 && (
              <div className="relative w-full h-48 sm:h-56 rounded-xl overflow-hidden mb-4 bg-slate-100 border border-[#DCE6F2]">
                <img
                  src={selectedService.images[0]}
                  alt={selectedService.title}
                  className="w-full h-full object-cover object-center"
                />
              </div>
            )}

            <div className="flex items-center gap-3 mb-3">
              <div className="w-10 h-10 rounded-xl bg-[#EAF5EF] flex items-center justify-center">
                {getServiceIcon(selectedService.iconName)}
              </div>
              <div>
                <span className="text-[10px] font-bold text-[#25865B] uppercase tracking-wider">Department</span>
                <h3 className="text-xl font-bold text-[#193967]">{selectedService.title}</h3>
              </div>
            </div>

            <div className="mt-3">
              <h4 className="text-xs font-bold text-[#193967] uppercase tracking-wider mb-1.5">About This Clinical Specialty:</h4>
              <p className="text-xs sm:text-sm text-[#243247] leading-relaxed">
                {selectedService.fullDescription}
              </p>
            </div>



            <div className="mt-4">
              <h4 className="text-xs font-bold text-[#193967] uppercase tracking-wider mb-2">Conditions Addressed:</h4>
              <div className="flex flex-wrap gap-1.5">
                {selectedService.commonConditions.map((condition, idx) => (
                  <span key={idx} className="text-xs px-2.5 py-1 rounded-md bg-[#F5F8FC] border border-[#DCE6F2] text-[#243247]">
                    {condition}
                  </span>
                ))}
              </div>
            </div>

            <div className="mt-6 pt-4 border-t border-[#EEF2F6] flex flex-wrap items-center justify-end gap-2">
              <button
                onClick={() => {
                  setSelectedService(null);
                  onOpenVideoConsult();
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-bold text-white bg-teal-600 hover:bg-teal-700 transition-colors"
              >
                <Video className="w-3.5 h-3.5" />
                <span>Video Consult Online</span>
              </button>

              <button
                onClick={() => {
                  const id = selectedService.id;
                  setSelectedService(null);
                  onSelectServiceForBooking(id);
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-bold text-white bg-[#193967] hover:bg-[#122846] transition-colors"
              >
                <Calendar className="w-3.5 h-3.5" />
                <span>Book Center Visit</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};

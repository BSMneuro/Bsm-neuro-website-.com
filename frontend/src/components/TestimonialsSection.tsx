import React from 'react';
import { TESTIMONIALS_DATA } from '../data/content';
import { Quote, AlertCircle, Sparkles, MapPin } from 'lucide-react';

export const TestimonialsSection: React.FC = () => {
  return (
    <section className="py-20 bg-white border-b border-[#E3EAF2]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Header */}
        <div className="max-w-3xl mb-12">
          <div className="flex items-center gap-2 text-xs font-semibold tracking-wider uppercase text-[#25865B] mb-2">
            <span className="w-2 h-2 rounded-full bg-[#25865B]" />
            <span>Recovery Stories & Patient Journeys</span>
          </div>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-[#234A83] tracking-tight">
            Patient & Family Experiences at BSM
          </h2>
          <p className="mt-3 text-base sm:text-lg text-[#586981] leading-relaxed">
            Every step forward matters. Over the past 20+ years, more than 15,000 patients and families have trusted BSM Neuro Rehab in Jaipur to regain their mobility, speech, and independence.
          </p>
        </div>

        {/* Testimonials Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-8">
          {TESTIMONIALS_DATA.map((item) => (
            <div
              key={item.id}
              className="bg-[#F5F8FC] rounded-xl border border-[#DCE6F2] p-6 sm:p-7 flex flex-col justify-between relative shadow-xs hover:shadow-md transition-shadow"
            >
              <div>
                <Quote className="w-8 h-8 text-[#3978B8]/30 mb-4" />
                <p className="text-sm text-[#243247] leading-relaxed italic">
                  "{item.quote}"
                </p>
              </div>

              <div className="mt-6 pt-4 border-t border-[#E2ECF6]">
                <div className="flex items-center justify-between mb-1">
                  <span className="font-bold text-sm text-[#234A83]">{item.patientInitial}</span>
                  <span className="text-[11px] text-[#586981]">{item.duration}</span>
                </div>
                <p className="text-xs font-medium text-[#25865B] flex items-center gap-1">
                  <MapPin className="w-3 h-3 shrink-0" />
                  <span>{item.relation}</span>
                </p>
                <p className="text-[11px] text-[#586981] mt-0.5">{item.condition}</p>

                {/* Outcome badge */}
                <div className="mt-3 pt-2.5 border-t border-[#EEF2F6] flex items-center gap-1.5 text-[11px] text-[#234A83]">
                  <Sparkles className="w-3.5 h-3.5 text-[#25865B] shrink-0" />
                  <span className="font-semibold">{item.outcome}</span>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Clinical Disclaimer */}
        <div className="mt-8 p-3.5 rounded-lg bg-[#F5F8FC] border border-[#E2ECF6] flex items-center gap-2.5 text-xs text-[#586981]">
          <AlertCircle className="w-4 h-4 text-[#3978B8] shrink-0" />
          <span>
            <strong>Clinical Note:</strong> Recovery timelines and functional gains depend on underlying neurological conditions, chronicity of diagnosis, age, and adherence to therapeutic protocols.
          </span>
        </div>

      </div>
    </section>
  );
};

import React, { useState } from 'react';
import { TESTIMONIALS_DATA, FAQS_DATA } from '../data/content';
import {
  Route,
  Quote,
  HelpCircle,
  ChevronDown,
  Sparkles,
  CheckCircle2,
} from 'lucide-react';

interface PatientHubSectionProps {
  onBookAppointment: () => void;
  onOpenVideoConsult: () => void;
}

export const PatientHubSection: React.FC<PatientHubSectionProps> = ({
  onBookAppointment,
  onOpenVideoConsult
}) => {
  const [activeTab, setActiveTab] = useState<'stories' | 'pathway' | 'faqs'>('stories');
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);

  const pathwayPoints = [
    'Expert Consultation',
    'Comprehensive Patient Assessment',
    'Personalized Rehabilitation Plan',
    'Advanced Rehabilitation & Recovery'
  ];

  return (
    <section id="patient-hub" className="py-16 bg-[#F5F8FC] border-b border-[#E3EAF2]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-8">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 text-xs font-bold uppercase tracking-wider mb-2">
            <Sparkles className="w-3.5 h-3.5 text-emerald-600" />
            <span>BSM Clinical Insights &amp; Patient Care Hub</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-[#193967] tracking-tight">
            Patient Pathway &amp; Recovery
          </h2>
          <p className="mt-1.5 text-xs sm:text-sm text-[#586981]">
            Explore our step-by-step rehabilitation pathway, verified patient outcomes, and clinical FAQs.
          </p>

          {/* Pill Tabs */}
          <div className="mt-6 flex flex-wrap items-center justify-center gap-2 bg-white p-1.5 rounded-2xl border border-[#DCE6F2] shadow-xs">
            <button
              onClick={() => setActiveTab('stories')}
              className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold transition-all ${activeTab === 'stories'
                ? 'bg-[#193967] text-white shadow-sm'
                : 'text-[#586981] hover:text-[#193967] hover:bg-[#F5F8FC]'
                }`}
            >
              <Quote className="w-3.5 h-3.5" />
              <span>Recovery Milestones</span>
            </button>

            <button
              onClick={() => setActiveTab('pathway')}
              className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold transition-all ${activeTab === 'pathway'
                ? 'bg-[#193967] text-white shadow-sm'
                : 'text-[#586981] hover:text-[#193967] hover:bg-[#F5F8FC]'
                }`}
            >
              <Route className="w-3.5 h-3.5" />
              <span>Patient Pathway</span>
            </button>

            <button
              onClick={() => setActiveTab('faqs')}
              className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold transition-all ${activeTab === 'faqs'
                ? 'bg-[#193967] text-white shadow-sm'
                : 'text-[#586981] hover:text-[#193967] hover:bg-[#F5F8FC]'
                }`}
            >
              <HelpCircle className="w-3.5 h-3.5" />
              <span>First Visit &amp; FAQs</span>
            </button>
          </div>
        </div>

        {/* TAB: PATIENT PATHWAY */}
        {activeTab === 'pathway' && (
          <div className="bg-white rounded-2xl border border-[#DCE6F2] p-6 sm:p-8 shadow-xs animate-in fade-in duration-300">
            <div className="max-w-2xl mx-auto">
              <ul className="space-y-3">
                {pathwayPoints.map((point, idx) => (
                  <li
                    key={idx}
                    className="flex items-center gap-3 p-4 rounded-xl border border-[#DCE6F2] bg-[#F5F8FC] hover:border-[#193967] transition-colors"
                  >
                    <CheckCircle2 className="w-5 h-5 text-[#25865B] shrink-0" />
                    <span className="text-sm sm:text-base font-bold text-[#193967]">
                      {point}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        )}

        {/* TAB: RECOVERY STORIES & MILESTONES */}
        {activeTab === 'stories' && (
          <div className="bg-white rounded-2xl border border-[#DCE6F2] p-6 sm:p-8 shadow-xs animate-in fade-in duration-300">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {TESTIMONIALS_DATA.map((item) => (
                <div
                  key={item.id}
                  className="p-5 rounded-xl bg-[#F5F8FC] border border-[#DCE6F2] flex flex-col justify-between"
                >
                  <div>
                    <Quote className="w-6 h-6 text-[#3978B8]/30 mb-2" />
                    <p className="text-xs text-[#243247] italic leading-relaxed">
                      "{item.quote}"
                    </p>
                  </div>

                  <div className="mt-4 pt-3 border-t border-[#E2ECF6]">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-[#193967]">{item.patientInitial}</span>
                      <span className="text-[10px] text-[#586981]">{item.duration}</span>
                    </div>
                    <p className="text-[11px] font-semibold text-[#25865B]">{item.relation}</p>
                    <p className="text-[10px] text-[#586981] mt-0.5">{item.condition}</p>
                    <div className="mt-2 text-[11px] font-semibold text-[#193967] bg-white p-2 rounded border border-[#E2ECF6] flex items-center gap-1.5">
                      <Sparkles className="w-3.5 h-3.5 text-[#25865B] shrink-0" />
                      <span>{item.outcome}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB: FIRST VISIT & FAQS */}
        {activeTab === 'faqs' && (
          <div className="bg-white rounded-2xl border border-[#DCE6F2] p-6 sm:p-8 shadow-xs animate-in fade-in duration-300">
            <div className="max-w-3xl mx-auto space-y-2.5">
              <h4 className="text-sm font-bold text-[#193967] mb-2 flex items-center gap-2">
                <HelpCircle className="w-4 h-4 text-[#25865B]" />
                <span>Frequently Asked Clinical Questions</span>
              </h4>

              {FAQS_DATA.map((faq, index) => {
                const isOpen = openFaqIndex === index;
                return (
                  <div
                    key={index}
                    className="border border-[#DCE6F2] rounded-xl overflow-hidden"
                  >
                    <button
                      onClick={() => setOpenFaqIndex(isOpen ? null : index)}
                      className="w-full py-3 px-4 text-left flex items-center justify-between gap-3 text-xs font-bold text-[#193967] hover:bg-[#F5F8FC]"
                    >
                      <span>{faq.question}</span>
                      <ChevronDown className={`w-4 h-4 text-[#586981] shrink-0 transition-transform ${isOpen ? 'rotate-180 text-[#25865B]' : ''}`} />
                    </button>
                    {isOpen && (
                      <div className="px-4 pb-3.5 text-xs text-[#586981] leading-relaxed border-t border-[#EEF2F6] pt-2.5 bg-[#F5F8FC]">
                        {faq.answer}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}

      </div>
    </section>
  );
};

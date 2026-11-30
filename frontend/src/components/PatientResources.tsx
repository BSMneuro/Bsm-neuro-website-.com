import React, { useState } from 'react';
import { FAQS_DATA, HOSPITAL_INFO } from '../data/content';
import { ChevronDown, FileText, CheckCircle2, Printer, ShieldCheck, HelpCircle } from 'lucide-react';

export const PatientResources: React.FC = () => {
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);
  const [showChecklistModal, setShowChecklistModal] = useState(false);

  const toggleFaq = (index: number) => {
    setOpenFaqIndex(openFaqIndex === index ? null : index);
  };

  const checklistItems = [
    'Government Photo ID (Aadhaar Card, Voter ID, or Driving License)',
    'Previous hospital discharge summaries (Neurology / Orthopedic / ICU reports)',
    'MRI, CT scan films, X-Rays, and electrodiagnostic (EMG/NCV) reports',
    'List of current prescription medications, dosages, and doctor notes',
    'Current mobility aids (wheelchair, walker, stick, AFO foot splints, or braces)',
    'Comfortable, loose-fitting cotton clothing and supportive shoes for therapy'
  ];

  return (
    <section id="resources" className="py-20 bg-[#F5F8FC] border-b border-[#E3EAF2]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Header */}
        <div className="max-w-3xl mb-12">
          <div className="flex items-center gap-2 text-xs font-semibold tracking-wider uppercase text-[#25865B] mb-2">
            <span className="w-2 h-2 rounded-full bg-[#25865B]" />
            <span>Patient Guidance & Support</span>
          </div>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-[#234A83] tracking-tight">
            Patient Resources & Frequently Asked Questions
          </h2>
          <p className="mt-3 text-base sm:text-lg text-[#586981] leading-relaxed">
            Planning your visit to BSM Neuro Rehab in Jaipur? Review our first-visit intake checklist, insurance & reimbursement notes, and common clinical inquiries.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* Left Column: FAQ Accordion */}
          <div className="lg:col-span-7 space-y-3">
            <h3 className="text-lg font-bold text-[#234A83] mb-4 flex items-center gap-2">
              <HelpCircle className="w-5 h-5 text-[#3978B8]" />
              <span>Frequently Asked Questions</span>
            </h3>

            {FAQS_DATA.map((faq, index) => {
              const isOpen = openFaqIndex === index;
              return (
                <div
                  key={index}
                  className="bg-white rounded-xl border border-[#DCE6F2] overflow-hidden transition-all duration-200"
                >
                  <button
                    onClick={() => toggleFaq(index)}
                    className="w-full py-4 px-5 text-left flex items-center justify-between gap-4 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#234A83]"
                    aria-expanded={isOpen}
                  >
                    <span className="text-sm sm:text-base font-bold text-[#234A83]">
                      {faq.question}
                    </span>
                    <ChevronDown
                      className={`w-5 h-5 text-[#586981] shrink-0 transition-transform duration-200 ${
                        isOpen ? 'rotate-180 text-[#25865B]' : ''
                      }`}
                    />
                  </button>

                  {isOpen && (
                    <div className="px-5 pb-5 text-xs sm:text-sm text-[#586981] leading-relaxed border-t border-[#EEF2F6] pt-3">
                      {faq.answer}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Right Column: Pre-visit Checklist & Preparation Card */}
          <div className="lg:col-span-5 space-y-6">
            <div className="bg-white rounded-2xl border border-[#DCE6F2] p-6 sm:p-7 shadow-xs">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 rounded-xl bg-[#EAF5EF] flex items-center justify-center text-[#25865B]">
                  <FileText className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-[#234A83]">First Visit Preparation</h3>
                  <p className="text-xs text-[#586981]">Intake checklist for patients visiting BSM Jaipur</p>
                </div>
              </div>

              <p className="text-xs text-[#243247]/90 leading-relaxed mb-4">
                To maximize your initial evaluation with Dr. Vikash Saini and team, having your diagnostic history ready allows us to initiate your targeted recovery plan immediately.
              </p>

              <div className="space-y-2 border-t border-[#EEF3F8] pt-3">
                {checklistItems.slice(0, 5).map((item, i) => (
                  <div key={i} className="flex items-start gap-2 text-xs text-[#243247]">
                    <CheckCircle2 className="w-3.5 h-3.5 text-[#25865B] shrink-0 mt-0.5" />
                    <span>{item}</span>
                  </div>
                ))}
              </div>

              <div className="mt-6 pt-4 border-t border-[#EEF3F8] flex items-center gap-3">
                <button
                  onClick={() => setShowChecklistModal(true)}
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg text-xs font-semibold text-[#234A83] bg-[#EBF3FA] hover:bg-[#D8E8F8] transition-colors"
                >
                  <Printer className="w-4 h-4 text-[#3978B8]" />
                  <span>View Full Printable Checklist</span>
                </button>
              </div>
            </div>

            {/* Insurance & Transparency Notice */}
            <div className="bg-white rounded-2xl border border-[#DCE6F2] p-5 flex items-start gap-3.5">
              <div className="p-2 bg-[#EAF5EF] text-[#25865B] rounded-lg shrink-0 mt-0.5">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <div>
                <h4 className="text-xs font-bold text-[#234A83] uppercase tracking-wide">
                  Transparent & Accessible Care
                </h4>
                <p className="text-xs text-[#586981] mt-1 leading-normal">
                  We provide detailed clinical invoices and treatment certificates for medical insurance claims and reimbursement. Our desk provides upfront therapy package details with zero hidden fees.
                </p>
              </div>
            </div>
          </div>

        </div>

      </div>

      {/* Printable Checklist Modal */}
      {showChecklistModal && (
        <div 
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs"
          onClick={() => setShowChecklistModal(false)}
        >
          <div 
            className="bg-white rounded-2xl max-w-lg w-full p-6 sm:p-8 border border-[#DCE6F2] shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-4 border-b border-[#EEF2F6]">
              <div>
                <span className="text-xs font-bold text-[#25865B] uppercase tracking-wider">BSM Neuro Rehab · Jaipur</span>
                <h3 className="text-xl font-bold text-[#234A83]">Patient First Visit Checklist</h3>
              </div>
              <button
                onClick={() => setShowChecklistModal(false)}
                className="text-xs font-semibold px-2 py-1 rounded bg-[#F5F8FC] hover:bg-[#EBF3FA] text-[#586981]"
              >
                Close
              </button>
            </div>

            <p className="text-xs text-[#586981] my-4">
              Please review these items before arriving at BSM Neuro Rehab (Suraji's Paradise, 76 Jamnapuri, Murlipura Scheme, Jaipur):
            </p>

            <ul className="space-y-3">
              {checklistItems.map((item, idx) => (
                <li key={idx} className="flex items-start gap-2.5 text-xs text-[#243247] p-2 bg-[#F5F8FC] rounded-lg">
                  <CheckCircle2 className="w-4 h-4 text-[#25865B] shrink-0 mt-0.5" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>

            <div className="mt-6 pt-4 border-t border-[#EEF2F6] flex justify-end gap-2">
              <button
                onClick={() => window.print()}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold text-white bg-[#234A83] hover:bg-[#193660]"
              >
                <Printer className="w-3.5 h-3.5" />
                <span>Print Checklist</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};

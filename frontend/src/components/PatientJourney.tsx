import React, { useState } from 'react';
import { PATIENT_JOURNEY_STEPS } from '../data/content';
import { CheckCircle2, Clock, Calendar, ArrowRight, ShieldCheck } from 'lucide-react';

interface PatientJourneyProps {
  onStartJourney: () => void;
}

export const PatientJourney: React.FC<PatientJourneyProps> = ({ onStartJourney }) => {
  const [activeStepIndex, setActiveStepIndex] = useState<number>(0);
  const currentStep = PATIENT_JOURNEY_STEPS[activeStepIndex];

  return (
    <section id="journey" className="py-20 bg-white border-b border-[#E3EAF2]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Header */}
        <div className="max-w-3xl mb-14">
          <div className="flex items-center gap-2 text-xs font-semibold tracking-wider uppercase text-[#25865B] mb-2">
            <span className="w-2 h-2 rounded-full bg-[#25865B]" />
            <span>Structured Rehabilitation Pathway</span>
          </div>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-[#234A83] tracking-tight">
            The BSM Patient Journey
          </h2>
          <p className="mt-3 text-base sm:text-lg text-[#586981] leading-relaxed">
            Rehabilitation is an evolving partnership. From your very first appointment to sustained community independence, our clinical pathway is transparent, structured, and goal-oriented.
          </p>
        </div>

        {/* 4-Step Process Bar (Interactive tabs / steps) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-10">
          {PATIENT_JOURNEY_STEPS.map((step, index) => {
            const isSelected = activeStepIndex === index;
            return (
              <button
                key={step.step}
                onClick={() => setActiveStepIndex(index)}
                className={`text-left p-5 rounded-xl border transition-all duration-200 relative ${
                  isSelected
                    ? 'bg-[#F5F8FC] border-[#234A83] shadow-xs'
                    : 'bg-white border-[#DCE6F2] hover:border-[#3978B8]/40'
                }`}
              >
                {/* Active indicator bar */}
                {isSelected && (
                  <div className="absolute top-0 left-0 right-0 h-1 bg-[#234A83] rounded-t-xl" />
                )}

                <div className="flex items-center justify-between mb-2">
                  <span className={`text-xs font-bold ${isSelected ? 'text-[#25865B]' : 'text-[#586981]'}`}>
                    Step {step.step}
                  </span>
                  <div className="flex items-center gap-1 text-[11px] text-[#586981]">
                    <Clock className="w-3 h-3 text-[#3978B8]" />
                    <span>{step.duration}</span>
                  </div>
                </div>

                <h3 className={`text-base font-bold ${isSelected ? 'text-[#234A83]' : 'text-[#243247]'}`}>
                  {step.title}
                </h3>
                <p className="text-xs text-[#586981] mt-1 line-clamp-1">
                  {step.subtitle}
                </p>
              </button>
            );
          })}
        </div>

        {/* Detailed Breakdown Card of Selected Step */}
        <div className="bg-[#F5F8FC] rounded-2xl border border-[#D5E2F0] p-6 sm:p-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            
            <div className="lg:col-span-7 space-y-4">
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold uppercase tracking-wider text-[#25865B] bg-[#EAF5EF] px-2.5 py-1 rounded-md">
                  Step {currentStep.step} of 04
                </span>
                <span className="text-xs text-[#586981]">· Expected Duration: {currentStep.duration}</span>
              </div>

              <h3 className="text-2xl sm:text-3xl font-extrabold text-[#234A83]">
                {currentStep.title}
              </h3>
              <p className="text-sm sm:text-base text-[#243247]/90 leading-relaxed">
                {currentStep.description}
              </p>

              <div className="pt-2">
                <h4 className="text-xs font-bold uppercase tracking-wider text-[#234A83] mb-3">
                  Key Deliverables & What We Assess:
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {currentStep.deliverables.map((item, idx) => (
                    <div key={idx} className="flex items-start gap-2 bg-white p-3 rounded-lg border border-[#E2ECF6] text-xs text-[#243247]">
                      <CheckCircle2 className="w-4 h-4 text-[#25865B] shrink-0 mt-0.5" />
                      <span>{item}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Quick Action Box */}
            <div className="lg:col-span-5 bg-white p-6 sm:p-8 rounded-xl border border-[#DCE6F2] shadow-xs space-y-4">
              <div className="w-10 h-10 rounded-lg bg-[#EAF5EF] flex items-center justify-center text-[#25865B]">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <h4 className="text-base font-bold text-[#234A83]">
                Ready to take Step 01?
              </h4>
              <p className="text-xs text-[#586981] leading-relaxed">
                Start with a dedicated consultation where we review your medical records, listen to your personal recovery goals, and outline a realistic clinical plan.
              </p>
              <div className="pt-2">
                <button
                  onClick={onStartJourney}
                  className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-lg text-xs font-bold text-white bg-[#234A83] hover:bg-[#193660] transition-colors shadow-sm"
                >
                  <Calendar className="w-4 h-4 text-emerald-300" />
                  <span>Schedule Step 01 Consultation</span>
                </button>
              </div>
            </div>

          </div>
        </div>

      </div>
    </section>
  );
};

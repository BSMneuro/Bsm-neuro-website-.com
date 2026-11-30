import React from 'react';
import { HOSPITAL_INFO } from '../data/content';
import {
  MapPin,
  Phone,
  Mail,
  Clock,
  Navigation,
  ExternalLink,
  MessageCircle,
  ShieldCheck,
  CheckCircle2,
  Car,
  Compass
} from 'lucide-react';

const GOOGLE_MAPS_URL = "https://www.google.com/maps/place/BSM+Neuro+Rehab/@26.976335,75.7631687,17z/data=!3m1!4b1!4m6!3m5!1s0x396db36492a9fc21:0x8226791fa020c91b!8m2!3d26.976335!4d75.7631687!16s%2Fg%2F11h03fq30b?hl=en-IN&entry=ttu";

export const AppointmentSection: React.FC = () => {
  return (
    <section id="contact" className="py-20 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

        {/* Section Header */}
        <div className="max-w-3xl mb-12">
          <div className="flex items-center gap-2 text-xs font-semibold tracking-wider uppercase text-[#25865B] mb-2">
            <span className="w-2 h-2 rounded-full bg-[#25865B]" />
            <span>Hospital Location & Direct Directions</span>
          </div>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-[#234A83] tracking-tight">
            Visit BSM Neuro Rehab in Jaipur
          </h2>
          <p className="mt-3 text-base sm:text-lg text-[#586981] leading-relaxed">
            Conveniently located in Murlipura Scheme, Jaipur. Reach our center directly using Google Maps or contact our reception desk for guidance.
          </p>
        </div>

        {/* 2-Column Grid: Large Interactive Map (7 cols) + Hospital Info & Directions (5 cols) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">

          {/* Left: Full Interactive Google Map Container (7 cols) */}
          <div className="lg:col-span-7 bg-[#F5F8FC] rounded-2xl border border-[#D5E2F0] p-4 sm:p-5 shadow-xs flex flex-col justify-between">
            <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
              <div className="flex items-center gap-2">
                <Navigation className="w-5 h-5 text-[#234A83]" />
                <h3 className="text-base font-bold text-[#234A83]">
                 Google Map
                </h3>
              </div>
              <a
                href={GOOGLE_MAPS_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-bold text-white bg-[#234A83] hover:bg-[#193660] transition-colors shadow-xs"
              >
                <Compass className="w-4 h-4 text-emerald-300" />
                <span>Open in Google Maps App</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>

            {/* Embedded Live Map */}
            <div className="w-full h-[400px] sm:h-[480px] rounded-xl overflow-hidden border border-[#D8E4F0] shadow-inner bg-slate-100">
              <iframe
                src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3555.701992027495!2d75.7631687!3d26.976335!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x396db36492a9fc21%3A0x8226791fa020c91b!2sBSM%20Neuro%20Rehab!5e0!3m2!1sen!2sin!4v1795951942162!5m2!1sen!2sin"
                width="100%"
                height="100%"
                style={{ border: 0 }}
                allowFullScreen={true}
                loading="lazy"
                referrerPolicy="strict-origin-when-cross-origin"
                title="BSM Neuro Rehab Google Maps Location"
                className="w-full h-full"
              />
            </div>

            {/* Bottom Map Quick Stats */}
            <div className="mt-4 pt-3 border-t border-[#E2ECF6] flex flex-wrap items-center justify-between text-xs text-[#586981] gap-2">
              <div className="flex items-center gap-1.5">
                <Car className="w-4 h-4 text-[#25865B]" />
                <span>Ample Patient Car & Ambulance Parking</span>
              </div>
              <div className="flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-[#234A83]" />
                <span>Wheelchair Ramp & Stretcher Friendly</span>
              </div>
            </div>
          </div>

          {/* Right: Hospital Contact & Operating Hours Card (5 cols) */}
          <div className="lg:col-span-5 space-y-6 flex flex-col justify-between">

            {/* Address & Helplines Card */}
            <div className="bg-[#F5F8FC] rounded-2xl border border-[#D5E2F0] p-6 space-y-5">
              <h3 className="text-lg font-bold text-[#234A83] border-b border-[#E2ECF6] pb-3">
                Hospital Contact Information
              </h3>

              <div className="space-y-4 text-xs text-[#243247]">

                {/* Physical Address */}
                <div className="flex items-start gap-3">
                  <div className="p-2 rounded-lg bg-[#EAF5EF] text-[#25865B] shrink-0 mt-0.5">
                    <MapPin className="w-4 h-4" />
                  </div>
                  <div>
                    <span className="font-bold text-[#234A83] block text-sm">BSM Neuro Rehab</span>
                    <a
                      href={GOOGLE_MAPS_URL}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[#586981] hover:text-[#234A83] hover:underline block mt-0.5 leading-relaxed"
                    >
                      Suraji's Paradise, 76, Jamnapuri,<br />
                      Murlipura Scheme, Near Rose Public School,<br />
                      Jaipur, Rajasthan 302039, India
                    </a>
                  </div>
                </div>

                {/* Calling Helpline */}
                <div className="flex items-start gap-3">
                  <div className="p-2 rounded-lg bg-[#EBF3FA] text-[#3978B8] shrink-0 mt-0.5">
                    <Phone className="w-4 h-4" />
                  </div>
                  <div>
                    <span className="font-bold text-[#234A83] block">Phone Helplines</span>
                    <a href={`tel:${HOSPITAL_INFO.contacts.primaryPhoneRaw}`} className="text-[#234A83] hover:underline font-semibold block mt-0.5">
                      +91 99826 55007
                    </a>
                    <a href={`tel:${HOSPITAL_INFO.contacts.secondaryPhoneRaw}`} className="text-[#234A83] hover:underline font-semibold block">
                      0141-4364977 (Landline)
                    </a>
                  </div>
                </div>

                {/* WhatsApp Chat Direct */}
                <div className="flex items-start gap-3">
                  <div className="p-2 rounded-lg bg-emerald-100 text-emerald-800 shrink-0 mt-0.5">
                    <MessageCircle className="w-4 h-4" />
                  </div>
                  <div>
                    <span className="font-bold text-[#234A83] block">Direct WhatsApp Chat</span>
                    <a
                      href={HOSPITAL_INFO.contacts.whatsappLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-emerald-700 hover:underline font-bold block mt-0.5"
                    >
                      +91 99826 55007 (Chat Directly ➔)
                    </a>
                  </div>
                </div>

                {/* Email Address */}
                <div className="flex items-start gap-3">
                  <div className="p-2 rounded-lg bg-[#EAF5EF] text-[#25865B] shrink-0 mt-0.5">
                    <Mail className="w-4 h-4" />
                  </div>
                  <div>
                    <span className="font-bold text-[#234A83] block">Email Inquiries</span>
                    <a href={`mailto:${HOSPITAL_INFO.contacts.primaryEmail}`} className="text-[#25865B] hover:underline block mt-0.5">
                      {HOSPITAL_INFO.contacts.primaryEmail}
                    </a>
                  </div>
                </div>

              </div>
            </div>

            {/* Working Hours Card */}
            <div className="bg-[#F5F8FC] rounded-2xl border border-[#D5E2F0] p-6 space-y-3">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#234A83]">
                <Clock className="w-4 h-4 text-[#25865B]" />
                <span>Centre Visiting Hours</span>
              </div>

              <div className="space-y-2.5 text-xs pt-1">
                <div className="flex items-center justify-between py-1.5 border-b border-[#E2ECF6]">
                  <span className="font-medium text-[#243247]">Monday – Saturday</span>
                  <span className="text-[#234A83] font-bold">{HOSPITAL_INFO.timings.monSat}</span>
                </div>
                <div className="flex items-center justify-between py-1.5 border-b border-[#E2ECF6]">
                  <span className="font-medium text-[#243247]">Sunday</span>
                  <span className="text-[#25865B] font-bold">{HOSPITAL_INFO.timings.sunday}</span>
                </div>

              </div>
            </div>

            {/* Direct Action Button to Google Maps */}
            <a
              href={GOOGLE_MAPS_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl text-sm font-bold text-white bg-[#0C7A54] hover:bg-[#095e40] transition-all shadow-md text-center"
            >
              <Navigation className="w-4 h-4 text-emerald-200" />
              <span>Get Live GPS Driving Directions</span>
              <ExternalLink className="w-4 h-4" />
            </a>

          </div>

        </div>

      </div>
    </section>
  );
};

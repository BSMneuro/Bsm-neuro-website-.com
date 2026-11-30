import React, { useEffect, useState } from 'react';
import { ArrowLeft, Shield, FileText, Building, Mail, Phone, MapPin, CheckCircle, ExternalLink } from 'lucide-react';
import { Logo } from './Logo';
import { 
  OFFICIAL_PRIVACY_POLICY, 
  OFFICIAL_TERMS_OF_SERVICE, 
  LegalDocument 
} from '../data/legalPolicies';

interface LegalPageViewProps {
  type: 'privacy-policy' | 'terms-and-conditions';
  onBack: () => void;
  onSwitchType?: (type: 'privacy-policy' | 'terms-and-conditions') => void;
}

export const LegalPageView: React.FC<LegalPageViewProps> = ({ type, onBack, onSwitchType }) => {
  const defaultDoc: LegalDocument = type === 'privacy-policy' ? OFFICIAL_PRIVACY_POLICY : OFFICIAL_TERMS_OF_SERVICE;

  const [title, setTitle] = useState<string>(defaultDoc.title);
  const [lastUpdated, setLastUpdated] = useState<string>(defaultDoc.lastUpdated);
  const [effectiveDate, setEffectiveDate] = useState<string>(defaultDoc.effectiveDate);
  const [customRawContent, setCustomRawContent] = useState<string | null>(null);
  const [loadingBackend, setLoadingBackend] = useState<boolean>(false);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });

    // Reset to current default doc when type changes
    const currentDefault = type === 'privacy-policy' ? OFFICIAL_PRIVACY_POLICY : OFFICIAL_TERMS_OF_SERVICE;
    setTitle(currentDefault.title);
    setLastUpdated(currentDefault.lastUpdated);
    setEffectiveDate(currentDefault.effectiveDate);
    setCustomRawContent(null);

    // Fetch live override from MongoDB backend (if edited by admin)
    const fetchPolicy = async () => {
      setLoadingBackend(true);
      try {
        const rawUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000';
        const backendUrl = rawUrl.replace(/\/+$/, '');
        const res = await fetch(`${backendUrl}/api/legal/${type}`);
        if (res.ok) {
          const data = await res.json();
          const policy = data.policy || data;
          if (policy && policy.content) {
            // Check if backend content differs from default
            if (policy.content.trim() !== currentDefault.rawText.trim()) {
              setCustomRawContent(policy.content);
            }
            if (policy.title) setTitle(policy.title);
            if (policy.lastUpdated) setLastUpdated(policy.lastUpdated);
          }
        }
      } catch (err) {
        console.warn('Backend not reached, using verified local document data:', err);
      } finally {
        setLoadingBackend(false);
      }
    };

    fetchPolicy();
  }, [type]);

  const handleSwitch = (newType: 'privacy-policy' | 'terms-and-conditions') => {
    if (onSwitchType) {
      onSwitchType(newType);
    } else {
      const url = newType === 'privacy-policy' ? '/privacypolicy' : '/termsandconditions';
      window.history.pushState({}, '', url);
      window.dispatchEvent(new PopStateEvent('popstate'));
    }
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-[#1E293B] flex flex-col justify-between font-sans">
      
      {/* Top Navigation Bar */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-[#E2ECF6] shadow-xs">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <button
              onClick={onBack}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#EBF3FA] hover:bg-[#D5E2F0] text-xs font-bold text-[#193967] transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back to Home</span>
            </button>
            <Logo size="sm" />
          </div>

          <div className="flex items-center gap-3">
            {/* Document Switcher Toggle */}
            <div className="flex bg-[#F0F4F8] p-1 rounded-xl border border-[#D5E2F0]">
              <button
                type="button"
                onClick={() => handleSwitch('privacy-policy')}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                  type === 'privacy-policy'
                    ? 'bg-white text-[#193967] shadow-xs'
                    : 'text-slate-600 hover:text-[#193967]'
                }`}
              >
                Privacy Policy
              </button>
              <button
                type="button"
                onClick={() => handleSwitch('terms-and-conditions')}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                  type === 'terms-and-conditions'
                    ? 'bg-white text-[#193967] shadow-xs'
                    : 'text-slate-600 hover:text-[#193967]'
                }`}
              >
                Terms of Service
              </button>
            </div>

            <div className="hidden sm:flex items-center gap-2 text-xs font-semibold text-[#586981]">
              {type === 'privacy-policy' ? (
                <span className="flex items-center gap-1 text-[#25865B] bg-[#EAF5EF] px-2.5 py-1 rounded-full border border-[#25865B]/20">
                  <Shield className="w-3.5 h-3.5" />
                  <span>Verified Legal Policy</span>
                </span>
              ) : (
                <span className="flex items-center gap-1 text-[#193967] bg-[#EBF3FA] px-2.5 py-1 rounded-full border border-[#193967]/20">
                  <FileText className="w-3.5 h-3.5" />
                  <span>Terms of Service</span>
                </span>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 max-w-4xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="bg-white rounded-2xl border border-[#D5E2F0] shadow-sm p-6 sm:p-10">
          
          {/* Document Header */}
          <div className="border-b border-[#E2ECF6] pb-6 mb-8">
            <div className="flex flex-wrap items-center gap-2 mb-2">
              <span className="text-xs font-bold uppercase tracking-wider text-[#25865B] bg-[#EAF5EF] px-3 py-1 rounded-full border border-[#25865B]/20">
                Bhagwan Sahay Memorial Trust
              </span>
              <span className="text-xs font-bold uppercase tracking-wider text-[#193967] bg-[#EBF3FA] px-3 py-1 rounded-full border border-[#193967]/20">
                Jaipur, Rajasthan
              </span>
            </div>

            <h1 className="text-2xl sm:text-4xl font-extrabold text-[#193967] tracking-tight">
              {title}
            </h1>
            <p className="text-sm font-semibold text-slate-700 mt-1">
              BSM Neuro Rehab &amp; Mamatva Child Development Centre
            </p>

            <div className="flex flex-wrap items-center gap-3 mt-4 text-xs text-[#586981]">
              <span><strong>Operated by:</strong> Bhagwan Sahay Memorial Trust</span>
              <span>•</span>
              <span><strong>Effective Date:</strong> {effectiveDate}</span>
              <span>•</span>
              <span><strong>Last Updated:</strong> {lastUpdated}</span>
              <span>•</span>
              <a
                href="https://bsmneurorehab.com/"
                target="_blank"
                rel="noopener noreferrer"
                className="text-[#25865B] font-semibold hover:underline inline-flex items-center gap-1"
              >
                <span>https://bsmneurorehab.com/</span>
                <ExternalLink className="w-3 h-3" />
              </a>
            </div>
          </div>

          {/* DOCUMENT CONTENT */}
          {customRawContent ? (
            /* Custom Raw Content (from Admin Panel / MongoDB update) */
            <div className="text-xs sm:text-sm text-[#243247] leading-relaxed space-y-4">
              {customRawContent.split('\n\n').map((paragraph, idx) => {
                const trimmed = paragraph.trim();
                if (!trimmed) return null;

                // Check for section headings like "1. Acceptance of Terms" or "A. Personal Information"
                const isHeading = /^(\d+\.|\b[A-Z]\.)\s+[A-Za-z]/.test(trimmed);

                if (isHeading) {
                  const lines = trimmed.split('\n');
                  const heading = lines[0];
                  const bodyLines = lines.slice(1);

                  return (
                    <div key={idx} className="pt-6 border-t border-[#EEF3F8] first:border-0 first:pt-0">
                      <h2 className="text-base sm:text-lg font-bold text-[#193967] mb-2.5">
                        {heading}
                      </h2>
                      {bodyLines.length > 0 && (
                        <div className="space-y-2 text-[#475569]">
                          {bodyLines.map((line, lIdx) => {
                            const trimmedLine = line.trim();
                            if (!trimmedLine) return null;
                            if (trimmedLine.startsWith('-') || trimmedLine.startsWith('•')) {
                              return (
                                <li key={lIdx} className="ml-4 list-disc text-slate-700">
                                  {trimmedLine.replace(/^[-•]\s*/, '')}
                                </li>
                              );
                            }
                            return <p key={lIdx}>{trimmedLine}</p>;
                          })}
                        </div>
                      )}
                    </div>
                  );
                }

                return (
                  <p key={idx} className="whitespace-pre-line text-slate-700">
                    {trimmed}
                  </p>
                );
              })}
            </div>
          ) : (
            /* High-fidelity Structured Sections */
            <div className="space-y-8">
              {defaultDoc.sections.map((sec, idx) => (
                <section key={idx} className="pt-6 border-t border-[#EEF3F8] first:border-0 first:pt-0">
                  <h2 className="text-base sm:text-lg font-bold text-[#193967] mb-3 flex items-center gap-2">
                    <span className="w-1.5 h-4 rounded-full bg-[#25865B]" />
                    <span>{sec.title}</span>
                  </h2>

                  {sec.content.map((p, pIdx) => (
                    <p key={pIdx} className="text-xs sm:text-sm text-slate-700 leading-relaxed mb-3">
                      {p}
                    </p>
                  ))}

                  {sec.subsections && sec.subsections.length > 0 && (
                    <div className="space-y-4 mt-3">
                      {sec.subsections.map((sub, sIdx) => (
                        <div key={sIdx} className="bg-[#F8FAFC] rounded-xl p-4 border border-[#E2ECF6]">
                          {sub.subtitle && (
                            <h3 className="text-xs font-bold uppercase tracking-wider text-[#193967] mb-2.5">
                              {sub.subtitle}
                            </h3>
                          )}
                          <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                            {sub.items.map((item, iIdx) => (
                              <li key={iIdx} className="flex items-start gap-2 text-xs text-slate-700">
                                <CheckCircle className="w-3.5 h-3.5 text-[#25865B] shrink-0 mt-0.5" />
                                <span>{item}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      ))}
                    </div>
                  )}
                </section>
              ))}
            </div>
          )}

          {/* Official Contact Card */}
          <div className="mt-12 p-6 rounded-2xl bg-[#F5F8FC] border border-[#D5E2F0] space-y-4">
            <div className="flex items-center gap-2 border-b border-[#E2ECF6] pb-3">
              <Building className="w-4 h-4 text-[#25865B]" />
              <h3 className="text-sm font-bold text-[#193967]">
                Official Legal &amp; Organization Contact Details
              </h3>
            </div>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs text-slate-700">
              <div>
                <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block">Organization</span>
                <span className="font-semibold text-[#193967]">Bhagwan Sahay Memorial Trust</span>
              </div>
              <div>
                <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block">Public Brand</span>
                <span className="font-semibold text-[#193967]">BSM Neuro Rehab &amp; Mamatva</span>
              </div>
              <div className="flex items-center gap-2">
                <Mail className="w-3.5 h-3.5 text-[#25865B] shrink-0" />
                <a href="mailto:Bsmnuero@gmail.com" className="font-semibold text-[#193967] hover:underline">
                  Bsmnuero@gmail.com
                </a>
              </div>
              <div className="flex items-center gap-2">
                <Phone className="w-3.5 h-3.5 text-[#25865B] shrink-0" />
                <a href="tel:+919982655007" className="font-semibold text-[#193967] hover:underline">
                  +91 99826 55007
                </a>
              </div>
              <div className="flex items-start gap-2 sm:col-span-2">
                <MapPin className="w-3.5 h-3.5 text-[#25865B] shrink-0 mt-0.5" />
                <span>Suraji's Paradise, 76, Jamnapuri, Murlipura Scheme, Jaipur, Rajasthan 302039, India</span>
              </div>
            </div>
          </div>

        </div>
      </main>

      {/* Footer */}
      <footer className="bg-white border-t border-[#E2ECF6] py-6 text-center text-xs text-[#586981]">
        <div className="max-w-4xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-2">
          <p>© {new Date().getFullYear()} Bhagwan Sahay Memorial Trust. All rights reserved.</p>
          <div className="flex items-center gap-3 text-slate-500">
            <button
              onClick={() => handleSwitch('privacy-policy')}
              className="hover:underline hover:text-[#193967] cursor-pointer"
            >
              Privacy Policy
            </button>
            <span>•</span>
            <button
              onClick={() => handleSwitch('terms-and-conditions')}
              className="hover:underline hover:text-[#193967] cursor-pointer"
            >
              Terms of Service
            </button>
          </div>
        </div>
      </footer>

    </div>
  );
};

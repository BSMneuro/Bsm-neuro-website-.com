import React from 'react';

interface LogoProps {
  className?: string;
  size?: 'sm' | 'md' | 'lg';
  showSubtitle?: boolean;
}

export const Logo: React.FC<LogoProps> = ({
  className = '',
  size = 'md',
  showSubtitle = true
}) => {
  const iconSizes = {
    sm: 'w-7 h-7 sm:w-7.5 sm:h-7.5',
    md: 'w-9 h-9',
    lg: 'w-12 h-12'
  };

  const textSizes = {
    sm: 'text-xs sm:text-sm font-bold',
    md: 'text-lg font-extrabold',
    lg: 'text-xl font-extrabold'
  };

  return (
    <div className={`flex items-center gap-1.5 sm:gap-2 select-none ${className}`}>
      {/* Official BSM Hospital Logo Image */}
      <div className={`relative flex items-center justify-center shrink-0 overflow-hidden rounded-md border border-[#C69214]/40 bg-white shadow-xs ${iconSizes[size]}`}>
        <img
          src="/Logo.jpeg"
          alt="BSM Neuro Rehab Logo"
          className="w-full h-full object-cover"
          onError={(e) => {
            const target = e.currentTarget;
            if (!target.src.endsWith('logo.jpg')) {
              target.src = '/logo.jpg';
            }
          }}
        />
      </div>

      {/* Brand Typography - BSM Neuro Rehab */}
      <div className="flex items-center leading-none">
        <span className={`tracking-tight text-[#0A2540] whitespace-nowrap ${textSizes[size]}`}>
          BSM Neuro Rehab
        </span>
      </div>
    </div>
  );
};

export const MamatvaLogo: React.FC<{ size?: 'sm' | 'md' | 'lg'; showSubtitle?: boolean; className?: string }> = ({
  size = 'md',
  showSubtitle = true,
  className = ''
}) => {
  const iconSizes = {
    sm: 'w-7 h-7 sm:w-7.5 sm:h-7.5',
    md: 'w-9 h-9',
    lg: 'w-12 h-12'
  };

  const textSizes = {
    sm: 'text-xs sm:text-sm font-bold',
    md: 'text-lg font-extrabold',
    lg: 'text-xl font-extrabold'
  };

  return (
    <div className={`flex items-center gap-1.5 sm:gap-2 select-none ${className}`}>
      {/* Mamatva Brand Typography */}
      {showSubtitle && (
        <div className="flex items-center leading-none">
          <span className={`tracking-tight text-[#6D28D9] whitespace-nowrap ${textSizes[size]}`}>
            Mamatva Child Centre
          </span>
        </div>
      )}

      {/* Mamatva Logo Image */}
      <div className={`relative flex items-center justify-center shrink-0 overflow-hidden rounded-md border border-[#8B5CF6]/30 bg-white shadow-xs ${iconSizes[size]}`}>
        <img
          src="/Mamatva Logo.jpeg"
          alt="Mamatva Child Development Centre Logo"
          className="w-full h-full object-cover"
        />
      </div>
    </div>
  );
};

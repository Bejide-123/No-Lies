import React from 'react';

export const SparkleSticker: React.FC<{
  color?: string;
  size?: number;
  className?: string;
}> = ({ color = '#FFD43B', size = 34, className = '' }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 40 40"
    className={`select-none pointer-events-none ${className}`}
    aria-hidden="true"
  >
    <path
      d="M20 3 L24.5 15.5 L37 20 L24.5 24.5 L20 37 L15.5 24.5 L3 20 L15.5 15.5 Z"
      fill={color}
      stroke="#1F1F1F"
      strokeWidth="2.8"
      strokeLinejoin="round"
    />
  </svg>
);

export const StarburstSticker: React.FC<{
  label: string;
  bg?: string;
  textColor?: string;
  className?: string;
}> = ({
  label,
  bg = '#FF5A4F',
  textColor = '#1F1F1F',
  className = '',
}) => (
  <div
    className={`inline-flex items-center justify-center rounded-[14px] border-[3px] border-ink px-3 py-1 font-mono text-xs font-extrabold uppercase tracking-wider shadow-[3px_3px_0_#1F1F1F] transition-transform duration-150 hover:rotate-[3deg] motion-reduce:hover:rotate-0 select-none ${className}`}
    style={{ backgroundColor: bg, color: textColor }}
  >
    <span aria-hidden="true">★</span> {label}
  </div>
);

export const MarkerAnnotation: React.FC<{
  text: string;
  arrowDirection?: 'right' | 'down-left' | 'down-right';
  className?: string;
}> = ({ text, arrowDirection = 'down-right', className = '' }) => (
  <div
    className={`inline-flex items-center gap-1.5 font-marker text-lg sm:text-xl text-ink select-none ${className}`}
  >
    {arrowDirection === 'down-left' && (
      <svg width="26" height="24" viewBox="0 0 26 24" aria-hidden="true">
        <path
          d="M22 3 Q12 6 8 19 M4 14 L8 20 L14 16"
          fill="none"
          stroke="#1F1F1F"
          strokeWidth="2.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    )}
    <span>{text}</span>
    {arrowDirection === 'down-right' && (
      <svg width="28" height="24" viewBox="0 0 28 24" aria-hidden="true">
        <path
          d="M3 4 Q16 5 21 19 M15 16 L21 20 L25 13"
          fill="none"
          stroke="#1F1F1F"
          strokeWidth="2.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    )}
    {arrowDirection === 'right' && (
      <svg width="28" height="18" viewBox="0 0 28 18" aria-hidden="true">
        <path
          d="M2 10 Q14 6 24 9 M19 4 L25 9 L19 14"
          fill="none"
          stroke="#1F1F1F"
          strokeWidth="2.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    )}
  </div>
);

export const TicketStub: React.FC<{
  children: React.ReactNode;
  className?: string;
}> = ({ children, className = '' }) => (
  <div className={`relative inline-block ${className}`}>
    {/* Hard offset shadow */}
    <div
      className="absolute inset-0 translate-x-[6px] translate-y-[6px] rounded-[20px] bg-ink"
      aria-hidden="true"
    />
    {/* Ticket body */}
    <div className="relative bg-cream border-[3px] border-ink rounded-[20px] px-8 sm:px-12 py-4 sm:py-5 flex items-center justify-center">
      {/* Left & Right perforated semicircle cutouts */}
      <span
        className="absolute -left-[11px] top-1/2 -translate-y-1/2 h-5 w-5 rounded-full bg-sky-bg border-r-[3px] border-ink"
        aria-hidden="true"
      />
      <span
        className="absolute -right-[11px] top-1/2 -translate-y-1/2 h-5 w-5 rounded-full bg-sky-bg border-l-[3px] border-ink"
        aria-hidden="true"
      />
      {children}
    </div>
  </div>
);

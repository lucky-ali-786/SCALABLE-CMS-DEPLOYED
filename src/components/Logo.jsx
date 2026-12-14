import React from 'react';

const SIZE_MAP = {
  sm: {
    gap: 'gap-2',
    box: 'w-7 h-7 rounded-[8px]',
    svg: 17,
    text: 'text-[18px]',
  },
  md: {
    gap: 'gap-2.5',
    box: 'w-8 h-8 rounded-[9px]',
    svg: 20,
    text: 'text-[21px]',
  },
  lg: {
    gap: 'gap-3',
    box: 'w-10 h-10 rounded-[11px]',
    svg: 24,
    text: 'text-[26px]',
  },
  xl: {
    gap: 'gap-3.5',
    box: 'w-11 h-11 rounded-[12px]',
    svg: 26,
    text: 'text-[30px]',
  },
};

export default function Logo({ className = '', size = 'md', showMark = true }) {
  const cfg = SIZE_MAP[size] || SIZE_MAP.md;

  return (
    <span
      className={`group inline-flex items-center ${cfg.gap} whitespace-nowrap shrink-0 select-none ${className}`}
    >
      {showMark && (
        <span
          aria-hidden="true"
          className={`${cfg.box} bg-[#121216] border border-[#222228] group-hover:border-[#32323C] text-[#F4F4F5] flex items-center justify-center shrink-0 transition-colors duration-200 shadow-sm`}
        >
          <svg
            width={cfg.svg}
            height={cfg.svg}
            viewBox="0 0 24 24"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            className="block"
          >
            {/* Architectural left editorial pillar */}
            <path
              d="M4.5 19.5V4.5H7.75V19.5H4.5Z"
              fill="currentColor"
            />
            {/* Interlocking diagonal ribbon connecting pillars */}
            <path
              d="M4.5 4.5H8.05L19.5 19.5H15.95L4.5 4.5Z"
              fill="currentColor"
            />
            {/* Right lower pillar anchoring the ribbon */}
            <path
              d="M16.25 10.75H19.5V19.5H16.25V10.75Z"
              fill="currentColor"
            />
            {/* Signature terracotta keystone mark separated by crisp negative space */}
            <path
              d="M16.25 4.5H19.5V8.15H16.25V4.5Z"
              fill="#E85D3F"
            />
          </svg>
        </span>
      )}
      <span
        className={`font-serif-display font-medium tracking-[-0.03em] leading-none text-[#F4F4F5] ${cfg.text}`}
      >
        Nexus
      </span>
    </span>
  );
}
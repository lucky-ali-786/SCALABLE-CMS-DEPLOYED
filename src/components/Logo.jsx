import React, { useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';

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
  const prefersReduced = useReducedMotion();
  const [hovered, setHovered] = useState(false);

  const spring = { type: 'spring', stiffness: 460, damping: 24, mass: 0.75 };

  return (
    <motion.span
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      className={`group inline-flex items-center ${cfg.gap} whitespace-nowrap shrink-0 select-none ${className}`}
    >
      {showMark && (
        <motion.span
          aria-hidden="true"
          animate={
            !prefersReduced && hovered
              ? { scale: 1.07, rotate: -2 }
              : { scale: 1, rotate: 0 }
          }
          transition={spring}
          className={`relative overflow-hidden ${cfg.box} bg-[#121216] border ${
            hovered ? 'border-[#E85D3F]/65' : 'border-[#222228]'
          } text-[#F4F4F5] flex items-center justify-center shrink-0 transition-colors duration-200 shadow-sm`}
        >
          {/* Subtle diagonal sheen sweep on hover */}
          {!prefersReduced && (
            <motion.span
              aria-hidden="true"
              initial={false}
              animate={hovered ? { x: '150%', opacity: [0, 0.5, 0] } : { x: '-150%', opacity: 0 }}
              transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
              className="pointer-events-none absolute inset-y-0 -left-1/2 w-1/2 -skew-x-12 bg-gradient-to-r from-transparent via-white/30 to-transparent"
            />
          )}

          <svg
            width={cfg.svg}
            height={cfg.svg}
            viewBox="0 0 24 24"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            className="block relative z-10 overflow-visible"
          >
            {/* Architectural left editorial pillar */}
            <motion.path
              d="M4.5 19.5V4.5H7.75V19.5H4.5Z"
              fill="currentColor"
              animate={!prefersReduced && hovered ? { y: -0.75 } : { y: 0 }}
              transition={spring}
            />
            {/* Interlocking diagonal ribbon connecting pillars */}
            <motion.path
              d="M4.5 4.5H8.05L19.5 19.5H15.95L4.5 4.5Z"
              fill="currentColor"
              animate={!prefersReduced && hovered ? { x: 0.35 } : { x: 0 }}
              transition={spring}
            />
            {/* Right lower pillar anchoring the ribbon */}
            <motion.path
              d="M16.25 10.75H19.5V19.5H16.25V10.75Z"
              fill="currentColor"
              animate={!prefersReduced && hovered ? { y: 0.75 } : { y: 0 }}
              transition={spring}
            />
            {/* Signature terracotta keystone mark with spring lift on hover */}
            <motion.path
              d="M16.25 4.5H19.5V8.15H16.25V4.5Z"
              fill={hovered ? '#F26D50' : '#E85D3F'}
              style={{ transformOrigin: '17.875px 6.325px' }}
              animate={
                !prefersReduced && hovered
                  ? { y: -1.6, x: 0.65, scale: 1.12, rotate: 6 }
                  : { y: 0, x: 0, scale: 1, rotate: 0 }
              }
              transition={{ type: 'spring', stiffness: 520, damping: 18 }}
            />
          </svg>
        </motion.span>
      )}
      <motion.span
        animate={!prefersReduced && hovered ? { x: 1.5 } : { x: 0 }}
        transition={spring}
        className={`font-serif-display font-medium tracking-[-0.03em] leading-none text-[#F4F4F5] transition-colors duration-200 ${cfg.text}`}
      >
        Nexus
      </motion.span>
    </motion.span>
  );
}
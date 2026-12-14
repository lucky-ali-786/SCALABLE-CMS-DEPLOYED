import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { TESTIMONIALS } from '../data/editorialStories.js';
import { useTheme } from '../context/ThemeContext.jsx';

function TestimonialCard({ item }) {
  const prefersReduced = useReducedMotion();

  return (
    <motion.article
      whileHover={prefersReduced ? undefined : { y: -4 }}
      transition={{ type: 'spring', stiffness: 420, damping: 28 }}
      className="w-[280px] sm:w-[370px] shrink-0 bg-[#121216] border border-[#222228] hover:border-[#32323C] rounded-2xl p-5 sm:p-6 flex flex-col justify-between transition-colors"
    >
      <p className="font-serif-display text-[15.5px] sm:text-[17px] text-[#D4D4D8] leading-relaxed mb-5 sm:mb-6">
        &ldquo;{item.quote}&rdquo;
      </p>

      <div className="pt-4 border-t border-[#222228] flex items-center gap-3">
        <div className="w-9 h-9 rounded-full bg-[#18181D] border border-[#32323C] flex items-center justify-center font-mono text-[11px] font-medium text-[#F4F4F5] shrink-0">
          {item.initials}
        </div>
        <div className="min-w-0">
          <p className="text-sm font-medium text-[#F4F4F5] truncate">{item.author}</p>
          <p className="font-mono text-[11px] text-[#71717A] truncate">{item.role}</p>
        </div>
      </div>
    </motion.article>
  );
}

export default function TestimonialsMarqueeGrid() {
  const { theme } = useTheme();
  const isLight = theme === 'light';

  const rowOne = TESTIMONIALS.slice(0, 4);
  const rowTwo = TESTIMONIALS.slice(4, 8);

  const edgeGradientLeft = isLight
    ? 'linear-gradient(to right, #FAF9F6 0%, rgba(250, 249, 246, 0) 100%)'
    : 'linear-gradient(to right, #0A0A0C 0%, rgba(10, 10, 12, 0) 100%)';

  const edgeGradientRight = isLight
    ? 'linear-gradient(to left, #FAF9F6 0%, rgba(250, 249, 246, 0) 100%)'
    : 'linear-gradient(to left, #0A0A0C 0%, rgba(10, 10, 12, 0) 100%)';

  return (
    <section
      aria-label="Writer and reader testimonials"
      className="py-14 sm:py-20 border-t border-[#222228] overflow-hidden"
    >
      <div className="w-full px-4 sm:px-10 lg:px-14 mb-8 sm:mb-12">
        <div className="max-w-xl">
          <p className="font-mono text-xs text-[#71717A] mb-2.5 sm:mb-3">Voices from the archive</p>
          <h2 className="font-serif-display text-2xl sm:text-4xl text-[#F4F4F5] text-balance">
            Trusted by independent writers &amp; builders.
          </h2>
        </div>
      </div>

      {/* Dual-row opposite-direction marquee grid with soft edge masks */}
      <div className="relative space-y-4">
        {/* Soft left & right edge fade masks */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 left-0 w-7 sm:w-28 z-10"
          style={{ background: edgeGradientLeft }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 right-0 w-7 sm:w-28 z-10"
          style={{ background: edgeGradientRight }}
        />

        {/* Row 1 — glides left */}
        <div className="nexus-marquee-group overflow-hidden py-1">
          <div className="nexus-marquee-track-left gap-4 pr-4">
            {[...rowOne, ...rowOne].map((item, idx) => (
              <TestimonialCard key={`r1-${item.id}-${idx}`} item={item} />
            ))}
          </div>
        </div>

        {/* Row 2 — glides right at differential speed */}
        <div className="nexus-marquee-group overflow-hidden py-1">
          <div className="nexus-marquee-track-right gap-4 pr-4">
            {[...rowTwo, ...rowTwo].map((item, idx) => (
              <TestimonialCard key={`r2-${item.id}-${idx}`} item={item} />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

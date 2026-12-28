import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { TESTIMONIALS } from '../data/editorialStories.js';

function TestimonialCard({ item, indexLabel }) {
  const prefersReduced = useReducedMotion();

  return (
    <motion.article
      whileHover={prefersReduced ? undefined : { y: -5 }}
      transition={{ type: 'spring', stiffness: 360, damping: 28 }}
      className="w-[310px] sm:w-[420px] min-h-[296px] sm:min-h-[330px] shrink-0 bg-[#121216] border border-[#222228] hover:border-[#32323C] rounded-2xl p-6 sm:p-8 flex flex-col justify-between transition-colors duration-300"
    >
      <div>
        <div className="flex items-start justify-between gap-3 mb-4 sm:mb-5">
          <span
            aria-hidden="true"
            className="font-serif-display text-4xl leading-none text-[#E85D3F]/80 select-none -mt-1"
          >
            &ldquo;
          </span>
          <span className="font-mono text-[11px] tracking-[0.04em] text-[#71717A] tabular-nums pt-0.5">
            {indexLabel}
          </span>
        </div>

        <p className="font-serif-display text-[17px] sm:text-[19px] text-[#E4E4E7] leading-[1.58] sm:leading-[1.6] text-balance">
          {item.quote}
        </p>
      </div>

      <div className="pt-5 mt-7 sm:mt-8 border-t border-[#222228] flex items-center gap-3.5">
        <div className="w-10 h-10 rounded-full bg-[#18181D] border border-[#32323C] flex items-center justify-center font-mono text-[11px] font-medium text-[#F4F4F5] shrink-0">
          {item.initials}
        </div>
        <div className="min-w-0">
          <p className="text-sm font-medium text-[#F4F4F5] truncate leading-snug">{item.author}</p>
          <p className="font-mono text-[11px] text-[#71717A] truncate mt-0.5">{item.role}</p>
        </div>
      </div>
    </motion.article>
  );
}

export default function TestimonialsMarqueeGrid() {
  const items = TESTIMONIALS;
  const totalCount = String(items.length).padStart(2, '0');

  return (
    <section
      aria-label="Writer and reader testimonials"
      className="py-16 sm:py-24 border-t border-[#222228] overflow-hidden"
    >
      <div className="w-full px-4 sm:px-10 lg:px-14 mb-10 sm:mb-12">
        <div className="max-w-xl">
          <p className="font-mono text-xs tracking-[0.04em] text-[#71717A] mb-2.5 sm:mb-3">
            Voices from the archive
          </p>
          <h2 className="font-serif-display text-2xl sm:text-4xl text-[#F4F4F5] text-balance leading-[1.12]">
            Trusted by independent writers &amp; builders.
          </h2>
        </div>
      </div>

      <div className="relative">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 left-0 w-10 sm:w-32 z-10"
          style={{ background: 'linear-gradient(to right, var(--nx-canvas) 0%, transparent 100%)' }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 right-0 w-10 sm:w-32 z-10"
          style={{ background: 'linear-gradient(to left, var(--nx-canvas) 0%, transparent 100%)' }}
        />

        <div className="nexus-marquee-group overflow-hidden py-2">
          <div className="nexus-marquee-track-left gap-5 pr-5">
            {[...items, ...items].map((item, idx) => {
              const displayIdx = String((idx % items.length) + 1).padStart(2, '0');
              return (
                <TestimonialCard
                  key={`t-${item.id}-${idx}`}
                  item={item}
                  indexLabel={`${displayIdx} / ${totalCount}`}
                />
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}

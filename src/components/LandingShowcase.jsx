import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowRight, BookOpenText } from '@phosphor-icons/react';
import DotMatrixButton from './ui/DotMatrixButton.jsx';
import CompareSlider from './ui/CompareSlider.jsx';
import BentoShowcaseGrid from './BentoShowcaseGrid.jsx';
import TestimonialsMarqueeGrid from './TestimonialsMarqueeGrid.jsx';
import { useTheme } from '../context/useTheme.js';

function ArticleSurfaceMock({ mode }) {
  const isPaper = mode === 'paper';

  return (
    <div
      data-theme-lock={isPaper ? 'light' : 'dark'}
      className={`w-full h-full px-4 pt-12 pb-5 sm:p-10 sm:pt-12 flex flex-col justify-center ${
        isPaper ? 'bg-[#FAF9F6] text-[#18181B]' : 'bg-[#0A0A0C] text-[#F4F4F5]'
      }`}
    >
      <div className="max-w-xl mx-auto w-full">
        <div
          className={`flex flex-wrap items-center gap-x-2 gap-y-0.5 font-mono text-[10px] sm:text-[11px] mb-2.5 sm:mb-3 ${
            isPaper ? 'text-[#52525B]' : 'text-[#71717A]'
          }`}
        >
          <span>Architecture</span>
          <span aria-hidden="true">·</span>
          <span>Claire Halvorsen</span>
          <span aria-hidden="true">·</span>
          <span className="tabular-nums">10 min read</span>
        </div>

        <h3
          className={`font-serif-display text-[21px] sm:text-3xl mb-3 sm:mb-4 leading-tight ${
            isPaper ? 'text-[#18181B]' : 'text-[#F4F4F5]'
          }`}
        >
          The Architecture of Calm Reading Rooms
        </h3>

        <p
          className={`text-[13px] sm:text-[15px] leading-relaxed mb-3.5 sm:mb-4 ${
            isPaper ? 'text-[#27272A]' : 'text-[#A1A1AA]'
          }`}
        >
          Walk into a well-proportioned public library at four in the afternoon and your posture changes before you open a book. Digital reading rooms deserve the same restraint.
        </p>

        <blockquote
          className={`pl-3.5 sm:pl-4 border-l-2 border-[#E85D3F] font-serif-display italic text-[15px] sm:text-lg leading-snug ${
            isPaper ? 'text-[#18181B]' : 'text-[#F4F4F5]'
          }`}
        >
          &ldquo;Good rooms and good essays share the same generosity: they give the eye somewhere quiet to rest between ideas.&rdquo;
        </blockquote>
      </div>
    </div>
  );
}

const SMOOTH_EASE = [0.22, 1, 0.36, 1];

export default function LandingShowcase({ onOpenPalette }) {
  const { theme, setTheme } = useTheme();
  const prefersReduced = useReducedMotion();
  const [sliderPos, setSliderPos] = useState(theme === 'light' ? 42 : 58);

  useEffect(() => {
    setSliderPos((prev) => {
      if (theme === 'light' && prev >= 50) return 42;
      if (theme === 'dark' && prev < 50) return 58;
      return prev;
    });
  }, [theme]);

  const reveal = (delay = 0) =>
    prefersReduced
      ? {}
      : {
          initial: { opacity: 0, y: 14 },
          animate: { opacity: 1, y: 0 },
          transition: { duration: 0.52, delay, ease: SMOOTH_EASE },
        };

  return (
    <div className="bg-[#0A0A0C] text-[#F4F4F5]">
      <section className="w-full px-4 sm:px-10 lg:px-14 pt-12 sm:pt-24 pb-14 sm:pb-20">
        <div className="text-center max-w-[960px] mx-auto">
          <motion.div
            {...reveal(0)}
            className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#121216] border border-[#222228] font-mono text-[10px] sm:text-[11px] tracking-[0.08em] text-[#A1A1AA] mb-6 sm:mb-8"
          >
            <span aria-hidden="true" className="w-1.5 h-1.5 rounded-full bg-[#E85D3F] shrink-0" />
            <span>A SMARTER WAY TO WRITE &amp; READ</span>
          </motion.div>

          <motion.h1
            {...reveal(0.06)}
            className="font-serif-display text-[30px] sm:text-[48px] lg:text-[56px] font-medium text-[#F4F4F5] leading-[1.12] sm:leading-[1.09] tracking-[-0.025em] text-balance mb-5 sm:mb-6"
          >
            <span className="block">Write faster. Check facts live.</span>
            <span className="block mt-0.5 sm:mt-1 text-[#D4D4D8]">Read it in your own language.</span>
          </motion.h1>

          <motion.p
            {...reveal(0.12)}
            className="text-[15px] sm:text-[17px] text-[#A1A1AA] max-w-[630px] mx-auto leading-[1.68] text-balance mb-8 sm:mb-10"
          >
            Generate and schedule posts with AI, verify statements while reading, get instant multilingual explanations, and connect through live reader threads.
          </motion.p>

          <motion.div
            {...reveal(0.18)}
            className="flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3 sm:gap-3.5 max-w-xs sm:max-w-none mx-auto"
          >
            <DotMatrixButton to="/signup" className="w-full sm:w-auto justify-center">
              Start Writing
            </DotMatrixButton>
            <Link
              to="/all-posts"
              className="group h-[46px] px-5 rounded-xl border border-[#222228] hover:border-[#32323C] bg-[#121216] hover:bg-[#18181D] text-sm font-medium text-[#F4F4F5] inline-flex items-center justify-center gap-2 whitespace-nowrap transition-[border-color,background-color,transform] duration-300 hover:-translate-y-0.5"
            >
              <BookOpenText size={16} />
              <span>Browse Stories</span>
              <ArrowRight size={15} className="transition-transform duration-300 group-hover:translate-x-0.5" />
            </Link>
          </motion.div>
        </div>

        <motion.div {...reveal(0.24)} className="mt-12 sm:mt-16">
          <div className="mb-3.5 sm:mb-4">
            <h2 className="font-serif-display text-lg sm:text-2xl text-[#F4F4F5]">
              Write in Markdown. Read like a print magazine.
            </h2>
          </div>

          <CompareSlider
            className="h-[395px] sm:h-[360px]"
            ariaLabel="Drag across to compare and shift application theme between dark and light"
            value={sliderPos}
            onPositionChange={setSliderPos}
            onThemeShift={setTheme}
            leftLabel="Obsidian Dark"
            rightLabel="Warm Paper Light"
            leftContent={<ArticleSurfaceMock mode="dark" />}
            rightContent={<ArticleSurfaceMock mode="paper" />}
          />
        </motion.div>
      </section>

      <BentoShowcaseGrid onOpenPalette={onOpenPalette} />

      <TestimonialsMarqueeGrid />
    </div>
  );
}

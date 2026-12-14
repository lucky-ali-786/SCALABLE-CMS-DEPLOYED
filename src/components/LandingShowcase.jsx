import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowRight, BookOpenText } from '@phosphor-icons/react';
import DotMatrixButton from './ui/DotMatrixButton.jsx';
import CompareSlider from './ui/CompareSlider.jsx';
import BentoShowcaseGrid from './BentoShowcaseGrid.jsx';
import TestimonialsMarqueeGrid from './TestimonialsMarqueeGrid.jsx';
import { useTheme } from '../context/ThemeContext.jsx';

function ArticleSurfaceMock({ mode }) {
  const isPaper = mode === 'paper';

  return (
    <div
      data-theme-lock={isPaper ? 'light' : 'dark'}
      className={`w-full h-full p-6 sm:p-10 flex flex-col justify-center ${
        isPaper ? 'bg-[#FAF9F6] text-[#18181B]' : 'bg-[#0A0A0C] text-[#F4F4F5]'
      }`}
    >
      <div className="max-w-xl mx-auto w-full pt-6">
        <div
          className={`flex items-center gap-2 font-mono text-[11px] mb-3 ${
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
          className={`font-serif-display text-2xl sm:text-3xl mb-4 leading-tight ${
            isPaper ? 'text-[#18181B]' : 'text-[#F4F4F5]'
          }`}
        >
          The Architecture of Calm Reading Rooms
        </h3>

        <p
          className={`text-sm sm:text-[15px] leading-relaxed mb-4 ${
            isPaper ? 'text-[#27272A]' : 'text-[#A1A1AA]'
          }`}
        >
          Walk into a well-proportioned public library at four in the afternoon and your posture changes before you open a book. Digital reading rooms deserve the same restraint.
        </p>

        <blockquote
          className={`pl-4 border-l-2 border-[#E85D3F] font-serif-display italic text-base sm:text-lg leading-snug ${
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
  const [sliderPos, setSliderPos] = useState(theme === 'light' ? 28 : 72);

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
      {/* Focused Editorial Hero */}
      <section className="max-w-[920px] mx-auto px-5 sm:px-8 pt-14 sm:pt-20 pb-20">
        <div className="text-center max-w-[740px] mx-auto">
          <motion.div
            {...reveal(0)}
            className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#121216] border border-[#222228] font-mono text-[11px] tracking-[0.06em] text-[#A1A1AA] mb-7"
          >
            INDEPENDENT PUBLISHING &amp; DISCUSSION
          </motion.div>

          <motion.h1
            {...reveal(0.06)}
            className="font-serif-display text-[40px] sm:text-[56px] font-medium text-[#F4F4F5] leading-[1.08] tracking-[-0.025em] text-balance mb-6"
          >
            Publish ideas worth reading. Discuss them in real time.
          </motion.h1>

          <motion.p
            {...reveal(0.12)}
            className="text-base sm:text-lg text-[#A1A1AA] max-w-[580px] mx-auto leading-relaxed mb-9"
          >
            A calm editorial workspace for independent essays, technical notebooks, and thoughtful reader conversations—free from algorithmic noise.
          </motion.p>

          <motion.div
            {...reveal(0.18)}
            className="flex flex-col sm:flex-row items-center justify-center gap-3.5"
          >
            <DotMatrixButton to="/signup">Start Writing</DotMatrixButton>
            <Link
              to="/all-posts"
              className="group h-[46px] px-5 rounded-xl border border-[#222228] hover:border-[#32323C] bg-[#121216] hover:bg-[#18181D] text-sm font-medium text-[#F4F4F5] inline-flex items-center gap-2 whitespace-nowrap transition-all duration-200 hover:-translate-y-0.5"
            >
              <BookOpenText size={16} />
              <span>Browse Stories</span>
              <ArrowRight size={15} className="transition-transform duration-200 group-hover:translate-x-0.5" />
            </Link>
          </motion.div>
        </div>

        {/* Live Interactive CompareSlider that shifts the whole application theme */}
        <motion.div {...reveal(0.24)} className="mt-14 sm:mt-16">
          <div className="mb-4">
            <h2 className="font-serif-display text-xl sm:text-2xl text-[#F4F4F5]">
              Write in Markdown. Read like a print magazine.
            </h2>
          </div>

          <CompareSlider
            className="h-[340px] sm:h-[360px]"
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

      {/* 6-Card Feature Bento Grid */}
      <BentoShowcaseGrid onOpenPalette={onOpenPalette} />

      {/* Dual-Row Testimonials Marquee Grid */}
      <TestimonialsMarqueeGrid />
    </div>
  );
}

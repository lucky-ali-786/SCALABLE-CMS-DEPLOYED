import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowRight, Moon, Sun, BookOpenText } from '@phosphor-icons/react';
import DotMatrixButton from './ui/DotMatrixButton.jsx';
import CompareSlider from './ui/CompareSlider.jsx';
import PixelPromptButton from './ui/PixelPromptButton.jsx';
import BentoShowcaseGrid from './BentoShowcaseGrid.jsx';
import TestimonialsMarqueeGrid from './TestimonialsMarqueeGrid.jsx';
import { useTheme } from '../context/ThemeContext.jsx';

function ArticleSurfaceMock({ mode }) {
  if (mode === 'raw') {
    return (
      <div
        data-theme-lock="dark"
        className="w-full h-full bg-[#0E0E12] text-[#A1A1AA] p-6 sm:p-10 font-mono text-xs sm:text-[13px] leading-relaxed flex flex-col justify-center"
      >
        <div className="max-w-xl mx-auto w-full space-y-3 pt-6">
          <p className="text-[#71717A]"># The Architecture of Calm Reading Rooms</p>
          <p className="text-[#71717A]">author: Claire Halvorsen · 10 min read</p>
          <p className="text-[#D4D4D8]">
            Walk into a well-proportioned public library at four in the afternoon and your posture changes before you open a book.
          </p>
          <p className="text-[#E85D3F]">
            &gt; Good rooms and good essays share the same generosity: they give the eye somewhere quiet to rest between ideas.
          </p>
          <p className="text-[#A1A1AA]">## Measure, Margin, and Silence</p>
          <p className="text-[#71717A]">
            In print typography, line length, leading, and outer margin govern pacing rather than decoration.
          </p>
        </div>
      </div>
    );
  }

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
  const [compareMode, setCompareMode] = useState('theme'); // 'theme' | 'draft'
  const [sliderPos, setSliderPos] = useState(theme === 'light' ? 28 : 72);

  const handleThemePreset = (nextTheme) => {
    setTheme(nextTheme);
    setSliderPos(nextTheme === 'light' ? 22 : 78);
  };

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
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-4">
            <h2 className="font-serif-display text-xl sm:text-2xl text-[#F4F4F5]">
              Write in Markdown. Read like a print magazine.
            </h2>

            <div className="flex flex-wrap items-center gap-2">
              {compareMode === 'theme' && (
                <PixelPromptButton
                  size="sm"
                  icon={theme === 'light' ? Moon : Sun}
                  loadingLabel="Shifting…"
                  successLabel={theme === 'light' ? 'Dark Mode' : 'Light Mode'}
                  onClick={() => handleThemePreset(theme === 'light' ? 'dark' : 'light')}
                >
                  {theme === 'light' ? 'Switch to Dark' : 'Switch to Light'}
                </PixelPromptButton>
              )}

              <div className="inline-flex items-center p-1 rounded-lg bg-[#121216] border border-[#222228]">
                {[
                  { id: 'theme', label: 'Dark vs. Light' },
                  { id: 'draft', label: 'Notes vs. Published' },
                ].map((tab) => {
                  const active = compareMode === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setCompareMode(tab.id)}
                      className={`relative px-3 py-1 rounded-md text-xs font-medium whitespace-nowrap transition-colors ${
                        active ? 'text-[#F4F4F5]' : 'text-[#71717A] hover:text-[#F4F4F5]'
                      }`}
                    >
                      {active && (
                        <motion.span
                          layoutId="compare-mode-pill"
                          transition={
                            prefersReduced
                              ? { duration: 0 }
                              : { type: 'spring', stiffness: 420, damping: 32 }
                          }
                          className="absolute inset-0 rounded-md bg-[#18181D] border border-[#222228]"
                        />
                      )}
                      <span className="relative z-10">{tab.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <CompareSlider
            className="h-[340px] sm:h-[360px]"
            ariaLabel="Drag across to compare and shift application theme between dark and light"
            value={compareMode === 'theme' ? sliderPos : undefined}
            onPositionChange={compareMode === 'theme' ? setSliderPos : undefined}
            onThemeShift={compareMode === 'theme' ? setTheme : undefined}
            leftLabel={compareMode === 'theme' ? 'Obsidian Dark' : 'Raw Notes'}
            rightLabel={compareMode === 'theme' ? 'Warm Paper Light' : 'Published Essay'}
            leftContent={<ArticleSurfaceMock mode={compareMode === 'theme' ? 'dark' : 'raw'} />}
            rightContent={<ArticleSurfaceMock mode={compareMode === 'theme' ? 'paper' : 'dark'} />}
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

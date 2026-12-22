import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  ArrowUpRight,
  CalendarBlank,
  Check,
  Clock,
  PaperPlaneTilt,
  ShieldCheck,
  FileText,
  BookOpen,
  Sparkle,
  Command,
  X,
} from '@phosphor-icons/react';

const SMOOTH_EASE = [0.22, 1, 0.36, 1];

function BentoCardShell({ children, index = 0 }) {
  const prefersReduced = useReducedMotion();

  return (
    <motion.div
      initial={prefersReduced ? false : { opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      whileHover={prefersReduced ? undefined : { y: -3 }}
      transition={{
        opacity: { duration: 0.45, delay: index * 0.05, ease: SMOOTH_EASE },
        y: { type: 'spring', stiffness: 360, damping: 28 },
      }}
      className="bg-[#121216] border border-[#222228] hover:border-[#32323C] rounded-2xl p-4 sm:p-6 flex flex-col justify-between transition-colors duration-200"
    >
      {children}
    </motion.div>
  );
}

function ShortcutCard({ onOpenPalette }) {
  const prefersReduced = useReducedMotion();
  const [pressed, setPressed] = useState(false);

  useEffect(() => {
    if (prefersReduced) return undefined;
    let releaseTimer;
    const interval = setInterval(() => {
      setPressed(true);
      releaseTimer = setTimeout(() => setPressed(false), 620);
    }, 3200);
    return () => {
      clearInterval(interval);
      if (releaseTimer) clearTimeout(releaseTimer);
    };
  }, [prefersReduced]);

  return (
    <BentoCardShell index={0}>
      <div className="h-36 rounded-xl bg-[#0A0A0C] border border-[#222228] flex flex-col items-center justify-center gap-3 relative overflow-hidden">
        <div className="flex items-center gap-2.5">
          <motion.button
            type="button"
            onClick={onOpenPalette}
            aria-label="Open command search"
            whileTap={prefersReduced ? undefined : { y: 2, scale: 0.95 }}
            animate={
              pressed && !prefersReduced
                ? { y: 2, scale: 0.96, borderColor: '#E85D3F' }
                : { y: 0, scale: 1, borderColor: '#32323C' }
            }
            transition={{ type: 'spring', stiffness: 440, damping: 28 }}
            className="w-12 h-12 rounded-xl bg-[#121216] border text-[#F4F4F5] flex items-center justify-center shadow-[0_2px_0_0_#222228]"
          >
            <Command size={20} weight="regular" />
          </motion.button>
          <span className="font-mono text-xs text-[#71717A]">+</span>
          <motion.button
            type="button"
            onClick={onOpenPalette}
            aria-label="Press K to search"
            whileTap={prefersReduced ? undefined : { y: 2, scale: 0.95 }}
            animate={
              pressed && !prefersReduced
                ? { y: 2, scale: 0.96, borderColor: '#E85D3F' }
                : { y: 0, scale: 1, borderColor: '#32323C' }
            }
            transition={{ type: 'spring', stiffness: 440, damping: 28 }}
            className="w-12 h-12 rounded-xl bg-[#121216] border text-[#F4F4F5] font-mono text-base font-medium flex items-center justify-center shadow-[0_2px_0_0_#222228]"
          >
            K
          </motion.button>
        </div>
        <button
          type="button"
          onClick={onOpenPalette}
          className="font-mono text-[11px] text-[#71717A] hover:text-[#F4F4F5] transition-colors"
        >
          Jump to any story, topic, or writer
        </button>
      </div>

      <div className="mt-5">
        <h3 className="font-serif-display text-xl text-[#F4F4F5] mb-1.5">One Shortcut</h3>
        <p className="text-sm text-[#A1A1AA] leading-relaxed">
          Navigate your reading list, open drafts, or surface archived essays without lifting your hands from the keyboard.
        </p>
      </div>
    </BentoCardShell>
  );
}

const SCHEDULE_SLOTS = [
  { id: 'today', short: 'Today 18:00', detail: 'Today · 18:00' },
  { id: 'tomorrow', short: 'Tom. 09:00', detail: 'Tomorrow · 09:00' },
  { id: 'friday', short: 'Fri 08:30', detail: 'Friday · 08:30' },
];

function ScheduleMessagesCard() {
  const prefersReduced = useReducedMotion();
  const [activeSlot, setActiveSlot] = useState(SCHEDULE_SLOTS[1].id);
  const [scheduled, setScheduled] = useState(false);

  const selectedSlot =
    SCHEDULE_SLOTS.find((slot) => slot.id === activeSlot) || SCHEDULE_SLOTS[1];

  const handleSelectSlot = (slotId) => {
    setActiveSlot(slotId);
    if (scheduled) setScheduled(false);
  };

  return (
    <BentoCardShell index={1}>
      <div
        data-testid="schedule-messages-card"
        className="min-h-[144px] sm:h-36 rounded-xl bg-[#0A0A0C] border border-[#222228] p-3 sm:p-3.5 flex flex-col justify-between gap-2.5 overflow-hidden"
      >
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 min-w-0">
            <CalendarBlank size={13} className="text-[#E85D3F] shrink-0" />
            <span className="text-xs font-medium text-[#F4F4F5] truncate">
              Issue #18 · Reader Note
            </span>
          </div>

          <AnimatePresence mode="wait" initial={false}>
            <motion.span
              key={scheduled ? 'queued' : 'draft'}
              initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: -5, scale: 0.94 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={prefersReduced ? { opacity: 0 } : { opacity: 0, y: 5, scale: 0.94 }}
              transition={{ duration: 0.18, ease: SMOOTH_EASE }}
              className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full font-mono text-[10px] border shrink-0 ${
                scheduled
                  ? 'bg-[#22C55E]/12 border-[#22C55E]/30 text-[#22C55E]'
                  : 'bg-[#121216] border-[#222228] text-[#71717A]'
              }`}
            >
              <span
                className={`w-1.5 h-1.5 rounded-full ${
                  scheduled ? 'bg-[#22C55E]' : 'bg-[#71717A]'
                }`}
              />
              {scheduled ? 'Queued' : 'Draft'}
            </motion.span>
          </AnimatePresence>
        </div>

        <div
          role="radiogroup"
          aria-label="Choose scheduled delivery time"
          className="grid grid-cols-3 gap-1 p-1 rounded-lg bg-[#121216] border border-[#222228]"
        >
          {SCHEDULE_SLOTS.map((slot) => {
            const isSelected = slot.id === activeSlot;
            return (
              <button
                key={slot.id}
                type="button"
                role="radio"
                aria-checked={isSelected}
                onClick={() => handleSelectSlot(slot.id)}
                className={`relative py-1.5 px-0.5 sm:px-1 rounded-md font-mono text-[9.5px] sm:text-[10px] whitespace-nowrap tabular-nums transition-colors duration-150 ${
                  isSelected
                    ? 'text-[#F4F4F5]'
                    : 'text-[#71717A] hover:text-[#A1A1AA]'
                }`}
              >
                {isSelected && (
                  <motion.span
                    layoutId="schedule-slot-indicator"
                    transition={
                      prefersReduced
                        ? { duration: 0 }
                        : { type: 'spring', stiffness: 440, damping: 32 }
                    }
                    className="absolute inset-0 rounded-md bg-[#18181D] border border-[#32323C]"
                  />
                )}
                <span className="relative z-10">{slot.short}</span>
              </button>
            );
          })}
        </div>

        <div className="flex items-center justify-between gap-2 pt-1.5 border-t border-[#222228]">
          <div className="flex items-center gap-1.5 min-w-0 font-mono text-[10.5px] text-[#A1A1AA] tabular-nums">
            <Clock size={12} className="text-[#71717A] shrink-0" />
            <AnimatePresence mode="wait" initial={false}>
              <motion.span
                key={`${selectedSlot.id}-${scheduled ? 's' : 'u'}`}
                initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={prefersReduced ? { opacity: 0 } : { opacity: 0, y: -4 }}
                transition={{ duration: 0.18, ease: SMOOTH_EASE }}
                className="truncate"
              >
                {scheduled ? `Queued · ${selectedSlot.detail}` : selectedSlot.detail}
              </motion.span>
            </AnimatePresence>
          </div>

          <motion.button
            type="button"
            onClick={() => setScheduled((prev) => !prev)}
            whileTap={prefersReduced ? undefined : { scale: 0.95 }}
            aria-pressed={scheduled}
            className={`relative h-7 px-2.5 rounded-lg text-[11px] font-medium inline-flex items-center gap-1.5 shrink-0 border transition-colors duration-200 overflow-hidden ${
              scheduled
                ? 'bg-[#22C55E]/15 border-[#22C55E]/35 text-[#22C55E] hover:bg-[#22C55E]/20'
                : 'bg-[#E85D3F] border-[#E85D3F] text-[#F4F4F5] hover:bg-[#F26D50]'
            }`}
          >
            <AnimatePresence mode="wait" initial={false}>
              {scheduled ? (
                <motion.span
                  key="scheduled-state"
                  initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 8, scale: 0.9 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={prefersReduced ? { opacity: 0 } : { opacity: 0, y: -8, scale: 0.9 }}
                  transition={{ type: 'spring', stiffness: 460, damping: 28 }}
                  className="inline-flex items-center gap-1"
                >
                  <Check size={12} weight="bold" />
                  <span>Scheduled</span>
                </motion.span>
              ) : (
                <motion.span
                  key="schedule-state"
                  initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={prefersReduced ? { opacity: 0 } : { opacity: 0, x: 8, y: -6 }}
                  transition={{ type: 'spring', stiffness: 460, damping: 28 }}
                  className="inline-flex items-center gap-1"
                >
                  <PaperPlaneTilt size={12} weight="fill" />
                  <span>Schedule</span>
                </motion.span>
              )}
            </AnimatePresence>
          </motion.button>
        </div>
      </div>

      <div className="mt-5">
        <h3 className="font-serif-display text-xl text-[#F4F4F5] mb-1.5">Schedule Messages</h3>
        <p className="text-sm text-[#A1A1AA] leading-relaxed">
          Queue essays, reader updates, and follow-up notes to send at the exact hour your audience reads most.
        </p>
      </div>
    </BentoCardShell>
  );
}

function WritingAssistCard() {
  const prefersReduced = useReducedMotion();
  const [refined, setRefined] = useState(false);

  const handleRefine = () => {
    setRefined((prev) => !prev);
  };

  return (
    <BentoCardShell index={2}>
      <div className="min-h-[144px] sm:h-36 rounded-xl bg-[#0A0A0C] border border-[#222228] p-3.5 sm:p-4 flex flex-col justify-between gap-2.5 overflow-hidden">
        <div className="space-y-1.5">
          <div className="font-mono text-[10px] text-[#71717A]">
            {refined ? 'Sharpened headline' : 'Rough draft note'}
          </div>
          <AnimatePresence mode="wait" initial={false}>
            <motion.p
              key={refined ? 'refined' : 'rough'}
              initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 5 }}
              animate={{ opacity: 1, y: 0 }}
              exit={prefersReduced ? { opacity: 0 } : { opacity: 0, y: -5 }}
              transition={{ duration: 0.22, ease: SMOOTH_EASE }}
              className={
                refined
                  ? 'font-serif-display text-lg text-[#F4F4F5] leading-snug'
                  : 'font-sans text-sm text-[#71717A] leading-snug'
              }
            >
              {refined
                ? 'The Architecture of Calm Reading Rooms'
                : 'thoughts on why quiet library layouts make better reading pages'}
            </motion.p>
          </AnimatePresence>
        </div>

        <div className="flex items-center justify-between gap-2 pt-2 border-t border-[#222228]">
          <div className="flex items-center gap-2 font-mono text-[11px] text-[#71717A]">
            <span>{refined ? 'Architecture · Design' : 'Untagged draft'}</span>
          </div>
          <button
            type="button"
            onClick={handleRefine}
            className="inline-flex items-center gap-1.5 h-7 px-3 rounded-lg bg-[#121216] hover:bg-[#18181D] border border-[#222228] hover:border-[#32323C] text-xs font-medium text-[#F4F4F5] whitespace-nowrap transition-colors"
          >
            <Sparkle size={13} className="text-[#E85D3F]" />
            <span>{refined ? 'Reset' : 'Refine'}</span>
          </button>
        </div>
      </div>

      <div className="mt-5">
        <h3 className="font-serif-display text-xl text-[#F4F4F5] mb-1.5">Quiet Writing Assist</h3>
        <p className="text-sm text-[#A1A1AA] leading-relaxed">
          Tighten headlines, summarize long drafts, and organize topics on demand without surrendering your own voice.
        </p>
      </div>
    </BentoCardShell>
  );
}

const EXPLAINER_STEPS = [
  {
    id: 'english',
    langLabel: 'English',
    depthLabel: 'Low · Qwen 3.5',
    excerpt:
      'Quiet reading layouts reduce visual friction and hold reader attention longer.',
    progress: 0,
    thumbLeft: '0%',
  },
  {
    id: 'hindi',
    langLabel: 'हिन्दी',
    depthLabel: 'Med · SEA-LION',
    excerpt:
      'शांत और साफ़ लेआउट पाठकों का ध्यान भटकाए बिना पढ़ने का अनुभव बेहतर बनाते हैं।',
    progress: 0.5,
    thumbLeft: '50%',
  },
  {
    id: 'hinglish',
    langLabel: 'Hinglish',
    depthLabel: 'High · DeepSeek',
    excerpt:
      'Calm typography aur minimal clutter long-form essays ko bina fatigue ke samajhne mein madad karte hain.',
    progress: 1,
    thumbLeft: '100%',
  },
];

function MultilingualExplainerCard() {
  const prefersReduced = useReducedMotion();
  const [activeStep, setActiveStep] = useState(0);
  const [isHovered, setIsHovered] = useState(false);
  const intervalRef = useRef(null);

  const stopCycle = () => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
  };

  useEffect(() => {
    if (!isHovered || prefersReduced) {
      stopCycle();
      return undefined;
    }
    intervalRef.current = setInterval(() => {
      setActiveStep((prev) => (prev + 1) % EXPLAINER_STEPS.length);
    }, 1800);
    return stopCycle;
  }, [isHovered, prefersReduced]);

  const handleEnter = () => {
    setIsHovered(true);
    setActiveStep((prev) => (prev === 0 ? 1 : prev));
  };

  const handleLeave = () => {
    stopCycle();
    setIsHovered(false);
    setActiveStep(0);
  };

  const handleBlurCapture = (e) => {
    if (!e.currentTarget.contains(e.relatedTarget)) {
      handleLeave();
    }
  };

  const current = EXPLAINER_STEPS[activeStep] || EXPLAINER_STEPS[0];

  return (
    <BentoCardShell index={3}>
      <div
        data-testid="multilingual-explainer-card"
        onMouseEnter={handleEnter}
        onMouseLeave={handleLeave}
        onFocusCapture={() => setIsHovered(true)}
        onBlurCapture={handleBlurCapture}
        className="h-36 rounded-xl bg-[#0A0A0C] border border-[#222228] hover:border-[#32323C] p-3 flex flex-col justify-between overflow-hidden transition-[border-color] duration-200"
      >
        <div className="flex items-center justify-between gap-1.5 min-w-0">
          <div className="flex items-center gap-1 min-w-0 overflow-hidden">
            {EXPLAINER_STEPS.map((step, idx) => {
              const selected = idx === activeStep;
              return (
                <button
                  key={step.id}
                  type="button"
                  onMouseEnter={() => setActiveStep(idx)}
                  onClick={() => setActiveStep(idx)}
                  aria-pressed={selected}
                  className={`relative px-1.5 py-0.5 rounded-md font-mono text-[9.5px] whitespace-nowrap transition-[border-color,background-color] duration-150 ${
                    selected
                      ? 'text-[#F4F4F5]'
                      : 'text-[#71717A] hover:text-[#A1A1AA]'
                  }`}
                >
                  {selected && (
                    <motion.span
                      layoutId="bento-explainer-lang-pill"
                      transition={
                        prefersReduced
                          ? { duration: 0 }
                          : { type: 'spring', stiffness: 360, damping: 30 }
                      }
                      className="absolute inset-0 rounded-md bg-[#18181D] border border-[#32323C]"
                    />
                  )}
                  <span className="relative z-10 inline-flex items-center gap-1">
                    {selected && (
                      <span
                        aria-hidden="true"
                        className="w-1 h-1 rounded-full bg-[#E85D3F] shrink-0"
                      />
                    )}
                    <span>{step.langLabel}</span>
                  </span>
                </button>
              );
            })}
            <span
              aria-hidden="true"
              className="hidden sm:inline-flex px-1.5 py-0.5 rounded-md font-mono text-[9.5px] text-[#71717A] whitespace-nowrap"
            >
              বাংলা
            </span>
          </div>

          <span className="font-mono text-[9px] text-[#71717A] whitespace-nowrap shrink-0 tabular-nums">
            +10 langs
          </span>
        </div>

        <div className="h-[42px] flex items-center overflow-hidden px-0.5">
          <AnimatePresence mode="wait" initial={false}>
            <motion.p
              key={current.id}
              initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={prefersReduced ? { opacity: 0 } : { opacity: 0, y: -4 }}
              transition={{ duration: 0.24, ease: SMOOTH_EASE }}
              className="text-[11.5px] text-[#D4D4D8] leading-[1.48] line-clamp-2"
            >
              &ldquo;{current.excerpt}&rdquo;
            </motion.p>
          </AnimatePresence>
        </div>

        <div className="space-y-1.5 pt-1">
          <div className="relative px-1">
            <div
              className="relative h-[2px] w-full rounded-full"
              style={{ backgroundColor: 'var(--nx-border)' }}
            >
              <motion.div
                animate={{ scaleX: current.progress }}
                transition={
                  prefersReduced
                    ? { duration: 0 }
                    : { type: 'spring', stiffness: 320, damping: 26 }
                }
                className="absolute inset-0 bg-[#E85D3F] origin-left rounded-full"
              />
              <motion.span
                aria-hidden="true"
                animate={{ left: current.thumbLeft }}
                transition={
                  prefersReduced
                    ? { duration: 0 }
                    : { type: 'spring', stiffness: 320, damping: 26 }
                }
                className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-2 h-2 rounded-full bg-[#E85D3F]"
              />
            </div>
          </div>

          <div className="flex items-center justify-between gap-1">
            {EXPLAINER_STEPS.map((step, idx) => {
              const active = idx === activeStep;
              return (
                <button
                  key={step.id}
                  type="button"
                  onMouseEnter={() => setActiveStep(idx)}
                  onClick={() => setActiveStep(idx)}
                  className={`font-mono text-[8.5px] sm:text-[9px] whitespace-nowrap leading-none transition-[opacity,transform] duration-150 ${
                    active
                      ? 'text-[#E85D3F] font-medium'
                      : 'text-[#71717A] hover:text-[#A1A1AA]'
                  }`}
                >
                  {step.depthLabel}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <div className="mt-5">
        <h3 className="font-serif-display text-xl text-[#F4F4F5] mb-1.5">
          Multilingual Explainer
        </h3>
        <p className="text-sm text-[#A1A1AA] leading-relaxed">
          Break down any essay into clear takeaways across 14 Indian languages, tuned from quick summaries to deep reasoning.
        </p>
      </div>
    </BentoCardShell>
  );
}

function SafeDeliveryCard() {
  return (
    <BentoCardShell index={4}>
      <div className="min-h-[144px] sm:h-36 rounded-xl bg-[#0A0A0C] border border-[#222228] px-2.5 sm:px-4 py-3 flex items-center justify-between gap-1.5 sm:gap-2">
        <div className="flex flex-col items-center gap-1.5 text-center w-14 sm:w-20 shrink-0">
          <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-lg bg-[#121216] border border-[#222228] flex items-center justify-center text-[#A1A1AA]">
            <FileText size={16} />
          </div>
          <span className="font-mono text-[9.5px] sm:text-[10px] text-[#71717A]">Draft</span>
        </div>

        <div className="flex-1 h-px bg-[#222228]" aria-hidden="true" />

        <div className="flex flex-col items-center gap-1.5 text-center px-1 sm:px-2 min-w-0">
          <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-lg bg-[#121216] border border-[#E85D3F]/45 flex items-center justify-center text-[#E85D3F]">
            <ShieldCheck size={18} weight="regular" />
          </div>
          <span className="font-mono text-[9.5px] sm:text-[10px] text-[#F4F4F5] leading-tight max-w-[108px] sm:max-w-[118px]">
            Clean Formatting &amp; Account Protection
          </span>
        </div>

        <div className="flex-1 h-px bg-[#222228]" aria-hidden="true" />

        <div className="flex flex-col items-center gap-1.5 text-center w-14 sm:w-20 shrink-0">
          <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-lg bg-[#121216] border border-[#22C55E]/40 flex items-center justify-center text-[#22C55E]">
            <BookOpen size={16} />
          </div>
          <span className="font-mono text-[9.5px] sm:text-[10px] text-[#71717A] leading-tight">
            Published Reader
          </span>
        </div>
      </div>

      <div className="mt-5">
        <h3 className="font-serif-display text-xl text-[#F4F4F5] mb-1.5">Safe by Default</h3>
        <p className="text-sm text-[#A1A1AA] leading-relaxed">
          Every published essay is cleanly formatted and every writer account is verified before stories reach the feed.
        </p>
      </div>
    </BentoCardShell>
  );
}

const FACT_CHECK_ROWS = [
  {
    id: 'node-fetch',
    verdict: 'verified',
    claim: 'Native fetch ships in Node 22',
    source: 'nodejs.org',
    stagger: 0.08,
  },
  {
    id: 'redis-latency',
    verdict: 'partially_true',
    claim: 'Redis keeps reads under 1ms',
    source: 'redis.io',
    stagger: 0.2,
  },
  {
    id: 'http3-tcp',
    verdict: 'disputed',
    claim: 'HTTP/3 runs over TCP sockets',
    source: 'rfc-editor.org',
    stagger: 0.32,
  },
];

function FactCheckStatusIcon({ verdict }) {
  if (verdict === 'verified') {
    return (
      <span className="w-3.5 h-3.5 rounded-full bg-[#22C55E]/15 border border-[#22C55E]/70 text-[#22C55E] flex items-center justify-center shrink-0">
        <Check size={8} weight="bold" />
      </span>
    );
  }
  if (verdict === 'partially_true') {
    return (
      <span className="w-3.5 h-3.5 rounded-full bg-[#F59E0B]/15 border border-[#F59E0B]/70 flex items-center justify-center shrink-0">
        <span className="w-1.5 h-1.5 rounded-full bg-[#F59E0B]" />
      </span>
    );
  }
  return (
    <span className="w-3.5 h-3.5 rounded-full bg-[#E85D3F]/15 border border-[#E85D3F]/75 text-[#E85D3F] flex items-center justify-center shrink-0">
      <X size={8} weight="bold" />
    </span>
  );
}

function LiveFactCheckCard() {
  const prefersReduced = useReducedMotion();
  const [isHovered, setIsHovered] = useState(false);
  const [scanCycle, setScanCycle] = useState(0);
  const [hoveredRow, setHoveredRow] = useState(null);

  const handleEnter = () => {
    setIsHovered(true);
    setScanCycle((prev) => prev + 1);
  };

  const handleLeave = () => {
    setIsHovered(false);
    setHoveredRow(null);
  };

  return (
    <BentoCardShell index={5}>
      <div
        data-testid="live-fact-check-card"
        onMouseEnter={handleEnter}
        onMouseLeave={handleLeave}
        className="relative h-36 rounded-xl bg-[#0A0A0C] border border-[#222228] hover:border-[#32323C] p-3 flex flex-col justify-between overflow-hidden transition-[border-color] duration-200"
      >
        {isHovered && !prefersReduced && scanCycle > 0 && (
          <motion.div
            key={scanCycle}
            aria-hidden="true"
            initial={{ y: 0, opacity: 0 }}
            animate={{ y: 144, opacity: [0, 0.9, 0.9, 0] }}
            transition={{ duration: 0.65, ease: SMOOTH_EASE }}
            className="pointer-events-none absolute inset-x-0 top-0 z-10 h-px bg-gradient-to-r from-transparent via-[#E85D3F] to-transparent"
          />
        )}

        <div className="flex items-center justify-between gap-2 px-2 py-1 rounded-md bg-[#121216] border border-[#222228]">
          <div className="flex items-center gap-1.5 min-w-0">
            <motion.span
              aria-hidden="true"
              animate={
                isHovered && !prefersReduced
                  ? { scale: [1, 1.35, 1], opacity: [0.8, 1, 0.8] }
                  : { scale: 1, opacity: 0.75 }
              }
              transition={
                isHovered && !prefersReduced
                  ? { duration: 1.2, repeat: Infinity, ease: 'easeInOut' }
                  : { duration: 0.2 }
              }
              className="w-1.5 h-1.5 rounded-full bg-[#E85D3F] shrink-0"
            />
            <span className="font-mono text-[9.5px] text-[#D4D4D8] truncate">
              Web Search · GLM-5.2
            </span>
          </div>
          <span className="font-mono text-[9px] text-[#71717A] whitespace-nowrap shrink-0 tabular-nums">
            3 claims · live
          </span>
        </div>

        <div className="flex flex-col gap-1 pt-1">
          {FACT_CHECK_ROWS.map((row, idx) => {
            const rowActive = hoveredRow === idx;
            return (
              <div
                key={row.id}
                onMouseEnter={() => setHoveredRow(idx)}
                onMouseLeave={() => setHoveredRow(null)}
                className={`flex items-center justify-between gap-2 px-2 py-1 rounded-md border transition-[border-color,background-color] duration-150 ${
                  rowActive
                    ? 'bg-[#121216] border-[#32323C]'
                    : 'bg-transparent border-transparent'
                }`}
              >
                <div className="flex items-center gap-2 min-w-0">
                  <motion.span
                    animate={
                      isHovered && !prefersReduced
                        ? { scale: 1, opacity: 1 }
                        : { scale: 0.88, opacity: 0.72 }
                    }
                    transition={{
                      duration: 0.22,
                      delay: isHovered && !prefersReduced ? row.stagger : 0,
                      ease: SMOOTH_EASE,
                    }}
                    className="inline-flex shrink-0"
                  >
                    <FactCheckStatusIcon verdict={row.verdict} />
                  </motion.span>
                  <span
                    className={`text-[11px] truncate leading-tight ${
                      rowActive ? 'text-[#F4F4F5]' : 'text-[#D4D4D8]'
                    }`}
                  >
                    {row.claim}
                  </span>
                </div>

                <motion.span
                  animate={
                    rowActive || (isHovered && !prefersReduced)
                      ? { opacity: rowActive ? 1 : 0.92 }
                      : { opacity: 0.65 }
                  }
                  transition={{
                    duration: 0.2,
                    delay: isHovered && !prefersReduced && !rowActive ? row.stagger : 0,
                  }}
                  className={`inline-flex items-center gap-0.5 font-mono text-[9px] px-1.5 py-0.5 rounded border whitespace-nowrap shrink-0 transition-[border-color,background-color] duration-150 ${
                    rowActive
                      ? 'bg-[#18181D] border-[#32323C] text-[#F4F4F5]'
                      : 'bg-[#121216] border-[#222228] text-[#A1A1AA]'
                  }`}
                >
                  <span>{row.source}</span>
                  <motion.span
                    animate={
                      (rowActive || isHovered) && !prefersReduced
                        ? { x: 1.5, y: -1.5 }
                        : { x: 0, y: 0 }
                    }
                    transition={{
                      type: 'spring',
                      stiffness: 420,
                      damping: 26,
                      delay: isHovered && !prefersReduced && !rowActive ? row.stagger : 0,
                    }}
                    className="inline-flex"
                  >
                    <ArrowUpRight size={9} weight="bold" />
                  </motion.span>
                </motion.span>
              </div>
            );
          })}
        </div>
      </div>

      <div className="mt-5">
        <h3 className="font-serif-display text-xl text-[#F4F4F5] mb-1.5">
          Live Fact-Check
        </h3>
        <p className="text-sm text-[#A1A1AA] leading-relaxed">
          Verify dates, statistics, and technical claims in any essay against live web sources with direct inline citations.
        </p>
      </div>
    </BentoCardShell>
  );
}

export default function BentoShowcaseGrid({ onOpenPalette }) {
  return (
    <section className="w-full px-4 sm:px-10 lg:px-14 py-14 sm:py-20 border-t border-[#222228]">
      <div className="max-w-xl mb-8 sm:mb-12">
        <p className="font-mono text-xs text-[#71717A] mb-2.5 sm:mb-3">Built for focus</p>
        <h2 className="font-serif-display text-2xl sm:text-4xl text-[#F4F4F5] text-balance">
          Everything you need, nothing you don&rsquo;t.
        </h2>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        <ShortcutCard onOpenPalette={onOpenPalette} />
        <ScheduleMessagesCard />
        <WritingAssistCard />
        <MultilingualExplainerCard />
        <SafeDeliveryCard />
        <LiveFactCheckCard />
      </div>
    </section>
  );
}

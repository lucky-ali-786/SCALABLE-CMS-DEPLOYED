import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  Archive,
  Bookmark,
  BookOpen,
  Calendar,
  Check,
  Clock,
  Command,
  FileText,
  Globe,
  Loader2,
  Search,
  Send,
  ShieldCheck,
  Sparkles,
  X,
} from 'lucide-react';

const SMOOTH_EASE = [0.22, 1, 0.36, 1];

function BentoCardShell({
  children,
  index = 0,
  className = '',
  onHoverChange,
  testId,
}) {
  const prefersReduced = useReducedMotion();

  const handleEnter = () => {
    if (onHoverChange) onHoverChange(true);
  };

  const handleLeave = () => {
    if (onHoverChange) onHoverChange(false);
  };

  return (
    <motion.div
      data-testid={testId}
      initial={prefersReduced ? false : { opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.14 }}
      whileHover={prefersReduced ? undefined : { y: -3 }}
      transition={{
        opacity: { duration: 0.45, delay: index * 0.05, ease: SMOOTH_EASE },
        y: { type: 'spring', stiffness: 360, damping: 28 },
      }}
      onMouseEnter={handleEnter}
      onMouseLeave={handleLeave}
      onFocusCapture={handleEnter}
      onBlurCapture={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) handleLeave();
      }}
      className={`min-w-0 w-full bg-[#121216] border border-[#222228] hover:border-[#32323C] rounded-2xl p-5 sm:p-6 flex flex-col justify-between transition-colors duration-200 ${className}`}
    >
      {children}
    </motion.div>
  );
}

const SHORTCUT_ROWS = [
  {
    id: 'reading-list',
    label: 'Reading List · Saved essays (4)',
    icon: Bookmark,
    hint: '',
  },
  {
    id: 'open-draft',
    label: 'Open Draft · Issue #18 · Reader Note',
    icon: FileText,
    hint: '↵',
  },
  {
    id: 'archived',
    label: 'Archived · Quiet Library Layouts',
    icon: Archive,
    hint: '',
  },
];

const SHORTCUT_QUERIES = ['draft', 'reading'];

function ShortcutCard({ onOpenPalette }) {
  const prefersReduced = useReducedMotion();
  const [hovered, setHovered] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [typedQuery, setTypedQuery] = useState('');
  const [rowsVisible, setRowsVisible] = useState(false);
  const [activeRow, setActiveRow] = useState(1);
  const [rowLocked, setRowLocked] = useState(false);
  const timersRef = useRef([]);
  const intervalsRef = useRef([]);

  const clearAll = () => {
    timersRef.current.forEach((id) => clearTimeout(id));
    timersRef.current = [];
    intervalsRef.current.forEach((id) => clearInterval(id));
    intervalsRef.current = [];
  };

  useEffect(() => clearAll, []);

  const startTypingSequence = (queryIndex) => {
    const target = SHORTCUT_QUERIES[queryIndex % SHORTCUT_QUERIES.length];
    let charIdx = 0;
    setTypedQuery('');
    const typeId = setInterval(() => {
      charIdx += 1;
      setTypedQuery(target.slice(0, charIdx));
      if (charIdx >= target.length) {
        clearInterval(typeId);
        const nextTimer = setTimeout(() => {
          startTypingSequence(queryIndex + 1);
        }, 1600);
        timersRef.current.push(nextTimer);
      }
    }, 95);
    intervalsRef.current.push(typeId);
  };

  const handleHoverChange = (next) => {
    clearAll();
    setHovered(next);
    if (!next) {
      setDrawerOpen(false);
      setRowsVisible(false);
      setTypedQuery('');
      setActiveRow(1);
      setRowLocked(false);
      return;
    }

    if (prefersReduced) {
      setDrawerOpen(true);
      setTypedQuery('draft');
      setRowsVisible(true);
      setActiveRow(1);
      return;
    }

    const openTimer = setTimeout(() => {
      setDrawerOpen(true);
      startTypingSequence(0);
    }, 140);
    const rowsTimer = setTimeout(() => {
      setRowsVisible(true);
    }, 260);
    timersRef.current.push(openTimer, rowsTimer);
  };

  useEffect(() => {
    if (!hovered || !rowsVisible || rowLocked || prefersReduced) return undefined;
    const cycleId = setInterval(() => {
      setActiveRow((prev) => (prev + 1) % SHORTCUT_ROWS.length);
    }, 2100);
    return () => clearInterval(cycleId);
  }, [hovered, rowsVisible, rowLocked, prefersReduced]);

  return (
    <BentoCardShell
      index={0}
      testId="shortcut-card"
      onHoverChange={handleHoverChange}
      className="flex-1 min-h-[268px]"
    >
      <div className="flex-1 min-h-[188px] rounded-xl bg-[#0A0A0C] border border-[#222228] p-3.5 sm:p-4 flex flex-col items-center justify-center relative overflow-hidden">
        <motion.div
          animate={
            hovered && !prefersReduced
              ? { y: -6 }
              : { y: 0 }
          }
          transition={{ type: 'spring', stiffness: 420, damping: 30 }}
          className="flex items-center gap-2.5 shrink-0"
        >
          <motion.button
            type="button"
            onClick={onOpenPalette}
            aria-label="Open command search"
            whileTap={prefersReduced ? undefined : { y: 2, scale: 0.95 }}
            animate={
              hovered && !prefersReduced
                ? { y: 2, scale: 0.96 }
                : { y: 0, scale: 1 }
            }
            transition={{ type: 'spring', stiffness: 460, damping: 28 }}
            className={`w-10 h-10 rounded-xl bg-[#121216] border text-[#F4F4F5] flex items-center justify-center shadow-[0_2px_0_0_#222228] transition-colors duration-200 ${
              hovered ? 'border-[#E85D3F]' : 'border-[#32323C]'
            }`}
          >
            <Command size={17} strokeWidth={1.75} />
          </motion.button>
          <span className="font-mono text-xs text-[#71717A]">+</span>
          <motion.button
            type="button"
            onClick={onOpenPalette}
            aria-label="Press K to search"
            whileTap={prefersReduced ? undefined : { y: 2, scale: 0.95 }}
            animate={
              hovered && !prefersReduced
                ? { y: 2, scale: 0.96 }
                : { y: 0, scale: 1 }
            }
            transition={{ type: 'spring', stiffness: 460, damping: 28 }}
            className={`w-10 h-10 rounded-xl bg-[#121216] border text-[#F4F4F5] font-mono text-sm font-medium flex items-center justify-center shadow-[0_2px_0_0_#222228] transition-colors duration-200 ${
              hovered ? 'border-[#E85D3F]' : 'border-[#32323C]'
            }`}
          >
            K
          </motion.button>
        </motion.div>

        <div className="w-full max-w-[320px] mt-2.5 min-h-[118px] flex flex-col justify-center">
          <AnimatePresence mode="wait" initial={false}>
            {drawerOpen ? (
              <motion.div
                key="palette-drawer"
                initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 8, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={prefersReduced ? { opacity: 0 } : { opacity: 0, y: 6, scale: 0.98 }}
                transition={{ duration: 0.22, ease: SMOOTH_EASE }}
                className="w-full rounded-lg bg-[#121216] border border-[#222228] overflow-hidden"
              >
                <div className="flex items-center gap-1.5 px-2.5 py-1.5 border-b border-[#222228] font-mono text-[10.5px]">
                  <span className="text-[#E85D3F]">&gt;</span>
                  <span className="text-[#F4F4F5] min-h-[15px] inline-flex items-center">
                    {typedQuery}
                    <motion.span
                      aria-hidden="true"
                      animate={
                        prefersReduced
                          ? { opacity: 1 }
                          : { opacity: [1, 1, 0, 0] }
                      }
                      transition={{
                        duration: 0.9,
                        repeat: Infinity,
                        times: [0, 0.5, 0.51, 1],
                      }}
                      className="inline-block w-[5px] h-3 ml-0.5 bg-[#E85D3F]"
                    />
                  </span>
                  <span className="ml-auto text-[9.5px] text-[#71717A]">ESC</span>
                </div>

                <div className="p-1 space-y-0.5">
                  {SHORTCUT_ROWS.map((item, idx) => {
                    const Icon = item.icon;
                    const isActive = activeRow === idx;
                    return (
                      <motion.button
                        key={item.id}
                        type="button"
                        onClick={onOpenPalette}
                        onMouseEnter={() => {
                          setRowLocked(true);
                          setActiveRow(idx);
                        }}
                        onFocus={() => {
                          setRowLocked(true);
                          setActiveRow(idx);
                        }}
                        initial={prefersReduced ? false : { opacity: 0, x: -4 }}
                        animate={
                          rowsVisible
                            ? { opacity: 1, x: 0 }
                            : { opacity: 0, x: -4 }
                        }
                        transition={{
                          duration: 0.18,
                          delay: prefersReduced ? 0 : idx * 0.055,
                          ease: SMOOTH_EASE,
                        }}
                        className={`relative w-full flex items-center gap-2 px-2.5 py-1.5 rounded-md font-mono text-[10px] text-left transition-colors duration-150 ${
                          isActive
                            ? 'text-[#F4F4F5]'
                            : 'text-[#A1A1AA] hover:text-[#F4F4F5]'
                        }`}
                      >
                        {isActive && (
                          <motion.span
                            layoutId="shortcut-focus-rail"
                            transition={
                              prefersReduced
                                ? { duration: 0 }
                                : { type: 'spring', stiffness: 420, damping: 32 }
                            }
                            className="absolute inset-0 rounded-md bg-[#18181D] border-l-2 border-[#E85D3F]"
                          />
                        )}
                        <Icon
                          size={11}
                          strokeWidth={1.75}
                          className={`relative z-10 shrink-0 ${
                            isActive ? 'text-[#E85D3F]' : 'text-[#71717A]'
                          }`}
                        />
                        <span className="relative z-10 truncate flex-1">{item.label}</span>
                        {item.hint && isActive && (
                          <span className="relative z-10 text-[#E85D3F] shrink-0">
                            {item.hint}
                          </span>
                        )}
                      </motion.button>
                    );
                  })}
                </div>
              </motion.div>
            ) : (
              <motion.div
                key="palette-idle"
                initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: -3 }}
                animate={{ opacity: 1, y: 0 }}
                exit={prefersReduced ? { opacity: 0 } : { opacity: 0, y: -3 }}
                transition={{ duration: 0.18, ease: SMOOTH_EASE }}
                className="flex justify-center"
              >
                <button
                  type="button"
                  onClick={onOpenPalette}
                  className="font-mono text-[11px] text-[#71717A] hover:text-[#F4F4F5] transition-colors"
                >
                  Jump to any story, topic, or writer
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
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

function SafeDeliveryCard() {
  const prefersReduced = useReducedMotion();
  const [hovered, setHovered] = useState(false);
  const [stage, setStage] = useState(0);
  const [runKey, setRunKey] = useState(0);
  const timersRef = useRef([]);

  const clearTimers = () => {
    timersRef.current.forEach((id) => clearTimeout(id));
    timersRef.current = [];
  };

  useEffect(() => clearTimers, []);

  const handleHoverChange = (next) => {
    clearTimers();
    setHovered(next);
    if (!next) {
      setStage(0);
      return;
    }

    setRunKey((prev) => prev + 1);
    if (prefersReduced) {
      setStage(3);
      return;
    }

    setStage(1);
    timersRef.current.push(
      setTimeout(() => setStage(2), 540),
      setTimeout(() => setStage(3), 1040)
    );
  };

  const shieldActive = stage >= 2;
  const readerSafe = stage >= 3;

  return (
    <BentoCardShell
      index={1}
      testId="safe-by-default-card"
      onHoverChange={handleHoverChange}
      className="flex-1 min-h-[268px]"
    >
      <div className="flex-1 min-h-[188px] rounded-xl bg-[#0A0A0C] border border-[#222228] px-3 sm:px-4 py-4 flex flex-col justify-between overflow-hidden">
        <div className="flex-1 flex flex-col justify-center">
          <div className="relative h-6 mb-1.5 flex items-center justify-center">
            <AnimatePresence mode="wait">
              {stage === 1 && !prefersReduced && (
                <motion.div
                  key={`incoming-${runKey}`}
                  initial={{ x: '-58%', opacity: 0 }}
                  animate={{ x: '0%', opacity: [0, 1, 1] }}
                  exit={{ opacity: 0, scale: 0.92 }}
                  transition={{ duration: 0.5, ease: SMOOTH_EASE }}
                  className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-[#121216] border border-[#32323C] font-mono text-[9px] whitespace-nowrap"
                >
                  <span className="text-rose-500">&lt;script&gt;alert()&lt;/script&gt;</span>
                  <span className="text-[#D4D4D8]">Clean Text</span>
                </motion.div>
              )}
              {stage === 2 && !prefersReduced && (
                <motion.div
                  key={`stripping-${runKey}`}
                  initial={{ opacity: 0, scale: 0.96 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, y: 4 }}
                  transition={{ duration: 0.22, ease: SMOOTH_EASE }}
                  className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-[#121216] border border-rose-500/40 font-mono text-[9px] whitespace-nowrap"
                >
                  <span className="text-rose-500 line-through">&lt;script&gt;</span>
                  <span className="text-[#22C55E]">Clean Text</span>
                </motion.div>
              )}
              {stage === 3 && (
                <motion.div
                  key={`clean-${runKey}`}
                  initial={prefersReduced ? { opacity: 1 } : { x: '0%', opacity: 0 }}
                  animate={prefersReduced ? { opacity: 1 } : { x: '48%', opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.42, ease: SMOOTH_EASE }}
                  className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-[#22C55E]/10 border border-[#22C55E]/35 font-mono text-[9px] text-[#22C55E] whitespace-nowrap"
                >
                  <Check size={9} strokeWidth={2.4} />
                  <span>Safe Text</span>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <div className="flex items-start justify-between gap-1.5 sm:gap-2">
            <div className="flex flex-col items-center gap-1.5 text-center w-[88px] sm:w-[106px] shrink-0">
              <div className="w-9 h-9 rounded-lg bg-[#121216] border border-[#222228] flex items-center justify-center text-[#A1A1AA]">
                <FileText size={16} strokeWidth={1.65} />
              </div>
              <span className="font-mono text-[10px] text-[#71717A]">Draft</span>
              <span className="font-mono text-[8px] leading-[1.3] px-1.5 py-1 rounded bg-[#121216] border border-[#222228] inline-flex flex-col items-center whitespace-nowrap">
                <span className="text-[#A1A1AA]">&lt;p&gt;Hi&lt;/p&gt;</span>
                <span className={shieldActive ? 'text-rose-500 line-through' : 'text-rose-500'}>
                  &lt;script&gt;..&lt;/script&gt;
                </span>
              </span>
            </div>

            <div className="relative flex-1 h-0 border-t border-[#222228] mt-[18px] overflow-visible" aria-hidden="true">
              {stage >= 1 && !prefersReduced && (
                <motion.span
                  key={`left-pulse-${runKey}`}
                  initial={{ left: '0%', opacity: 0 }}
                  animate={{ left: '100%', opacity: [0, 1, 1, 0] }}
                  transition={{ duration: 0.48, ease: SMOOTH_EASE }}
                  className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-2 h-2 rounded-full bg-rose-500"
                />
              )}
            </div>

            <div className="relative flex flex-col items-center gap-1.5 text-center px-1 min-w-0 shrink-0">
              <div className="relative">
                {shieldActive && !prefersReduced && (
                  <motion.span
                    key={`ring-${runKey}`}
                    aria-hidden="true"
                    initial={{ scale: 0.85, opacity: 0.85 }}
                    animate={{ scale: 1.65, opacity: 0 }}
                    transition={{ duration: 0.55, ease: SMOOTH_EASE }}
                    className="pointer-events-none absolute inset-0 rounded-lg border border-[#E85D3F]"
                  />
                )}
                <motion.div
                  animate={
                    shieldActive && !prefersReduced
                      ? { scale: [1, 1.08, 1] }
                      : { scale: 1 }
                  }
                  transition={{ duration: 0.3, ease: SMOOTH_EASE }}
                  className={`relative w-10 h-10 rounded-lg bg-[#121216] border flex items-center justify-center text-[#E85D3F] transition-colors duration-200 ${
                    shieldActive ? 'border-[#E85D3F]' : 'border-[#E85D3F]/45'
                  }`}
                >
                  <ShieldCheck size={20} strokeWidth={1.7} />
                </motion.div>
              </div>
              <span className="font-mono text-[9.5px] sm:text-[10px] text-[#F4F4F5] leading-tight whitespace-nowrap">
                XSS Protection
              </span>
              <div className="h-5 flex items-start justify-center">
                <AnimatePresence>
                  {stage >= 2 && (
                    <motion.span
                      key={`stripped-${runKey}`}
                      initial={prefersReduced ? { opacity: 1, y: 0 } : { opacity: 0, y: -6, scale: 0.92 }}
                      animate={
                        stage === 2
                          ? { opacity: 1, y: 0, scale: 1 }
                          : { opacity: 0.85, y: 3, scale: 0.96 }
                      }
                      exit={{ opacity: 0, y: 8 }}
                      transition={{ duration: 0.28, ease: SMOOTH_EASE }}
                      className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full bg-rose-500/10 border border-rose-500/35 font-mono text-[8.5px] text-rose-500 whitespace-nowrap"
                    >
                      <X size={8} strokeWidth={2.5} />
                      XSS Stripped
                    </motion.span>
                  )}
                </AnimatePresence>
              </div>
            </div>

            <div className="relative flex-1 h-0 border-t border-[#222228] mt-[18px] overflow-visible" aria-hidden="true">
              {stage >= 2 && !prefersReduced && (
                <motion.span
                  key={`right-pulse-${runKey}`}
                  initial={{ left: '0%', opacity: 0 }}
                  animate={{ left: '100%', opacity: [0, 1, 1, 0] }}
                  transition={{ duration: 0.45, ease: SMOOTH_EASE }}
                  className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-2 h-2 rounded-full bg-[#22C55E]"
                />
              )}
            </div>

            <div className="flex flex-col items-center gap-1.5 text-center w-[78px] sm:w-[100px] shrink-0">
              <motion.div
                animate={
                  readerSafe && !prefersReduced
                    ? { scale: [1, 1.07, 1] }
                    : { scale: 1 }
                }
                transition={{ duration: 0.3, ease: SMOOTH_EASE }}
                className={`w-9 h-9 rounded-lg bg-[#121216] border flex items-center justify-center text-[#22C55E] transition-colors duration-200 ${
                  readerSafe ? 'border-[#22C55E]' : 'border-[#22C55E]/40'
                }`}
              >
                <BookOpen size={16} strokeWidth={1.65} />
              </motion.div>
              <span className="font-mono text-[9.5px] sm:text-[10px] text-[#71717A] leading-tight">
                Safe HTML Only
              </span>
              <span className="font-mono text-[8.5px] text-[#71717A] leading-tight hidden sm:inline">
                Published Reader
              </span>
            </div>
          </div>
        </div>

        <div className="h-5 pt-2 flex items-center justify-center">
          <motion.span
            initial={false}
            animate={
              readerSafe || hovered && prefersReduced
                ? { opacity: 1, y: 0 }
                : { opacity: 0, y: 4 }
            }
            transition={{ duration: 0.22, ease: SMOOTH_EASE }}
            className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-[#22C55E]/10 border border-[#22C55E]/35 font-mono text-[10px] text-[#22C55E]"
          >
            <span className="w-1.5 h-1.5 rounded-full bg-[#22C55E]" />
            0 Threats · Safe
          </motion.span>
        </div>
      </div>

      <div className="mt-5">
        <h3 className="font-serif-display text-xl text-[#F4F4F5] mb-1.5">XSS-Safe by Default</h3>
        <p className="text-sm text-[#A1A1AA] leading-relaxed">
          Every published post is automatically sanitized to strip malicious scripts and unsafe HTML—keeping every reader&rsquo;s browser protected.
        </p>
      </div>
    </BentoCardShell>
  );
}

const FACT_CHECK_CLAIMS = [
  {
    id: 'launch-date',
    verdict: 'correct',
    badge: 'Correct',
    title: 'Launched in July 2023',
    phrase: 'launched in July 2023',
    detail: 'Verified · Lifted off on July 14, 2023.',
    step: 1,
  },
  {
    id: 'south-pole',
    verdict: 'correct',
    badge: 'Correct',
    title: 'First to land near the Moon\u2019s south pole',
    phrase: 'first mission to land near the Moon\u2019s south pole',
    detail: 'Verified · Soft-landed on August 23, 2023.',
    step: 2,
  },
  {
    id: 'ninety-days',
    verdict: 'incorrect',
    badge: 'Incorrect',
    title: 'Took 90 days to reach lunar orbit',
    phrase: 'took 90 days to reach lunar orbit',
    detail: 'Correction · The journey took about 40 days, not 90.',
    step: 3,
  },
];

function FactCheckStatusIcon({ verdict, lit }) {
  if (!lit) {
    return (
      <span className="w-4 h-4 rounded-full bg-[#121216] border border-[#32323C] flex items-center justify-center shrink-0">
        <span className="w-1.5 h-1.5 rounded-full bg-[#71717A]" />
      </span>
    );
  }
  if (verdict === 'correct') {
    return (
      <span className="w-4 h-4 rounded-full bg-[#22C55E]/15 border border-[#22C55E] text-[#22C55E] flex items-center justify-center shrink-0">
        <Check size={9} strokeWidth={2.5} />
      </span>
    );
  }
  return (
    <span className="w-4 h-4 rounded-full bg-rose-500/15 border border-rose-500 text-rose-500 flex items-center justify-center shrink-0">
      <X size={9} strokeWidth={2.5} />
    </span>
  );
}

function LiveFactCheckCard() {
  const prefersReduced = useReducedMotion();
  const [phase, setPhase] = useState('idle');
  const [claimStep, setClaimStep] = useState(0);
  const [pinned, setPinned] = useState(false);
  const [hoveredRow, setHoveredRow] = useState(null);
  const [runKey, setRunKey] = useState(0);
  const timersRef = useRef([]);

  const clearTimers = () => {
    timersRef.current.forEach((id) => clearTimeout(id));
    timersRef.current = [];
  };

  useEffect(() => clearTimers, []);

  const runCheckSequence = () => {
    clearTimers();
    setRunKey((prev) => prev + 1);
    if (prefersReduced) {
      setPhase('done');
      setClaimStep(3);
      return;
    }
    setPhase('checking');
    setClaimStep(0);
    timersRef.current.push(
      setTimeout(() => setPhase('scanning'), 350),
      setTimeout(() => setClaimStep(1), 540),
      setTimeout(() => setClaimStep(2), 860),
      setTimeout(() => setClaimStep(3), 1180),
      setTimeout(() => setPhase('done'), 1400)
    );
  };

  const resetSequence = () => {
    clearTimers();
    setPhase('idle');
    setClaimStep(0);
    setHoveredRow(null);
  };

  const handleHoverChange = (next) => {
    if (pinned) return;
    if (next) {
      runCheckSequence();
    } else {
      resetSequence();
    }
  };

  const handleButtonClick = () => {
    if (pinned) {
      setPinned(false);
      resetSequence();
      return;
    }
    setPinned(true);
    if (phase === 'idle') {
      runCheckSequence();
    }
  };

  const renderPhraseClass = (step, verdict, idx) => {
    const lit = claimStep >= step;
    const emphasized = hoveredRow === idx;
    if (!lit) {
      return 'text-[#D4D4D8] transition-colors duration-200';
    }
    if (verdict === 'correct') {
      return `text-[#F4F4F5] underline decoration-[#22C55E] decoration-2 underline-offset-4 px-0.5 rounded-sm transition-colors duration-200 ${
        emphasized ? 'bg-[#22C55E]/20' : 'bg-[#22C55E]/10'
      }`;
    }
    return `text-[#F4F4F5] line-through decoration-rose-500 decoration-2 px-0.5 rounded-sm transition-colors duration-200 ${
      emphasized ? 'bg-rose-500/20' : 'bg-rose-500/10'
    }`;
  };

  const isChecking = phase === 'checking';
  const isScanning = phase === 'scanning';
  const isDone = phase === 'done';

  return (
    <BentoCardShell
      index={2}
      testId="live-fact-check-card"
      onHoverChange={handleHoverChange}
      className="flex-1 min-h-[556px]"
    >
      <div className="mb-6">
        <h3 className="font-serif-display text-2xl text-[#F4F4F5] mb-2">
          Live Fact-Check
        </h3>
        <p className="text-sm text-[#A1A1AA] leading-relaxed max-w-lg">
          Click fact-check on any article to verify every claim and statement against live sources with AI. Each phrase is scanned inline and marked clearly as correct or incorrect—with instant context and corrections right beside the text.
        </p>
      </div>

      <div className="flex-1 rounded-xl bg-[#0A0A0C] border border-[#222228] p-4 sm:p-5 flex flex-col justify-between gap-4 overflow-hidden">
        <div className="space-y-3">
          <div className="flex items-center justify-between gap-2 px-3 py-2 rounded-lg bg-[#121216] border border-[#222228]">
            <div className="flex items-center gap-2 min-w-0">
              <span
                aria-hidden="true"
                className={`w-2 h-2 rounded-full shrink-0 transition-colors duration-200 ${
                  isDone ? 'bg-[#22C55E]' : 'bg-[#E85D3F]'
                }`}
              />
              <span className="font-mono text-[10.5px] sm:text-[11px] text-[#F4F4F5] truncate">
                Reader Preview · Essay Excerpt
              </span>
            </div>

            <div className="relative shrink-0">
              {(isChecking || isScanning) && !prefersReduced && (
                <motion.span
                  key={`btn-ripple-${runKey}`}
                  aria-hidden="true"
                  initial={{ scale: 0.9, opacity: 0.75 }}
                  animate={{ scale: 1.35, opacity: 0 }}
                  transition={{ duration: 0.45, ease: SMOOTH_EASE }}
                  className="pointer-events-none absolute inset-0 rounded-md border border-[#E85D3F]"
                />
              )}
              <motion.button
                type="button"
                onClick={handleButtonClick}
                aria-pressed={pinned}
                animate={
                  isChecking && !prefersReduced
                    ? { scale: 0.94 }
                    : { scale: 1 }
                }
                whileTap={prefersReduced ? undefined : { scale: 0.94 }}
                transition={{ type: 'spring', stiffness: 460, damping: 28 }}
                className={`relative inline-flex items-center gap-1.5 h-7 px-2.5 rounded-md font-mono text-[10px] font-medium whitespace-nowrap border transition-colors duration-200 ${
                  isDone
                    ? 'bg-[#22C55E]/15 border-[#22C55E]/40 text-[#22C55E]'
                    : isChecking || isScanning
                      ? 'bg-[#E85D3F] border-[#E85D3F] text-[#F4F4F5]'
                      : 'bg-[#18181D] border-[#32323C] text-[#F4F4F5] hover:border-[#E85D3F]'
                }`}
              >
                {isChecking || isScanning ? (
                  <Loader2 size={11} strokeWidth={2.2} className={prefersReduced ? '' : 'animate-spin'} />
                ) : isDone ? (
                  <Check size={11} strokeWidth={2.4} />
                ) : (
                  <Search size={11} strokeWidth={2} className="text-[#E85D3F]" />
                )}
                <span>
                  {isDone
                    ? 'Checked · 3 Claims'
                    : isChecking || isScanning
                      ? 'Checking...'
                      : 'Fact Check'}
                </span>
              </motion.button>
            </div>
          </div>

          <div className="relative rounded-lg bg-[#121216] border border-[#222228] px-3.5 py-3 overflow-hidden">
            {isScanning && !prefersReduced && (
              <motion.div
                key={`scan-beam-${runKey}`}
                aria-hidden="true"
                initial={{ left: '-8%', opacity: 0 }}
                animate={{ left: '104%', opacity: [0, 0.95, 0.95, 0] }}
                transition={{ duration: 1.05, ease: SMOOTH_EASE }}
                className="pointer-events-none absolute top-0 bottom-0 w-10 bg-gradient-to-r from-transparent via-[#E85D3F]/25 to-transparent border-r border-[#E85D3F]"
              />
            )}
            <p className="font-mono text-[10px] text-[#71717A] mb-1.5">Essay paragraph</p>
            <p className="relative z-10 text-[12.5px] sm:text-[13px] text-[#A1A1AA] leading-[1.85]">
              &ldquo;India&rsquo;s Chandrayaan-3{' '}
              <span className={renderPhraseClass(1, 'correct', 0)}>
                launched in July 2023
              </span>
              {claimStep >= 1 && (
                <span className="inline-flex items-center justify-center ml-0.5 mr-0.5 text-[#22C55E] align-baseline" aria-hidden="true">
                  <Check size={11} strokeWidth={2.6} />
                </span>
              )}
              {' '}and became the{' '}
              <span className={renderPhraseClass(2, 'correct', 1)}>
                first mission to land near the Moon&rsquo;s south pole
              </span>
              {claimStep >= 2 && (
                <span className="inline-flex items-center justify-center ml-0.5 mr-0.5 text-[#22C55E] align-baseline" aria-hidden="true">
                  <Check size={11} strokeWidth={2.6} />
                </span>
              )}
              , though it{' '}
              <span className={renderPhraseClass(3, 'incorrect', 2)}>
                took 90 days to reach lunar orbit
              </span>
              {claimStep >= 3 && (
                <span className="inline-flex items-center justify-center ml-0.5 text-rose-500 align-baseline" aria-hidden="true">
                  <X size={11} strokeWidth={2.6} />
                </span>
              )}
              .&rdquo;
            </p>
          </div>
        </div>

        <div className="relative flex-1 flex flex-col justify-center ml-3 pl-6 sm:pl-7 py-1 space-y-3">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute left-0 top-6 bottom-6 w-0 border-l border-[#222228] overflow-visible"
          >
            {isScanning && !prefersReduced && (
              <motion.div
                key={`rail-pulse-${runKey}`}
                initial={{ y: '-20%', opacity: 0 }}
                animate={{ y: '180%', opacity: [0, 1, 1, 0] }}
                transition={{ duration: 1.05, ease: SMOOTH_EASE }}
                className="w-px -ml-px h-16 bg-gradient-to-b from-transparent via-[#E85D3F] to-transparent"
              />
            )}
          </div>

          {FACT_CHECK_CLAIMS.map((row, idx) => {
            const lit = claimStep >= row.step;
            const rowActive = hoveredRow === idx;
            const isCorrect = row.verdict === 'correct';

            return (
              <motion.div
                key={row.id}
                onMouseEnter={() => setHoveredRow(idx)}
                onMouseLeave={() => setHoveredRow(null)}
                animate={
                  lit && !prefersReduced
                    ? { opacity: 1, x: 0 }
                    : { opacity: lit ? 1 : 0.62, x: 0 }
                }
                transition={{ duration: 0.24, ease: SMOOTH_EASE }}
                className={`relative min-w-0 rounded-lg border px-3 py-2.5 transition-colors duration-200 ${
                  rowActive
                    ? isCorrect
                      ? 'bg-[#18181D] border-[#22C55E]/50'
                      : 'bg-[#18181D] border-rose-500/50'
                    : lit
                      ? 'bg-[#18181D] border-[#32323C]'
                      : 'bg-[#121216] border-[#222228]'
                }`}
              >
                <span
                  aria-hidden="true"
                  className="absolute -left-[32px] sm:-left-[36px] top-3.5 flex items-center justify-center"
                >
                  <FactCheckStatusIcon verdict={row.verdict} lit={lit} />
                </span>

                <div className="flex flex-wrap sm:flex-nowrap items-center justify-between gap-2 mb-1">
                  <span
                    className={`text-[12px] sm:text-[12.5px] font-medium leading-snug transition-colors duration-200 ${
                      lit || rowActive ? 'text-[#F4F4F5]' : 'text-[#A1A1AA]'
                    }`}
                  >
                    {row.title}
                  </span>

                  <span
                    className={`inline-flex items-center gap-1 font-mono text-[9.5px] px-1.5 py-0.5 rounded border whitespace-nowrap shrink-0 transition-colors duration-200 ${
                      !lit
                        ? 'bg-[#0A0A0C] border-[#222228] text-[#71717A]'
                        : isCorrect
                          ? 'bg-[#22C55E]/10 border-[#22C55E]/35 text-[#22C55E]'
                          : 'bg-rose-500/10 border-rose-500/35 text-rose-500'
                    }`}
                  >
                    {lit ? row.badge : 'Pending'}
                  </span>
                </div>

                <p className="font-mono text-[10px] sm:text-[10.5px] text-[#A1A1AA] leading-snug">
                  {row.detail}
                </p>
              </motion.div>
            );
          })}
        </div>

        <div className="pt-3 border-t border-[#222228] flex items-center justify-between gap-2 font-mono text-[10.5px] tabular-nums">
          <span className={isDone ? 'text-[#F4F4F5]' : 'text-[#71717A]'}>
            {isDone
              ? '2 Correct · 1 Incorrect · Verified live'
              : isChecking || isScanning
                ? 'Scanning claims against live sources...'
                : 'Hover to run AI fact-check'}
          </span>
          <span className="text-[#71717A] whitespace-nowrap shrink-0">
            {pinned ? 'Pinned' : isDone ? 'Click to pin' : '3 claims'}
          </span>
        </div>
      </div>
    </BentoCardShell>
  );
}

const MULTILINGUAL_ITEMS = [
  {
    id: 'english',
    label: 'English',
    rtl: false,
    quote: 'Small daily habits compound quietly—improving by just 1% each day transforms your results over months.',
    summary: 'Tiny, steady 1% daily improvements quietly add up to remarkable long-term results.',
    takeaways: [
      'Consistency beats rare bursts of heavy effort',
      'Small gains compound into major progress over months',
    ],
    whyItMatters: 'Focus on repeatable daily routines instead of waiting for dramatic breakthroughs.',
  },
  {
    id: 'hindi',
    label: 'हिन्दी',
    rtl: false,
    quote: 'छोटी-छोटी रोज़ की आदतें चुपचाप बढ़कर बड़ा असर दिखाती हैं—हर दिन बस 1% सुधार महीनों में आपके नतीजे बदल देता है।',
    summary: 'रोज़ सिर्फ 1% का छोटा सुधार समय के साथ बहुत बड़ा बदलाव लाता है।',
    takeaways: [
      'कभी-कभार की भारी मेहनत से रोज़ की निरंतरता बेहतर है',
      'महीनों में छोटे कदम बड़े परिणाम बन जाते हैं',
    ],
    whyItMatters: 'अचानक बड़े चमत्कार की जगह रोज़ दोहराई जा सकने वाली आदतों पर ध्यान दें।',
  },
  {
    id: 'hinglish',
    label: 'Hinglish',
    rtl: false,
    quote: 'Chhoti daily habits chupchaap compound hoti hain—roz sirf 1% better hone se mahinon mein results bilkul badal jaate hain.',
    summary: 'Roz sirf 1% ka steady improvement mahinon mein huge results create karta hai.',
    takeaways: [
      'Consistency always beats occasional heavy effort',
      'Chhote daily steps milkar bada progress banate hain',
    ],
    whyItMatters: 'Ek din ke bade breakthrough se zyada repeatable daily routine matter karta hai.',
  },
  {
    id: 'bengali',
    label: 'বাংলা',
    rtl: false,
    quote: 'প্রতিদিনের ছোট অভ্যাস নীরবে জমা হয়ে বড় ফল দেয়—প্রতিদিন মাত্র ১% উন্নতি কয়েক মাসে আপনার ফলাফল বদলে দেয়।',
    summary: 'প্রতিদিন মাত্র ১% ধারাবাহিক উন্নতি দীর্ঘমেয়াদে অসাধারণ ফল এনে দেয়।',
    takeaways: [
      'হঠাৎ কঠোর পরিশ্রমের চেয়ে নিয়মিত চর্চা বেশি কার্যকর',
      'ছোট ছোট অগ্রগতি কয়েক মাসে বড় সাফল্যে পরিণত হয়',
    ],
    whyItMatters: 'বড় পরিবর্তনের অপেক্ষা না করে প্রতিদিনের সহজ অভ্যাসে মনোযোগ দিন।',
  },
  {
    id: 'tamil',
    label: 'தமிழ்',
    rtl: false,
    quote: 'சிறிய அன்றாடப் பழக்கங்கள் அமைதியாகப் பெருகுகின்றன—ஒவ்வொரு நாளும் 1% முன்னேற்றம் மாதங்களில் உங்கள் முடிவுகளை மாற்றும்.',
    summary: 'தினமும் 1% முன்னேற்றம் காலப்போக்கில் மிகப் பெரிய மாற்றத்தை உருவாக்குகிறது.',
    takeaways: [
      'திடீர் முயற்சியை விட தொடர்ச்சியான பயிற்சி சிறந்தது',
      'சிறிய வளர்ச்சிகள் மாதங்களில் பெரிய வெற்றியாக மாறும்',
    ],
    whyItMatters: 'பெரிய திருப்பத்திற்காக காத்திருக்காமல் அன்றாடப் பழக்கங்களில் கவனம் செலுத்துங்கள்.',
  },
  {
    id: 'telugu',
    label: 'తెలుగు',
    rtl: false,
    quote: 'చిన్న రోజువారీ అలవాట్లు నిశ్శబ్దంగా పెరుగుతాయి—ప్రతిరోజూ కేవలం 1% మెరుగుదల నెలల్లో మీ ఫలితాలను మార్చేస్తుంది.',
    summary: 'రోజుకు 1% స్థిరమైన మెరుగుదల నెలల్లో అద్భుతమైన ఫలితాలను ఇస్తుంది.',
    takeaways: [
      'అప్పుడప్పుడు చేసే భారీ శ్రమ కంటే నిరంతర సాధన మెరుగైనది',
      'చిన్న అడుగులు కలిసి పెద్ద పురోగతిగా మారుతాయి',
    ],
    whyItMatters: 'ఒక్కసారిగా జరిగే మార్పు కంటే రోజూ కొనసాగించే అలవాట్లపై దృష్టి పెట్టండి.',
  },
  {
    id: 'marathi',
    label: 'मराठी',
    rtl: false,
    quote: 'दररोजच्या छोट्या सवयी शांतपणे वाढत जातात—रोज फक्त 1% सुधारणा काही महिन्यांत तुमचे परिणाम बदलून टाकते.',
    summary: 'दररोजची फक्त 1% सुधारणा कालांतराने मोठा बदल घडवून आणते.',
    takeaways: [
      'कधीतरी केलेल्या मोठ्या प्रयत्नांपेक्षा सातत्य अधिक प्रभावी असते',
      'छोटी प्रगती महिन्यांतून मोठ्या यशात रूपांतरित होते',
    ],
    whyItMatters: 'मोठ्या बदलाची वाट पाहण्याऐवजी रोजच्या सोप्या सवयींवर लक्ष केंद्रित करा.',
  },
  {
    id: 'gujarati',
    label: 'ગુજરાતી',
    rtl: false,
    quote: 'નાની રોજિંદી આદતો ચૂપચાપ વધતી રહે છે—દરરોજ માત્ર 1% સુધારો મહિનાઓમાં તમારા પરિણામો બદલી નાખે છે.',
    summary: 'રોજનો ફક્ત 1% સતત સુધારો લાંબા ગાળે મોટું પરિણામ આપે છે.',
    takeaways: [
      'ક્યારેક કરેલા ભારે પ્રયત્ન કરતાં નિયમિતતા વધુ અસરકારક છે',
      'નાના પગલાં મહિનાઓમાં મોટી પ્રગતિ બની જાય છે',
    ],
    whyItMatters: 'અચાનક ચમત્કારની રાહ જોવાને બદલે રોજિંદી આદતો પર ધ્યાન આપો.',
  },
  {
    id: 'kannada',
    label: 'ಕನ್ನಡ',
    rtl: false,
    quote: 'ಸಣ್ಣ ದೈನಂದಿನ ಅಭ್ಯಾಸಗಳು ಮೌನವಾಗಿ ಬೆಳೆಯುತ್ತವೆ—ಪ್ರತಿದಿನ ಕೇವಲ 1% ಸುಧಾರಣೆ ತಿಂಗಳುಗಳಲ್ಲಿ ನಿಮ್ಮ ಫಲಿತಾಂಶಗಳನ್ನು ಬದಲಾಯಿಸುತ್ತದೆ.',
    summary: 'ಪ್ರತಿದಿನದ 1% ನಿರಂತರ ಸುಧಾರಣೆ ತಿಂಗಳುಗಳಲ್ಲಿ ದೊಡ್ಡ ಬದಲಾವಣೆ ತರುತ್ತದೆ.',
    takeaways: [
      'ಅಪರೂಪದ ಭಾರೀ ಶ್ರಮಕ್ಕಿಂತ ನಿಯಮಿತ ಅಭ್ಯಾಸವೇ ಉತ್ತಮ',
      'ಸಣ್ಣ ಹೆಜ್ಜೆಗಳು ಸೇರಿ ದೊಡ್ಡ ಪ್ರಗತಿಯಾಗುತ್ತವೆ',
    ],
    whyItMatters: 'ದೊಡ್ಡ ತಿರುವಿಗಾಗಿ ಕಾಯುವ ಬದಲು ದೈನಂದಿನ ಸುಲಭ ಅಭ್ಯಾಸಗಳ ಮೇಲೆ ಗಮನ ಕೊಡಿ.',
  },
  {
    id: 'malayalam',
    label: 'മലയാളം',
    rtl: false,
    quote: 'ചെറിയ ദൈനംദിന ശീലങ്ങൾ നിശബ്ദമായി വളരുന്നു—ഓരോ ദിവസവും വെറും 1% മെച്ചപ്പെടുന്നത് മാസങ്ങൾക്കുള്ളിൽ നിങ്ങളുടെ ഫലങ്ങളെ മാറ്റുന്നു.',
    summary: 'ദിവസേനയുള്ള 1% സ്ഥിരമായ വളർച്ച കാലക്രമേണ വലിയ മാറ്റമുണ്ടാക്കുന്നു.',
    takeaways: [
      'വല്ലപ്പോഴുമുള്ള കഠിനശ്രമത്തേക്കാൾ തുടർച്ചയായ ശീലമാണ് മികച്ചത്',
      'ചെറിയ ചുവടുകൾ മാസങ്ങൾക്കുള്ളിൽ വലിയ പുരോഗതിയാകും',
    ],
    whyItMatters: 'വലിയ മാറ്റത്തിനായി കാത്തിരിക്കാതെ ദൈനംദിന ലളിതമായ ശീലങ്ങളിൽ ശ്രദ്ധിക്കുക.',
  },
  {
    id: 'punjabi',
    label: 'ਪੰਜਾਬੀ',
    rtl: false,
    quote: 'ਛੋਟੀਆਂ ਰੋਜ਼ਾਨਾ ਆਦਤਾਂ ਚੁੱਪਚਾਪ ਵਧਦੀਆਂ ਹਨ—ਹਰ ਰੋਜ਼ ਸਿਰਫ਼ 1% ਸੁਧਾਰ ਮਹੀਨਿਆਂ ਵਿੱਚ ਤੁਹਾਡੇ ਨਤੀਜੇ ਬਦਲ ਦਿੰਦਾ ਹੈ।',
    summary: 'ਰੋਜ਼ ਦਾ ਸਿਰਫ਼ 1% ਲਗਾਤਾਰ ਸੁਧਾਰ ਮਹੀਨਿਆਂ ਵਿੱਚ ਵੱਡਾ ਫ਼ਰਕ ਪਾਉਂਦਾ ਹੈ।',
    takeaways: [
      'ਕਦੇ-ਕਦਾਈਂ ਦੀ ਵੱਡੀ ਮਿਹਨਤ ਨਾਲੋਂ ਰੋਜ਼ ਦੀ ਲਗਾਤਾਰਤਾ ਬਿਹਤਰ ਹੈ',
      'ਛੋਟੇ ਕਦਮ ਮਿਲ ਕੇ ਵੱਡੀ ਤਰੱਕੀ ਬਣ ਜਾਂਦੇ ਹਨ',
    ],
    whyItMatters: 'ਵੱਡੇ ਚਮਤਕਾਰ ਦੀ ਉਡੀਕ ਦੀ ਬਜਾਏ ਰੋਜ਼ਾਨਾ ਆਸਾਨ ਆਦਤਾਂ ਉੱਤੇ ਧਿਆਨ ਦਿਓ।',
  },
  {
    id: 'odia',
    label: 'ଓଡ଼ିଆ',
    rtl: false,
    quote: 'ଛୋଟ ଦୈନନ୍ଦିନ ଅଭ୍ୟାସ ନୀରବରେ ବଢ଼ିଥାଏ—ପ୍ରତିଦିନ ମାତ୍ର ୧% ଉନ୍ନତି କିଛି ମାସରେ ଆପଣଙ୍କ ଫଳାଫଳ ବଦଳାଇ ଦିଏ।',
    summary: 'ପ୍ରତିଦିନ ମାତ୍ର ୧% ନିରନ୍ତର ଉନ୍ନତି ସମୟକ୍ରମେ ବଡ଼ ପରିବର୍ତ୍ତନ ଆଣେ।',
    takeaways: [
      'ହଠାତ୍ ବଡ଼ ପରିଶ୍ରମଠାରୁ ନିୟମିତ ଅଭ୍ୟାସ ଅଧିକ ଫଳପ୍ରଦ',
      'ଛୋଟ ପଦକ୍ଷେପ ମିଶି ବଡ଼ ଅଗ୍ରଗତିରେ ପରିଣତ ହୁଏ',
    ],
    whyItMatters: 'ବଡ଼ ପରିବର୍ତ୍ତନକୁ ଅପେକ୍ଷା ନ କରି ଦୈନନ୍ଦିନ ସହଜ ଅଭ୍ୟାସରେ ଧ୍ୟାନ ଦିଅନ୍ତୁ।',
  },
  {
    id: 'assamese',
    label: 'অসমীয়া',
    rtl: false,
    quote: 'দৈনন্দিন সৰু অভ্যাসবোৰ নীৰৱে বাঢ়ি যায়—প্ৰতিদিনে মাত্ৰ ১% উন্নতিয়ে মাহৰ পাছত মাহ ধৰি আপোনাৰ ফলাফল সলনি কৰে।',
    summary: 'প্ৰতিদিনে মাত্ৰ ১% নিৰন্তৰ উন্নতিয়ে দীৰ্ঘম্যাদীভাৱে ডাঙৰ ফল আনে।',
    takeaways: [
      'কেতিয়াবা কৰা কঠিন পৰিশ্ৰমতকৈ নিয়মীয়া অভ্যাস বেছি কাৰ্যকৰী',
      'সৰু সৰু আগবাঢ়ি যোৱাই মাহৰ পাছত ডাঙৰ সাফল্য দিয়ে',
    ],
    whyItMatters: 'হঠাত ডাঙৰ পৰিৱৰ্তনৰ বাবে ৰৈ নাথাকি দৈনন্দিন সহজ অভ্যাসত মন দিয়ক।',
  },
  {
    id: 'urdu',
    label: 'اردو',
    rtl: true,
    quote: 'چھوٹی روزمرہ عادتیں خاموشی سے بڑھتی ہیں—ہر روز صرف 1% بہتری مہینوں میں آپ کے نتائج بدل دیتی ہے۔',
    summary: 'روزانہ صرف 1% مستقل بہتری وقت کے ساتھ نمایاں اور بڑا نتیجہ پیدا کرتی ہے۔',
    takeaways: [
      'کبھی کبھار کی بڑی کوشش سے مستقل مزاجی زیادہ مؤثر ہے',
      'چھوٹے قدم مہینوں میں بڑی کامیابی بن جاتے ہیں',
    ],
    whyItMatters: 'اچانک بڑے کمال کا انتظار کرنے کے بجائے قابلِ عمل روزمرہ عادتوں پر توجہ دیں۔',
  },
];

const AUTO_CYCLE_INDICES = [0, 1, 2, 3, 4, 6];

const DEPTH_STOPS = [
  { id: 'quick', label: 'Quick Summary', progress: 0, left: '0%' },
  { id: 'balanced', label: 'Balanced', progress: 0.5, left: '50%' },
  { id: 'deep', label: 'Deep Breakdown', progress: 1, left: '100%' },
];

function MultilingualExplainerCard() {
  const prefersReduced = useReducedMotion();
  const [activeLang, setActiveLang] = useState(0);
  const [depthIdx, setDepthIdx] = useState(2);
  const [userLockedLang, setUserLockedLang] = useState(false);
  const [hovered, setHovered] = useState(false);
  const cyclePosRef = useRef(0);

  const handleHoverChange = (isHovered) => {
    setHovered(isHovered);
    if (!isHovered && !userLockedLang) {
      cyclePosRef.current = 0;
      setActiveLang(0);
    }
  };

  useEffect(() => {
    if (!hovered || userLockedLang || prefersReduced) return undefined;
    const id = setInterval(() => {
      cyclePosRef.current = (cyclePosRef.current + 1) % AUTO_CYCLE_INDICES.length;
      setActiveLang(AUTO_CYCLE_INDICES[cyclePosRef.current]);
    }, 2200);
    return () => clearInterval(id);
  }, [hovered, userLockedLang, prefersReduced]);

  const handleSelectLang = (idx) => {
    setUserLockedLang(true);
    setActiveLang(idx);
  };

  const currentLang = MULTILINGUAL_ITEMS[activeLang] || MULTILINGUAL_ITEMS[0];
  const currentDepth = DEPTH_STOPS[depthIdx] || DEPTH_STOPS[2];

  return (
    <BentoCardShell
      index={3}
      testId="multilingual-explainer-card"
      onHoverChange={handleHoverChange}
      className="flex-1 min-h-[556px]"
    >
      <div className="mb-5">
        <h3 className="font-serif-display text-2xl text-[#F4F4F5] mb-2">
          Multilingual Explainer
        </h3>
        <p className="text-sm text-[#A1A1AA] leading-relaxed max-w-lg">
          Read and understand any essay in 14 Indian and global languages. Switch languages in one tap and adjust explanation depth—from a crisp summary to a full breakdown—while preserving the writer&rsquo;s exact meaning.
        </p>
      </div>

      <div className="flex-1 rounded-xl bg-[#0A0A0C] border border-[#222228] p-3.5 sm:p-4 flex flex-col justify-between gap-3.5 overflow-hidden">
        <div className="space-y-2">
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-[#121216] border border-[#222228] font-mono text-[9.5px] text-[#D4D4D8] whitespace-nowrap">
              <Globe size={10} strokeWidth={1.8} className="text-[#E85D3F]" />
              14 Languages Supported
            </span>
            {userLockedLang && (
              <button
                type="button"
                onClick={() => {
                  setUserLockedLang(false);
                  cyclePosRef.current = 0;
                  setActiveLang(0);
                }}
                className="font-mono text-[9.5px] text-[#71717A] hover:text-[#F4F4F5] transition-colors"
              >
                Auto-preview
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-1" role="group" aria-label="Choose explanation language">
            {MULTILINGUAL_ITEMS.map((item, idx) => {
              const selected = idx === activeLang;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleSelectLang(idx)}
                  aria-pressed={selected}
                  className={`relative px-1.5 py-0.5 rounded-md font-mono text-[9.5px] sm:text-[10px] whitespace-nowrap transition-colors duration-150 ${
                    selected ? 'text-[#F4F4F5]' : 'text-[#71717A] hover:text-[#A1A1AA]'
                  }`}
                >
                  {selected && (
                    <motion.span
                      layoutId="bento-explainer-lang-pill"
                      transition={
                        prefersReduced
                          ? { duration: 0 }
                          : { type: 'spring', stiffness: 380, damping: 30 }
                      }
                      className="absolute inset-0 rounded-md bg-[#18181D] border border-[#32323C]"
                    />
                  )}
                  <span className="relative z-10 inline-flex items-center gap-1">
                    {selected && (
                      <span
                        aria-hidden="true"
                        className="w-1.5 h-1.5 rounded-full bg-[#E85D3F] shrink-0"
                      />
                    )}
                    <span>{item.label}</span>
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="relative flex-1 flex flex-col justify-center ml-2.5 pl-4 sm:pl-5 space-y-3">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute left-0 top-5 bottom-5 w-0 border-l border-[#222228]"
          />

          <div className="relative rounded-lg bg-[#121216] border border-[#222228] px-3 py-2.5">
            <span
              aria-hidden="true"
              className="absolute -left-[20px] sm:-left-[24px] top-3.5 w-2 h-2 rounded-full bg-[#121216] border border-[#32323C]"
            />
            <div className="flex items-center justify-between gap-2 font-mono text-[9.5px] text-[#71717A] mb-1">
              <span>Original Essay</span>
              <span>Paragraph 02</span>
            </div>
            <p className="text-[11.5px] sm:text-[12px] text-[#A1A1AA] leading-relaxed">
              &ldquo;Small daily habits compound quietly—improving by just 1% each day transforms your results over months.&rdquo;
            </p>
          </div>

          <div className="relative rounded-lg bg-[#121216] border border-[#32323C] p-3.5 min-h-[168px] flex flex-col justify-between gap-2.5">
            <span
              aria-hidden="true"
              className="absolute -left-[20px] sm:-left-[24px] top-4 w-2 h-2 rounded-full bg-[#E85D3F]"
            />
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={`${currentLang.id}-${currentDepth.id}`}
                dir={currentLang.rtl ? 'rtl' : 'ltr'}
                initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 5 }}
                animate={{ opacity: 1, y: 0 }}
                exit={prefersReduced ? { opacity: 0 } : { opacity: 0, y: -5 }}
                transition={{ duration: 0.22, ease: SMOOTH_EASE }}
                className={`space-y-2.5 ${currentLang.rtl ? 'text-right' : 'text-left'}`}
              >
                {currentDepth.id === 'quick' ? (
                  <div className="space-y-1.5">
                    <span className="inline-block font-mono text-[9.5px] text-[#E85D3F]">
                      1-Line Summary
                    </span>
                    <p className="text-[13.5px] sm:text-[14px] text-[#F4F4F5] leading-[1.7] font-medium">
                      {currentLang.summary}
                    </p>
                  </div>
                ) : (
                  <>
                    <p className="text-[13px] sm:text-[13.5px] text-[#F4F4F5] leading-[1.7]">
                      &ldquo;{currentLang.quote}&rdquo;
                    </p>

                    <ul className="space-y-1.5 pt-2 border-t border-[#222228]">
                      {(currentDepth.id === 'balanced'
                        ? currentLang.takeaways.slice(0, 1)
                        : currentLang.takeaways
                      ).map((point) => (
                        <li
                          key={point}
                          className="flex items-start gap-2 text-[11.5px] text-[#A1A1AA] leading-[1.7]"
                        >
                          <span
                            aria-hidden="true"
                            className="w-1 h-1 rounded-full bg-[#E85D3F] mt-2 shrink-0"
                          />
                          <span>{point}</span>
                        </li>
                      ))}
                    </ul>

                    {currentDepth.id === 'deep' && (
                      <div className="pt-2 border-t border-[#222228] space-y-0.5">
                        <span className="block font-mono text-[9.5px] text-[#E85D3F]">
                          Why it matters
                        </span>
                        <p className="text-[11.5px] text-[#D4D4D8] leading-[1.7]">
                          {currentLang.whyItMatters}
                        </p>
                      </div>
                    )}
                  </>
                )}
              </motion.div>
            </AnimatePresence>

            <div className="flex items-center justify-between font-mono text-[9.5px] text-[#71717A] tabular-nums">
              <span>{currentLang.label}</span>
              <span>{currentDepth.label}</span>
            </div>
          </div>
        </div>

        <div className="space-y-2 pt-2 border-t border-[#222228]">
          <div className="relative px-1.5 py-1">
            <div className="relative h-0 w-full border-t-2 border-[#222228]">
              <motion.div
                animate={{ scaleX: currentDepth.progress }}
                transition={
                  prefersReduced
                    ? { duration: 0 }
                    : { type: 'spring', stiffness: 320, damping: 26 }
                }
                className="absolute -top-[2px] left-0 right-0 h-[2px] bg-[#E85D3F] origin-left rounded-full"
              />
              <motion.span
                aria-hidden="true"
                animate={{ left: currentDepth.left }}
                transition={
                  prefersReduced
                    ? { duration: 0 }
                    : { type: 'spring', stiffness: 320, damping: 26 }
                }
                className="absolute -top-[1px] -translate-y-1/2 -translate-x-1/2 w-2.5 h-2.5 rounded-full bg-[#E85D3F]"
              />
            </div>
          </div>

          <div className="flex items-center justify-between gap-1">
            {DEPTH_STOPS.map((stop, idx) => {
              const active = idx === depthIdx;
              return (
                <button
                  key={stop.id}
                  type="button"
                  onMouseEnter={() => setDepthIdx(idx)}
                  onClick={() => setDepthIdx(idx)}
                  aria-pressed={active}
                  className={`font-mono text-[9.5px] sm:text-[10px] whitespace-nowrap transition-colors duration-150 ${
                    active
                      ? 'text-[#E85D3F] font-medium'
                      : 'text-[#71717A] hover:text-[#A1A1AA]'
                  }`}
                >
                  {stop.label}
                </button>
              );
            })}
          </div>
        </div>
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
  const [manualScheduled, setManualScheduled] = useState(false);
  const [hoverScheduled, setHoverScheduled] = useState(false);
  const [hoverHighlight, setHoverHighlight] = useState(false);
  const timersRef = useRef([]);

  const clearTimers = () => {
    timersRef.current.forEach((id) => clearTimeout(id));
    timersRef.current = [];
  };

  useEffect(() => clearTimers, []);

  const handleHoverChange = (isHovered) => {
    clearTimers();
    if (!isHovered) {
      setHoverHighlight(false);
      setHoverScheduled(false);
      return;
    }
    setActiveSlot(SCHEDULE_SLOTS[1].id);
    setHoverHighlight(true);
    const timer = setTimeout(() => {
      setHoverScheduled(true);
    }, prefersReduced ? 0 : 220);
    timersRef.current.push(timer);
  };

  const selectedSlot =
    SCHEDULE_SLOTS.find((slot) => slot.id === activeSlot) || SCHEDULE_SLOTS[1];
  const isScheduled = manualScheduled || hoverScheduled;

  return (
    <BentoCardShell
      index={4}
      testId="schedule-messages-card"
      onHoverChange={handleHoverChange}
      className="flex-1 min-h-[268px]"
    >
      <div className="flex-1 min-h-[168px] rounded-xl bg-[#0A0A0C] border border-[#222228] p-3.5 sm:p-4 flex flex-col justify-between gap-3 overflow-hidden">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 min-w-0">
            <Calendar size={13} strokeWidth={1.75} className="text-[#E85D3F] shrink-0" />
            <span className="text-xs font-medium text-[#F4F4F5] truncate">
              Issue #18 · Reader Note
            </span>
          </div>

          <AnimatePresence mode="wait" initial={false}>
            <motion.span
              key={isScheduled ? 'queued' : 'draft'}
              initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: -4, scale: 0.94 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={prefersReduced ? { opacity: 0 } : { opacity: 0, y: 4, scale: 0.94 }}
              transition={{ duration: 0.18, ease: SMOOTH_EASE }}
              className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full font-mono text-[10px] border shrink-0 ${
                isScheduled
                  ? 'bg-[#22C55E]/15 border-[#22C55E]/35 text-[#22C55E]'
                  : 'bg-[#121216] border-[#222228] text-[#71717A]'
              }`}
            >
              <span
                className={`w-1.5 h-1.5 rounded-full ${
                  isScheduled ? 'bg-[#22C55E]' : 'bg-[#71717A]'
                }`}
              />
              {isScheduled ? 'Queued' : 'Draft'}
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
                onClick={() => {
                  setActiveSlot(slot.id);
                  setManualScheduled(false);
                }}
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
                    className={`absolute inset-0 rounded-md bg-[#18181D] border transition-colors duration-200 ${
                      hoverHighlight ? 'border-[#E85D3F]/60' : 'border-[#32323C]'
                    }`}
                  />
                )}
                <span className="relative z-10">{slot.short}</span>
              </button>
            );
          })}
        </div>

        <div className="flex items-center justify-between gap-2 pt-2 border-t border-[#222228]">
          <div className="flex items-center gap-1.5 min-w-0 font-mono text-[10.5px] text-[#A1A1AA] tabular-nums">
            <Clock size={12} strokeWidth={1.75} className="text-[#71717A] shrink-0" />
            <span className="truncate">{selectedSlot.detail}</span>
          </div>

          <motion.button
            type="button"
            onClick={() => setManualScheduled((prev) => !prev)}
            animate={
              hoverScheduled && !prefersReduced
                ? { scale: [1, 0.96, 1] }
                : { scale: 1 }
            }
            whileTap={prefersReduced ? undefined : { scale: 0.96 }}
            transition={{ duration: 0.24, ease: SMOOTH_EASE }}
            aria-pressed={isScheduled}
            className={`relative h-7 px-2.5 rounded-lg text-[11px] font-medium inline-flex items-center gap-1.5 shrink-0 border transition-colors duration-200 overflow-hidden ${
              isScheduled
                ? 'bg-[#22C55E]/15 border-[#22C55E]/35 text-[#22C55E]'
                : 'bg-[#E85D3F] border-[#E85D3F] text-[#F4F4F5] hover:bg-[#F26D50]'
            }`}
          >
            <AnimatePresence mode="wait" initial={false}>
              {isScheduled ? (
                <motion.span
                  key="scheduled-state"
                  initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={prefersReduced ? { opacity: 0 } : { opacity: 0, y: -6 }}
                  transition={{ duration: 0.18, ease: SMOOTH_EASE }}
                  className="inline-flex items-center gap-1"
                >
                  <span>Scheduled</span>
                  <Check size={12} strokeWidth={2.3} />
                </motion.span>
              ) : (
                <motion.span
                  key="schedule-state"
                  initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={prefersReduced ? { opacity: 0 } : { opacity: 0, y: -6 }}
                  transition={{ duration: 0.18, ease: SMOOTH_EASE }}
                  className="inline-flex items-center gap-1"
                >
                  <Send size={11} strokeWidth={1.9} />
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
  const [hovered, setHovered] = useState(false);
  const [refined, setRefined] = useState(false);
  const [pulseCount, setPulseCount] = useState(0);

  const handleToggleRefine = () => {
    setRefined((prev) => !prev);
    setPulseCount((prev) => prev + 1);
  };

  return (
    <BentoCardShell
      index={5}
      testId="writing-assist-card"
      onHoverChange={setHovered}
      className="flex-1 min-h-[268px]"
    >
      <div className="flex-1 min-h-[168px] rounded-xl bg-[#0A0A0C] border border-[#222228] p-4 flex flex-col justify-between gap-3 overflow-hidden">
        <div className="space-y-2">
          <div className="font-mono text-[10px] text-[#71717A]">
            {refined ? 'Sharpened headline' : 'Rough draft note'}
          </div>
          <div className="min-h-[52px] flex items-center">
            <AnimatePresence mode="wait" initial={false}>
              <motion.p
                key={refined ? 'refined' : 'rough'}
                initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 5 }}
                animate={{ opacity: 1, y: 0 }}
                exit={prefersReduced ? { opacity: 0 } : { opacity: 0, y: -5 }}
                transition={{ duration: 0.22, ease: SMOOTH_EASE }}
                className={
                  refined
                    ? 'font-serif-display text-[19px] text-[#F4F4F5] leading-snug'
                    : 'font-sans text-sm text-[#71717A] leading-snug'
                }
              >
                {refined
                  ? 'Why Quiet Library Layouts Hold Reader Attention Longer'
                  : 'thoughts on why quiet library layouts make better reading pages'}
              </motion.p>
            </AnimatePresence>
          </div>
        </div>

        <div className="flex items-center justify-between gap-2 pt-2.5 border-t border-[#222228]">
          <div className="min-w-0">
            <AnimatePresence mode="wait" initial={false}>
              {refined ? (
                <motion.div
                  key="topic-chips"
                  initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={prefersReduced ? { opacity: 0 } : { opacity: 0, y: -4 }}
                  transition={{ duration: 0.2, ease: SMOOTH_EASE }}
                  className="flex flex-wrap items-center gap-1.5"
                >
                  <span className="px-2 py-0.5 rounded-md bg-[#121216] border border-[#222228] font-mono text-[10px] text-[#D4D4D8]">
                    #typography
                  </span>
                  <span className="px-2 py-0.5 rounded-md bg-[#121216] border border-[#222228] font-mono text-[10px] text-[#D4D4D8]">
                    #reading
                  </span>
                </motion.div>
              ) : (
                <motion.span
                  key="untagged"
                  initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={prefersReduced ? { opacity: 0 } : { opacity: 0, y: -4 }}
                  transition={{ duration: 0.18, ease: SMOOTH_EASE }}
                  className="font-mono text-[11px] text-[#71717A]"
                >
                  Untagged draft
                </motion.span>
              )}
            </AnimatePresence>
          </div>

          <button
            type="button"
            aria-pressed={refined}
            onClick={handleToggleRefine}
            className={`inline-flex items-center gap-1.5 h-7 px-3 rounded-lg bg-[#121216] hover:bg-[#18181D] border text-xs font-medium text-[#F4F4F5] whitespace-nowrap transition-colors duration-200 shrink-0 ${
              hovered || refined ? 'border-[#E85D3F]/75' : 'border-[#222228] hover:border-[#32323C]'
            }`}
          >
            <motion.span
              key={pulseCount}
              aria-hidden="true"
              initial={pulseCount > 0 && !prefersReduced ? { rotate: 0, scale: 1 } : false}
              animate={
                pulseCount > 0 && !prefersReduced
                  ? { rotate: [0, 14, -8, 0], scale: [1, 1.18, 1] }
                  : { rotate: 0, scale: 1 }
              }
              transition={{ duration: 0.42, ease: SMOOTH_EASE }}
              className="inline-flex text-[#E85D3F]"
            >
              <Sparkles size={13} strokeWidth={1.75} />
            </motion.span>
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

export default function BentoShowcaseGrid({ onOpenPalette }) {
  return (
    <section
      aria-label="Platform features"
      className="w-full px-4 sm:px-10 lg:px-14 py-14 sm:py-20 border-t border-[#222228]"
    >
      <div className="max-w-xl mb-8 sm:mb-12">
        <p className="font-mono text-xs text-[#71717A] mb-2.5 sm:mb-3">Built for focus</p>
        <h2 className="font-serif-display text-2xl sm:text-4xl text-[#F4F4F5] text-balance">
          Everything you need, nothing you don&rsquo;t.
        </h2>
      </div>

      <div className="space-y-5">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 items-stretch">
          <div className="flex flex-col gap-5 min-w-0">
            <ShortcutCard onOpenPalette={onOpenPalette} />
            <SafeDeliveryCard />
          </div>
          <div className="flex min-w-0">
            <LiveFactCheckCard />
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 items-stretch">
          <div className="flex min-w-0">
            <MultilingualExplainerCard />
          </div>
          <div className="flex flex-col gap-5 min-w-0">
            <ScheduleMessagesCard />
            <WritingAssistCard />
          </div>
        </div>
      </div>
    </section>
  );
}

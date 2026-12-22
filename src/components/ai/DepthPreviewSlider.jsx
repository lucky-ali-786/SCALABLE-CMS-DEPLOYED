import React, { useCallback, useEffect, useId, useMemo, useRef, useState } from 'react';
import {
  AnimatePresence,
  animate,
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
  useVelocity,
} from 'framer-motion';
import { DEPTH_LEVELS } from './depthLevels.js';

const MINOR_TICK_PERCENTS = [12.5, 25, 37.5, 62.5, 75, 87.5];
const MAJOR_TICK_PERCENTS = [0, 50, 100];

function DepthGraphic({ levelIndex }) {
  if (levelIndex === 0) {
    return (
      <svg
        width="26"
        height="26"
        viewBox="0 0 28 28"
        fill="none"
        aria-hidden="true"
        className="text-[#E85D3F]"
      >
        <circle cx="14" cy="14" r="9.5" stroke="currentColor" strokeWidth="1.5" strokeOpacity="0.45" />
        <circle cx="14" cy="14" r="3.2" fill="currentColor" />
      </svg>
    );
  }

  if (levelIndex === 1) {
    return (
      <svg
        width="26"
        height="26"
        viewBox="0 0 28 28"
        fill="none"
        aria-hidden="true"
        className="text-[#E85D3F]"
      >
        <circle cx="14" cy="14" r="10.5" stroke="currentColor" strokeWidth="1.4" strokeOpacity="0.38" />
        <circle cx="14" cy="14" r="6.5" stroke="currentColor" strokeWidth="1.5" strokeOpacity="0.82" />
        <circle cx="14" cy="14" r="2.6" fill="currentColor" />
      </svg>
    );
  }

  return (
    <svg
      width="26"
      height="26"
      viewBox="0 0 28 28"
      fill="none"
      aria-hidden="true"
      className="text-[#E85D3F]"
    >
      <ellipse
        cx="14"
        cy="14"
        rx="11"
        ry="4.8"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeOpacity="0.58"
      />
      <ellipse
        cx="14"
        cy="14"
        rx="11"
        ry="4.8"
        transform="rotate(60 14 14)"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeOpacity="0.72"
      />
      <ellipse
        cx="14"
        cy="14"
        rx="11"
        ry="4.8"
        transform="rotate(120 14 14)"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeOpacity="0.88"
      />
      <circle cx="14" cy="14" r="2.4" fill="currentColor" />
    </svg>
  );
}

export default function DepthPreviewSlider({
  value = 'low',
  onChange,
  disabled = false,
}) {
  const prefersReduced = useReducedMotion();
  const rawId = useId();
  const filterId = useMemo(
    () => `depth-goo-${rawId.replace(/[^a-zA-Z0-9_-]/g, '')}`,
    [rawId]
  );

  const trackRef = useRef(null);
  const [trackWidth, setTrackWidth] = useState(0);
  const [isHovered, setIsHovered] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [isFocused, setIsFocused] = useState(false);

  const activeIndex = useMemo(() => {
    const found = DEPTH_LEVELS.findIndex((item) => item.id === value);
    return found >= 0 ? found : 0;
  }, [value]);

  const [previewIndex, setPreviewIndex] = useState(activeIndex);

  useEffect(() => {
    if (!isDragging) {
      setPreviewIndex(activeIndex);
    }
  }, [activeIndex, isDragging]);

  const thumbX = useMotionValue(0);
  const smoothX = useSpring(thumbX, {
    stiffness: prefersReduced ? 1200 : 420,
    damping: prefersReduced ? 80 : 32,
    mass: 0.6,
  });

  const xVelocity = useVelocity(smoothX);
  const rawSwing = useTransform(
    xVelocity,
    [-950, 0, 950],
    prefersReduced ? [0, 0, 0] : [22, 0, -22],
    { clamp: true }
  );
  const swingRotate = useSpring(rawSwing, {
    stiffness: 260,
    damping: 18,
    mass: 0.7,
  });

  const bubbleProgress = useMotionValue(0);
  const bubbleScale = useTransform(
    bubbleProgress,
    [0, 1],
    prefersReduced ? [0.85, 1] : [0.25, 1]
  );
  const bubbleY = useTransform(
    bubbleProgress,
    [0, 1],
    prefersReduced ? [-52, -62] : [0, -64]
  );
  const bubbleOpacity = useTransform(bubbleProgress, [0, 0.16, 1], [0, 1, 1]);
  const stemScaleY = useTransform(bubbleProgress, [0, 1], [0, 1]);
  const stemOpacity = useTransform(bubbleProgress, [0, 0.18, 1], [0, 0.96, 1]);

  const fillScaleX = useTransform(smoothX, (latest) => {
    if (trackWidth <= 0) return activeIndex / (DEPTH_LEVELS.length - 1);
    return Math.min(1, Math.max(0, latest / trackWidth));
  });

  const showBubble = !disabled && (isHovered || isDragging || isFocused);

  useEffect(() => {
    const controls = animate(
      bubbleProgress,
      showBubble ? 1 : 0,
      prefersReduced
        ? { duration: 0.12 }
        : { type: 'spring', stiffness: 360, damping: 24, mass: 0.7 }
    );
    return () => controls.stop();
  }, [showBubble, bubbleProgress, prefersReduced]);

  useEffect(() => {
    const el = trackRef.current;
    if (!el) return undefined;

    const updateWidth = () => {
      const nextWidth = el.getBoundingClientRect().width;
      if (nextWidth > 0) {
        setTrackWidth(nextWidth);
      }
    };

    updateWidth();

    let ro;
    if (typeof ResizeObserver !== 'undefined') {
      ro = new ResizeObserver(updateWidth);
      ro.observe(el);
    }
    window.addEventListener('resize', updateWidth);
    return () => {
      if (ro) ro.disconnect();
      window.removeEventListener('resize', updateWidth);
    };
  }, []);

  useEffect(() => {
    if (isDragging || trackWidth <= 0) return;
    const targetX = (activeIndex / (DEPTH_LEVELS.length - 1)) * trackWidth;
    thumbX.set(targetX);
  }, [activeIndex, trackWidth, isDragging, thumbX]);

  const getIndexFromClientX = useCallback(
    (clientX) => {
      const el = trackRef.current;
      if (!el) return { clampedX: 0, nearestIndex: activeIndex };
      const rect = el.getBoundingClientRect();
      const width = rect.width || 1;
      const clampedX = Math.min(width, Math.max(0, clientX - rect.left));
      const ratio = clampedX / width;
      const nearestIndex = Math.round(ratio * (DEPTH_LEVELS.length - 1));
      return {
        clampedX,
        width,
        nearestIndex: Math.min(DEPTH_LEVELS.length - 1, Math.max(0, nearestIndex)),
      };
    },
    [activeIndex]
  );

  const commitIndex = useCallback(
    (nextIndex) => {
      const clamped = Math.min(DEPTH_LEVELS.length - 1, Math.max(0, nextIndex));
      setPreviewIndex(clamped);
      if (trackWidth > 0) {
        thumbX.set((clamped / (DEPTH_LEVELS.length - 1)) * trackWidth);
      }
      const nextLevel = DEPTH_LEVELS[clamped];
      if (nextLevel && onChange && nextLevel.id !== value) {
        onChange(nextLevel.id);
      }
    },
    [onChange, thumbX, trackWidth, value]
  );

  const handlePointerDown = (e) => {
    if (disabled) return;
    e.currentTarget.focus({ preventScroll: true });
    if (e.currentTarget.setPointerCapture) {
      e.currentTarget.setPointerCapture(e.pointerId);
    }
    const { clampedX, nearestIndex } = getIndexFromClientX(e.clientX);
    setIsDragging(true);
    setPreviewIndex(nearestIndex);
    thumbX.set(clampedX);
  };

  const handlePointerMove = (e) => {
    if (!isDragging || disabled) return;
    const { clampedX, nearestIndex } = getIndexFromClientX(e.clientX);
    thumbX.set(clampedX);
    if (nearestIndex !== previewIndex) {
      setPreviewIndex(nearestIndex);
    }
  };

  const finishDrag = (e) => {
    if (!isDragging) return;
    if (e?.currentTarget?.hasPointerCapture?.(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
    const { nearestIndex } = getIndexFromClientX(e.clientX);
    setIsDragging(false);
    commitIndex(nearestIndex);
  };

  const handleKeyDown = (e) => {
    if (disabled) return;
    if (e.key === 'ArrowRight' || e.key === 'ArrowUp') {
      e.preventDefault();
      commitIndex(activeIndex + 1);
    } else if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') {
      e.preventDefault();
      commitIndex(activeIndex - 1);
    } else if (e.key === 'Home') {
      e.preventDefault();
      commitIndex(0);
    } else if (e.key === 'End') {
      e.preventDefault();
      commitIndex(DEPTH_LEVELS.length - 1);
    }
  };

  const displayedDepth = DEPTH_LEVELS[previewIndex] || DEPTH_LEVELS[0];

  return (
    <div className="space-y-3 overflow-visible">
      <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
        <p className="text-xs sm:text-[13px] text-[#D4D4D8] leading-snug">
          <span className="font-mono text-[11px] text-[#71717A] mr-1.5">
            Depth:
          </span>
          <span className="font-medium text-[#F4F4F5]">
            {displayedDepth.label}
          </span>
          <span className="text-[#71717A] mx-1.5">—</span>
          <span>{displayedDepth.modeTitle}</span>
          <span className="font-mono text-[11px] text-[#E85D3F] ml-1.5">
            ({displayedDepth.modelLabel})
          </span>
        </p>
        <span className="font-mono text-[11px] text-[#71717A]">
          {displayedDepth.hint}
        </span>
      </div>

      <div
        className={`relative pt-24 pb-1 px-3 sm:px-6 overflow-visible select-none ${
          disabled ? 'opacity-55' : ''
        }`}
      >
        <svg
          aria-hidden="true"
          width="0"
          height="0"
          className="absolute pointer-events-none"
        >
          <defs>
            <filter id={filterId} x="-60%" y="-60%" width="220%" height="220%">
              <feGaussianBlur in="SourceGraphic" stdDeviation="8" result="blur" />
              <feColorMatrix
                in="blur"
                mode="matrix"
                values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 22 -9"
                result="goo"
              />
              <feComposite in="SourceGraphic" in2="goo" operator="atop" />
            </filter>
          </defs>
        </svg>

        <div
          ref={trackRef}
          role="slider"
          tabIndex={disabled ? -1 : 0}
          aria-label="Reasoning depth"
          aria-valuemin={0}
          aria-valuemax={DEPTH_LEVELS.length - 1}
          aria-valuenow={activeIndex}
          aria-valuetext={`${displayedDepth.label} — ${displayedDepth.modeTitle} (${displayedDepth.modelLabel})`}
          aria-disabled={disabled}
          onPointerEnter={() => !disabled && setIsHovered(true)}
          onPointerLeave={() => {
            if (!isDragging) setIsHovered(false);
          }}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={finishDrag}
          onPointerCancel={finishDrag}
          onFocus={() => !disabled && setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          onKeyDown={handleKeyDown}
          className={`relative h-10 flex items-center touch-none overflow-visible rounded-full focus-visible:outline-none ${
            disabled ? 'cursor-not-allowed' : isDragging ? 'cursor-grabbing' : 'cursor-pointer'
          }`}
        >
          <div
            className="relative w-full h-1.5 rounded-full overflow-hidden"
            style={{ backgroundColor: 'var(--nx-border)' }}
          >
            <motion.div
              className="absolute inset-y-0 left-0 w-full bg-[#E85D3F] origin-left rounded-full"
              style={{ scaleX: fillScaleX }}
            />
          </div>

          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-1/2 -translate-y-1/2"
          >
            {MINOR_TICK_PERCENTS.map((pct) => (
              <span
                key={pct}
                className="absolute top-3 w-px h-2 -translate-x-1/2"
                style={{ left: `${pct}%`, backgroundColor: 'var(--nx-border-strong)' }}
              />
            ))}
            {MAJOR_TICK_PERCENTS.map((pct, idx) => {
              const reached = idx <= previewIndex;
              return (
                <span
                  key={pct}
                  className="absolute top-2.5 w-[2px] h-3.5 -translate-x-1/2 rounded-full transition-[background-color] duration-150"
                  style={{
                    left: `${pct}%`,
                    backgroundColor: reached ? '#E85D3F' : 'var(--nx-border-strong)',
                  }}
                />
              );
            })}
          </div>

          <div
            aria-hidden="true"
            className="pointer-events-none absolute left-0 top-1/2 z-20"
            style={{
              filter: prefersReduced ? undefined : `url(#${filterId})`,
            }}
          >
            <motion.div
              className="relative"
              style={{ x: smoothX }}
            >
              <motion.div
                className="absolute -left-2.5 -top-2.5 w-5 h-5 rounded-full bg-[#E85D3F]"
              />

              <motion.div
                className="absolute left-0 bottom-0 -translate-x-1/2 w-[18px] h-[36px] rounded-full bg-[#E85D3F] origin-bottom"
                style={{
                  scaleY: stemScaleY,
                  opacity: stemOpacity,
                  rotate: swingRotate,
                }}
              />

              <motion.div
                className="absolute -left-[44px] -top-[44px] w-[88px] h-[88px] rounded-full bg-[#E85D3F] origin-bottom"
                style={{
                  y: bubbleY,
                  scale: bubbleScale,
                  rotate: swingRotate,
                  opacity: bubbleOpacity,
                }}
              />
            </motion.div>
          </div>

          <div
            aria-hidden="true"
            className="pointer-events-none absolute left-0 top-1/2 z-30"
          >
            <motion.div
              className="relative"
              style={{ x: smoothX }}
            >
              <div
                className={`absolute -left-2.5 -top-2.5 w-5 h-5 rounded-full border-2 border-[#E85D3F] bg-[#E85D3F] flex items-center justify-center transition-[border-color,background-color] duration-150 ${
                  isFocused ? 'ring-4 ring-[#E85D3F]/25' : ''
                }`}
              >
                <span className="w-1.5 h-1.5 rounded-full bg-white" />
              </div>

              <motion.div
                className="absolute -left-[44px] -top-[44px] w-[88px] h-[88px] rounded-full flex items-center justify-center origin-bottom"
                style={{
                  y: bubbleY,
                  scale: bubbleScale,
                  rotate: swingRotate,
                  opacity: bubbleOpacity,
                }}
              >
                <div
                  className="w-[82px] h-[82px] rounded-full bg-[#121216] flex flex-col items-center justify-center px-1 text-center shadow-lg"
                >
                  <AnimatePresence mode="wait" initial={false}>
                    <motion.div
                      key={displayedDepth.id}
                      initial={prefersReduced ? false : { opacity: 0, scale: 0.86 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={prefersReduced ? { opacity: 0 } : { opacity: 0, scale: 0.86 }}
                      transition={{ duration: 0.14 }}
                      className="flex flex-col items-center justify-center gap-0.5"
                    >
                      <DepthGraphic levelIndex={displayedDepth.index} />
                      <span
                        className="text-[11px] font-semibold leading-none tracking-[-0.01em] text-[#F4F4F5]"
                      >
                        {displayedDepth.label}
                      </span>
                      <span
                        className="font-mono text-[9px] leading-tight whitespace-nowrap text-[#A1A1AA]"
                      >
                        {displayedDepth.trackLabel}
                      </span>
                    </motion.div>
                  </AnimatePresence>
                </div>
              </motion.div>
            </motion.div>
          </div>
        </div>

        <div className="mt-2.5 flex items-start justify-between gap-2">
          {DEPTH_LEVELS.map((level, idx) => {
            const active = activeIndex === idx;
            const alignment =
              idx === 0
                ? 'items-start text-left'
                : idx === 1
                ? 'items-center text-center'
                : 'items-end text-right';

            return (
              <button
                key={level.id}
                type="button"
                disabled={disabled}
                onClick={() => commitIndex(idx)}
                className={`flex flex-col sm:flex-row sm:items-center sm:gap-1 ${alignment} group focus-visible:outline-none focus-visible:underline transition-[opacity] duration-150 disabled:cursor-not-allowed`}
              >
                <span
                  className={`font-mono text-[10px] sm:text-[11px] leading-tight whitespace-nowrap transition-[color] duration-150 ${
                    active
                      ? 'text-[#E85D3F] font-semibold'
                      : 'text-[#71717A] group-hover:text-[#F4F4F5]'
                  }`}
                >
                  {level.label}
                </span>
                <span
                  aria-hidden="true"
                  className={`hidden sm:inline font-mono text-[11px] leading-tight ${
                    active ? 'text-[#E85D3F]' : 'text-[#71717A]'
                  }`}
                >
                  ·
                </span>
                <span
                  className={`font-mono text-[9.5px] sm:text-[11px] leading-tight whitespace-nowrap transition-[color] duration-150 ${
                    active
                      ? 'text-[#E85D3F]/90'
                      : 'text-[#71717A] group-hover:text-[#D4D4D8]'
                  }`}
                >
                  {level.trackLabel}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

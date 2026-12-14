import React, { useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion, useSpring, useTransform } from 'framer-motion';
import { ArrowsLeftRight } from '@phosphor-icons/react';

export default function CompareSlider({
  leftLabel = 'Obsidian Dark',
  rightLabel = 'Warm Paper Light',
  leftContent,
  rightContent,
  initialPosition = 50,
  value,
  onPositionChange,
  onThemeShift,
  slideMode = 'drag', // 'drag' | 'hover'
  ariaLabel = 'Compare views',
  className = '',
}) {
  const prefersReduced = useReducedMotion();
  const containerRef = useRef(null);
  const lastXRef = useRef(null);
  const lastThemeRef = useRef(initialPosition >= 50 ? 'dark' : 'light');
  const [internalPosition, setInternalPosition] = useState(initialPosition);
  const [isDragging, setIsDragging] = useState(false);
  const [velocity, setVelocity] = useState(0);
  const [sparks, setSparks] = useState([]);

  const position = typeof value === 'number' ? value : internalPosition;

  // Smooth spring position for buttery programmatic transitions; snaps instantly during drag
  const smoothPosition = useSpring(position, {
    stiffness: 280,
    damping: 30,
    mass: 0.7,
  });
  const clipPathMV = useTransform(smoothPosition, (p) => `inset(0 ${100 - p}% 0 0)`);
  const leftPercentMV = useTransform(smoothPosition, (p) => `${p}%`);

  // Velocity-driven curve bend for the divider line
  const curveBend = useSpring(0, { stiffness: 320, damping: 20 });

  useEffect(() => {
    if (typeof value === 'number') {
      lastThemeRef.current = value >= 50 ? 'dark' : 'light';
    }
    if (prefersReduced || isDragging) {
      smoothPosition.jump(position);
    } else {
      smoothPosition.set(position);
    }
  }, [position, value, isDragging, prefersReduced, smoothPosition]);

  const emitPosition = (clamped) => {
    setInternalPosition(clamped);
    onPositionChange?.(clamped);

    if (onThemeShift) {
      // Position >= 50 means more Dark pane visible; < 50 means more Light pane visible
      const nextTheme = clamped < 50 ? 'light' : 'dark';
      if (nextTheme !== lastThemeRef.current) {
        lastThemeRef.current = nextTheme;
        onThemeShift(nextTheme);
      }
    }
  };

  const spawnSparks = (dx, pctY) => {
    if (prefersReduced || Math.abs(dx) < 3) return;
    const now = Date.now();
    const dir = dx > 0 ? -1 : 1;
    const burst = Array.from({ length: 3 }).map((_, idx) => ({
      id: `${now}-${idx}-${Math.random()}`,
      top: Math.max(12, Math.min(88, pctY + (Math.random() - 0.5) * 28)),
      dx: dir * (14 + Math.random() * 26),
      dy: (Math.random() - 0.5) * 24,
      size: 2 + Math.random() * 2.5,
    }));
    setSparks((prev) => [...prev.slice(-9), ...burst]);
  };

  useEffect(() => {
    if (sparks.length === 0) return undefined;
    const timer = setTimeout(() => setSparks([]), 420);
    return () => clearTimeout(timer);
  }, [sparks]);

  const updateFromClient = (clientX, clientY) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const pct = ((clientX - rect.left) / rect.width) * 100;
    const clamped = Math.max(6, Math.min(94, pct));
    const pctY = rect.height > 0 ? ((clientY - rect.top) / rect.height) * 100 : 50;

    if (lastXRef.current !== null && !prefersReduced) {
      const dx = clientX - lastXRef.current;
      const clampedBend = Math.max(-28, Math.min(28, dx * 1.4));
      curveBend.set(clampedBend);
      setVelocity(Math.min(1, Math.abs(dx) / 18));
      spawnSparks(dx, pctY);
    }
    lastXRef.current = clientX;
    smoothPosition.jump(clamped);
    emitPosition(clamped);
  };

  const handlePointerDown = (e) => {
    setIsDragging(true);
    lastXRef.current = e.clientX;
    e.currentTarget.setPointerCapture?.(e.pointerId);
    updateFromClient(e.clientX, e.clientY);
  };

  const handlePointerMove = (e) => {
    if (slideMode === 'hover' || isDragging) {
      updateFromClient(e.clientX, e.clientY);
    }
  };

  const handlePointerUp = () => {
    setIsDragging(false);
    lastXRef.current = null;
    curveBend.set(0);
    setVelocity(0);
  };

  const handleKeyDown = (e) => {
    let next = position;
    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      next = Math.max(6, position - 8);
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      next = Math.min(94, position + 8);
    } else if (e.key === 'Home') {
      e.preventDefault();
      next = 12;
    } else if (e.key === 'End') {
      e.preventDefault();
      next = 88;
    } else {
      return;
    }
    emitPosition(next);
  };

  const blurPx = prefersReduced ? 0 : Math.min(2.2, velocity * 2.2);

  return (
    <div
      ref={containerRef}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
      onPointerLeave={slideMode === 'hover' ? handlePointerUp : undefined}
      className={`relative w-full overflow-hidden rounded-2xl border border-[#222228] bg-[#121216] select-none touch-none cursor-ew-resize ${className}`}
    >
      {/* Right (base) layer — Warm Light Paper */}
      <div
        data-theme-lock="light"
        className="w-full h-full transition-[filter] duration-100"
        style={{ filter: blurPx > 0.35 ? `blur(${blurPx * 0.45}px)` : 'none' }}
      >
        {rightContent}
      </div>

      {/* Left (clipped) layer — Obsidian Dark */}
      <motion.div
        data-theme-lock="dark"
        className="absolute inset-0 pointer-events-none transition-[filter] duration-100"
        style={{
          clipPath: clipPathMV,
          filter: blurPx > 0.35 ? `blur(${blurPx * 0.35}px)` : 'none',
        }}
      >
        {leftContent}
      </motion.div>

      {/* Top-left label (locked dark) */}
      <div
        data-theme-lock="dark"
        className="pointer-events-none absolute top-2.5 left-2.5 sm:top-3.5 sm:left-3.5 z-20 px-2 sm:px-2.5 py-0.5 sm:py-1 rounded-md bg-[#0A0A0C]/95 border border-[#222228] text-[10px] sm:text-[11px] font-mono text-[#F4F4F5] tracking-tight whitespace-nowrap shadow-sm"
      >
        {leftLabel}
      </div>

      {/* Top-right label (locked light) */}
      <div
        data-theme-lock="light"
        className="pointer-events-none absolute top-2.5 right-2.5 sm:top-3.5 sm:right-3.5 z-20 px-2 sm:px-2.5 py-0.5 sm:py-1 rounded-md bg-[#FAF9F6]/95 border border-[#E4E2DC] text-[10px] sm:text-[11px] font-mono text-[#18181B] tracking-tight whitespace-nowrap shadow-sm"
      >
        {rightLabel}
      </div>

      {/* Velocity-bending divider line + particle spray + accessible slider handle */}
      <motion.div
        role="slider"
        tabIndex={0}
        aria-label={ariaLabel}
        aria-valuemin={6}
        aria-valuemax={94}
        aria-valuenow={Math.round(position)}
        aria-valuetext={
          position < 50
            ? `${Math.round(100 - position)}% ${rightLabel}`
            : `${Math.round(position)}% ${leftLabel}`
        }
        onKeyDown={handleKeyDown}
        style={{ left: leftPercentMV }}
        className="absolute top-0 bottom-0 z-30 -translate-x-1/2 flex items-center justify-center focus-visible:outline-none"
      >
        {/* Dynamic velocity-bending divider SVG */}
        <motion.svg
          aria-hidden="true"
          viewBox="0 0 60 100"
          preserveAspectRatio="none"
          className="h-full w-14 overflow-visible pointer-events-none"
          style={{
            skewX: prefersReduced ? 0 : curveBend,
          }}
        >
          <line
            x1="30"
            y1="0"
            x2="30"
            y2="100"
            stroke="#E85D3F"
            strokeWidth="2"
            vectorEffect="non-scaling-stroke"
          />
          <line
            x1="30"
            y1="0"
            x2="30"
            y2="100"
            stroke="#F5B800"
            strokeOpacity={isDragging ? 0.45 : 0.15}
            strokeWidth="5"
            vectorEffect="non-scaling-stroke"
          />
        </motion.svg>

        {/* Micro particles spraying off handle during fast drag */}
        {!prefersReduced &&
          sparks.map((spark) => (
            <motion.span
              key={spark.id}
              aria-hidden="true"
              initial={{ x: 0, y: 0, opacity: 0.9, scale: 1 }}
              animate={{ x: spark.dx, y: spark.dy, opacity: 0, scale: 0.2 }}
              transition={{ duration: 0.36, ease: 'easeOut' }}
              style={{
                top: `${spark.top}%`,
                width: spark.size,
                height: spark.size,
              }}
              className="pointer-events-none absolute left-1/2 rounded-full bg-[#F5B800]"
            />
          ))}

        {/* Tactile circular handle */}
        <motion.div
          data-theme-lock="dark"
          animate={
            prefersReduced
              ? undefined
              : {
                  scale: isDragging ? 1.12 : 1,
                }
          }
          transition={{ type: 'spring', stiffness: 460, damping: 28 }}
          className={`absolute top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-[#0A0A0C] border flex items-center justify-center shadow-md transition-colors ${
            isDragging
              ? 'border-[#E85D3F] text-[#E85D3F]'
              : 'border-[#32323C] text-[#F4F4F5] hover:border-[#E85D3F]'
          }`}
        >
          <ArrowsLeftRight size={16} weight="regular" />
        </motion.div>
      </motion.div>
    </div>
  );
}

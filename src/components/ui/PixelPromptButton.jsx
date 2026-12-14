import React, { useEffect, useMemo, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { Check } from '@phosphor-icons/react';

const COLS = 16;
const ROWS = 5;

export default function PixelPromptButton({
  children,
  loadingLabel = 'Working…',
  successLabel = 'Done',
  icon: Icon,
  onClick,
  disabled = false,
  size = 'md',
  variant = 'dark', // 'dark' | 'paper' | 'accent'
  className = '',
  ariaLabel,
  type = 'button',
}) {
  const prefersReduced = useReducedMotion();
  const buttonRef = useRef(null);
  const [status, setStatus] = useState('idle'); // 'idle' | 'loading' | 'success'
  const [pointer, setPointer] = useState(null);
  const [ripple, setRipple] = useState(null);
  const [tick, setTick] = useState(0);

  const cells = useMemo(() => {
    const list = [];
    for (let r = 0; r < ROWS; r += 1) {
      for (let c = 0; c < COLS; c += 1) {
        list.push({ id: `${r}-${c}`, r, c, seed: ((r * 19 + c * 37) % 11) / 11 });
      }
    }
    return list;
  }, []);

  useEffect(() => {
    if (status !== 'loading' || prefersReduced) return undefined;
    const interval = setInterval(() => {
      setTick((t) => (t + 1) % 12);
    }, 105);
    return () => clearInterval(interval);
  }, [status, prefersReduced]);

  useEffect(() => {
    if (!ripple) return undefined;
    const timer = setTimeout(() => setRipple(null), 480);
    return () => clearTimeout(timer);
  }, [ripple]);

  const handleMouseMove = (e) => {
    if (prefersReduced || !buttonRef.current) return;
    const rect = buttonRef.current.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * COLS;
    const y = ((e.clientY - rect.top) / rect.height) * ROWS;
    setPointer({ x, y });
  };

  const handleClick = async (e) => {
    if (disabled || status === 'loading') return;

    if (!prefersReduced && buttonRef.current) {
      const rect = buttonRef.current.getBoundingClientRect();
      const x = ((e.clientX - rect.left) / rect.width) * COLS;
      const y = ((e.clientY - rect.top) / rect.height) * ROWS;
      setRipple({ x, y, ts: Date.now() });
    }

    if (!onClick) return;
    setStatus('loading');
    try {
      const result = await onClick(e);
      if (result !== false) {
        setStatus('success');
        setTimeout(() => setStatus('idle'), 1700);
      } else {
        setStatus('idle');
      }
    } catch {
      setStatus('idle');
    }
  };

  const sizeClasses =
    size === 'sm'
      ? 'h-8 px-3 text-xs gap-1.5'
      : 'h-9 px-3.5 text-xs font-medium gap-2';

  const variantClasses =
    variant === 'paper'
      ? 'bg-[#FFFFFF] border-[#E4E2DC] text-[#18181B] hover:border-[#CFCBC2]'
      : variant === 'accent'
      ? 'bg-[#E85D3F]/12 border-[#E85D3F]/40 text-[#F4F4F5] hover:border-[#E85D3F]/80'
      : 'bg-[#121216] border-[#222228] text-[#F4F4F5] hover:border-[#32323C]';

  const pixelFill = status === 'success' ? '#22C55E' : '#E85D3F';

  return (
    <motion.button
      ref={buttonRef}
      type={type}
      disabled={disabled || status === 'loading'}
      aria-label={ariaLabel}
      onClick={handleClick}
      onMouseMove={handleMouseMove}
      onMouseLeave={() => setPointer(null)}
      whileHover={prefersReduced || disabled ? undefined : { y: -1 }}
      whileTap={prefersReduced || disabled ? undefined : { scale: 0.97 }}
      transition={{ type: 'spring', stiffness: 520, damping: 32 }}
      className={`relative overflow-hidden inline-flex items-center justify-center rounded-full border whitespace-nowrap shrink-0 transition-colors duration-150 disabled:opacity-50 disabled:cursor-not-allowed ${sizeClasses} ${variantClasses} ${className}`}
    >
      {/* Micro-pixel interactive overlay */}
      <svg
        aria-hidden="true"
        viewBox={`0 0 ${COLS * 6} ${ROWS * 6}`}
        preserveAspectRatio="none"
        className="pointer-events-none absolute inset-0 w-full h-full"
      >
        {cells.map((cell) => {
          let opacity = 0;

          if (status === 'loading' && !prefersReduced) {
            const wave = Math.sin((cell.c + cell.r + tick) * 0.75 + cell.seed * 6);
            opacity = wave > 0.35 ? 0.28 : 0.04;
          } else if (ripple && !prefersReduced) {
            const dist = Math.hypot(cell.c - ripple.x, cell.r - ripple.y);
            opacity = Math.max(0, 0.38 - dist * 0.055);
          } else if (pointer && !prefersReduced) {
            const dist = Math.hypot(cell.c - pointer.x, cell.r - pointer.y);
            opacity = dist < 3.6 ? (1 - dist / 3.6) * 0.3 : 0;
          } else if (status === 'success') {
            opacity = 0.16;
          }

          return (
            <rect
              key={cell.id}
              x={cell.c * 6 + 1.5}
              y={cell.r * 6 + 1.5}
              width="3"
              height="3"
              rx="0.6"
              fill={pixelFill}
              fillOpacity={opacity}
              style={{ transition: prefersReduced ? 'none' : 'fill-opacity 110ms ease' }}
            />
          );
        })}
      </svg>

      {/* Button foreground */}
      <span className="relative z-10 inline-flex items-center gap-1.5">
        {status === 'success' ? (
          <>
            <Check size={14} weight="bold" className="text-[#22C55E]" />
            <span className="text-[#22C55E] font-medium">{successLabel}</span>
          </>
        ) : status === 'loading' ? (
          <>
            <span className="w-1.5 h-1.5 rounded-full bg-[#E85D3F]" />
            <span>{loadingLabel}</span>
          </>
        ) : (
          <>
            {Icon && <Icon size={15} weight="regular" className="shrink-0 opacity-80" />}
            <span>{children}</span>
          </>
        )}
      </span>
    </motion.button>
  );
}

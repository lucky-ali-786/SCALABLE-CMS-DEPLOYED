import React, { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Check, Lightning } from '@phosphor-icons/react';
import { useTheme } from '../../context/ThemeContext.jsx';

const CELL_STEP = 4; // 3px crisp square pixel + 1px gap
const PIXEL_SIZE = 3;

function hash2d(c, r) {
  let n = Math.imul(c + 11, 374761393) + Math.imul(r + 17, 668265263);
  n = Math.imul(n ^ (n >>> 13), 1274126177);
  return ((n ^ (n >>> 16)) >>> 0) / 4294967295;
}

export default function PixelPromptButton({
  children,
  loadingLabel = 'Generating…',
  successLabel = 'Done',
  icon,
  onClick,
  disabled = false,
  size = 'md', // 'sm' | 'md' | 'lg'
  variant = 'dark', // 'accent' | 'dark' | 'paper'
  instant = false, // when true, fires click ripple + onClick without loading/check cycle
  className = '',
  ariaLabel,
  type = 'button',
}) {
  const prefersReduced = useReducedMotion();
  const { theme } = useTheme();
  const buttonRef = useRef(null);
  const canvasRef = useRef(null);
  const rafRef = useRef(null);

  const [status, setStatus] = useState('idle'); // 'idle' | 'loading' | 'success'

  // Mutable animation state for 60fps canvas rendering without React re-renders
  const animRef = useRef({
    width: 0,
    height: 0,
    dpr: 1,
    hovered: false,
    pointerX: -999,
    pointerY: -999,
    smoothX: -999,
    smoothY: -999,
    hoverIntensity: 0,
    ripple: null, // { x, y, start }
    successFlashStart: 0,
    status: 'idle',
    variant,
    theme,
  });

  const isLightMode = theme === 'light';
  const IconComp = icon || Lightning;

  const getPixelRgb = useCallback((v, st, light) => {
    if (st === 'success') {
      return v === 'accent' ? [255, 255, 255] : [34, 197, 94];
    }
    if (v === 'accent') {
      return [255, 255, 255];
    }
    if (v === 'paper' || (v === 'dark' && light)) {
      return [232, 93, 63];
    }
    return [244, 244, 245];
  }, []);

  const drawFrame = useCallback(
    (now) => {
      const canvas = canvasRef.current;
      const state = animRef.current;
      if (!canvas || !state.width || !state.height) return false;

      const ctx = canvas.getContext('2d');
      if (!ctx) return false;

      const { width, height, dpr } = state;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, height);

      const cols = Math.ceil(width / CELL_STEP);
      const rows = Math.ceil(height / CELL_STEP);

      // Smoothly interpolate hover intensity and pointer tracking
      const targetHover = state.hovered && !prefersReduced ? 1 : 0;
      state.hoverIntensity += (targetHover - state.hoverIntensity) * 0.16;
      if (state.hoverIntensity < 0.004 && targetHover === 0) {
        state.hoverIntensity = 0;
      }

      if (state.hovered) {
        if (state.smoothX < -500) {
          state.smoothX = state.pointerX;
          state.smoothY = state.pointerY;
        } else {
          state.smoothX += (state.pointerX - state.smoothX) * 0.24;
          state.smoothY += (state.pointerY - state.smoothY) * 0.24;
        }
      }

      // Compute active ripple wave
      let rippleRadius = -1;
      let rippleAlpha = 0;
      if (state.ripple && !prefersReduced) {
        const elapsed = now - state.ripple.start;
        const duration = 560;
        if (elapsed < duration) {
          const progress = elapsed / duration;
          const eased = 1 - Math.pow(1 - progress, 3);
          const maxRadius = Math.hypot(width, height) * 1.05;
          rippleRadius = eased * maxRadius;
          rippleAlpha = (1 - progress) * 0.72;
        } else {
          state.ripple = null;
        }
      }

      // Compute success completion flash
      let successBoost = 0;
      if (state.successFlashStart && !prefersReduced) {
        const elapsed = now - state.successFlashStart;
        if (elapsed < 650) {
          successBoost = Math.sin((elapsed / 650) * Math.PI) * 0.34;
        } else {
          state.successFlashStart = 0;
        }
      }

      const [rCol, gCol, bCol] = getPixelRgb(
        state.variant,
        state.status,
        state.theme === 'light'
      );
      const isAccent = state.variant === 'accent';
      const isLoading = state.status === 'loading' && !prefersReduced;
      const tSec = now * 0.001;
      const hoverRadius = Math.max(44, height * 1.35);

      for (let r = 0; r < rows; r += 1) {
        const py = r * CELL_STEP + 0.5;
        const cy = py + PIXEL_SIZE * 0.5;
        for (let c = 0; c < cols; c += 1) {
          const px = c * CELL_STEP + 0.5;
          const cx = px + PIXEL_SIZE * 0.5;

          const h = hash2d(c, r);
          const h2 = hash2d(c + 31, r + 47);

          // Baseline subtle mosaic texture (always crisp & legible like Aceternity)
          let alpha = isAccent
            ? 0.045 + h * 0.145
            : 0.025 + h * 0.07;

          // Subtle organic ambient breathing when hovered or loading
          if (!prefersReduced && (state.hoverIntensity > 0.01 || isLoading)) {
            const breathe = 0.5 + 0.5 * Math.sin(tSec * (2.2 + h2 * 3.1) + h * 18);
            alpha += breathe * (isAccent ? 0.05 : 0.03) * state.hoverIntensity;
          }

          // Pointer-tracking pixel illumination bloom
          if (state.hoverIntensity > 0.005) {
            const dist = Math.hypot(cx - state.smoothX, cy - state.smoothY);
            if (dist < hoverRadius) {
              const falloff = Math.pow(1 - dist / hoverRadius, 1.55);
              // Per-pixel crisp brightness variance so individual tiles sparkle
              const sparkle = 0.55 + h2 * 0.75;
              const peak = isAccent ? 0.56 : 0.36;
              alpha += falloff * sparkle * peak * state.hoverIntensity;
            }
          }

          // Outward expanding circular click ripple
          if (rippleRadius >= 0 && state.ripple) {
            const dist = Math.hypot(cx - state.ripple.x, cy - state.ripple.y);
            const bandWidth = 18;
            const ringDelta = Math.abs(dist - rippleRadius);
            if (ringDelta < bandWidth) {
              const ringFactor = 1 - ringDelta / bandWidth;
              alpha += ringFactor * rippleAlpha * (0.7 + h * 0.55);
            }
          }

          // Twinkling pixel cascade while generating/loading
          if (isLoading) {
            const phase = tSec * (5.2 + h * 7.4) + h2 * 25.0;
            const pulse = Math.sin(phase);
            if (pulse > 0.15) {
              const norm = (pulse - 0.15) / 0.85;
              alpha += Math.pow(norm, 1.4) * (isAccent ? 0.52 : 0.38);
            }
            // Horizontal scan wave shimmer
            const waveX = ((tSec * 140) % (width + 60)) - 30;
            const dx = Math.abs(cx - waveX);
            if (dx < 26) {
              alpha += (1 - dx / 26) * (isAccent ? 0.24 : 0.16);
            }
          }

          // Success flash
          if (successBoost > 0) {
            alpha += successBoost * (0.55 + h * 0.65);
          } else if (state.status === 'success') {
            alpha += isAccent ? 0.1 : 0.12;
          }

          if (alpha > 0.01) {
            const clamped = Math.min(0.86, alpha);
            ctx.fillStyle = `rgba(${rCol}, ${gCol}, ${bCol}, ${clamped.toFixed(3)})`;
            ctx.fillRect(px, py, PIXEL_SIZE, PIXEL_SIZE);
          }
        }
      }

      // Keep animating only while motion is active
      return Boolean(
        !prefersReduced &&
          (state.hovered ||
            state.hoverIntensity > 0.005 ||
            state.ripple ||
            state.status === 'loading' ||
            state.successFlashStart)
      );
    },
    [getPixelRgb, prefersReduced]
  );

  const ensureLoop = useCallback(() => {
    if (rafRef.current) return;
    const step = (now) => {
      const keepGoing = drawFrame(now);
      if (keepGoing) {
        rafRef.current = requestAnimationFrame(step);
      } else {
        rafRef.current = null;
      }
    };
    rafRef.current = requestAnimationFrame(step);
  }, [drawFrame]);

  // Keep animation refs in sync with React props/state
  useEffect(() => {
    animRef.current.status = status;
    animRef.current.variant = variant;
    animRef.current.theme = theme;
    if (status === 'success') {
      animRef.current.successFlashStart = performance.now();
    }
    ensureLoop();
  }, [status, variant, theme, ensureLoop]);

  // Measure button dimensions & configure high-DPI canvas
  useEffect(() => {
    const button = buttonRef.current;
    const canvas = canvasRef.current;
    if (!button || !canvas) return undefined;

    const updateSize = () => {
      const rect = button.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = Math.max(1, Math.round(rect.width));
      const h = Math.max(1, Math.round(rect.height));
      animRef.current.width = w;
      animRef.current.height = h;
      animRef.current.dpr = dpr;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      drawFrame(performance.now());
    };

    updateSize();

    let ro;
    if (typeof ResizeObserver !== 'undefined') {
      ro = new ResizeObserver(updateSize);
      ro.observe(button);
    }
    window.addEventListener('resize', updateSize);

    return () => {
      if (ro) ro.disconnect();
      window.removeEventListener('resize', updateSize);
      if (rafRef.current) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
    };
  }, [drawFrame]);

  const handleMouseMove = (e) => {
    if (prefersReduced || !buttonRef.current) return;
    const rect = buttonRef.current.getBoundingClientRect();
    animRef.current.hovered = true;
    animRef.current.pointerX = e.clientX - rect.left;
    animRef.current.pointerY = e.clientY - rect.top;
    ensureLoop();
  };

  const handleMouseEnter = (e) => {
    if (prefersReduced || !buttonRef.current) return;
    const rect = buttonRef.current.getBoundingClientRect();
    animRef.current.hovered = true;
    animRef.current.pointerX = e.clientX - rect.left;
    animRef.current.pointerY = e.clientY - rect.top;
    animRef.current.smoothX = animRef.current.pointerX;
    animRef.current.smoothY = animRef.current.pointerY;
    ensureLoop();
  };

  const handleMouseLeave = () => {
    animRef.current.hovered = false;
    ensureLoop();
  };

  const handleClick = async (e) => {
    if (disabled || status === 'loading') return;

    if (!prefersReduced && buttonRef.current) {
      const rect = buttonRef.current.getBoundingClientRect();
      const x = e.clientX ? e.clientX - rect.left : rect.width * 0.5;
      const y = e.clientY ? e.clientY - rect.top : rect.height * 0.5;
      animRef.current.ripple = { x, y, start: performance.now() };
      ensureLoop();
    }

    if (!onClick) return;

    if (instant) {
      onClick(e);
      return;
    }

    setStatus('loading');
    try {
      const result = await onClick(e);
      if (result !== false) {
        setStatus('success');
        setTimeout(() => setStatus('idle'), 1750);
      } else {
        setStatus('idle');
      }
    } catch {
      setStatus('idle');
    }
  };

  const sizeClasses =
    size === 'sm'
      ? 'h-8 px-3.5 text-xs font-medium gap-2'
      : size === 'lg'
      ? 'h-11 px-5 text-sm font-medium gap-3'
      : 'h-10 px-4 text-[13px] font-medium gap-2.5';

  // Tactile Aceternity glossy bevel styles adapted to Nexus editorial palette
  const surfaceStyle =
    variant === 'accent'
      ? status === 'success'
        ? {
            background: 'linear-gradient(180deg, #22C55E 0%, #16A34A 100%)',
            borderColor: '#15803D',
            color: '#FFFFFF',
            boxShadow:
              'inset 0 1px 0 rgba(255,255,255,0.42), inset 0 -1.5px 0 rgba(0,0,0,0.22), 0 8px 22px -6px rgba(22,163,74,0.55)',
          }
        : {
            background: 'linear-gradient(180deg, #F16B4E 0%, #E85D3F 54%, #CF492C 100%)',
            borderColor: '#B33B22',
            color: '#FFFFFF',
            boxShadow:
              'inset 0 1px 0 rgba(255,255,255,0.44), inset 0 -1.5px 0 rgba(0,0,0,0.24), 0 8px 22px -6px rgba(232,93,63,0.52)',
          }
      : variant === 'paper' || isLightMode
      ? {
          background: 'linear-gradient(180deg, #FFFFFF 0%, #F5F3EE 100%)',
          borderColor: status === 'success' ? '#22C55E' : '#DDDAD2',
          color: '#18181B',
          boxShadow:
            'inset 0 1px 0 rgba(255,255,255,0.9), inset 0 -1px 0 rgba(24,24,27,0.06), 0 4px 12px -4px rgba(24,24,27,0.1)',
        }
      : {
          background: 'linear-gradient(180deg, #1B1B22 0%, #121216 100%)',
          borderColor: status === 'success' ? 'rgba(34,197,94,0.55)' : '#2B2B35',
          color: '#F4F4F5',
          boxShadow:
            'inset 0 1px 0 rgba(255,255,255,0.11), inset 0 -1.5px 0 rgba(0,0,0,0.45), 0 6px 16px -6px rgba(0,0,0,0.6)',
        };

  const labelText =
    status === 'success'
      ? successLabel
      : status === 'loading'
      ? loadingLabel
      : children;

  const iconSize = size === 'sm' ? 14 : 15;

  return (
    <motion.button
      ref={buttonRef}
      type={type}
      disabled={disabled || status === 'loading'}
      aria-label={ariaLabel}
      onClick={handleClick}
      onMouseEnter={handleMouseEnter}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      whileHover={prefersReduced || disabled ? undefined : { y: -1, scale: 1.01 }}
      whileTap={prefersReduced || disabled ? undefined : { scale: 0.975, y: 0 }}
      transition={{ type: 'spring', stiffness: 520, damping: 30 }}
      style={surfaceStyle}
      className={`relative overflow-hidden inline-flex items-center justify-between rounded-full border whitespace-nowrap shrink-0 select-none transition-[border-color,box-shadow,filter] duration-200 hover:brightness-105 disabled:opacity-55 disabled:cursor-not-allowed ${sizeClasses} ${className}`}
    >
      {/* Crisp high-DPI 3px pixel matrix canvas */}
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 w-full h-full"
      />

      {/* Subtle glossy top rim sheen */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-3 top-0 h-px bg-gradient-to-r from-transparent via-white/40 to-transparent"
      />

      {/* Left label */}
      <span
        className={`relative z-10 leading-none tracking-[-0.01em] ${
          status === 'success' && variant !== 'accent' ? 'text-[#22C55E]' : ''
        }`}
      >
        {labelText}
      </span>

      {/* Right animated status icon (Icon -> Circular Loader -> Checkmark) */}
      <span className="relative z-10 inline-flex items-center justify-center w-4 h-4 shrink-0">
        <AnimatePresence mode="wait" initial={false}>
          {status === 'loading' ? (
            <motion.span
              key="loading"
              initial={prefersReduced ? false : { opacity: 0, scale: 0.6 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={prefersReduced ? { opacity: 0 } : { opacity: 0, scale: 0.6 }}
              transition={{ duration: 0.16 }}
              className="w-3.5 h-3.5 rounded-full border-[1.75px] border-current border-t-transparent animate-spin"
              aria-hidden="true"
            />
          ) : status === 'success' ? (
            <motion.span
              key="success"
              initial={prefersReduced ? false : { opacity: 0, scale: 0.5, rotate: -18 }}
              animate={{ opacity: 1, scale: 1, rotate: 0 }}
              exit={prefersReduced ? { opacity: 0 } : { opacity: 0, scale: 0.6 }}
              transition={{ type: 'spring', stiffness: 520, damping: 24 }}
              className={`inline-flex items-center justify-center ${
                variant === 'accent' ? 'text-white' : 'text-[#22C55E]'
              }`}
            >
              <Check size={iconSize} weight="bold" />
            </motion.span>
          ) : (
            <motion.span
              key="idle"
              initial={prefersReduced ? false : { opacity: 0, scale: 0.7 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={prefersReduced ? { opacity: 0 } : { opacity: 0, scale: 0.7 }}
              transition={{ duration: 0.15 }}
              className="inline-flex items-center justify-center opacity-95"
            >
              {React.createElement(IconComp, {
                size: iconSize,
                weight: variant === 'accent' ? 'bold' : 'regular',
              })}
            </motion.span>
          )}
        </AnimatePresence>
      </span>
    </motion.button>
  );
}

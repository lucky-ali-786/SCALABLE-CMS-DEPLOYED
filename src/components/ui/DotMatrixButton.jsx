import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  animate,
  motion,
  useMotionValue,
  useReducedMotion,
  useTransform,
} from 'framer-motion';
import { PenNib } from '@phosphor-icons/react';

// Crisp 5x5 white dot-matrix right arrow (matches reference video: luminous white dots on warm yellow)
const ARROW_POINTS = new Set([
  '0-2',
  '1-3',
  '2-0', '2-1', '2-2', '2-3', '2-4',
  '3-3',
  '4-2',
]);

const TILE_SIZE = 32;
const OUTER_PAD = 6; // p-1.5 = 6px

const DotMatrixSvg = () => (
  <svg
    width="18"
    height="18"
    viewBox="0 0 20 20"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className="block"
  >
    {Array.from({ length: 5 }).map((_, row) =>
      Array.from({ length: 5 }).map((__, col) => {
        const isLit = ARROW_POINTS.has(`${row}-${col}`);
        return (
          <circle
            key={`${row}-${col}`}
            cx={2 + col * 4}
            cy={2 + row * 4}
            r={isLit ? 1.5 : 1.2}
            fill="#FFFFFF"
            fillOpacity={isLit ? 1 : 0.34}
          />
        );
      })
    )}
  </svg>
);

export default function DotMatrixButton({
  children,
  to,
  onClick,
  type = 'button',
  disabled = false,
  className = '',
  fullWidth = false,
  ariaLabel,
  hoverIcon = PenNib,
}) {
  const prefersReduced = useReducedMotion();
  const containerRef = useRef(null);
  const [hovered, setHovered] = useState(false);
  const widthMV = useMotionValue(168);

  const isActive = hovered && !disabled;

  // Measure actual button width reactively so the rolling tile travels exact left <-> right distance
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return undefined;

    const measure = () => {
      if (el.clientWidth > 0) {
        widthMV.set(el.clientWidth);
      }
    };

    measure();
    if (document.fonts?.ready) {
      document.fonts.ready.then(measure).catch(() => {});
    }

    if (typeof ResizeObserver !== 'undefined') {
      const observer = new ResizeObserver(measure);
      observer.observe(el);
      return () => observer.disconnect();
    }

    window.addEventListener('resize', measure);
    return () => window.removeEventListener('resize', measure);
  }, [children, fullWidth, widthMV]);

  // Single normalized progress driver (0 = resting left, 1 = hovered right)
  const progress = useMotionValue(0);

  useEffect(() => {
    const target = isActive ? 1 : 0;
    if (prefersReduced) {
      progress.set(target);
      return undefined;
    }
    const controls = animate(progress, target, {
      duration: 0.44,
      ease: [0.22, 1, 0.36, 1],
    });
    return () => controls.stop();
  }, [isActive, prefersReduced, progress]);

  // Rolling tile position (left -> right) and full 360deg clockwise / counter-clockwise roll
  const tileX = useTransform([progress, widthMV], ([p, w]) => {
    const travel = Math.max(0, w - TILE_SIZE - OUTER_PAD * 2);
    return p * travel;
  });

  const tileRotate = useTransform(progress, (p) => (prefersReduced ? 0 : p * 360));

  // Background wipe edge stays locked dead-center under the rolling tile
  const wipeWidth = useTransform([progress, widthMV], ([p, w]) => {
    if (p <= 0.004) return 0;
    if (p >= 0.996) return w;
    const travel = Math.max(0, w - TILE_SIZE - OUTER_PAD * 2);
    return OUTER_PAD + TILE_SIZE / 2 + p * travel;
  });

  // Text smoothly glides left by 32px so left/right padding mirrors symmetrically (50/18 <-> 18/50)
  const textX = useTransform(progress, (p) => -p * 32);

  const sharedClasses = `group relative overflow-hidden rounded-xl bg-[#0B0B0E] border transition-colors duration-200 inline-flex items-center h-[46px] p-1.5 font-sans font-medium text-sm whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[#E85D3F] focus-visible:outline-offset-2 disabled:opacity-50 disabled:cursor-not-allowed ${
    isActive ? 'border-[#3F3F48]' : 'border-[#26262E]'
  } ${fullWidth ? 'w-full' : ''} ${className}`;

  const innerContent = (
    <>
      {/* Left-to-right background fill wipe painted directly behind the rolling tile */}
      <motion.span
        aria-hidden="true"
        style={{ width: wipeWidth }}
        className="pointer-events-none absolute inset-y-0 left-0 bg-[#2C2C31] z-0"
      />

      {/* Single Rolling Square Tile (flips face & rolls 360deg left <-> right on top of text) */}
      <motion.span
        aria-hidden="true"
        style={{
          x: tileX,
          rotate: tileRotate,
        }}
        className={`pointer-events-none absolute left-1.5 top-1/2 -mt-4 w-8 h-8 rounded-lg flex items-center justify-center shrink-0 z-20 shadow-sm ${
          isActive
            ? 'bg-[#E85D3F] text-[#FFFFFF]'
            : 'bg-[#F5B800] text-[#FFFFFF]'
        }`}
      >
        {isActive ? (
          React.createElement(hoverIcon, { size: 17, weight: 'fill' })
        ) : (
          <DotMatrixSvg />
        )}
      </motion.span>

      {/* Label text sliding smoothly left <-> right */}
      <motion.span
        style={{ x: textX }}
        className="relative z-10 pl-[44px] pr-3 tracking-[-0.01em] text-[#FFFFFF] select-none"
      >
        {children}
      </motion.span>
    </>
  );

  if (to && !disabled) {
    return (
      <motion.div
        whileTap={prefersReduced ? undefined : { scale: 0.98 }}
        transition={{ type: 'spring', stiffness: 520, damping: 32 }}
        className={fullWidth ? 'w-full' : 'inline-block'}
      >
        <Link
          ref={containerRef}
          to={to}
          data-theme-lock="dark"
          aria-label={ariaLabel}
          onMouseEnter={() => setHovered(true)}
          onMouseLeave={() => setHovered(false)}
          onFocus={() => setHovered(true)}
          onBlur={() => setHovered(false)}
          className={sharedClasses}
        >
          {innerContent}
        </Link>
      </motion.div>
    );
  }

  return (
    <motion.button
      ref={containerRef}
      type={type}
      data-theme-lock="dark"
      onClick={onClick}
      disabled={disabled}
      aria-label={ariaLabel}
      whileTap={prefersReduced || disabled ? undefined : { scale: 0.98 }}
      transition={{ type: 'spring', stiffness: 520, damping: 32 }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onFocus={() => setHovered(true)}
      onBlur={() => setHovered(false)}
      className={sharedClasses}
    >
      {innerContent}
    </motion.button>
  );
}

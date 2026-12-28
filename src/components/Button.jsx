import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';

function Button({
  children,
  type = 'button',
  variant = 'primary',
  className = '',
  disabled = false,
  ...props
}) {
  const prefersReduced = useReducedMotion();

  const variants = {
    primary:
      'bg-[#F25F4C] hover:bg-[#FF715E] text-[#FFFFFF] border border-transparent',
    secondary:
      'bg-[#111216] hover:bg-[#171920] text-[#F4F4F5] border border-[#222228] hover:border-[#32323C]',
    ghost:
      'bg-transparent hover:bg-[#171920] text-[#A1A1AA] hover:text-[#F4F4F5] border border-transparent',
    danger:
      'bg-[#EF4444] hover:bg-[#DC2626] text-[#FFFFFF] border border-transparent',
  };

  return (
    <motion.button
      type={type}
      disabled={disabled}
      whileHover={prefersReduced || disabled ? undefined : { y: -1 }}
      whileTap={prefersReduced || disabled ? undefined : { scale: 0.98 }}
      transition={{ type: 'spring', stiffness: 500, damping: 30 }}
      className={`inline-flex items-center justify-center gap-2 h-10 px-4 rounded-lg text-sm font-medium whitespace-nowrap transition-colors duration-150 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F25F4C]/60 focus-visible:ring-offset-2 focus-visible:ring-offset-[#090A0D] disabled:opacity-50 disabled:cursor-not-allowed ${
        variants[variant] || variants.primary
      } ${className}`}
      {...props}
    >
      {children}
    </motion.button>
  );
}

export default Button;

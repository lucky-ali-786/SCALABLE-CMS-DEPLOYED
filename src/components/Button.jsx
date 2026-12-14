import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';

function Button({
  children,
  type = 'button',
  variant = 'primary', // 'primary' | 'secondary' | 'ghost' | 'danger'
  className = '',
  disabled = false,
  ...props
}) {
  const prefersReduced = useReducedMotion();

  const variants = {
    primary:
      'bg-[#E85D3F] hover:bg-[#F26D50] text-[#FFFFFF] border border-transparent',
    secondary:
      'bg-[#121216] hover:bg-[#18181D] text-[#F4F4F5] border border-[#222228] hover:border-[#32323C]',
    ghost:
      'bg-transparent hover:bg-[#18181D] text-[#A1A1AA] hover:text-[#F4F4F5] border border-transparent',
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
      className={`inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium whitespace-nowrap transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-[#E85D3F] focus-visible:outline-offset-2 disabled:opacity-50 disabled:cursor-not-allowed ${
        variants[variant] || variants.primary
      } ${className}`}
      {...props}
    >
      {children}
    </motion.button>
  );
}

export default Button;

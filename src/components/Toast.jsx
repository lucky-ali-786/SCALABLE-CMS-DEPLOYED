import React, { useEffect } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { CheckCircle, WarningCircle, Info, X } from '@phosphor-icons/react';

const Toast = ({ message, type = 'info', onClose, duration = 3200 }) => {
  const prefersReduced = useReducedMotion();

  useEffect(() => {
    const timer = setTimeout(onClose, duration);
    return () => clearTimeout(timer);
  }, [onClose, duration]);

  const config = {
    success: {
      icon: <CheckCircle size={18} weight="fill" className="text-[#34D399] shrink-0" />,
      border: 'border-[#34D399]/30',
    },
    error: {
      icon: <WarningCircle size={18} weight="fill" className="text-[#F87171] shrink-0" />,
      border: 'border-[#F87171]/30',
    },
    warning: {
      icon: <WarningCircle size={18} weight="fill" className="text-[#FBBF24] shrink-0" />,
      border: 'border-[#FBBF24]/30',
    },
    info: {
      icon: <Info size={18} weight="fill" className="text-[#F25F4C] shrink-0" />,
      border: 'border-white/[0.12]',
    },
  }[type] || {
    icon: <Info size={18} weight="fill" className="text-[#F25F4C] shrink-0" />,
    border: 'border-white/[0.12]',
  };

  return (
    <motion.div
      role="status"
      aria-live="polite"
      initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={prefersReduced ? { opacity: 0 } : { opacity: 0, y: 8 }}
      transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
      className="fixed bottom-5 right-5 z-[9998] max-w-sm"
    >
      <div
        className={`bg-[#171920] border ${config.border} text-[#F4F4F5] px-4 py-3 rounded-xl flex items-center gap-3 shadow-2xl`}
      >
        {config.icon}
        <span className="text-sm leading-snug">{message}</span>
        <button
          type="button"
          onClick={onClose}
          aria-label="Dismiss notification"
          className="ml-2 p-1 text-[#71717A] hover:text-[#F4F4F5] rounded transition-colors shrink-0"
        >
          <X size={14} />
        </button>
      </div>
    </motion.div>
  );
};

export default Toast;

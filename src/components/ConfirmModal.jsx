import React, { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Warning } from '@phosphor-icons/react';

const ConfirmModal = ({
  isOpen,
  title,
  message,
  onConfirm,
  onCancel,
  confirmText = 'Confirm',
  cancelText = 'Cancel',
  isLoading = false,
}) => {
  const prefersReduced = useReducedMotion();

  useEffect(() => {
    if (!isOpen) return undefined;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e) => {
      if (e.key === 'Escape' && !isLoading) {
        e.preventDefault();
        onCancel?.();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [isOpen, isLoading, onCancel]);

  if (typeof document === 'undefined') return null;

  return createPortal(
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={prefersReduced ? { opacity: 1 } : { opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={prefersReduced ? { opacity: 0 } : { opacity: 0 }}
          transition={{ duration: 0.16 }}
          className="fixed inset-0 z-[9999] bg-black/75 backdrop-blur-sm flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="confirm-modal-title"
          onClick={() => {
            if (!isLoading) onCancel?.();
          }}
        >
          <motion.div
            data-theme-lock="dark"
            initial={prefersReduced ? { opacity: 1 } : { opacity: 0, scale: 0.96, y: 8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={prefersReduced ? { opacity: 0 } : { opacity: 0, scale: 0.97, y: 6 }}
            transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="bg-[#111216] border border-white/10 shadow-2xl rounded-2xl max-w-sm w-full overflow-hidden"
          >
            <div className="p-6">
              <div className="w-10 h-10 rounded-xl bg-[#F87171]/10 border border-[#F87171]/25 flex items-center justify-center text-[#F87171] mb-4">
                <Warning size={20} weight="regular" />
              </div>
              <h2 id="confirm-modal-title" className="font-serif-display text-xl text-[#F4F4F5] mb-2">
                {title}
              </h2>
              <p className="text-sm text-[#A1A1AA] leading-relaxed">{message}</p>
            </div>

            <div className="border-t border-white/10 px-6 py-4 flex items-center justify-end gap-2.5 bg-[#0B0C10]">
              <button
                type="button"
                onClick={onCancel}
                disabled={isLoading}
                className="h-9 px-4 rounded-lg border border-white/10 hover:border-white/20 text-sm font-medium text-[#A1A1AA] hover:text-[#F4F4F5] transition-[color,background-color,border-color,transform] duration-150 active:scale-[0.98] disabled:opacity-50"
              >
                {cancelText}
              </button>
              <button
                type="button"
                onClick={onConfirm}
                disabled={isLoading}
                className="h-9 px-4 rounded-lg bg-[#EF4444] hover:bg-[#DC2626] text-sm font-medium text-white transition-[color,background-color,border-color,transform] duration-150 active:scale-[0.98] disabled:opacity-50"
              >
                {isLoading ? 'Please wait…' : confirmText}
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body
  );
};

export default ConfirmModal;

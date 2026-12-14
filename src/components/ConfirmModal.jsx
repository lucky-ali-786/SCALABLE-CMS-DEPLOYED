import React from 'react';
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
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirm-modal-title"
      onClick={onCancel}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="bg-[#121216] border border-[#222228] rounded-2xl max-w-sm w-full overflow-hidden"
      >
        <div className="p-6">
          <div className="w-10 h-10 rounded-xl bg-[#EF4444]/10 border border-[#EF4444]/25 flex items-center justify-center text-[#EF4444] mb-4">
            <Warning size={20} weight="regular" />
          </div>
          <h2 id="confirm-modal-title" className="font-serif-display text-xl text-[#F4F4F5] mb-2">
            {title}
          </h2>
          <p className="text-sm text-[#A1A1AA] leading-relaxed">{message}</p>
        </div>

        <div className="border-t border-[#222228] px-6 py-4 flex items-center justify-end gap-2.5 bg-[#0A0A0C]/60">
          <button
            type="button"
            onClick={onCancel}
            disabled={isLoading}
            className="px-4 py-2 rounded-lg border border-[#222228] hover:border-[#32323C] text-sm font-medium text-[#A1A1AA] hover:text-[#F4F4F5] transition-colors disabled:opacity-50"
          >
            {cancelText}
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={isLoading}
            className="px-4 py-2 rounded-lg bg-[#EF4444] hover:bg-[#DC2626] text-sm font-medium text-white transition-colors disabled:opacity-50"
          >
            {isLoading ? 'Please wait…' : confirmText}
          </button>
        </div>
      </div>
    </div>
  );
};

export default ConfirmModal;

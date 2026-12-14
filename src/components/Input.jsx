import React, { useId } from 'react';
import { WarningCircle } from '@phosphor-icons/react';

const Input = React.forwardRef(function Input(
  { label, className = '', placeholder, type = 'text', error, helperText, ...props },
  ref
) {
  const id = useId();

  return (
    <div className="w-full">
      {label && (
        <label
          htmlFor={id}
          className="block text-xs font-medium text-[#A1A1AA] mb-1.5"
        >
          {label}
        </label>
      )}
      <input
        id={id}
        ref={ref}
        type={type}
        placeholder={placeholder}
        aria-invalid={error ? 'true' : 'false'}
        className={`w-full px-3.5 py-2.5 bg-[#0A0A0C] border rounded-lg text-sm text-[#F4F4F5] placeholder-[#71717A] transition-colors duration-150 focus:outline-none focus:border-[#E85D3F] ${
          error
            ? 'border-[#EF4444] focus:border-[#EF4444]'
            : 'border-[#222228] hover:border-[#32323C]'
        } ${className}`}
        {...props}
      />
      {error && (
        <p className="mt-1.5 text-xs text-[#EF4444] flex items-center gap-1.5" role="alert">
          <WarningCircle size={14} weight="fill" className="shrink-0" />
          <span>{error}</span>
        </p>
      )}
      {!error && helperText && (
        <p className="mt-1.5 text-xs text-[#71717A]">{helperText}</p>
      )}
    </div>
  );
});

export default Input;

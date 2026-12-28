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
        className={`w-full h-10 px-3.5 bg-[#0B0C10] border rounded-lg text-sm text-[#F4F4F5] placeholder-[#71717A] transition-colors duration-150 focus:outline-none focus:ring-2 focus:ring-[#F25F4C]/35 ${
          error
            ? 'border-[#F87171] focus:border-[#F87171] focus:ring-[#F87171]/35'
            : 'border-[#222228] hover:border-[#32323C] focus:border-[#F25F4C]'
        } ${className}`}
        {...props}
      />
      {error && (
        <p className="mt-1.5 text-xs text-[#F87171] flex items-center gap-1.5" role="alert">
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

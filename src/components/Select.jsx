import React, { useId } from 'react';

const Select = ({ options = [], label, className = '', ...props }, ref) => {
  const id = useId();
  return (
    <div className="w-full">
      {label && (
        <label htmlFor={id} className="block text-xs font-medium text-[#A1A1AA] mb-1.5">
          {label}
        </label>
      )}
      <select
        id={id}
        ref={ref}
        {...props}
        className={`w-full px-3.5 py-2.5 bg-[#0A0A0C] border border-[#222228] hover:border-[#32323C] rounded-lg text-sm text-[#F4F4F5] focus:outline-none focus:border-[#E85D3F] transition-colors ${className}`}
      >
        {options.map((option) => (
          <option key={option} value={option} className="bg-[#121216] text-[#F4F4F5]">
            {option}
          </option>
        ))}
      </select>
    </div>
  );
};

export default React.forwardRef(Select);

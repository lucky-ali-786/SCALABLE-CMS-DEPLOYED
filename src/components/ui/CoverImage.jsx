import React, { useState } from 'react';
import { BookOpenText } from '@phosphor-icons/react';

export default function CoverImage({
  src,
  alt = 'Story cover',
  className = '',
  paperMode = false,
}) {
  const [failedSrc, setFailedSrc] = useState(null);
  const hasFailed = !src || failedSrc === src;

  if (hasFailed) {
    return (
      <div
        className={`w-full h-full flex flex-col items-center justify-center gap-2 px-4 text-center border ${
          paperMode
            ? 'bg-[#F2F0EA] border-[#E4E2DC] text-[#52525B]'
            : 'bg-[#18181D] border-[#222228] text-[#71717A]'
        } ${className}`}
      >
        <BookOpenText size={22} weight="regular" />
        <span className="font-serif-display text-xs line-clamp-2 opacity-80">{alt}</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailedSrc(src)}
      className={`w-full h-full object-cover block ${className}`}
    />
  );
}

import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, BookOpenText, Compass } from '@phosphor-icons/react';
import Logo from '../src/components/Logo.jsx';

export default function NotFound() {
  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-[#0A0A0C] px-5 py-16">
      <div className="max-w-md w-full text-center">
        <Link to="/" className="inline-block mb-8">
          <Logo size="md" />
        </Link>
        <div className="w-12 h-12 rounded-2xl bg-[#121216] border border-[#222228] flex items-center justify-center text-[#E85D3F] mx-auto mb-5">
          <Compass size={22} weight="regular" />
        </div>
        <p className="font-mono text-xs tracking-[0.08em] uppercase text-[#71717A] mb-2">
          404 · Page Not Found
        </p>
        <h1 className="font-serif-display text-3xl sm:text-4xl text-[#F4F4F5] mb-3">
          This page doesn&rsquo;t exist
        </h1>
        <p className="text-sm text-[#A1A1AA] leading-relaxed mb-7">
          The story or link you followed may have been moved, renamed, or removed.
        </p>
        <div className="flex flex-wrap items-center justify-center gap-3">
          <Link
            to="/"
            className="inline-flex items-center gap-2 h-10 px-4 rounded-xl bg-[#F4F4F5] hover:opacity-90 text-[#0A0A0C] text-sm font-medium transition-opacity"
          >
            <ArrowLeft size={15} />
            <span>Back to Home</span>
          </Link>
          <Link
            to="/all-posts"
            className="inline-flex items-center gap-2 h-10 px-4 rounded-xl bg-[#121216] hover:bg-[#18181D] border border-[#222228] hover:border-[#32323C] text-sm font-medium text-[#F4F4F5] transition-colors"
          >
            <BookOpenText size={15} />
            <span>Explore Stories</span>
          </Link>
        </div>
      </div>
    </div>
  );
}

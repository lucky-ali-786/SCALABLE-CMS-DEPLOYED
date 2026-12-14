import React from 'react';

export function FeedRowSkeleton() {
  return (
    <div className="py-7 border-b border-[#222228] animate-pulse">
      <div className="flex items-start justify-between gap-6">
        <div className="flex-1 space-y-3">
          <div className="flex items-center gap-2">
            <div className="w-5 h-5 rounded-full bg-[#18181D]" />
            <div className="w-28 h-3 rounded bg-[#18181D]" />
            <div className="w-16 h-3 rounded bg-[#18181D]" />
          </div>
          <div className="w-4/5 h-6 rounded bg-[#18181D]" />
          <div className="space-y-2">
            <div className="w-full h-3.5 rounded bg-[#18181D]" />
            <div className="w-2/3 h-3.5 rounded bg-[#18181D]" />
          </div>
          <div className="flex items-center gap-4 pt-2">
            <div className="w-12 h-4 rounded bg-[#18181D]" />
            <div className="w-12 h-4 rounded bg-[#18181D]" />
            <div className="w-8 h-4 rounded bg-[#18181D]" />
          </div>
        </div>
        <div className="hidden sm:block w-36 h-24 rounded-xl bg-[#18181D] shrink-0" />
      </div>
    </div>
  );
}

export function ArticleReaderSkeleton() {
  return (
    <div className="w-full max-w-[920px] mx-auto px-5 sm:px-10 py-12 animate-pulse space-y-8">
      <div className="space-y-4">
        <div className="w-40 h-3.5 rounded bg-[#18181D]" />
        <div className="w-full h-11 rounded bg-[#18181D]" />
        <div className="w-3/4 h-11 rounded bg-[#18181D]" />
        <div className="flex items-center gap-3 pt-2">
          <div className="w-10 h-10 rounded-full bg-[#18181D]" />
          <div className="space-y-1.5">
            <div className="w-32 h-3.5 rounded bg-[#18181D]" />
            <div className="w-24 h-3 rounded bg-[#18181D]" />
          </div>
        </div>
      </div>
      <div className="w-full aspect-video rounded-xl bg-[#18181D]" />
      <div className="space-y-3">
        <div className="w-full h-4 rounded bg-[#18181D]" />
        <div className="w-full h-4 rounded bg-[#18181D]" />
        <div className="w-5/6 h-4 rounded bg-[#18181D]" />
        <div className="w-full h-4 rounded bg-[#18181D]" />
        <div className="w-4/6 h-4 rounded bg-[#18181D]" />
      </div>
    </div>
  );
}

export function CommentSkeleton() {
  return (
    <div className="py-5 border-b border-[#222228] animate-pulse space-y-3">
      <div className="flex items-center gap-2.5">
        <div className="w-8 h-8 rounded-full bg-[#18181D]" />
        <div className="w-28 h-3.5 rounded bg-[#18181D]" />
        <div className="w-14 h-3 rounded bg-[#18181D]" />
      </div>
      <div className="w-full h-3.5 rounded bg-[#18181D]" />
      <div className="w-3/4 h-3.5 rounded bg-[#18181D]" />
    </div>
  );
}

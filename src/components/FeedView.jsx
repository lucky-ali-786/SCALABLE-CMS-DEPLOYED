import React, { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  SlidersHorizontal,
  MagnifyingGlass,
  BookOpenText,
  X,
  ArrowsClockwise,
  Sun,
  Moon,
  WarningCircle,
} from '@phosphor-icons/react';
import Card from './Card.jsx';
import CompareSlider from './ui/CompareSlider.jsx';
import { FeedRowSkeleton } from './ui/Skeleton.jsx';
import { useTheme } from '../context/useTheme.js';
import {
  READING_PACING_STOPS,
  filterStoriesByPacing,
  filterStoriesByQuery,
} from '../utils/editorialUtils.js';

export default function FeedView({
  stories = [],
  loading = false,
  error = null,
  onRetry,
  initialQuery = '',
  headingTitle,
  onOpenPalette,
  emptyTitle = 'No stories found',
  emptyDescription = 'Published stories from your database will appear here. Adjust filters or write the first essay.',
}) {
  const { theme, setTheme } = useTheme();
  const prefersReduced = useReducedMotion();
  const [activeTab, setActiveTab] = useState('popular');
  const [pacing, setPacing] = useState('all');
  const [showControls, setShowControls] = useState(false);
  const [sliderPos, setSliderPos] = useState(theme === 'light' ? 44 : 56);
  const [searchQuery, setSearchQuery] = useState(initialQuery);

  useEffect(() => {
    setSearchQuery(initialQuery);
  }, [initialQuery]);

  useEffect(() => {
    setSliderPos((prev) => {
      if (theme === 'light' && prev >= 50) return 44;
      if (theme === 'dark' && prev < 50) return 56;
      return prev;
    });
  }, [theme]);

  const visibleStories = useMemo(() => {
    let list = filterStoriesByQuery(stories, searchQuery, 'All');
    list = filterStoriesByPacing(list, pacing);

    if (activeTab === 'latest') {
      list = [...list].sort(
        (a, b) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime()
      );
    } else {
      list = [...list].sort((a, b) => (b.likes || 0) - (a.likes || 0));
    }
    return list;
  }, [stories, searchQuery, pacing, activeTab]);

  const tabs = [
    { id: 'popular', label: 'Popular' },
    { id: 'latest', label: 'Latest' },
  ];

  return (
    <div>
      <div className="sticky top-14 md:top-0 z-30 bg-[#0A0A0C]/90 backdrop-blur-md border-b border-[#222228] px-4 sm:px-7">
        {headingTitle && (
          <div className="pt-4 sm:pt-5 pb-1 flex items-center justify-between gap-3">
            <h1 className="font-serif-display text-xl sm:text-2xl text-[#F4F4F5] truncate">
              {headingTitle}
            </h1>
            <button
              type="button"
              onClick={onOpenPalette}
              aria-label="Open quick search"
              className="hidden md:inline-flex lg:hidden items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#121216] border border-[#222228] text-xs text-[#A1A1AA]"
            >
              <MagnifyingGlass size={14} />
              <span className="font-mono text-[11px]">⌘K</span>
            </button>
          </div>
        )}

        <div className="flex items-center justify-between gap-3">
          <div role="tablist" aria-label="Feed sort" className="flex items-center gap-5 sm:gap-6">
            {tabs.map((tab) => {
              const isSelected = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  role="tab"
                  type="button"
                  aria-selected={isSelected}
                  onClick={() => setActiveTab(tab.id)}
                  className={`relative py-3.5 text-sm font-medium whitespace-nowrap transition-colors ${
                    isSelected ? 'text-[#F4F4F5]' : 'text-[#71717A] hover:text-[#A1A1AA]'
                  }`}
                >
                  {tab.label}
                  {isSelected && (
                    <span className="absolute bottom-0 inset-x-0 h-[2px] bg-[#E85D3F]" />
                  )}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => setShowControls((prev) => !prev)}
            aria-expanded={showControls}
            className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-mono whitespace-nowrap border transition-colors ${
              showControls || pacing !== 'all'
                ? 'bg-[#E85D3F]/12 border-[#E85D3F]/40 text-[#F4F4F5]'
                : 'bg-[#121216] border-[#222228] text-[#A1A1AA] hover:text-[#F4F4F5]'
            }`}
          >
            <SlidersHorizontal size={14} />
            <span>
              {pacing === 'all'
                ? 'Display & Pace'
                : READING_PACING_STOPS.find((s) => s.id === pacing)?.shortLabel || 'Pace'}
            </span>
          </button>
        </div>
      </div>

      <div className="px-4 sm:px-7 py-3.5 border-b border-[#222228] space-y-3.5">
        <div className="relative">
          <MagnifyingGlass
            size={15}
            className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#71717A] pointer-events-none"
          />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Filter stories by title or content…"
            aria-label="Filter stories"
            className="w-full pl-9 pr-9 py-2 bg-[#121216] border border-[#222228] focus:border-[#E85D3F] rounded-lg text-xs text-[#F4F4F5] placeholder-[#71717A] focus:outline-none transition-colors"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              aria-label="Clear filter"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-[#71717A] hover:text-[#F4F4F5]"
            >
              <X size={13} />
            </button>
          )}
        </div>

        <AnimatePresence initial={false}>
          {showControls && (
            <motion.div
              key="display-pace-drawer"
              initial={prefersReduced ? { opacity: 1 } : { opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={prefersReduced ? { opacity: 0 } : { opacity: 0, height: 0 }}
              transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
              className="overflow-hidden"
            >
              <div className="p-4 rounded-xl bg-[#121216] border border-[#222228] space-y-4">
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-mono text-[11px] text-[#71717A]">
                      Reading length
                    </span>
                    {pacing !== 'all' && (
                      <button
                        type="button"
                        onClick={() => setPacing('all')}
                        className="font-mono text-[11px] text-[#E85D3F] hover:underline"
                      >
                        Reset
                      </button>
                    )}
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {READING_PACING_STOPS.map((stop) => {
                      const selected = pacing === stop.id;
                      return (
                        <button
                          key={stop.id}
                          type="button"
                          onClick={() => setPacing(stop.id)}
                          className={`px-2.5 py-1 rounded-lg font-mono text-[11px] border transition-colors ${
                            selected
                              ? 'bg-[#E85D3F]/15 border-[#E85D3F]/50 text-[#F4F4F5]'
                              : 'bg-[#0A0A0C] border-[#222228] text-[#A1A1AA] hover:text-[#F4F4F5]'
                          }`}
                        >
                          {stop.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="pt-3 border-t border-[#222228]">
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-mono text-[11px] text-[#71717A]">
                      Drag slider to shift app theme ({theme === 'light' ? 'Light' : 'Dark'})
                    </span>
                  </div>
                  <CompareSlider
                    className="h-[114px] sm:h-[104px]"
                    ariaLabel="Drag to shift application theme between dark and light"
                    value={sliderPos}
                    onPositionChange={setSliderPos}
                    onThemeShift={setTheme}
                    leftLabel="Obsidian Dark"
                    rightLabel="Warm Paper"
                    leftContent={
                      <div
                        data-theme-lock="dark"
                        className="w-full h-full bg-[#0A0A0C] text-[#F4F4F5] px-3.5 sm:px-5 pt-10 sm:pt-9 pb-3 flex items-center gap-1.5 sm:gap-2 text-[11px] sm:text-xs font-mono"
                      >
                        <Moon size={14} className="text-[#E85D3F] shrink-0" />
                        <span className="sm:hidden">Dark mode</span>
                        <span className="hidden sm:inline truncate">Obsidian surface</span>
                      </div>
                    }
                    rightContent={
                      <div
                        data-theme-lock="light"
                        className="w-full h-full bg-[#FAF9F6] text-[#18181B] px-3.5 sm:px-5 pt-10 sm:pt-9 pb-3 flex items-center justify-end gap-1.5 sm:gap-2 text-[11px] sm:text-xs font-mono"
                      >
                        <span className="sm:hidden">Light mode</span>
                        <span className="hidden sm:inline truncate">Paper daylight</span>
                        <Sun size={14} className="text-[#E85D3F] shrink-0" />
                      </div>
                    }
                  />
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <div className="px-4 sm:px-7">
        {loading ? (
          <div>
            <FeedRowSkeleton />
            <FeedRowSkeleton />
            <FeedRowSkeleton />
          </div>
        ) : error ? (
          <div
            role="alert"
            className="py-16 text-center max-w-sm mx-auto"
          >
            <div
              className={`w-11 h-11 rounded-xl bg-[#121216] border flex items-center justify-center mx-auto mb-4 ${
                error.isRateLimited
                  ? 'border-[#F59E0B]/40 text-[#F59E0B]'
                  : 'border-[#EF4444]/40 text-[#EF4444]'
              }`}
            >
              <WarningCircle size={20} />
            </div>
            <h2 className="font-serif-display text-2xl text-[#F4F4F5] mb-2">
              {error.isRateLimited ? 'Please wait a moment' : 'Unable to load stories'}
            </h2>
            <p className="text-sm text-[#A1A1AA] mb-6 leading-relaxed">
              {typeof error === 'string'
                ? error
                : error.message || 'Unable to reach the server. Please try again.'}
            </p>
            {onRetry && (
              <button
                type="button"
                onClick={onRetry}
                className="inline-flex items-center gap-1.5 h-9 px-4 rounded-lg bg-[#121216] hover:bg-[#18181D] border border-[#222228] hover:border-[#32323C] text-xs font-medium text-[#F4F4F5] transition-colors"
              >
                <ArrowsClockwise size={14} />
                <span>Retry</span>
              </button>
            )}
          </div>
        ) : visibleStories.length > 0 ? (
          <div>
            {visibleStories.map((story) => (
              <Card key={story._id} {...story} />
            ))}
          </div>
        ) : (
          <div className="py-20 text-center max-w-sm mx-auto">
            <div className="w-11 h-11 rounded-xl bg-[#121216] border border-[#222228] flex items-center justify-center text-[#71717A] mx-auto mb-4">
              <BookOpenText size={20} />
            </div>
            <h2 className="font-serif-display text-2xl text-[#F4F4F5] mb-2">{emptyTitle}</h2>
            <p className="text-sm text-[#A1A1AA] mb-6 leading-relaxed">{emptyDescription}</p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setPacing('all');
              }}
              className="inline-flex items-center gap-1.5 h-9 px-4 rounded-lg bg-[#121216] hover:bg-[#18181D] border border-[#222228] hover:border-[#32323C] text-xs font-medium text-[#F4F4F5] transition-colors"
            >
              <ArrowsClockwise size={14} />
              <span>Reset Filters</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

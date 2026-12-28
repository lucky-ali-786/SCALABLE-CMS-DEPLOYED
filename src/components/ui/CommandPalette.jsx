import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useNavigate } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  MagnifyingGlass,
  ArrowRight,
  Clock,
  X,
  PencilSimpleLine,
} from '@phosphor-icons/react';
import { calculateReadingTime, filterStoriesByQuery } from '../../utils/editorialUtils.js';

export default function CommandPalette({ isOpen, onClose, stories = [] }) {
  const prefersReduced = useReducedMotion();
  const navigate = useNavigate();
  const inputRef = useRef(null);
  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);

  useEffect(() => {
    if (isOpen) {
      setQuery('');
      setSelectedIndex(0);
      setTimeout(() => inputRef.current?.focus(), 20);
    }
  }, [isOpen]);

  const matchedStories = useMemo(
    () => filterStoriesByQuery(stories, query, 'All').slice(0, 6),
    [stories, query]
  );

  const handleSelectStory = useCallback(
    (story) => {
      onClose();
      navigate(`/post/${story._id}`);
    },
    [navigate, onClose]
  );

  useEffect(() => {
    if (!isOpen) return undefined;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        setSelectedIndex((prev) =>
          matchedStories.length > 0 ? (prev + 1) % matchedStories.length : 0
        );
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setSelectedIndex((prev) =>
          matchedStories.length > 0
            ? (prev - 1 + matchedStories.length) % matchedStories.length
            : 0
        );
      } else if (e.key === 'Enter' && matchedStories[selectedIndex]) {
        e.preventDefault();
        handleSelectStory(matchedStories[selectedIndex]);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [isOpen, matchedStories, selectedIndex, handleSelectStory, onClose]);

  if (typeof document === 'undefined') return null;

  return createPortal(
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={prefersReduced ? { opacity: 1 } : { opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={prefersReduced ? { opacity: 0 } : { opacity: 0 }}
          transition={{ duration: 0.14 }}
          className="fixed inset-0 z-[9999] bg-black/75 backdrop-blur-sm flex items-start justify-center pt-[12vh] px-4"
          onClick={onClose}
          role="dialog"
          aria-modal="true"
          aria-label="Search Nexus"
        >
          <motion.div
            data-theme-lock="dark"
            initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: -10, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={prefersReduced ? { opacity: 0 } : { opacity: 0, y: -8, scale: 0.98 }}
            transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-xl bg-[#111216] border border-white/10 shadow-2xl rounded-2xl overflow-hidden"
          >
            <div className="flex items-center gap-3 px-4 py-3.5 border-b border-white/10">
              <MagnifyingGlass size={18} className="text-[#71717A] shrink-0" />
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setSelectedIndex(0);
                }}
                placeholder="Search stories by title or content…"
                aria-label="Search stories"
                className="flex-1 bg-transparent text-sm text-[#F4F4F5] placeholder-[#71717A] focus:outline-none"
              />
              <button
                type="button"
                onClick={onClose}
                aria-label="Close search"
                className="p-1 text-[#71717A] hover:text-[#F4F4F5] rounded transition-colors"
              >
                <X size={16} />
              </button>
            </div>

            <div className="max-h-[60vh] overflow-y-auto divide-y divide-[#222228]">
              <div className="p-2">
                <div className="px-2.5 py-1.5 flex items-center justify-between text-[11px] font-mono text-[#71717A]">
                  <span>Stories</span>
                  <span className="tabular-nums">{matchedStories.length} results</span>
                </div>

                {matchedStories.length > 0 ? (
                  <div className="space-y-0.5">
                    {matchedStories.map((story, idx) => {
                      const mins = calculateReadingTime(story.content || story.excerpt, story.readTime);
                      const isActive = idx === selectedIndex;
                      return (
                        <button
                          key={story._id}
                          type="button"
                          onClick={() => handleSelectStory(story)}
                          onMouseEnter={() => setSelectedIndex(idx)}
                          className={`w-full text-left px-3 py-2.5 rounded-xl flex items-center justify-between gap-3 transition-colors ${
                            isActive ? 'bg-[#171920] text-[#F4F4F5]' : 'text-[#A1A1AA] hover:bg-[#171920]'
                          }`}
                        >
                          <div className="min-w-0">
                            <p className="font-serif-display text-base text-[#F4F4F5] truncate">
                              {story.title}
                            </p>
                            <div className="flex items-center gap-2 text-xs text-[#71717A] mt-0.5 font-mono tabular-nums">
                              <span>{story.authorName || 'Nexus Writer'}</span>
                              <span aria-hidden="true">·</span>
                              <span className="inline-flex items-center gap-1">
                                <Clock size={12} />
                                {mins} min read
                              </span>
                            </div>
                          </div>
                          <ArrowRight
                            size={15}
                            className={`shrink-0 transition-opacity ${
                              isActive ? 'opacity-100 text-[#F25F4C]' : 'opacity-0'
                            }`}
                          />
                        </button>
                      );
                    })}
                  </div>
                ) : (
                  <p className="px-3 py-6 text-center text-sm text-[#71717A]">
                    {query.trim()
                      ? `No stories match "${query.trim()}".`
                      : 'No stories published yet.'}
                  </p>
                )}
              </div>

              <div className="p-2 flex items-center justify-between text-xs text-[#71717A] px-4 py-2.5 bg-[#0B0C10]">
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    navigate('/add-post');
                  }}
                  className="inline-flex items-center gap-1.5 text-[#A1A1AA] hover:text-[#F4F4F5] transition-colors"
                >
                  <PencilSimpleLine size={14} />
                  <span>Start a new story</span>
                </button>
                <span className="hidden sm:inline font-mono text-[11px]">↑↓ navigate · ↵ open · esc close</span>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body
  );
}

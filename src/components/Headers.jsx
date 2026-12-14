import React, { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useSelector } from 'react-redux';
import {
  AnimatePresence,
  motion,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
} from 'framer-motion';
import { List, Moon, Sun, X } from '@phosphor-icons/react';
import Logo from './Logo.jsx';
import DotMatrixButton from './ui/DotMatrixButton.jsx';
import { useTheme } from '../context/ThemeContext.jsx';

const Headers = () => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [hoveredNav, setHoveredNav] = useState(null);
  const [viewportWidth, setViewportWidth] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth : 1440
  );
  const loggedIn = useSelector((state) => state.auth?.status);
  const location = useLocation();
  const { theme, toggleTheme } = useTheme();
  const prefersReducedMotion = useReducedMotion();
  const { scrollY } = useScroll();

  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    const handleResize = () => setViewportWidth(window.innerWidth);
    window.addEventListener('resize', handleResize, { passive: true });
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  useMotionValueEvent(scrollY, 'change', (latest) => {
    if (latest > 44 && !scrolled) {
      setScrolled(true);
    } else if (latest < 20 && scrolled) {
      setScrolled(false);
    }
  });

  const navLinks = [
    { name: 'Stories', to: '/all-posts' },
    { name: 'Trending', to: '/trendingposts' },
    { name: 'Write', to: loggedIn ? '/add-post' : '/signup' },
    { name: loggedIn ? 'Profile' : 'Sign In', to: loggedIn ? '/dashboard' : '/login' },
  ];

  const springTransition = prefersReducedMotion
    ? { duration: 0.01 }
    : { type: 'spring', stiffness: 240, damping: 28, mass: 0.85 };

  const targetMaxWidth = scrolled
    ? Math.min(860, Math.max(300, viewportWidth - 24))
    : viewportWidth;

  return (
    <header
      className={`sticky top-0 z-40 w-full transition-[padding] duration-300 ${
        scrolled ? 'px-3 sm:px-5 pointer-events-none' : 'px-0 pointer-events-auto'
      }`}
    >
      {/* Full-width top backdrop + hairline visible cleanly when at y = 0 */}
      <div
        aria-hidden="true"
        className={`absolute inset-x-0 top-0 h-16 bg-[#0A0A0C]/90 backdrop-blur-md border-b border-[#222228] transition-opacity duration-300 pointer-events-none ${
          scrolled ? 'opacity-0' : 'opacity-100'
        }`}
      />

      {/* Morphing / Shrinking Navigation Bar */}
      <motion.div
        data-testid="navbar-bar"
        data-scrolled={scrolled ? 'true' : 'false'}
        initial={false}
        animate={{
          maxWidth: targetMaxWidth,
          y: scrolled ? 12 : 0,
          borderRadius: scrolled ? (mobileOpen ? 20 : 9999) : 0,
        }}
        transition={springTransition}
        style={{
          boxShadow: scrolled ? 'var(--nx-nav-shadow)' : 'none',
        }}
        className={`relative mx-auto w-full pointer-events-auto transition-colors duration-300 ${
          scrolled
            ? 'bg-[#121216]/90 backdrop-blur-md border border-[#222228]'
            : 'bg-transparent border border-transparent'
        }`}
      >
        <div
          className={`flex items-center justify-between gap-4 transition-[height,padding] duration-300 ${
            scrolled ? 'h-14 px-4 sm:px-5' : 'h-16 px-5 sm:px-10 lg:px-14'
          }`}
        >
          {/* Zone 1: Nexus Architectural Emblem + Wordmark */}
          <Link to="/" className="whitespace-nowrap shrink-0">
            <Logo size={scrolled ? 'sm' : 'md'} />
          </Link>

          {/* Zone 2: Clean single-line navigation links with gliding hover pill */}
          <nav
            aria-label="Primary"
            onMouseLeave={() => setHoveredNav(null)}
            className="hidden md:flex items-center gap-1"
          >
            {navLinks.map((item) => {
              const active = location.pathname === item.to;
              const isHovered = hoveredNav === item.name;
              return (
                <Link
                  key={item.name}
                  to={item.to}
                  onMouseEnter={() => setHoveredNav(item.name)}
                  className={`relative px-3.5 py-1.5 rounded-full text-sm font-medium whitespace-nowrap shrink-0 transition-colors ${
                    active ? 'text-[#F4F4F5]' : 'text-[#A1A1AA] hover:text-[#F4F4F5]'
                  }`}
                >
                  {isHovered && !prefersReducedMotion && (
                    <motion.span
                      layoutId="navbar-hover-pill"
                      transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                      className="absolute inset-0 rounded-full bg-[#18181D] border border-[#222228] -z-10"
                    />
                  )}
                  <span className="relative z-10">{item.name}</span>
                </Link>
              );
            })}
          </nav>

          {/* Zone 3: Theme switcher + Primary DotMatrixButton CTA */}
          <div className="hidden md:flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
              title={theme === 'dark' ? 'Switch to Warm Paper Light' : 'Switch to Obsidian Dark'}
              className={`border border-[#222228] hover:border-[#32323C] bg-[#121216] hover:bg-[#18181D] text-[#A1A1AA] hover:text-[#F4F4F5] flex items-center justify-center transition-all duration-200 hover:-translate-y-0.5 ${
                scrolled ? 'w-9 h-9 rounded-full' : 'w-10 h-10 rounded-xl'
              }`}
            >
              {theme === 'dark' ? <Sun size={17} /> : <Moon size={17} />}
            </button>

            <DotMatrixButton
              to={loggedIn ? '/add-post' : '/signup'}
              className={scrolled ? '!py-1 !pl-1 !pr-3.5 !rounded-[14px]' : ''}
            >
              Start Writing
            </DotMatrixButton>
          </div>

          {/* Mobile Controls */}
          <div className="md:hidden flex items-center gap-2">
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
              className={`border border-[#222228] bg-[#121216] flex items-center justify-center text-[#F4F4F5] transition-all ${
                scrolled ? 'w-9 h-9 rounded-full' : 'w-10 h-10 rounded-lg'
              }`}
            >
              {theme === 'dark' ? <Sun size={17} /> : <Moon size={17} />}
            </button>
            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-expanded={mobileOpen}
              aria-label="Toggle navigation menu"
              className={`border border-[#222228] bg-[#121216] flex items-center justify-center text-[#F4F4F5] transition-all ${
                scrolled ? 'w-9 h-9 rounded-full' : 'w-10 h-10 rounded-lg'
              }`}
            >
              {mobileOpen ? <X size={18} /> : <List size={18} />}
            </button>
          </div>
        </div>

        {/* Mobile Menu Drawer */}
        <AnimatePresence initial={false}>
          {mobileOpen && (
            <motion.div
              key="mobile-drawer"
              initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, height: 0 }}
              transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
              className={`md:hidden overflow-hidden border-t border-[#222228] ${
                scrolled ? 'bg-transparent rounded-b-[20px]' : 'bg-[#0A0A0C]'
              }`}
            >
              <div className="px-5 py-4 space-y-1.5">
                {navLinks.map((item) => (
                  <Link
                    key={item.name}
                    to={item.to}
                    onClick={() => setMobileOpen(false)}
                    className="block py-2.5 text-sm font-medium text-[#A1A1AA] hover:text-[#F4F4F5] transition-colors"
                  >
                    {item.name}
                  </Link>
                ))}
                <div className="pt-2.5">
                  <DotMatrixButton
                    to={loggedIn ? '/add-post' : '/signup'}
                    onClick={() => setMobileOpen(false)}
                    fullWidth
                  >
                    Start Writing
                  </DotMatrixButton>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </header>
  );
};

export default Headers;

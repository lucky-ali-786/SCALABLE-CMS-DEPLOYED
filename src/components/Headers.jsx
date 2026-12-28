import React, { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { useSelector } from 'react-redux';
import {
  AnimatePresence,
  motion,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
} from 'framer-motion';
import {
  CaretDown,
  Feather,
  List,
  Moon,
  Sun,
  UserCircle,
  X,
} from '@phosphor-icons/react';
import Logo from './Logo.jsx';
import Logoutbtn from './Logoutbtn.jsx';
import { useTheme } from '../context/useTheme.js';

const Headers = () => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [viewportWidth, setViewportWidth] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth : 1440
  );
  const accountMenuRef = useRef(null);
  const loggedIn = useSelector((state) => state.auth?.status);
  const userData = useSelector((state) => state.auth?.userData);
  const location = useLocation();
  const { theme, toggleTheme } = useTheme();
  const prefersReducedMotion = useReducedMotion();
  const { scrollY } = useScroll();

  useEffect(() => {
    setMobileOpen(false);
    setAccountOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    const handleResize = () => setViewportWidth(window.innerWidth);
    window.addEventListener('resize', handleResize, { passive: true });
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  useEffect(() => {
    if (!accountOpen) return undefined;
    const handleClickOutside = (event) => {
      if (event.target?.closest?.('[role="dialog"]')) {
        return;
      }
      if (accountMenuRef.current && !accountMenuRef.current.contains(event.target)) {
        setAccountOpen(false);
      }
    };
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        if (document.querySelector('[role="dialog"][aria-modal="true"]')) {
          return;
        }
        setAccountOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [accountOpen]);

  useMotionValueEvent(scrollY, 'change', (latest) => {
    if (latest > 44 && !scrolled) {
      setScrolled(true);
    } else if (latest < 20 && scrolled) {
      setScrolled(false);
    }
  });

  const primaryLinks = loggedIn
    ? [
        { name: 'Stories', to: '/all-posts', match: ['/all-posts', '/explore'] },
        { name: 'Trending', to: '/trendingposts', match: ['/trendingposts'] },
        { name: 'My Posts', to: '/dashboard', match: ['/dashboard'] },
        { name: 'About', to: '/about', match: ['/about'] },
      ]
    : [
        { name: 'Stories', to: '/all-posts', match: ['/all-posts', '/explore'] },
        { name: 'Trending', to: '/trendingposts', match: ['/trendingposts'] },
        { name: 'About', to: '/about', match: ['/about'] },
      ];

  const writeActive = location.pathname === '/add-post';
  const loginActive = location.pathname === '/login';

  const displayName = userData?.name || userData?.fullName || 'Account';
  const displayEmail = userData?.email || '';
  const initials = displayName
    .split(' ')
    .filter(Boolean)
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase() || 'U';

  const springTransition = prefersReducedMotion
    ? { duration: 0.01 }
    : { type: 'spring', stiffness: 240, damping: 28, mass: 0.85 };

  const targetMaxWidth = scrolled
    ? Math.min(920, Math.max(300, viewportWidth - 24))
    : viewportWidth;

  return (
    <header
      className={`sticky top-0 z-40 w-full transition-[padding] duration-300 ${
        scrolled ? 'px-3 sm:px-5 pointer-events-none' : 'px-0 pointer-events-auto'
      }`}
    >
      <div
        aria-hidden="true"
        className={`absolute inset-x-0 top-0 h-16 bg-[#0A0A0C]/90 backdrop-blur-md border-b border-[#222228] transition-opacity duration-300 pointer-events-none ${
          scrolled ? 'opacity-0' : 'opacity-100'
        }`}
      />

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
            scrolled
              ? 'h-14 px-4 sm:px-5'
              : 'h-16 max-w-[1280px] mx-auto px-5 sm:px-10 lg:px-14 lg:grid lg:grid-cols-[1fr_auto_1fr] lg:gap-8'
          }`}
        >
          <div className="flex items-center shrink-0 lg:justify-self-start">
            <Link to="/" className="whitespace-nowrap shrink-0">
              <Logo size={scrolled ? 'sm' : 'md'} />
            </Link>
          </div>

          <nav
            aria-label="Primary"
            className={`hidden md:flex items-center shrink-0 lg:justify-self-center ${
              scrolled ? 'gap-5 lg:gap-6' : 'gap-6 lg:gap-7'
            }`}
          >
            {primaryLinks.map((item) => {
              const active = item.match.includes(location.pathname);
              return (
                <NavLink
                  key={item.name}
                  to={item.to}
                  aria-current={active ? 'page' : undefined}
                  className={`relative py-1 text-sm font-medium whitespace-nowrap shrink-0 transition-colors duration-150 ${
                    active ? 'text-[#F4F4F5]' : 'text-[#A1A1AA] hover:text-[#F4F4F5]'
                  }`}
                >
                  <span>{item.name}</span>
                  {active && (
                    <motion.span
                      layoutId="navbar-active-underline"
                      transition={
                        prefersReducedMotion
                          ? { duration: 0.01 }
                          : { type: 'spring', stiffness: 420, damping: 34 }
                      }
                      className="absolute left-0 right-0 -bottom-0.5 h-[1.5px] rounded-full bg-[#E85D3F]"
                    />
                  )}
                </NavLink>
              );
            })}
          </nav>

          <div className="hidden md:flex items-center gap-2.5 lg:gap-3 shrink-0 lg:justify-self-end">
            <span
              aria-hidden="true"
              className="hidden lg:block h-4 w-px shrink-0 mr-0.5"
              style={{ backgroundColor: 'var(--nx-border)' }}
            />

            <button
              type="button"
              onClick={toggleTheme}
              aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
              title={theme === 'dark' ? 'Switch to Warm Paper Light' : 'Switch to Obsidian Dark'}
              className={`border border-[#222228] hover:border-[#32323C] bg-[#121216] hover:bg-[#18181D] text-[#A1A1AA] hover:text-[#F4F4F5] flex items-center justify-center shrink-0 transition-[border-color,background-color,color,transform] duration-200 hover:-translate-y-0.5 ${
                scrolled ? 'w-8 h-8 rounded-full' : 'w-9 h-9 rounded-full'
              }`}
            >
              {theme === 'dark' ? <Sun size={16} weight="regular" /> : <Moon size={16} weight="regular" />}
            </button>

            {loggedIn ? (
              <>
                <Link
                  to="/add-post"
                  className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-sm font-medium whitespace-nowrap shrink-0 border transition-colors duration-150 ${
                    writeActive
                      ? 'border-[#32323C] bg-[#18181D] text-[#F4F4F5]'
                      : 'border-[#222228] hover:border-[#32323C] bg-transparent hover:bg-[#18181D] text-[#D4D4D8] hover:text-[#F4F4F5]'
                  }`}
                >
                  <Feather size={15} weight="regular" className="shrink-0" />
                  <span>Write</span>
                </Link>

                <div ref={accountMenuRef} className="relative shrink-0">
                  <button
                    type="button"
                    onClick={() => setAccountOpen((prev) => !prev)}
                    aria-expanded={accountOpen}
                    aria-haspopup="menu"
                    aria-label="Account menu"
                    className="inline-flex items-center gap-1.5 pl-1 pr-2 py-1 rounded-full border border-[#222228] hover:border-[#32323C] bg-[#121216] hover:bg-[#18181D] text-[#F4F4F5] whitespace-nowrap shrink-0 transition-colors duration-150"
                  >
                    <span className="w-6 h-6 rounded-full bg-[#18181D] border border-[#32323C] flex items-center justify-center font-mono text-[10px] text-[#F4F4F5] shrink-0">
                      {initials}
                    </span>
                    <CaretDown
                      size={12}
                      weight="bold"
                      className={`text-[#A1A1AA] transition-transform duration-150 ${
                        accountOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>

                  <AnimatePresence>
                    {accountOpen && (
                      <motion.div
                        role="menu"
                        aria-label="Account options"
                        initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 6, scale: 0.98 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 4, scale: 0.98 }}
                        transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
                        className="absolute right-0 top-[calc(100%+10px)] w-56 rounded-xl bg-[#121216] border border-[#222228] p-1.5 z-50"
                        style={{ boxShadow: 'var(--nx-nav-shadow)' }}
                      >
                        <div className="px-3 py-2 mb-1 border-b border-[#222228]">
                          <p className="text-sm font-medium text-[#F4F4F5] truncate">{displayName}</p>
                          {displayEmail && (
                            <p className="font-mono text-[11px] text-[#71717A] truncate mt-0.5">
                              {displayEmail}
                            </p>
                          )}
                        </div>

                        <Link
                          to="/dashboard"
                          role="menuitem"
                          onClick={() => setAccountOpen(false)}
                          className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm text-[#A1A1AA] hover:text-[#F4F4F5] hover:bg-[#18181D] transition-colors"
                        >
                          <UserCircle size={17} weight="regular" />
                          <span>My Posts</span>
                        </Link>

                        <Link
                          to="/add-post"
                          role="menuitem"
                          onClick={() => setAccountOpen(false)}
                          className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm text-[#A1A1AA] hover:text-[#F4F4F5] hover:bg-[#18181D] transition-colors"
                        >
                          <Feather size={17} weight="regular" />
                          <span>New Story</span>
                        </Link>

                        <div className="my-1 border-t border-[#222228]" />

                        <Logoutbtn className="w-full justify-start text-sm" />
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  className={`inline-flex items-center justify-center px-3.5 py-1.5 rounded-full text-sm font-medium whitespace-nowrap shrink-0 border transition-colors duration-150 ${
                    loginActive
                      ? 'border-[#32323C] bg-[#18181D] text-[#F4F4F5]'
                      : 'border-[#222228] hover:border-[#32323C] bg-transparent hover:bg-[#18181D] text-[#D4D4D8] hover:text-[#F4F4F5]'
                  }`}
                >
                  Login
                </Link>
                <Link
                  to="/signup"
                  className="inline-flex items-center justify-center px-4 py-1.5 rounded-full bg-[#E85D3F] hover:bg-[#F26D50] text-sm font-medium text-[#F4F4F5] whitespace-nowrap shrink-0 transition-colors duration-150"
                >
                  Sign Up
                </Link>
              </>
            )}
          </div>

          <div className="md:hidden flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
              className={`border border-[#222228] bg-[#121216] flex items-center justify-center text-[#F4F4F5] transition-[border-color,background-color] ${
                scrolled ? 'w-9 h-9 rounded-full' : 'w-10 h-10 rounded-lg'
              }`}
            >
              {theme === 'dark' ? <Sun size={17} weight="regular" /> : <Moon size={17} weight="regular" />}
            </button>
            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-expanded={mobileOpen}
              aria-label="Toggle navigation menu"
              className={`border border-[#222228] bg-[#121216] flex items-center justify-center text-[#F4F4F5] transition-[border-color,background-color] ${
                scrolled ? 'w-9 h-9 rounded-full' : 'w-10 h-10 rounded-lg'
              }`}
            >
              {mobileOpen ? <X size={18} weight="regular" /> : <List size={18} weight="regular" />}
            </button>
          </div>
        </div>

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
              <div className="px-5 py-4">
                <nav aria-label="Mobile primary" className="space-y-1">
                  {primaryLinks.map((item) => {
                    const active = item.match.includes(location.pathname);
                    return (
                      <NavLink
                        key={item.name}
                        to={item.to}
                        onClick={() => setMobileOpen(false)}
                        aria-current={active ? 'page' : undefined}
                        className={`flex items-center justify-between py-2.5 text-sm font-medium transition-colors ${
                          active ? 'text-[#F4F4F5]' : 'text-[#A1A1AA] hover:text-[#F4F4F5]'
                        }`}
                      >
                        <span>{item.name}</span>
                        {active && (
                          <span
                            aria-hidden="true"
                            className="h-[1.5px] w-4 rounded-full bg-[#E85D3F]"
                          />
                        )}
                      </NavLink>
                    );
                  })}
                </nav>

                <div className="my-3 border-t border-[#222228]" />

                <div className="space-y-2.5">
                  {loggedIn ? (
                    <>
                      <Link
                        to="/add-post"
                        onClick={() => setMobileOpen(false)}
                        className={`w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-full border text-sm font-medium transition-colors ${
                          writeActive
                            ? 'border-[#32323C] bg-[#18181D] text-[#F4F4F5]'
                            : 'border-[#222228] hover:border-[#32323C] bg-[#121216] hover:bg-[#18181D] text-[#F4F4F5]'
                        }`}
                      >
                        <Feather size={16} weight="regular" />
                        <span>Write</span>
                      </Link>

                      <div className="pt-1 space-y-2">
                        <Link
                          to="/dashboard"
                          onClick={() => setMobileOpen(false)}
                          className="flex items-center gap-2.5 px-2 py-2 rounded-lg hover:bg-[#18181D] transition-colors"
                        >
                          <span className="w-8 h-8 rounded-full bg-[#18181D] border border-[#32323C] flex items-center justify-center font-mono text-xs text-[#F4F4F5] shrink-0">
                            {initials}
                          </span>
                          <div className="min-w-0">
                            <p className="text-sm font-medium text-[#F4F4F5] truncate">
                              {displayName}
                            </p>
                            {displayEmail && (
                              <p className="font-mono text-[11px] text-[#71717A] truncate">
                                {displayEmail}
                              </p>
                            )}
                          </div>
                        </Link>
                        <Logoutbtn className="w-full justify-start px-2" />
                      </div>
                    </>
                  ) : (
                    <>
                      <Link
                        to="/login"
                        onClick={() => setMobileOpen(false)}
                        className={`w-full inline-flex items-center justify-center py-2.5 px-4 rounded-full border text-sm font-medium transition-colors ${
                          loginActive
                            ? 'border-[#32323C] bg-[#18181D] text-[#F4F4F5]'
                            : 'border-[#222228] hover:border-[#32323C] bg-[#121216] hover:bg-[#18181D] text-[#F4F4F5]'
                        }`}
                      >
                        Login
                      </Link>
                      <Link
                        to="/signup"
                        onClick={() => setMobileOpen(false)}
                        className="w-full inline-flex items-center justify-center py-2.5 px-4 rounded-full bg-[#E85D3F] hover:bg-[#F26D50] text-sm font-medium text-[#F4F4F5] transition-colors"
                      >
                        Sign Up
                      </Link>
                    </>
                  )}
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

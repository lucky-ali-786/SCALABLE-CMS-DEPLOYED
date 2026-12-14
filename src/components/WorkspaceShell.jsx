import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useSelector } from 'react-redux';
import {
  House,
  Compass,
  UserCircle,
  MagnifyingGlass,
  PencilSimpleLine,
  Fire,
  Moon,
  Sun,
} from '@phosphor-icons/react';
import Logo from './Logo.jsx';
import Logoutbtn from './Logoutbtn.jsx';
import DotMatrixButton from './ui/DotMatrixButton.jsx';
import { calculateReadingTime } from '../utils/editorialUtils.js';
import { useTheme } from '../context/ThemeContext.jsx';

export default function WorkspaceShell({
  children,
  stories = [],
  onOpenPalette,
  hideRightRail = false,
}) {
  const location = useLocation();
  const loggedIn = useSelector((state) => state.auth?.status);
  const userData = useSelector((state) => state.auth?.userData);
  const { theme, toggleTheme } = useTheme();

  const navItems = [
    { label: 'Home', to: '/', icon: House, match: ['/'] },
    { label: 'Explore', to: '/all-posts', icon: Compass, match: ['/all-posts', '/explore'] },
    { label: 'Trending', to: '/trendingposts', icon: Fire, match: ['/trendingposts'] },
    { label: 'Profile', to: loggedIn ? '/dashboard' : '/login', icon: UserCircle, match: ['/dashboard'] },
  ];

  const trendingTop = [...stories]
    .sort((a, b) => (b.likes || 0) - (a.likes || 0))
    .slice(0, 3);

  const initials = (userData?.name || 'Guest')
    .split(' ')
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className="min-h-screen bg-[#0A0A0C] text-[#F4F4F5] pb-[calc(4rem+env(safe-area-inset-bottom))] md:pb-0 transition-colors duration-200">
      {/* Mobile Top Workspace Header */}
      <header className="md:hidden sticky top-0 z-40 h-14 px-4 bg-[#0A0A0C]/92 backdrop-blur-md border-b border-[#222228] flex items-center justify-between gap-3">
        <Link to="/" className="shrink-0">
          <Logo size="sm" />
        </Link>
        <div className="flex items-center gap-2 shrink-0">
          {onOpenPalette && (
            <button
              type="button"
              onClick={onOpenPalette}
              aria-label="Search stories"
              className="w-9 h-9 rounded-lg bg-[#121216] border border-[#222228] text-[#A1A1AA] hover:text-[#F4F4F5] flex items-center justify-center transition-colors"
            >
              <MagnifyingGlass size={17} />
            </button>
          )}
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
            className="w-9 h-9 rounded-lg bg-[#121216] border border-[#222228] text-[#A1A1AA] hover:text-[#F4F4F5] flex items-center justify-center transition-colors"
          >
            {theme === 'dark' ? <Sun size={17} /> : <Moon size={17} />}
          </button>
        </div>
      </header>

      <div className="w-full flex">
        {/* Left Sticky Rail (flush left edge, 260px xl, 216px lg, 72px slim icon rail md) */}
        <aside
          aria-label="Workspace navigation"
          className="hidden md:flex flex-col justify-between sticky top-0 h-screen md:w-[72px] lg:w-[216px] xl:w-[260px] shrink-0 px-3 lg:px-4 xl:px-6 py-6 border-r border-[#222228]"
        >
          <div className="space-y-6">
            <Link to="/" className="block px-2">
              <span className="lg:hidden">
                <Logo showMark={true} size="sm" className="[&>span:last-child]:hidden" />
              </span>
              <span className="hidden lg:inline-flex">
                <Logo size="md" />
              </span>
            </Link>

            <nav className="space-y-1">
              {navItems.map((item) => {
                const Icon = item.icon;
                const active = item.match.includes(location.pathname);
                return (
                  <Link
                    key={item.label}
                    to={item.to}
                    aria-label={item.label}
                    className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-150 ${
                      active
                        ? 'bg-[#121216] text-[#F4F4F5] border border-[#222228]'
                        : 'text-[#A1A1AA] hover:text-[#F4F4F5] hover:bg-[#121216]/70 hover:translate-x-0.5 border border-transparent'
                    }`}
                  >
                    <Icon size={20} weight={active ? 'fill' : 'regular'} className="shrink-0" />
                    <span className="hidden lg:inline whitespace-nowrap">{item.label}</span>
                  </Link>
                );
              })}
            </nav>

            {/* Primary Write CTA */}
            <div className="pt-2">
              <div className="hidden lg:block">
                <DotMatrixButton to={loggedIn ? '/add-post' : '/login'} fullWidth>
                  Write
                </DotMatrixButton>
              </div>
              <Link
                to={loggedIn ? '/add-post' : '/login'}
                aria-label="Write a story"
                className="lg:hidden w-11 h-11 mx-auto rounded-xl bg-[#F5B800] text-[#0A0A0C] flex items-center justify-center"
              >
                <PencilSimpleLine size={20} weight="bold" />
              </Link>
            </div>
          </div>

          {/* Bottom Controls: Theme Toggle + Compact User Menu */}
          <div className="space-y-3 pt-4 border-t border-[#222228]">
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
              className="w-full flex items-center justify-center lg:justify-between gap-2 px-3 py-2 rounded-xl bg-[#121216] border border-[#222228] hover:border-[#32323C] text-xs font-mono text-[#A1A1AA] hover:text-[#F4F4F5] transition-colors"
            >
              <span className="inline-flex items-center gap-2">
                {theme === 'dark' ? <Sun size={15} /> : <Moon size={15} />}
                <span className="hidden lg:inline">
                  {theme === 'dark' ? 'Light Paper' : 'Obsidian Dark'}
                </span>
              </span>
            </button>

            {loggedIn && userData ? (
              <div className="flex items-center justify-between gap-2 px-1">
                <Link
                  to="/dashboard"
                  className="flex items-center gap-2.5 min-w-0 flex-1 rounded-lg p-1 hover:bg-[#121216] transition-colors"
                >
                  <span className="w-8 h-8 rounded-full bg-[#18181D] border border-[#32323C] flex items-center justify-center font-mono text-xs text-[#F4F4F5] shrink-0">
                    {initials}
                  </span>
                  <div className="hidden lg:block min-w-0">
                    <p className="text-xs font-medium text-[#F4F4F5] truncate">
                      {userData.name || 'Writer'}
                    </p>
                    <p className="font-mono text-[10px] text-[#71717A] truncate">
                      {userData.email || 'Member'}
                    </p>
                  </div>
                </Link>
                <div className="hidden lg:block">
                  <Logoutbtn compact />
                </div>
              </div>
            ) : (
              <div className="space-y-1.5">
                <Link
                  to="/login"
                  className="flex items-center justify-center lg:justify-start gap-2 px-3 py-2 rounded-lg text-xs font-medium text-[#A1A1AA] hover:text-[#F4F4F5] hover:bg-[#121216] transition-colors"
                >
                  <UserCircle size={18} />
                  <span className="hidden lg:inline">Sign In</span>
                </Link>
              </div>
            )}
          </div>
        </aside>

        {/* Center Main Column (expands fluidly to eliminate side gaps) */}
        <div
          className={`flex-1 min-w-0 ${
            hideRightRail ? '' : 'lg:border-r lg:border-[#222228]'
          }`}
        >
          {children}
        </div>

        {/* Right Quiet Discovery Rail (flush right edge, 280px lg, 340px xl+) */}
        {!hideRightRail && (
          <aside
            aria-label="Discovery rail"
            className="hidden lg:block lg:w-[280px] xl:w-[340px] shrink-0 px-5 xl:px-7 py-6 sticky top-0 h-screen overflow-y-auto"
          >
            {/* Pill Search Input (Cmd+K) */}
            <button
              type="button"
              onClick={onOpenPalette}
              className="w-full flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-full bg-[#121216] border border-[#222228] hover:border-[#32323C] text-xs text-[#71717A] hover:text-[#A1A1AA] transition-colors mb-8"
            >
              <span className="inline-flex items-center gap-2">
                <MagnifyingGlass size={15} />
                <span>Search stories…</span>
              </span>
              <kbd className="font-mono text-[10px] px-1.5 py-0.5 rounded bg-[#0A0A0C] border border-[#222228] text-[#A1A1AA]">
                ⌘K
              </kbd>
            </button>

            {/* Numbered 01 / 02 / 03 Trending Stories (Database Only) */}
            <div className="pt-2">
              <div className="flex items-center justify-between mb-4">
                <h2 className="font-mono text-[11px] text-[#71717A] inline-flex items-center gap-1.5">
                  <Fire size={13} className="text-[#E85D3F]" />
                  <span>Trending Stories</span>
                </h2>
                <Link
                  to="/trendingposts"
                  className="font-mono text-[11px] text-[#A1A1AA] hover:text-[#F4F4F5] transition-colors"
                >
                  See all
                </Link>
              </div>

              {trendingTop.length > 0 ? (
                <ol className="space-y-5">
                  {trendingTop.map((story, idx) => (
                    <li key={story._id}>
                      <Link
                        to={`/post/${story._id}`}
                        className="group flex items-start gap-3"
                      >
                        <span className="font-mono text-xs text-[#71717A] tabular-nums pt-0.5 shrink-0">
                          {String(idx + 1).padStart(2, '0')}
                        </span>
                        <div className="min-w-0">
                          <p className="font-serif-display text-[15px] text-[#F4F4F5] group-hover:text-[#E85D3F] transition-colors leading-snug line-clamp-2">
                            {story.title}
                          </p>
                          <p className="font-mono text-[11px] text-[#71717A] mt-1 tabular-nums">
                            {story.authorName || 'Nexus Writer'} ·{' '}
                            {calculateReadingTime(story.content || story.excerpt, story.readTime)}m
                          </p>
                        </div>
                      </Link>
                    </li>
                  ))}
                </ol>
              ) : (
                <p className="text-xs text-[#71717A] leading-relaxed">
                  Published stories from your database will appear here automatically.
                </p>
              )}
            </div>

            <div className="mt-10 pt-6 border-t border-[#222228] flex flex-wrap gap-x-4 gap-y-1.5 text-[11px] font-mono text-[#71717A]">
              <Link to="/about" className="hover:text-[#F4F4F5] transition-colors">
                About
              </Link>
              <Link to="/all-posts" className="hover:text-[#F4F4F5] transition-colors">
                Archive
              </Link>
              <Link to="/trendingposts" className="hover:text-[#F4F4F5] transition-colors">
                Trending
              </Link>
            </div>
          </aside>
        )}
      </div>

      {/* Compact Mobile Bottom Navigation Bar */}
      <nav
        aria-label="Mobile navigation"
        className="md:hidden fixed bottom-0 inset-x-0 z-40 min-h-[60px] pb-[env(safe-area-inset-bottom)] bg-[#0A0A0C]/95 backdrop-blur-md border-t border-[#222228] grid grid-cols-5 items-center px-1"
      >
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = item.match.includes(location.pathname);
          return (
            <Link
              key={item.label}
              to={item.to}
              aria-label={item.label}
              className={`flex flex-col items-center justify-center gap-0.5 py-2 transition-colors ${
                active ? 'text-[#E85D3F]' : 'text-[#71717A]'
              }`}
            >
              <Icon size={20} weight={active ? 'fill' : 'regular'} />
              <span className="text-[10px] font-medium leading-none">{item.label}</span>
            </Link>
          );
        })}
        <Link
          to={loggedIn ? '/add-post' : '/login'}
          aria-label="Write story"
          className="flex flex-col items-center justify-center gap-0.5 py-2 text-[#F5B800]"
        >
          <PencilSimpleLine size={20} weight="fill" />
          <span className="text-[10px] font-medium leading-none text-[#F4F4F5]">Write</span>
        </Link>
      </nav>
    </div>
  );
}

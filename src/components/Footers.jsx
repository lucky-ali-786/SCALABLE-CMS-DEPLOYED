import React from 'react';
import { Link } from 'react-router-dom';
import { useSelector } from 'react-redux';
import {
  BookOpenText,
  Compass,
  Feather,
  Rss,
} from '@phosphor-icons/react';
import Logo from './Logo.jsx';
import DotMatrixButton from './ui/DotMatrixButton.jsx';

export default function Footers() {
  const currentYear = new Date().getFullYear();
  const loggedIn = useSelector((state) => state.auth?.status);

  const footerLinks = [
    { name: 'All Stories', to: '/all-posts' },
    { name: 'Trending', to: '/trendingposts' },
    { name: 'Write', to: loggedIn ? '/add-post' : '/signup' },
    { name: 'About', to: '/about' },
    { name: loggedIn ? 'Profile' : 'Sign In', to: loggedIn ? '/dashboard' : '/login' },
  ];

  const iconLinks = [
    { label: 'Editorial Feed', to: '/all-posts', Icon: Rss },
    { label: 'Trending Stories', to: '/trendingposts', Icon: Compass },
    { label: 'Start Writing', to: loggedIn ? '/add-post' : '/signup', Icon: Feather },
    { label: 'About Nexus', to: '/about', Icon: BookOpenText },
  ];

  return (
    <footer className="relative overflow-hidden bg-[#0A0A0C] border-t border-[#222228]">
      <div className="max-w-[1140px] mx-auto px-5 sm:px-8 pt-16 sm:pt-20 pb-8">
        {/* Centered Logo & Editorial Identity */}
        <div className="flex flex-col items-center text-center">
          <Link
            to="/"
            className="inline-flex items-center justify-center transition-transform duration-200 hover:-translate-y-0.5"
          >
            <Logo size="lg" />
          </Link>

          <p className="mt-4 max-w-md text-sm text-[#A1A1AA] leading-relaxed">
            An independent publishing and social reading home for essays, notebooks, and thoughtful discussion.
          </p>

          <div className="mt-6">
            <DotMatrixButton to={loggedIn ? '/add-post' : '/signup'}>
              Publish Your First Story
            </DotMatrixButton>
          </div>

          {/* Centered Horizontal Navigation Row */}
          <nav
            aria-label="Footer navigation"
            className="mt-10 flex flex-wrap items-center justify-center gap-x-7 gap-y-3"
          >
            {footerLinks.map((item) => (
              <Link
                key={item.name}
                to={item.to}
                className="text-sm font-medium text-[#A1A1AA] hover:text-[#F4F4F5] transition-colors"
              >
                {item.name}
              </Link>
            ))}
          </nav>
        </div>

        {/* Crisp Dashed Editorial Divider */}
        <div className="w-full border-t border-dashed border-[#222228] my-10" />

        {/* Balanced Bottom Metadata + Icon Links */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 text-xs font-mono text-[#71717A]">
          <p>© {currentYear} Nexus Publishing. All rights reserved.</p>

          <div className="flex items-center gap-3">
            {iconLinks.map((item) => (
              <Link
                key={item.label}
                to={item.to}
                aria-label={item.label}
                title={item.label}
                className="w-9 h-9 rounded-full border border-[#222228] hover:border-[#32323C] bg-[#121216] hover:bg-[#18181D] text-[#A1A1AA] hover:text-[#F4F4F5] flex items-center justify-center transition-all duration-200 hover:-translate-y-0.5"
              >
                {React.createElement(item.Icon, { size: 16, weight: 'regular' })}
              </Link>
            ))}
          </div>
        </div>
      </div>

      {/* Subtle Architectural Watermark Wordmark */}
      <div
        aria-hidden="true"
        className="select-none pointer-events-none text-center overflow-hidden pt-2 -mb-5 sm:-mb-8"
      >
        <span
          className="block font-serif-display font-medium tracking-[-0.04em] leading-[0.86] text-[clamp(4.5rem,16vw,11.5rem)]"
          style={{ color: 'var(--nx-watermark)' }}
        >
          Nexus
        </span>
      </div>
    </footer>
  );
}
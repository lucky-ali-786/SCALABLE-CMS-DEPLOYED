import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { motion, useReducedMotion } from 'framer-motion';
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  Copy,
  EnvelopeSimple,
} from '@phosphor-icons/react';
import { copyTextSafely } from '../src/utils/editorialUtils.js';

const SMOOTH_EASE = [0.22, 1, 0.36, 1];
const CONTACT_EMAIL = 'luckyali7666@gmail.com';

const STATS = [
  { value: '14', label: 'Indian Languages Supported' },
  { value: '3 Tiers', label: 'Adaptive Reasoning Depth' },
  { value: 'Live Web', label: 'Inline Source Fact-Checking' },
];

const PRINCIPLES = [
  {
    tag: '01 · READING FIRST',
    title: 'Quiet by Design',
    description:
      'Minimal typography, sanitized formatting, and keyboard-first navigation keep attention strictly on the essay—never on popups or feeds chasing engagement.',
  },
  {
    tag: '02 · ACCESSIBLE DEPTH',
    title: 'Every Reader, Any Language',
    description:
      'Switch between crisp summaries and deep conceptual breakdowns across 14 Indian languages—including native scripts and right-to-left Urdu support.',
  },
  {
    tag: '03 · TRANSPARENT AI',
    title: 'Assist, Never Replace',
    description:
      'From quiet draft refinement to live web-grounded claim verification, AI works on demand with visible citations and clear model transparency.',
  },
];

const SPECS = [
  {
    label: 'Publishing',
    detail: 'Instant drafts, optimized media & scheduled release queues',
  },
  {
    label: 'Safety',
    detail: 'Strict HTML sanitization, secure session sign-in & verified accounts',
  },
  {
    label: 'Explainer',
    detail: 'Adaptive three-tier explanation & regional language routing',
  },
  {
    label: 'Verification',
    detail: 'Live web verification with direct inline citations',
  },
];

function RevealBlock({ children, delay = 0, className = '' }) {
  const prefersReduced = useReducedMotion();

  return (
    <motion.div
      initial={prefersReduced ? false : { opacity: 0, y: 12 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.42, delay, ease: SMOOTH_EASE }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export default function About() {
  const prefersReduced = useReducedMotion();
  const loggedIn = useSelector((state) => state.auth?.status);
  const [copiedEmail, setCopiedEmail] = useState(false);
  const copyTimerRef = useRef(null);

  useEffect(() => {
    window.scrollTo({
      top: 0,
      behavior: prefersReduced ? 'auto' : 'smooth',
    });
  }, [prefersReduced]);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current) {
        clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  const handleCopyEmail = async () => {
    const ok = await copyTextSafely(CONTACT_EMAIL);
    if (ok) {
      setCopiedEmail(true);
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
      copyTimerRef.current = setTimeout(() => setCopiedEmail(false), 2000);
    }
  };

  const writeRoute = loggedIn ? '/add-post' : '/signup';

  return (
    <div className="w-full bg-[#0A0A0C] text-[#F4F4F5] transition-colors duration-200">
      <div className="w-full max-w-[1160px] mx-auto px-4 sm:px-10 lg:px-14">
        <section className="pt-14 sm:pt-20 pb-14 sm:pb-16">
          <motion.div
            initial={prefersReduced ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: SMOOTH_EASE }}
          >
            <p className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#71717A] mb-4">
              ABOUT · EDITORIAL STUDIO
            </p>
            <h1 className="font-serif-display text-3xl sm:text-5xl font-medium leading-[1.12] tracking-[-0.02em] text-[#F4F4F5] max-w-3xl text-balance mb-5">
              A calmer room for writing, reading, and verifiable ideas.
            </h1>
            <p className="text-base sm:text-[17px] text-[#A1A1AA] leading-relaxed max-w-2xl">
              Built for writers who value clarity over algorithmic noise, and readers who want long-form essays without distractions. Every story is cleanly formatted, accessible across India&rsquo;s most spoken languages, and backed by transparent AI tools that assist without taking over your voice.
            </p>

            <dl className="mt-10 grid grid-cols-1 sm:grid-cols-3 border-y border-[#222228] divide-y sm:divide-y-0 sm:divide-x divide-[#222228]">
              {STATS.map((stat) => (
                <div
                  key={stat.value}
                  className="py-5 sm:py-6 sm:px-6 first:sm:pl-0 last:sm:pr-0"
                >
                  <dt className="font-mono text-xl sm:text-2xl font-medium text-[#F4F4F5] tabular-nums mb-1">
                    {stat.value}
                  </dt>
                  <dd className="font-mono text-[11px] text-[#71717A] uppercase tracking-[0.06em]">
                    {stat.label}
                  </dd>
                </div>
              ))}
            </dl>
          </motion.div>
        </section>

        <section className="py-14 sm:py-16 border-t border-[#222228]">
          <RevealBlock className="mb-8 sm:mb-10">
            <p className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#71717A] mb-2">
              EDITORIAL PRINCIPLES
            </p>
            <h2 className="font-serif-display text-2xl sm:text-3xl text-[#F4F4F5]">
              Three commitments guiding every surface.
            </h2>
          </RevealBlock>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {PRINCIPLES.map((item, idx) => (
              <RevealBlock key={item.tag} delay={idx * 0.06} className="h-full">
                <article className="h-full rounded-2xl bg-[#121216] border border-[#222228] hover:border-[#32323C] p-6 flex flex-col justify-between transition-[border-color] duration-200">
                  <div>
                    <p className="font-mono text-[10.5px] uppercase tracking-[0.08em] text-[#E85D3F] mb-5">
                      {item.tag}
                    </p>
                    <h3 className="font-serif-display text-xl text-[#F4F4F5] mb-2.5">
                      {item.title}
                    </h3>
                    <p className="text-sm text-[#A1A1AA] leading-relaxed">
                      {item.description}
                    </p>
                  </div>
                </article>
              </RevealBlock>
            ))}
          </div>
        </section>

        <section className="py-14 sm:py-16 border-t border-[#222228]">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
            <RevealBlock className="lg:col-span-5">
              <p className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#71717A] mb-3">
                CRAFT &amp; INFRASTRUCTURE
              </p>
              <h2 className="font-serif-display text-2xl sm:text-3xl text-[#F4F4F5] leading-tight text-balance mb-4">
                Engineered for reliability behind a quiet surface.
              </h2>
              <p className="text-sm sm:text-[15px] text-[#A1A1AA] leading-relaxed">
                Beneath the restrained reading room runs an asynchronous publishing pipeline built with strict HTML sanitization, scheduled post queues, verified session security, and multi-model AI routing that surfaces clear citations on demand.
              </p>
            </RevealBlock>

            <RevealBlock delay={0.08} className="lg:col-span-7">
              <div className="rounded-2xl bg-[#121216] border border-[#222228] p-2.5 sm:p-3">
                <div className="rounded-xl bg-[#0A0A0C] border border-[#222228] divide-y divide-[#222228]">
                  {SPECS.map((spec) => (
                    <div
                      key={spec.label}
                      className="px-4 sm:px-5 py-4 flex flex-col sm:flex-row sm:items-baseline justify-between gap-1.5 sm:gap-6"
                    >
                      <span className="font-mono text-[11px] uppercase tracking-[0.08em] text-[#71717A] shrink-0 sm:w-28">
                        {spec.label}
                      </span>
                      <span className="text-sm text-[#D4D4D8] leading-relaxed sm:text-right">
                        {spec.detail}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </RevealBlock>
          </div>
        </section>

        <section className="py-14 sm:py-16 border-t border-[#222228]">
          <RevealBlock>
            <div className="rounded-2xl bg-[#121216] border border-[#222228] p-5 sm:p-8 grid grid-cols-1 md:grid-cols-12 gap-6 sm:gap-8 items-stretch">
              <div className="md:col-span-7 flex flex-col justify-between gap-6">
                <div>
                  <p className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#71717A] mb-3">
                    BUILT BY
                  </p>
                  <h3 className="font-serif-display text-2xl sm:text-3xl text-[#F4F4F5] mb-1.5">
                    Lucky Ali
                  </h3>
                  <p className="font-mono text-xs text-[#E85D3F] mb-4">
                    Computer Science &amp; Engineering · BIT Mesra
                  </p>
                  <p className="text-sm text-[#A1A1AA] leading-relaxed max-w-xl">
                    Full-stack engineer focused on scalable backend systems, asynchronous workflows, and practical AI interfaces that stay fast, clean, and human-centered.
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-3 pt-2">
                  <a
                    href="https://github.com/lucky-ali-786"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-lg bg-[#0A0A0C] border border-[#222228] hover:border-[#32323C] text-xs font-medium text-[#D4D4D8] hover:text-[#F4F4F5] transition-[border-color,background-color] duration-150"
                  >
                    <span>GitHub</span>
                    <ArrowUpRight size={13} />
                  </a>
                  <a
                    href="https://linkedin.com/in/lucky-ali-82b499331"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-lg bg-[#0A0A0C] border border-[#222228] hover:border-[#32323C] text-xs font-medium text-[#D4D4D8] hover:text-[#F4F4F5] transition-[border-color,background-color] duration-150"
                  >
                    <span>LinkedIn</span>
                    <ArrowUpRight size={13} />
                  </a>
                </div>
              </div>

              <div className="md:col-span-5 rounded-xl bg-[#0A0A0C] border border-[#222228] p-5 flex flex-col justify-between gap-5">
                <div>
                  <p className="font-mono text-[10.5px] uppercase tracking-[0.1em] text-[#71717A] mb-2">
                    DIRECT CONTACT
                  </p>
                  <p className="text-sm text-[#A1A1AA] leading-relaxed mb-4">
                    Feedback, collaboration, or bug reports—reach out directly.
                  </p>
                  <p className="font-mono text-xs sm:text-[13px] text-[#F4F4F5] break-all px-3 py-2.5 rounded-lg bg-[#121216] border border-[#222228]">
                    {CONTACT_EMAIL}
                  </p>
                </div>

                <div className="flex flex-wrap sm:flex-nowrap items-center gap-2.5">
                  <a
                    href={`mailto:${CONTACT_EMAIL}`}
                    className="flex-1 min-w-[120px] inline-flex items-center justify-center gap-1.5 h-9 px-3.5 rounded-lg bg-[#E85D3F] hover:bg-[#F26D50] border border-[#E85D3F] text-xs font-medium text-white whitespace-nowrap transition-[background-color,border-color] duration-150"
                  >
                    <EnvelopeSimple size={14} weight="fill" />
                    <span>Email Me</span>
                  </a>
                  <button
                    type="button"
                    onClick={handleCopyEmail}
                    className={`flex-1 min-w-[120px] inline-flex items-center justify-center gap-1.5 h-9 px-3.5 rounded-lg border text-xs font-medium whitespace-nowrap transition-[border-color,background-color] duration-150 ${
                      copiedEmail
                        ? 'bg-[#22C55E]/10 border-[#22C55E]/35 text-[#22C55E]'
                        : 'bg-[#121216] hover:bg-[#18181D] border-[#222228] hover:border-[#32323C] text-[#D4D4D8] hover:text-[#F4F4F5]'
                    }`}
                  >
                    {copiedEmail ? (
                      <>
                        <Check size={14} weight="bold" />
                        <span>Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy size={14} />
                        <span>Copy Email</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>
          </RevealBlock>
        </section>

        <section className="py-12 sm:py-16 border-t border-[#222228]">
          <RevealBlock>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-5">
              <h2 className="font-serif-display text-2xl sm:text-3xl text-[#F4F4F5]">
                Ready to explore the reading room?
              </h2>
              <div className="flex flex-wrap items-center gap-3 shrink-0">
                <Link
                  to="/all-posts"
                  className="inline-flex items-center gap-2 h-10 px-4 rounded-lg bg-[#E85D3F] hover:bg-[#F26D50] border border-[#E85D3F] text-sm font-medium text-white whitespace-nowrap transition-[background-color,border-color] duration-150"
                >
                  <span>Browse Essays</span>
                  <ArrowRight size={15} weight="bold" />
                </Link>
                <Link
                  to={writeRoute}
                  className="inline-flex items-center gap-2 h-10 px-4 rounded-lg bg-[#121216] hover:bg-[#18181D] border border-[#222228] hover:border-[#32323C] text-sm font-medium text-[#F4F4F5] whitespace-nowrap transition-[border-color,background-color] duration-150"
                >
                  <span>Start Writing</span>
                </Link>
              </div>
            </div>
          </RevealBlock>
        </section>
      </div>
    </div>
  );
}

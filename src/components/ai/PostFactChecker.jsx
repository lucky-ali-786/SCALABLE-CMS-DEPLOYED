import React, { useMemo, useState } from 'react';
import {
  ArrowClockwise,
  ArrowSquareOut,
  ShieldCheck,
  WarningCircle,
} from '@phosphor-icons/react';
import { aiService } from '../../../appwrite/aiService.js';
import PixelPromptButton from '../ui/PixelPromptButton.jsx';

const VERDICT_META = {
  verified: {
    label: 'Verified',
    badgeClass: 'bg-[#22C55E]/10 border-[#22C55E]/30 text-[#22C55E]',
  },
  partially_true: {
    label: 'Partially True',
    badgeClass: 'bg-[#F59E0B]/10 border-[#F59E0B]/30 text-[#F59E0B]',
  },
  disputed: {
    label: 'Disputed',
    badgeClass: 'bg-[#EF4444]/10 border-[#EF4444]/30 text-[#EF4444]',
  },
  false: {
    label: 'Disputed',
    badgeClass: 'bg-[#EF4444]/10 border-[#EF4444]/30 text-[#EF4444]',
  },
  unverified: {
    label: 'Unverified',
    badgeClass: 'bg-[#18181D] border-[#222228] text-[#A1A1AA]',
  },
};

function normalizeVerdictKey(value) {
  const raw = String(value || 'unverified')
    .trim()
    .toLowerCase()
    .replace(/[\s-]+/g, '_');
  if (
    raw === 'verified' ||
    raw === 'true' ||
    raw === 'accurate' ||
    raw === 'mostly_verified' ||
    raw === 'mostly_true' ||
    raw === 'mostly_accurate'
  ) {
    return 'verified';
  }
  if (
    raw === 'partially_true' ||
    raw === 'partial' ||
    raw === 'mixed'
  ) {
    return 'partially_true';
  }
  if (
    raw === 'disputed' ||
    raw === 'false' ||
    raw === 'inaccurate' ||
    raw === 'mostly_disputed' ||
    raw === 'mostly_false'
  ) {
    return 'disputed';
  }
  return 'unverified';
}

function getVerdictLabelOverride(value) {
  const raw = String(value || '')
    .trim()
    .toLowerCase()
    .replace(/[\s-]+/g, '_');
  if (raw === 'mostly_verified') return 'Mostly Verified';
  if (raw === 'mostly_true') return 'Mostly True';
  if (raw === 'mostly_accurate') return 'Mostly Accurate';
  if (raw === 'mixed') return 'Mixed';
  if (raw === 'mostly_disputed') return 'Mostly Disputed';
  if (raw === 'mostly_false') return 'Mostly False';
  if (raw === 'false') return 'False';
  return undefined;
}

function getSafeSourceUrl(rawUrl) {
  if (typeof rawUrl !== 'string') return '';
  try {
    const parsed = new URL(rawUrl.trim());
    if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
      return parsed.href;
    }
    return '';
  } catch {
    return '';
  }
}

function getSourceLabel(source) {
  if (!source) return 'Source';
  if (typeof source === 'string') {
    try {
      return new URL(source).hostname.replace(/^www\./, '');
    } catch {
      return source;
    }
  }
  if (source.title && String(source.title).trim()) {
    return String(source.title).trim();
  }
  if (source.url) {
    try {
      return new URL(source.url).hostname.replace(/^www\./, '');
    } catch {
      return source.url;
    }
  }
  return 'Source';
}

function VerdictBadge({ verdict, labelOverride }) {
  const key = normalizeVerdictKey(verdict);
  const meta = VERDICT_META[key] || VERDICT_META.unverified;
  const label = labelOverride || meta.label;
  return (
    <span
      className={`inline-flex items-center px-2 py-0.5 rounded-md border font-mono text-[11px] font-medium whitespace-nowrap ${meta.badgeClass}`}
    >
      {label}
    </span>
  );
}

export default function PostFactChecker({ postId, result, setResult }) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleVerify = async () => {
    if (loading || !postId) return false;
    setError('');
    setLoading(true);
    try {
      const data = await aiService.factCheckPost({ postId });
      setResult(data);
      return true;
    } catch (err) {
      setError(err?.message || 'Could not verify claims right now.');
      return false;
    } finally {
      setLoading(false);
    }
  };

  const claims = useMemo(
    () => (Array.isArray(result?.claims) ? result.claims : []),
    [result]
  );

  const counts = useMemo(() => {
    const tally = {
      verified: 0,
      partially_true: 0,
      disputed: 0,
      unverified: 0,
    };
    claims.forEach((claim) => {
      const key = normalizeVerdictKey(claim?.verdict || claim?.status);
      tally[key] += 1;
    });
    return tally;
  }, [claims]);

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <p className="text-sm text-[#A1A1AA] leading-relaxed max-w-[540px]">
          Verify factual claims, dates, and technical statements in this post against live web sources.
        </p>

        <PixelPromptButton
          variant="accent"
          size="md"
          icon={ShieldCheck}
          loadingLabel="Verifying sources..."
          successLabel="Verified"
          disabled={loading}
          onClick={handleVerify}
          className="w-full sm:w-auto justify-between min-w-[164px] shrink-0"
        >
          Verify Claims
        </PixelPromptButton>
      </div>

      {error && (
        <div
          role="alert"
          className="p-3.5 rounded-xl bg-[#EF4444]/10 border border-[#EF4444]/30 flex flex-wrap items-center justify-between gap-3"
        >
          <div className="flex items-start gap-2.5 min-w-0 flex-1">
            <WarningCircle
              size={16}
              weight="fill"
              className="text-[#EF4444] shrink-0 mt-0.5"
            />
            <p className="text-xs text-[#EF4444] leading-relaxed break-words">
              {error}
            </p>
          </div>
          <button
            type="button"
            onClick={handleVerify}
            disabled={loading}
            className="inline-flex items-center gap-1.5 h-8 px-3 rounded-lg bg-[#0A0A0C] border border-[#EF4444]/35 hover:border-[#EF4444] text-xs font-medium text-[#F4F4F5] whitespace-nowrap transition-[border-color,background-color] duration-150 disabled:opacity-55"
          >
            <ArrowClockwise size={13} />
            <span>Retry</span>
          </button>
        </div>
      )}

      {result && (
        <div className="space-y-4">
          <div className="rounded-xl bg-[#0A0A0C] border border-[#222228] p-4 sm:p-5 space-y-3.5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <span className="font-mono text-[11px] uppercase tracking-[0.06em] text-[#71717A]">
                  Overall Verdict
                </span>
                <VerdictBadge
                  verdict={result.overallVerdict}
                  labelOverride={getVerdictLabelOverride(result.overallVerdict)}
                />
              </div>

              <div className="flex flex-wrap items-center gap-1.5 font-mono text-[11px] tabular-nums">
                <span className="px-2 py-0.5 rounded-md bg-[#22C55E]/10 border border-[#22C55E]/25 text-[#22C55E]">
                  Verified {counts.verified}
                </span>
                <span className="px-2 py-0.5 rounded-md bg-[#F59E0B]/10 border border-[#F59E0B]/25 text-[#F59E0B]">
                  Partially True {counts.partially_true}
                </span>
                <span className="px-2 py-0.5 rounded-md bg-[#EF4444]/10 border border-[#EF4444]/25 text-[#EF4444]">
                  Disputed {counts.disputed}
                </span>
                <span className="px-2 py-0.5 rounded-md bg-[#18181D] border border-[#222228] text-[#A1A1AA]">
                  Unverified {counts.unverified}
                </span>
              </div>
            </div>

            {result.summary && (
              <p className="text-sm text-[#D4D4D8] leading-relaxed break-words">
                {result.summary}
              </p>
            )}
          </div>

          {claims.length === 0 ? (
            <div className="rounded-xl bg-[#0A0A0C] border border-[#222228] px-4 py-6 text-center">
              <p className="text-sm text-[#A1A1AA]">
                No verifiable factual claims were detected in this post.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {claims.map((item, idx) => {
                const rawSources = Array.isArray(item?.sources)
                  ? item.sources
                  : [];
                const sources = rawSources
                  .map((src) => ({
                    label: getSourceLabel(src),
                    url: getSafeSourceUrl(
                      typeof src === 'string' ? src : src?.url
                    ),
                  }))
                  .filter((src) => Boolean(src.url));

                const rawVerdict = item?.verdict || item?.status;
                const claimLabel = getVerdictLabelOverride(rawVerdict);

                return (
                  <article
                    key={idx}
                    className="rounded-xl bg-[#0A0A0C] border border-[#222228] p-4 space-y-2.5"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-2.5">
                      <p className="text-sm font-medium text-[#F4F4F5] leading-relaxed flex-1 min-w-[180px] break-words">
                        {item?.claim || item?.statement || 'Untitled claim'}
                      </p>
                      <VerdictBadge
                        verdict={rawVerdict}
                        labelOverride={claimLabel}
                      />
                    </div>

                    {(item?.explanation || item?.reason || item?.note) && (
                      <p className="text-xs sm:text-[13px] text-[#A1A1AA] leading-relaxed break-words">
                        {item.explanation || item.reason || item.note}
                      </p>
                    )}

                    {sources.length > 0 && (
                      <div className="pt-1 flex flex-wrap items-center gap-2">
                        {sources.map((src, srcIdx) => (
                          <a
                            key={srcIdx}
                            href={src.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 max-w-full px-2.5 py-1 rounded-md bg-[#121216] hover:bg-[#18181D] border border-[#222228] hover:border-[#32323C] font-mono text-[11px] text-[#A1A1AA] hover:text-[#F4F4F5] transition-[border-color,background-color] duration-150"
                          >
                            <span className="truncate max-w-[200px]">
                              {src.label}
                            </span>
                            <ArrowSquareOut size={11} className="shrink-0" />
                          </a>
                        ))}
                      </div>
                    )}
                  </article>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

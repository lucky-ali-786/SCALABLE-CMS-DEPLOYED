import React, { useEffect, useState } from 'react';
import {
  ArrowClockwise,
  CaretDown,
  Check,
  Copy,
  Globe,
  Sparkle,
  WarningCircle,
} from '@phosphor-icons/react';
import { aiService } from '../../../appwrite/aiService.js';
import {
  getCachedExplanation,
  saveCachedExplanation,
} from '../../utils/aiCache.js';
import { copyTextSafely } from '../../utils/editorialUtils.js';
import PixelPromptButton from '../ui/PixelPromptButton.jsx';
import DepthPreviewSlider from './DepthPreviewSlider.jsx';
import { DEPTH_LEVELS } from './depthLevels.js';

const LANGUAGES = [
  { label: 'English', value: 'English' },
  { label: 'Hindi (हिन्दी)', value: 'Hindi' },
  { label: 'Hinglish', value: 'Hinglish' },
  { label: 'Bengali (বাংলা)', value: 'Bengali' },
  { label: 'Marathi (मराठी)', value: 'Marathi' },
  { label: 'Telugu (తెలుగు)', value: 'Telugu' },
  { label: 'Tamil (தமிழ்)', value: 'Tamil' },
  { label: 'Gujarati (ગુજરાતી)', value: 'Gujarati' },
  { label: 'Urdu (اردو)', value: 'Urdu' },
  { label: 'Kannada (ಕನ್ನಡ)', value: 'Kannada' },
  { label: 'Odia (ଓଡ଼ିଆ)', value: 'Odia' },
  { label: 'Malayalam (മലയാളം)', value: 'Malayalam' },
  { label: 'Punjabi (ਪੰਜਾਬੀ)', value: 'Punjabi' },
  { label: 'Assamese (অসমীয়া)', value: 'Assamese' },
];

export default function BlogExplainer({
  postId,
  postUpdatedAt,
  result,
  setResult,
  isRestored = false,
  language,
  setLanguage,
  depthId,
  setDepthId,
}) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);

  const selectedDepth =
    DEPTH_LEVELS.find((item) => item.id === depthId) || DEPTH_LEVELS[0];

  useEffect(() => {
    setError('');
  }, [postId, language, depthId]);

  const cachedForCurrent = getCachedExplanation(
    postId,
    language,
    selectedDepth.id,
    postUpdatedAt
  );
  const activeResult = result || cachedForCurrent;
  const isCurrentCached = Boolean(
    cachedForCurrent ||
      (result &&
        String(result.language || '').trim().toLowerCase() ===
          String(language).trim().toLowerCase() &&
        String(result.depth || '').trim().toLowerCase() ===
          String(selectedDepth.id).trim().toLowerCase())
  );
  const showSavedLocally = Boolean(
    activeResult && (isRestored || (!result && cachedForCurrent))
  );

  const handleExplain = async () => {
    if (loading || !postId || isCurrentCached) return false;
    setError('');
    setLoading(true);
    try {
      const data = await aiService.explainPost({
        postId,
        language,
        depth: selectedDepth.id,
        model: selectedDepth.model,
      });
      saveCachedExplanation(postId, language, selectedDepth.id, data, postUpdatedAt);
      setResult(data);
      return true;
    } catch (err) {
      setError(err?.message || 'Could not generate explanation right now.');
      return false;
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = async () => {
    if (!activeResult) return;
    const parts = [activeResult.summary];
    if (
      Array.isArray(activeResult.keyTakeaways) &&
      activeResult.keyTakeaways.length > 0
    ) {
      parts.push(
        '',
        'Key Takeaways:',
        ...activeResult.keyTakeaways.map((item) => `- ${item}`)
      );
    }
    const ok = await copyTextSafely(parts.join('\n').trim());
    if (ok) {
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    }
  };

  const paragraphs = String(activeResult?.summary || '')
    .split(/\n{2,}/)
    .map((block) => block.trim())
    .filter(Boolean);

  const resultLanguage = activeResult?.language || language;
  const isRtl = String(resultLanguage).toLowerCase() === 'urdu';

  return (
    <div className="space-y-5 overflow-visible">
      <div className="space-y-5 overflow-visible">
        <div className="max-w-xs">
          <label
            htmlFor="explainer-language"
            className="flex items-center gap-1.5 font-mono text-[11px] text-[#71717A] mb-2"
          >
            <Globe size={13} />
            <span>Language</span>
          </label>
          <div className="relative">
            <select
              id="explainer-language"
              value={language}
              onChange={(e) => setLanguage(e.target.value)}
              disabled={loading}
              className="w-full appearance-none pl-3.5 pr-9 h-10 rounded-lg bg-[#0A0A0C] border border-[#222228] hover:border-[#32323C] focus:border-[#E85D3F] text-sm text-[#F4F4F5] focus:outline-none transition-[border-color,background-color] duration-150 disabled:opacity-55 disabled:cursor-not-allowed"
            >
              {LANGUAGES.map((lang) => (
                <option key={lang.value} value={lang.value}>
                  {lang.label}
                </option>
              ))}
            </select>
            <CaretDown
              size={14}
              aria-hidden="true"
              className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[#71717A]"
            />
          </div>
        </div>

        <DepthPreviewSlider
          value={selectedDepth.id}
          onChange={setDepthId}
          disabled={loading}
        />

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          {!activeResult && !loading && !error ? (
            <p className="font-mono text-[11px] text-[#71717A]">
              No saved explanation for {language} · {selectedDepth.label} yet — click Explain Post.
            </p>
          ) : (
            <span className="hidden sm:block" aria-hidden="true" />
          )}

          {isCurrentCached ? (
            <button
              type="button"
              disabled
              aria-disabled="true"
              className="inline-flex items-center justify-between gap-2.5 h-10 px-4 rounded-full bg-[#22C55E]/10 border border-[#22C55E]/30 text-[13px] font-medium text-[#22C55E] whitespace-nowrap shrink-0 min-w-[164px] w-full sm:w-auto opacity-85 cursor-not-allowed select-none"
            >
              <span className="leading-none tracking-[-0.01em]">Explained</span>
              <Check size={15} weight="bold" className="shrink-0" aria-hidden="true" />
            </button>
          ) : (
            <PixelPromptButton
              variant="accent"
              size="md"
              icon={Sparkle}
              loadingLabel="Explaining..."
              successLabel="Explained"
              disabled={loading}
              onClick={handleExplain}
              className="w-full sm:w-auto justify-between min-w-[164px]"
            >
              Explain Post
            </PixelPromptButton>
          )}
        </div>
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
            onClick={handleExplain}
            disabled={loading}
            className="inline-flex items-center gap-1.5 h-8 px-3 rounded-lg bg-[#0A0A0C] border border-[#EF4444]/35 hover:border-[#EF4444] text-xs font-medium text-[#F4F4F5] whitespace-nowrap transition-[border-color,background-color] duration-150 disabled:opacity-55"
          >
            <ArrowClockwise size={13} />
            <span>Retry</span>
          </button>
        </div>
      )}

      {activeResult && (
        <div className="rounded-xl bg-[#0A0A0C] border border-[#222228] p-4 sm:p-5 space-y-5">
          {paragraphs.length > 0 && (
            <div
              dir={isRtl ? 'rtl' : 'ltr'}
              className={`space-y-3 ${isRtl ? 'text-right' : 'text-left'}`}
            >
              {paragraphs.map((paragraph, idx) => {
                const lines = paragraph.split('\n');
                return (
                  <p
                    key={idx}
                    className="text-sm text-[#D4D4D8] leading-relaxed break-words"
                  >
                    {lines.map((line, lineIdx) => (
                      <React.Fragment key={lineIdx}>
                        {line}
                        {lineIdx < lines.length - 1 && <br />}
                      </React.Fragment>
                    ))}
                  </p>
                );
              })}
            </div>
          )}

          {Array.isArray(activeResult.keyTakeaways) &&
            activeResult.keyTakeaways.length > 0 && (
              <div
                dir={isRtl ? 'rtl' : 'ltr'}
                className={`pt-4 border-t border-[#222228] ${isRtl ? 'text-right' : 'text-left'}`}
              >
                <h3 className="font-mono text-[11px] uppercase tracking-[0.06em] text-[#71717A] mb-3">
                  Key Takeaways
                </h3>
                <ul className="space-y-2">
                  {activeResult.keyTakeaways.map((point, idx) => (
                    <li
                      key={idx}
                      className="flex items-start gap-2.5 text-sm text-[#D4D4D8] leading-relaxed"
                    >
                      <span
                        aria-hidden="true"
                        className="mt-2 w-1.5 h-1.5 rounded-full bg-[#E85D3F] shrink-0"
                      />
                      <span className="break-words">{point}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

          <div className="pt-3.5 border-t border-[#222228] flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1 font-mono text-[11px] text-[#71717A]">
              <span>{activeResult.language || language}</span>
              <span aria-hidden="true">·</span>
              <span className="capitalize">{activeResult.depth || selectedDepth.id}</span>
              {activeResult.modelUsed && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="break-all">{activeResult.modelUsed}</span>
                </>
              )}
              {showSavedLocally && (
                <>
                  <span aria-hidden="true">·</span>
                  <span>Saved locally</span>
                </>
              )}
            </div>

            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-1.5 h-8 px-3 rounded-lg bg-[#121216] hover:bg-[#18181D] border border-[#222228] hover:border-[#32323C] text-xs font-medium text-[#A1A1AA] hover:text-[#F4F4F5] transition-[border-color,background-color] duration-150"
            >
              {copied ? (
                <>
                  <Check size={13} weight="bold" className="text-[#22C55E]" />
                  <span className="text-[#22C55E]">Copied</span>
                </>
              ) : (
                <>
                  <Copy size={13} />
                  <span>Copy</span>
                </>
              )}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

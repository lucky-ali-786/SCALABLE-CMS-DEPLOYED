import React, { useEffect, useState } from 'react';
import { ShieldCheck, Sparkle } from '@phosphor-icons/react';
import {
  getCachedExplanation,
  getCachedFactCheck,
  getLastExplainerSelection,
} from '../../utils/aiCache.js';
import BlogExplainer from './BlogExplainer.jsx';
import PostFactChecker from './PostFactChecker.jsx';

export default function PostAIToolkit({ postId, postUpdatedAt }) {
  const [activeTab, setActiveTab] = useState('explainer');
  const [language, setLanguage] = useState('English');
  const [depthId, setDepthId] = useState('low');
  const [explainResult, setExplainResult] = useState(null);
  const [explainFromCache, setExplainFromCache] = useState(false);
  const [factCheckResult, setFactCheckResult] = useState(null);
  const [factCheckFromCache, setFactCheckFromCache] = useState(false);

  useEffect(() => {
    if (!postId) {
      setExplainResult(null);
      setExplainFromCache(false);
      setFactCheckResult(null);
      setFactCheckFromCache(false);
      return;
    }

    const cachedFactCheck = getCachedFactCheck(postId, postUpdatedAt);
    setFactCheckResult(cachedFactCheck);
    setFactCheckFromCache(Boolean(cachedFactCheck));

    const last = getLastExplainerSelection(postId);
    if (last?.language && last?.depth) {
      const cachedLast = getCachedExplanation(
        postId,
        last.language,
        last.depth,
        postUpdatedAt
      );
      if (cachedLast) {
        setLanguage(last.language);
        setDepthId(last.depth);
        setExplainResult(cachedLast);
        setExplainFromCache(true);
        return;
      }
    }

    const cachedDefault = getCachedExplanation(
      postId,
      'English',
      'low',
      postUpdatedAt
    );
    setLanguage('English');
    setDepthId('low');
    setExplainResult(cachedDefault);
    setExplainFromCache(Boolean(cachedDefault));
  }, [postId, postUpdatedAt]);

  if (!postId) return null;

  const handleLanguageChange = (nextLanguage) => {
    setLanguage(nextLanguage);
    const cached = getCachedExplanation(
      postId,
      nextLanguage,
      depthId,
      postUpdatedAt
    );
    setExplainResult(cached);
    setExplainFromCache(Boolean(cached));
  };

  const handleDepthChange = (nextDepthId) => {
    setDepthId(nextDepthId);
    const cached = getCachedExplanation(
      postId,
      language,
      nextDepthId,
      postUpdatedAt
    );
    setExplainResult(cached);
    setExplainFromCache(Boolean(cached));
  };

  const handleExplainResultChange = (nextData) => {
    setExplainResult(nextData);
    setExplainFromCache(false);
  };

  const handleFactCheckResultChange = (nextData) => {
    setFactCheckResult(nextData);
    setFactCheckFromCache(false);
  };

  const tabs = [
    { id: 'explainer', label: 'AI Explainer', icon: Sparkle },
    { id: 'fact-check', label: 'Fact-Check Claims', icon: ShieldCheck },
  ];

  return (
    <section
      aria-label="AI Reader Toolkit"
      className="mb-10 rounded-2xl bg-[#121216] border border-[#222228] overflow-visible"
    >
      <div className="px-4 sm:px-6 pt-4 rounded-t-2xl border-b border-[#222228] flex flex-wrap items-end justify-between gap-3">
        <div className="pb-3.5">
          <p className="font-mono text-[10px] uppercase tracking-[0.08em] text-[#71717A] mb-0.5">
            Reader Toolkit
          </p>
          <h2 className="font-serif-display text-lg text-[#F4F4F5] leading-tight">
            Understand &amp; Verify
          </h2>
        </div>

        <div
          role="tablist"
          aria-label="AI reader tools"
          className="flex items-center gap-1 -mb-px overflow-x-auto no-scrollbar max-w-full"
        >
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const selected = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                id={`ai-tab-${tab.id}`}
                type="button"
                role="tab"
                aria-selected={selected}
                aria-controls={`ai-panel-${tab.id}`}
                onClick={() => setActiveTab(tab.id)}
                className={`relative inline-flex items-center gap-1.5 px-3.5 py-2.5 text-xs sm:text-[13px] font-medium whitespace-nowrap border-b-2 transition-[border-color,background-color] duration-150 ${
                  selected
                    ? 'border-[#E85D3F] text-[#F4F4F5]'
                    : 'border-transparent text-[#71717A] hover:text-[#D4D4D8]'
                }`}
              >
                <Icon size={14} weight={selected ? 'fill' : 'regular'} />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="p-4 sm:p-6">
        <div
          id="ai-panel-explainer"
          role="tabpanel"
          aria-labelledby="ai-tab-explainer"
          hidden={activeTab !== 'explainer'}
        >
          <BlogExplainer
            postId={postId}
            postUpdatedAt={postUpdatedAt}
            result={explainResult}
            setResult={handleExplainResultChange}
            isRestored={explainFromCache}
            language={language}
            setLanguage={handleLanguageChange}
            depthId={depthId}
            setDepthId={handleDepthChange}
          />
        </div>

        <div
          id="ai-panel-fact-check"
          role="tabpanel"
          aria-labelledby="ai-tab-fact-check"
          hidden={activeTab !== 'fact-check'}
        >
          <PostFactChecker
            postId={postId}
            postUpdatedAt={postUpdatedAt}
            result={factCheckResult}
            setResult={handleFactCheckResultChange}
            isRestored={factCheckFromCache}
          />
        </div>
      </div>
    </section>
  );
}

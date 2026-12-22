import React, { useMemo, useState } from 'react';
import DOMPurify from 'dompurify';
import parse from 'html-react-parser';
import { Check, Copy } from '@phosphor-icons/react';
import { copyTextSafely } from './editorialUtils.js';

function extractTextFromNode(node) {
  if (!node) return '';
  if (node.type === 'text') return node.data || '';
  if (Array.isArray(node.children)) {
    return node.children.map(extractTextFromNode).join('');
  }
  return '';
}

function CopyCodeButton({ code }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    const ok = await copyTextSafely(code);
    if (ok) {
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    }
  };

  return (
    <button
      type="button"
      onClick={handleCopy}
      className="inline-flex items-center gap-1.5 h-7 px-2.5 rounded-md bg-[#121216] hover:bg-[#18181D] border border-[#222228] hover:border-[#32323C] text-[11px] font-medium text-[#A1A1AA] hover:text-[#F4F4F5] transition-colors"
    >
      {copied ? (
        <>
          <Check size={12} weight="bold" className="text-[#22C55E]" />
          <span className="text-[#22C55E]">Copied</span>
        </>
      ) : (
        <>
          <Copy size={12} />
          <span>Copy Code</span>
        </>
      )}
    </button>
  );
}

const SafeHTML = ({ htmlContent = '', inline = false, paperMode = false, enableCodeCopy = false }) => {
  const sanitized = useMemo(() => DOMPurify.sanitize(htmlContent || ''), [htmlContent]);

  if (inline) {
    return (
      <span
        className="rich-text-inline"
        dangerouslySetInnerHTML={{ __html: sanitized }}
      />
    );
  }

  if (!enableCodeCopy) {
    return (
      <div
        className={`nexus-prose ${paperMode ? 'paper-mode' : ''}`}
        dangerouslySetInnerHTML={{ __html: sanitized }}
      />
    );
  }

  const parsed = parse(sanitized, {
    replace: (domNode) => {
      if (domNode.type === 'tag' && domNode.name === 'pre') {
        const rawCode = extractTextFromNode(domNode).trim();
        return (
          <div
            data-theme-lock="dark"
            className="my-7 rounded-xl overflow-hidden border border-[#222228] bg-[#121216]"
          >
            <div className="flex items-center justify-between px-4 py-2 border-b border-[#222228] bg-[#0A0A0C]">
              <span className="font-mono text-[11px] text-[#71717A]">Snippet</span>
              <CopyCodeButton code={rawCode} />
            </div>
            <pre className="!my-0 !border-0 !rounded-none !bg-transparent overflow-x-auto p-4 font-mono text-[13px] leading-relaxed text-[#D4D4D8]">
              <code>{rawCode}</code>
            </pre>
          </div>
        );
      }
      return undefined;
    },
  });

  return <div className={`nexus-prose ${paperMode ? 'paper-mode' : ''}`}>{parsed}</div>;
};

export default SafeHTML;
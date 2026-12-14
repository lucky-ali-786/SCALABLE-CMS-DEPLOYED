import React, { useMemo } from 'react';
import DOMPurify from 'dompurify';
import parse from 'html-react-parser';
import { Copy } from '@phosphor-icons/react';
import PixelPromptButton from '../components/ui/PixelPromptButton.jsx';

function extractTextFromNode(node) {
  if (!node) return '';
  if (node.type === 'text') return node.data || '';
  if (Array.isArray(node.children)) {
    return node.children.map(extractTextFromNode).join('');
  }
  return '';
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
          <div className="my-7 rounded-xl overflow-hidden border border-[#222228] bg-[#121216]">
            <div className="flex items-center justify-between px-4 py-2 border-b border-[#222228] bg-[#0A0A0C]">
              <span className="font-mono text-[11px] text-[#71717A]">Snippet</span>
              <PixelPromptButton
                size="sm"
                variant="dark"
                icon={Copy}
                loadingLabel="Copying…"
                successLabel="Copied"
                onClick={async () => {
                  if (navigator.clipboard?.writeText) {
                    await navigator.clipboard.writeText(rawCode);
                  }
                }}
              >
                Copy Code
              </PixelPromptButton>
            </div>
            <pre className="!my-0 !border-0 !rounded-none !bg-transparent overflow-x-auto p-4 font-mono text-[13px] leading-relaxed text-[#E4E4E7]">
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
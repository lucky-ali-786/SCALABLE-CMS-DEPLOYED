import React, { useEffect, useRef } from 'react';
import { Controller } from 'react-hook-form';
import {
  TextB,
  TextItalic,
  TextHTwo,
  TextHThree,
  Quotes,
  ListBullets,
  Code,
  Minus,
} from '@phosphor-icons/react';

function EditorialEditorField({ value, onChange }) {
  const editorRef = useRef(null);
  const lastExternalValue = useRef(value || '');

  useEffect(() => {
    if (!editorRef.current) return;
    if (value !== lastExternalValue.current && editorRef.current.innerHTML !== value) {
      editorRef.current.innerHTML = value || '';
      lastExternalValue.current = value || '';
    }
  }, [value]);

  useEffect(() => {
    if (editorRef.current && value && !editorRef.current.innerHTML) {
      editorRef.current.innerHTML = value;
      lastExternalValue.current = value;
    }
  }, []);

  const syncValue = () => {
    if (!editorRef.current) return;
    const html = editorRef.current.innerHTML;
    lastExternalValue.current = html;
    onChange(html);
  };

  const exec = (command, arg = null) => {
    editorRef.current?.focus();
    document.execCommand(command, false, arg);
    syncValue();
  };

  const insertCodeBlock = () => {
    editorRef.current?.focus();
    const snippet = `<pre><code>// Add your code snippet here\n</code></pre><p><br></p>`;
    document.execCommand('insertHTML', false, snippet);
    syncValue();
  };

  const tools = [
    { label: 'Bold', icon: TextB, action: () => exec('bold') },
    { label: 'Italic', icon: TextItalic, action: () => exec('italic') },
    { label: 'Section Heading', icon: TextHTwo, action: () => exec('formatBlock', '<h2>') },
    { label: 'Subheading', icon: TextHThree, action: () => exec('formatBlock', '<h3>') },
    { label: 'Blockquote', icon: Quotes, action: () => exec('formatBlock', '<blockquote>') },
    { label: 'Bullet List', icon: ListBullets, action: () => exec('insertUnorderedList') },
    { label: 'Code Block', icon: Code, action: insertCodeBlock },
    { label: 'Divider', icon: Minus, action: () => exec('insertHorizontalRule') },
  ];

  return (
    <div className="w-full rounded-xl border border-[#222228] bg-[#121216] overflow-hidden focus-within:border-[#32323C] transition-colors">
      {/* Minimal Editorial Formatting Toolbar */}
      <div
        role="toolbar"
        aria-label="Formatting options"
        className="flex items-center flex-wrap gap-1 px-3 py-2 border-b border-[#222228] bg-[#0A0A0C]"
      >
        {tools.map((tool) => {
          const Icon = tool.icon;
          return (
            <button
              key={tool.label}
              type="button"
              onClick={tool.action}
              title={tool.label}
              aria-label={tool.label}
              className="w-8 h-8 rounded-lg text-[#A1A1AA] hover:text-[#F4F4F5] hover:bg-[#18181D] flex items-center justify-center transition-colors"
            >
              <Icon size={16} weight="regular" />
            </button>
          );
        })}
      </div>

      {/* Distraction-free Writing Surface */}
      <div className="relative">
        {(!value || value === '<p><br></p>' || value === '<br>') && (
          <div className="pointer-events-none absolute top-5 left-5 text-[#71717A] text-base">
            Begin your story… Write clearly, format with the bar above, or open Writing Assist.
          </div>
        )}
        <div
          ref={editorRef}
          contentEditable
          suppressContentEditableWarning
          role="textbox"
          aria-multiline="true"
          aria-label="Story body"
          onInput={syncValue}
          onBlur={syncValue}
          className="nexus-prose min-h-[380px] p-5 focus:outline-none"
        />
      </div>
    </div>
  );
}

export default function RTE({ name, control, label, defaultValue = '' }) {
  return (
    <div className="w-full">
      {label && (
        <label className="block text-xs font-medium text-[#A1A1AA] mb-2">
          {label}
        </label>
      )}
      <Controller
        name={name || 'content'}
        control={control}
        defaultValue={defaultValue}
        render={({ field: { value, onChange } }) => (
          <EditorialEditorField value={value} onChange={onChange} />
        )}
      />
    </div>
  );
}

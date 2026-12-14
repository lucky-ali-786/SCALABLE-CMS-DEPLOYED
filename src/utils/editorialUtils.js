// Pure editorial helpers for reading time, pacing buckets, excerpts, search, OTP parsing, and writing assistance.

export const READING_PACING_STOPS = [
  { id: 'all', label: 'All Lengths', shortLabel: 'All', minMinutes: 0, maxMinutes: Infinity },
  { id: 'quick', label: 'Quick · 2m', shortLabel: '2m', minMinutes: 1, maxMinutes: 3 },
  { id: 'brief', label: 'Brief · 5m', shortLabel: '5m', minMinutes: 4, maxMinutes: 7 },
  { id: 'deep', label: 'Deep Dive · 10m', shortLabel: '10m', minMinutes: 8, maxMinutes: 13 },
  { id: 'longform', label: 'Longform · 15m+', shortLabel: '15m+', minMinutes: 14, maxMinutes: Infinity },
];

export const WRITING_DEPTH_STOPS = [
  { id: 'concise', label: 'Concise', description: 'Tight sentences, zero fluff, crisp editorial punch.' },
  { id: 'balanced', label: 'Balanced', description: 'Clear cadence with natural transitions and context.' },
  { id: 'editorial', label: 'Editorial', description: 'Measured essay voice with literary depth and nuance.' },
];

export function stripHtml(html = '') {
  if (!html || typeof html !== 'string') return '';
  return html
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/gi, "'")
    .replace(/\s+/g, ' ')
    .trim();
}

export function calculateReadingTime(content = '', explicitMinutes = null) {
  if (typeof explicitMinutes === 'number' && explicitMinutes > 0) {
    return Math.round(explicitMinutes);
  }
  const plain = stripHtml(content);
  if (!plain) return 2;
  const words = plain.split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.ceil(words / 210));
}

export function extractExcerpt(content = '', maxLength = 155) {
  const plain = stripHtml(content);
  if (!plain) return '';
  if (plain.length <= maxLength) return plain;
  const sliced = plain.slice(0, maxLength);
  const lastSpace = sliced.lastIndexOf(' ');
  return `${(lastSpace > 80 ? sliced.slice(0, lastSpace) : sliced).trim()}…`;
}

export function getPacingBucket(minutes) {
  if (minutes <= 3) return 'quick';
  if (minutes <= 7) return 'brief';
  if (minutes <= 13) return 'deep';
  return 'longform';
}

export function filterStoriesByPacing(stories = [], pacingId = 'all') {
  if (!Array.isArray(stories)) return [];
  if (!pacingId || pacingId === 'all') return stories;
  const stop = READING_PACING_STOPS.find((s) => s.id === pacingId);
  if (!stop) return stories;
  return stories.filter((story) => {
    const mins = calculateReadingTime(story.content || story.excerpt || '', story.readTime);
    return mins >= stop.minMinutes && mins <= stop.maxMinutes;
  });
}

export function filterStoriesByQuery(stories = [], query = '', topic = 'All') {
  if (!Array.isArray(stories)) return [];
  const normalizedQuery = (query || '').trim().toLowerCase();
  const normalizedTopic = (topic || 'All').trim().toLowerCase();

  return stories.filter((story) => {
    const matchesTopic =
      normalizedTopic === 'all' ||
      (story.topic && story.topic.toLowerCase() === normalizedTopic) ||
      (Array.isArray(story.tags) && story.tags.some((t) => t.toLowerCase() === normalizedTopic));

    if (!matchesTopic) return false;
    if (!normalizedQuery) return true;

    const haystack = [
      story.title,
      story.excerpt,
      story.authorName,
      story.topic,
      ...(Array.isArray(story.tags) ? story.tags : []),
    ]
      .filter(Boolean)
      .join(' ')
      .toLowerCase();

    return haystack.includes(normalizedQuery);
  });
}

export function slugTransform(value = '') {
  if (!value || typeof value !== 'string') return '';
  return value
    .trim()
    .toLowerCase()
    .replace(/[^a-zA-Z\d\s-]+/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
}

export function parseOtpPaste(raw = '', length = 6) {
  const digits = String(raw || '').replace(/\D/g, '').slice(0, length).split('');
  while (digits.length < length) {
    digits.push('');
  }
  return digits;
}

export function formatEditorialDate(dateInput) {
  if (!dateInput) return 'Recently';
  const date = new Date(dateInput);
  if (Number.isNaN(date.getTime())) return 'Recently';
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export function formatRelativeTime(dateString) {
  if (!dateString) return 'Just now';
  const date = new Date(dateString);
  if (Number.isNaN(date.getTime())) return 'Just now';
  const diffMs = Date.now() - date.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMs / 3600000);
  const diffDays = Math.floor(diffMs / 86400000);

  if (diffMins < 1) return 'Just now';
  if (diffMins < 60) return `${diffMins}m ago`;
  if (diffHours < 24) return `${diffHours}h ago`;
  if (diffDays < 7) return `${diffDays}d ago`;
  return formatEditorialDate(dateString);
}

export function refineHeadlineLocally(rawTitle = '', depth = 'balanced') {
  const clean = (rawTitle || '').trim();
  if (!clean) return 'Why Quiet Software Outlasts Noisy Interfaces';
  const capitalized = clean.charAt(0).toUpperCase() + clean.slice(1);
  if (depth === 'concise') {
    const stripped = capitalized.replace(/^(a |an |the |how to )/i, '').replace(/[.!?]+$/, '').trim();
    return stripped ? stripped.charAt(0).toUpperCase() + stripped.slice(1) : capitalized;
  }
  if (depth === 'editorial') {
    if (capitalized.includes(':')) return capitalized;
    return `${capitalized.replace(/[.!?]+$/, '')}: Notes on Craft and Longevity`;
  }
  return capitalized.replace(/[.!?]+$/, '');
}

export function suggestTagsLocally(title = '', content = '') {
  const combined = `${title} ${stripHtml(content)}`.toLowerCase();
  const dictionary = [
    { key: 'design', tag: 'Design' },
    { key: 'typograph', tag: 'Typography' },
    { key: 'type', tag: 'Typography' },
    { key: 'font', tag: 'Typography' },
    { key: 'system', tag: 'Systems' },
    { key: 'architecture', tag: 'Architecture' },
    { key: 'code', tag: 'Engineering' },
    { key: 'software', tag: 'Engineering' },
    { key: 'write', tag: 'Writing' },
    { key: 'essay', tag: 'Essays' },
    { key: 'book', tag: 'Reading' },
    { key: 'city', tag: 'Culture' },
    { key: 'studio', tag: 'Craft' },
    { key: 'product', tag: 'Product' },
  ];
  const matched = [];
  for (const item of dictionary) {
    if (combined.includes(item.key) && !matched.includes(item.tag)) {
      matched.push(item.tag);
    }
    if (matched.length >= 4) break;
  }
  const defaults = ['Essays', 'Craft', 'Technology'];
  for (const fallback of defaults) {
    if (matched.length >= 3) break;
    if (!matched.includes(fallback)) matched.push(fallback);
  }
  return matched;
}

export function refineParagraphLocally(htmlContent = '', depth = 'balanced') {
  const plain = stripHtml(htmlContent);
  if (!plain) {
    return '<p>Good writing respects the reader’s attention. Begin with one sharp observation, strip away ornamental qualifiers, and let each paragraph earn the next.</p>';
  }
  const sentences = plain.split(/(?<=[.!?])\s+/).filter(Boolean);
  if (depth === 'concise') {
    const trimmed = sentences.slice(0, Math.max(2, Math.ceil(sentences.length * 0.65))).join(' ');
    return `<p>${trimmed}</p>`;
  }
  if (depth === 'editorial') {
    const lead = sentences[0] || plain;
    const body = sentences.slice(1).join(' ');
    return `<p>${lead}</p>${body ? `<p>${body}</p>` : ''}<blockquote>Clarity is not the absence of complexity—it is the discipline of placing every idea where the reader expects to find it.</blockquote>`;
  }
  return `<p>${sentences.join(' ')}</p>`;
}

export function summarizeDraftLocally(htmlContent = '', title = '') {
  const plain = stripHtml(htmlContent);
  if (!plain) {
    return title
      ? `An essay exploring "${title}" with practical observations and takeaways.`
      : 'Add a few paragraphs to your draft to generate a concise editorial summary.';
  }
  const sentences = plain.split(/(?<=[.!?])\s+/).filter(Boolean);
  return sentences.slice(0, 2).join(' ').slice(0, 240);
}

export function isValidEmail(value = '') {
  if (typeof value !== 'string') return false;
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value.trim());
}

export async function copyTextSafely(text = '') {
  if (!text) return false;
  try {
    if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Fallback below when Clipboard API is blocked by permissions or insecure context
  }
  try {
    if (typeof document !== 'undefined') {
      const textarea = document.createElement('textarea');
      textarea.value = text;
      textarea.setAttribute('readonly', '');
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      const copied = document.execCommand('copy');
      document.body.removeChild(textarea);
      return copied;
    }
  } catch {
    return false;
  }
  return false;
}

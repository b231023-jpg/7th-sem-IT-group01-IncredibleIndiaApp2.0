// Community text rules. Everything users type is treated as plain text:
// HTML is stripped on the way in, then a deliberately small markdown subset
// (bold, italic, lists, http(s) links) is rendered to HTML on the server with
// escaping. No third-party sanitizer or raw HTML passthrough is used.

const LIMITS = {
  titleMin: 3,
  titleMax: 150,
  bodyMin: 10,
  bodyMax: 10000,
  commentMin: 2,
  commentMax: 3000,
  maxImages: 4,
  imageAltMax: 300,
};

const BANNED_WORDS = [
  'viagra',
  'casino',
  'betting site',
  'crypto giveaway',
  'free followers',
  ...(process.env.COMMUNITY_BANNED_WORDS || '')
    .split(',')
    .map((word) => word.trim().toLowerCase())
    .filter(Boolean),
];

function stripControlCharacters(value) {
  return String(value).replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '');
}

// Removes markup and collapses nothing else: line breaks matter for lists and
// paragraphs, so they are preserved (only trimmed at the ends).
function sanitizeSource(value, maxLength = LIMITS.bodyMax) {
  if (typeof value !== 'string') return '';
  return stripControlCharacters(value)
    .replace(/\r\n?/g, '\n')
    .replace(/<[^>]*>/g, '')
    .replace(/[ \t]+\n/g, '\n')
    .replace(/\n{4,}/g, '\n\n\n')
    .trim()
    .slice(0, maxLength);
}

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (char) => {
    switch (char) {
      case '&':
        return '&amp;';
      case '<':
        return '&lt;';
      case '>':
        return '&gt;';
      case '"':
        return '&quot;';
      default:
        return '&#39;';
    }
  });
}

function formatInline(text) {
  let out = text;
  out = out.replace(/\*\*([^*\n]{1,400})\*\*/g, '<strong>$1</strong>');
  out = out.replace(/(^|[^*])\*([^*\n]{1,400})\*(?!\*)/g, '$1<em>$2</em>');
  out = out.replace(/(^|[^_])_([^_\n]{1,400})_(?!_)/g, '$1<em>$2</em>');
  // Only http(s) links. Because the line was escaped first, the href cannot
  // contain a raw quote or angle bracket, and every external link is marked
  // nofollow/ugc with noopener+noreferrer.
  // Absolute http(s) links and same-site paths such as /community/guidelines.
  // Protocol-relative //host links are deliberately not matched.
  out = out.replace(
    /\[([^\]\n]{1,200})\]\(((?:https?:\/\/|\/[A-Za-z0-9])[^\s)\\]{0,500})\)/g,
    '<a href="$2" target="_blank" rel="noopener noreferrer nofollow ugc">$1</a>'
  );
  return out;
}

/**
 * Render sanitized plain text to a small HTML subset. The input is escaped
 * before any tags are added, so user input can never inject markup.
 */
function renderBody(value) {
  const source = sanitizeSource(value, LIMITS.bodyMax);
  if (!source) return '';
  const escapedLines = escapeHtml(source).split('\n');

  const blocks = [];
  let paragraph = [];
  let list = null;

  const flushParagraph = () => {
    if (!paragraph.length) return;
    blocks.push(`<p>${formatInline(paragraph.join('<br>'))}</p>`);
    paragraph = [];
  };
  const flushList = () => {
    if (!list) return;
    blocks.push(`<${list.type}>${list.items.map((item) => `<li>${formatInline(item)}</li>`).join('')}</${list.type}>`);
    list = null;
  };

  for (const rawLine of escapedLines) {
    const line = rawLine.replace(/\s+$/, '');
    if (!line.trim()) {
      flushParagraph();
      flushList();
      continue;
    }
    const bullet = line.match(/^\s*[-*]\s+(.*)$/);
    const ordered = line.match(/^\s*\d+[.)]\s+(.*)$/);
    if (bullet || ordered) {
      flushParagraph();
      const type = bullet ? 'ul' : 'ol';
      if (!list || list.type !== type) {
        flushList();
        list = { type, items: [] };
      }
      list.items.push((bullet || ordered)[1]);
      continue;
    }
    flushList();
    paragraph.push(line.trim());
  }
  flushParagraph();
  flushList();

  return blocks.join('').slice(0, 30000);
}

function countLinks(value) {
  if (typeof value !== 'string') return 0;
  const matches = value.match(/https?:\/\/[^\s)]+/gi);
  return matches ? matches.length : 0;
}

function containsBannedWord(value) {
  const text = String(value || '').toLowerCase();
  return BANNED_WORDS.some((word) => word && text.includes(word));
}

module.exports = {
  LIMITS,
  sanitizeSource,
  renderBody,
  escapeHtml,
  countLinks,
  containsBannedWord,
};

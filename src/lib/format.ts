export type Lang = 'en' | 'zh';

export const LANGS: Lang[] = ['en', 'zh'];

/** `quiet-pages/index` -> slug `quiet-pages`, lang `en`; `index.zh` -> `zh`. */
export function splitEntryId(id: string): { slug: string; lang: Lang } {
  const parts = id.split('/');
  const file = parts.pop() ?? '';
  const slug = parts.join('/');
  const lang: Lang = file.endsWith('.zh') ? 'zh' : 'en';
  return { slug, lang };
}

export function pad2(n: number): string {
  return n < 10 ? `0${n}` : String(n);
}

export function formatDate(date: Date): string {
  const y = date.getUTCFullYear();
  const m = pad2(date.getUTCMonth() + 1);
  const d = pad2(date.getUTCDate());
  return `${y}.${m}.${d}`;
}

export function isoDate(date: Date): string {
  return date.toISOString().slice(0, 10);
}

export function postHref(slug: string, lang: Lang = 'en'): string {
  return lang === 'zh' ? `/zh/posts/${slug}/` : `/posts/${slug}/`;
}

export function paperHref(slug: string, lang: Lang = 'en'): string {
  return lang === 'zh' ? `/zh/papers/${slug}/` : `/papers/${slug}/`;
}

export function escapeHtml(value: string): string {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/** First markdown image is the list thumbnail (content contract D19). */
export function firstImage(body: string | undefined): string | null {
  if (!body) return null;
  const match = /!\[[^\]]*\]\(\s*([^)\s]+)/.exec(body);
  if (!match) return null;
  return match[1];
}

const FENCE_RE = /```[\s\S]*?```/g;
const INLINE_CODE_RE = /`[^`]*`/g;
const IMAGE_RE = /!\[([^\]]*)\]\([^)]*\)/g;
const LINK_RE = /\[([^\]]*)\]\([^)]*\)/g;
const HTML_RE = /<[^>]+>/g;

/** Plain text used by the build-time search index and meta descriptions. */
export function stripMarkdown(markdown: string | undefined, limit = 600): string {
  if (!markdown) return '';
  let text = markdown
    .replace(FENCE_RE, ' ')
    .replace(/\$\$[\s\S]*?\$\$/g, ' ')
    .replace(/\$[^$\n]+\$/g, ' ')
    .replace(INLINE_CODE_RE, ' ')
    .replace(IMAGE_RE, ' ')
    .replace(LINK_RE, '$1')
    .replace(HTML_RE, ' ')
    .replace(/^\s{0,3}#{1,6}\s+/gm, '')
    .replace(/^\s{0,3}>\s?/gm, '')
    .replace(/[*_~`#>|-]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  const chars = [...text];
  if (chars.length > limit) text = chars.slice(0, limit).join('');
  return text;
}

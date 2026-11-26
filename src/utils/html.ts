const HTML_ENTITIES: Record<string, string> = {
  '&amp;': '&',
  '&lt;': '<',
  '&gt;': '>',
  '&quot;': '"',
  '&#39;': "'",
  '&apos;': "'",
  '&nbsp;': ' ',
  '&ndash;': '–',
  '&mdash;': '—',
  '&deg;': '°',
};

/**
 * Strips HTML tags and decodes common HTML entities for safe display in React Native Text.
 */
export function stripHtml(input: string | null | undefined): string {
  if (!input) return '';

  const withoutTags = input
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<\/p>/gi, '\n\n')
    .replace(/<[^>]+>/g, '');

  const decoded = withoutTags.replace(
    /&(amp|lt|gt|quot|#39|apos|nbsp|ndash|mdash|deg);/g,
    (match) => HTML_ENTITIES[match] ?? match,
  );

  return decoded
    .replace(/\r\n/g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .replace(/[ \t]{2,}/g, ' ')
    .trim();
}

import { Share } from 'react-native';

import type { ContentProvider, ContentType } from '@/types/domain';

export interface ParsedOrbitLink {
  provider: ContentProvider;
  type: ContentType;
  id: string;
}

const VALID_PROVIDERS = new Set<ContentProvider>(['nasa', 'snapi', 'll2']);
const VALID_TYPES = new Set<ContentType>([
  'apod',
  'article',
  'blog',
  'report',
  'launch',
  'image',
  'asteroid',
]);

export function buildOrbitDeepLink(
  provider: ContentProvider,
  type: ContentType,
  id: string,
): string {
  return `orbit://item/${provider}/${type}/${encodeURIComponent(id)}`;
}

export function parseOrbitDeepLink(url: string): ParsedOrbitLink | null {
  try {
    const cleaned = url.replace(/^orbit:\/\//i, '').replace(/^\/+/, '');
    const parts = cleaned.split('/').filter(Boolean);
    // Expected: ['item', provider, type, id]
    if (parts.length < 4 || parts[0] !== 'item') return null;

    const provider = parts[1] as ContentProvider;
    const type = parts[2] as ContentType;
    const id = decodeURIComponent(parts.slice(3).join('/'));

    if (!VALID_PROVIDERS.has(provider) || !VALID_TYPES.has(type) || !id) {
      return null;
    }

    return { provider, type, id };
  } catch {
    return null;
  }
}

export async function shareDiscovery(params: {
  title: string;
  provider: ContentProvider;
  type: ContentType;
  id: string;
  externalUrl?: string | null;
}): Promise<void> {
  const deepLink = buildOrbitDeepLink(
    params.provider,
    params.type,
    params.id,
  );
  const lines = [
    `Explore "${params.title}" on ORBIT`,
    deepLink,
    params.externalUrl ? `Source: ${params.externalUrl}` : null,
  ].filter(Boolean);

  await Share.share({
    title: params.title,
    message: lines.join('\n\n'),
    url: deepLink,
  });
}

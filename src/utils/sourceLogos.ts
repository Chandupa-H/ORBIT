export const AGENCY_LOGOS = {
  nasa: 'https://thespacedevs-dev.nyc3.digitaloceanspaces.com/media/images/national2520aeronautics2520and2520space2520administration_logo_20190207032448.png',
  spacex:
    'https://thespacedevs-dev.nyc3.digitaloceanspaces.com/media/images/spacex_logo_20220826094919.png',
  isro: 'https://thespacedevs-dev.nyc3.digitaloceanspaces.com/media/images/indian2520space2520research2520organization_logo_20190215225409.png',
  jaxa: 'https://thespacedevs-dev.nyc3.digitaloceanspaces.com/media/images/japan2520aerospace2520exploration2520agency_logo_20190207032440.png',
  blueorigin:
    'https://thespacedevs-dev.nyc3.digitaloceanspaces.com/media/images/blue2520origin_logo_20190207032427.png',
  rocketlab:
    'https://thespacedevs-dev.nyc3.digitaloceanspaces.com/media/images/rocket2520lab2520ltd_logo_20220218075411.png',
  arianespace:
    'https://thespacedevs-dev.nyc3.digitaloceanspaces.com/media/images/arianespace_logo_20210603173752.png',
  casc: 'https://thespacedevs-dev.nyc3.digitaloceanspaces.com/media/images/china2520aerospace2520science2520and2520technology2520corporation_logo_20220826093937.png',
  cnsa: 'https://thespacedevs-dev.nyc3.digitaloceanspaces.com/media/images/china2520national2520space2520administration_logo_20190207032431.png',
  firefly:
    'https://thespacedevs-dev.nyc3.digitaloceanspaces.com/media/images/firefly2520aerospace_logo_20220826094423.jpg',
} as const;

function extractDomain(url?: string | null): string | null {
  if (!url) return null;
  try {
    const match = url.match(/^https?:\/\/([^/?#]+)/i);
    return match?.[1] ?? null;
  } catch {
    return null;
  }
}

/**
 * Resolves an official space agency logo URL from a source/provider name,
 * or falls back to the publisher's high-res site logo via its domain.
 */
export function resolveSourceLogoUrl(
  sourceName?: string | null,
  sourceUrl?: string | null,
): string | null {
  const lower = (sourceName ?? '').toLowerCase();

  if (
    lower === 'nasa' ||
    lower.startsWith('nasa ') ||
    lower.includes('jpl') ||
    lower.includes('apod')
  ) {
    return AGENCY_LOGOS.nasa;
  }
  if (lower.includes('spacex')) return AGENCY_LOGOS.spacex;
  if (lower.includes('isro') || lower.includes('indian space')) {
    return AGENCY_LOGOS.isro;
  }
  if (lower.includes('jaxa') || lower.includes('japan aerospace')) {
    return AGENCY_LOGOS.jaxa;
  }
  if (lower.includes('blue origin')) return AGENCY_LOGOS.blueorigin;
  if (lower.includes('rocket lab')) return AGENCY_LOGOS.rocketlab;
  if (lower.includes('ariane')) return AGENCY_LOGOS.arianespace;
  if (
    lower.includes('casc') ||
    lower.includes('china aerospace science and technology')
  ) {
    return AGENCY_LOGOS.casc;
  }
  if (lower.includes('cnsa') || lower.includes('china national space')) {
    return AGENCY_LOGOS.cnsa;
  }
  if (lower.includes('firefly')) return AGENCY_LOGOS.firefly;

  const domain = extractDomain(sourceUrl);
  if (domain && !domain.includes('thespacedevs.com')) {
    return `https://www.google.com/s2/favicons?domain=${encodeURIComponent(domain)}&sz=128`;
  }

  return null;
}

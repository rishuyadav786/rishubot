const GRADIENT_PAIRS: [string, string][] = [
  ['#7c5cff', '#ff5ca8'],
  ['#2f6fed', '#22d3ee'],
  ['#22c55e', '#a3e635'],
  ['#f97316', '#fbbf24'],
  ['#ec4899', '#f472b6'],
];

/**
 * Generates an inline SVG data-URL placeholder so the "AI image generation"
 * mock has something to render without depending on a network image host.
 * Swap this out for real generated-image URLs once an image backend exists.
 */
export function placeholderImageDataUrl(seed: string, label = 'Generated image'): string {
  const index = Math.abs(hashString(seed)) % GRADIENT_PAIRS.length;
  const [from, to] = GRADIENT_PAIRS[index];
  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" width="640" height="420" viewBox="0 0 640 420">
      <defs>
        <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="${from}" />
          <stop offset="100%" stop-color="${to}" />
        </linearGradient>
      </defs>
      <rect width="640" height="420" fill="url(#g)" />
      <text x="50%" y="50%" fill="white" font-family="Inter, sans-serif" font-size="22" font-weight="600" text-anchor="middle" opacity="0.92">${escapeXml(label)}</text>
    </svg>`.trim();
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

function hashString(input: string): number {
  let hash = 0;
  for (let i = 0; i < input.length; i++) {
    hash = (hash << 5) - hash + input.charCodeAt(i);
    hash |= 0;
  }
  return hash;
}

function escapeXml(input: string): string {
  return input.replace(/[<>&'"]/g, (c) => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', "'": '&apos;', '"': '&quot;' })[c]!);
}

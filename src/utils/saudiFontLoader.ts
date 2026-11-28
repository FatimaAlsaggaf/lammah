/**
 * Dynamically registers any Saudi Ministry of Culture font assets placed inside
 * `src/assets/fonts/` (supports .woff2, .woff, .ttf, .otf) under the `'Saudi'`
 * font family so headings, body text, and UI controls automatically render with
 * the provided font files as soon as they are present.
 */

const fontAssetModules = import.meta.glob<string>(
  '../assets/fonts/*.{woff2,woff,ttf,otf}',
  {
    eager: true,
    query: '?url',
    import: 'default',
  }
);

function inferFontWeight(filePath: string): number {
  const lower = filePath.toLowerCase();
  if (lower.includes('thin') || lower.includes('100')) return 100;
  if (lower.includes('extralight') || lower.includes('200')) return 200;
  if (lower.includes('light') || lower.includes('300')) return 300;
  if (lower.includes('medium') || lower.includes('500')) return 500;
  if (lower.includes('semibold') || lower.includes('demibold') || lower.includes('600')) return 600;
  if (lower.includes('extrabold') || lower.includes('heavy') || lower.includes('800')) return 800;
  if (lower.includes('black') || lower.includes('900')) return 900;
  if (lower.includes('bold') || lower.includes('700')) return 700;
  return 400;
}

function inferFontFormat(filePath: string): string {
  const lower = filePath.toLowerCase();
  if (lower.endsWith('.woff2')) return 'woff2';
  if (lower.endsWith('.woff')) return 'woff';
  if (lower.endsWith('.otf')) return 'opentype';
  return 'truetype';
}

export function registerSaudiFontAssets(): void {
  if (typeof document === 'undefined') return;
  const entries = Object.entries(fontAssetModules);
  if (entries.length === 0) return;

  const styleId = 'baqeet-saudi-font-faces';
  if (document.getElementById(styleId)) return;

  const rules = entries
    .map(([filePath, assetUrl]) => {
      const weight = inferFontWeight(filePath);
      const format = inferFontFormat(filePath);
      return `@font-face {
  font-family: "Saudi";
  src: local("Saudi"), local("Saudi Regular"), url("${assetUrl}") format("${format}");
  font-weight: ${weight};
  font-style: normal;
  font-display: swap;
}`;
    })
    .join('\n');

  const styleEl = document.createElement('style');
  styleEl.id = styleId;
  styleEl.textContent = rules;
  document.head.appendChild(styleEl);
}

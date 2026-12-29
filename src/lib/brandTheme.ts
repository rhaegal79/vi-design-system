export interface BrandPreset {
  id: string;
  label: string;
  hex: string | null;
}

export const BRAND_PRESETS: BrandPreset[] = [
  { id: 'monochrome', label: 'Monochrome', hex: null },
  { id: 'indigo', label: 'Indigo', hex: '#6366f1' },
  { id: 'violet', label: 'Violet', hex: '#8b5cf6' },
  { id: 'rose', label: 'Rose', hex: '#f43f5e' },
  { id: 'sky', label: 'Sky', hex: '#0ea5e9' },
  { id: 'teal', label: 'Teal', hex: '#14b8a6' },
  { id: 'orange', label: 'Orange', hex: '#f97316' },
  { id: 'lime', label: 'Lime', hex: '#84cc16' }
];

export const DEFAULT_BRAND_RAMP: { step: string; hex: string }[] = [
  { step: '50', hex: '#fafafa' },
  { step: '100', hex: '#f4f4f5' },
  { step: '200', hex: '#e4e4e7' },
  { step: '300', hex: '#d4d4d8' },
  { step: '400', hex: '#a1a1aa' },
  { step: '500', hex: '#71717a' },
  { step: '600', hex: '#27272a' },
  { step: '700', hex: '#18181b' },
  { step: '800', hex: '#141417' },
  { step: '900', hex: '#0e0e11' },
  { step: '950', hex: '#09090b' }
];

const MANAGED_CSS_VARS = [
  '--page-bg',
  '--card-bg',
  '--card-hover',
  '--stage-bg',
  '--border',
  '--border-strong',
  '--toggle-track-bg',
  '--toggle-active-bg',
  '--vi-bg-brand',
  '--vi-bg-brand-hover',
  '--vi-text-on-brand',
  '--vi-border-focus',
  '--pill-bg',
  '--pill-text',
  '--vi-brand-subtle',
  '--vi-brand-soft',
  '--vi-brand-border',
  '--vi-brand-text',
  '--vi-brand-solid',
  '--vi-brand-on-solid',
  '--vi-brand-hover'
];

export function normalizeHex(input: string): string | null {
  const cleaned = input.trim().replace(/^#/, '');
  if (/^[0-9a-fA-F]{3}$/.test(cleaned)) {
    return `#${cleaned
      .split('')
      .map((c) => c + c)
      .join('')
      .toLowerCase()}`;
  }
  if (/^[0-9a-fA-F]{6}$/.test(cleaned)) {
    return `#${cleaned.toLowerCase()}`;
  }
  return null;
}

function hexToRgb(hex: string): [number, number, number] {
  const n = normalizeHex(hex) ?? '#000000';
  return [
    parseInt(n.slice(1, 3), 16),
    parseInt(n.slice(3, 5), 16),
    parseInt(n.slice(5, 7), 16)
  ];
}

function rgbToHex(r: number, g: number, b: number): string {
  const clamp = (v: number) => Math.max(0, Math.min(255, Math.round(v)));
  return `#${[clamp(r), clamp(g), clamp(b)]
    .map((v) => v.toString(16).padStart(2, '0'))
    .join('')}`;
}

export function mixHex(baseHex: string, tintHex: string, weight: number): string {
  const [r1, g1, b1] = hexToRgb(baseHex);
  const [r2, g2, b2] = hexToRgb(tintHex);
  const w = Math.max(0, Math.min(1, weight));
  return rgbToHex(r1 + (r2 - r1) * w, g1 + (g2 - g1) * w, b1 + (b2 - b1) * w);
}

export function getContrastInk(hex: string): '#ffffff' | '#0a0a0a' {
  const [r, g, b] = hexToRgb(hex).map((c) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  });
  const luminance = 0.2126 * r + 0.7152 * g + 0.0722 * b;
  return luminance > 0.42 ? '#0a0a0a' : '#ffffff';
}

export function generateBrandRamp(hex: string): { step: string; hex: string }[] {
  const base = normalizeHex(hex);
  if (!base) return DEFAULT_BRAND_RAMP;
  return [
    { step: '50', hex: mixHex(base, '#ffffff', 0.92) },
    { step: '100', hex: mixHex(base, '#ffffff', 0.82) },
    { step: '200', hex: mixHex(base, '#ffffff', 0.66) },
    { step: '300', hex: mixHex(base, '#ffffff', 0.45) },
    { step: '400', hex: mixHex(base, '#ffffff', 0.22) },
    { step: '500', hex: base },
    { step: '600', hex: mixHex(base, '#09090b', 0.18) },
    { step: '700', hex: mixHex(base, '#09090b', 0.36) },
    { step: '800', hex: mixHex(base, '#09090b', 0.54) },
    { step: '900', hex: mixHex(base, '#09090b', 0.70) },
    { step: '950', hex: mixHex(base, '#09090b', 0.84) }
  ];
}

export interface ShiftedThemeTokens {
  dark: {
    pageBg: string;
    cardBg: string;
    cardHover: string;
    stageBg: string;
    borderSubtle: string;
    borderStrong: string;
    toggleTrackBg: string;
    toggleActiveBg: string;
    brand: string;
    brandHover: string;
    onBrand: string;
    badgeSubtle: string;
    badgeSoft: string;
    badgeBorder: string;
    badgeText: string;
    badgeSolid: string;
    badgeOnSolid: string;
  };
  light: {
    pageBg: string;
    cardBg: string;
    cardHover: string;
    stageBg: string;
    borderSubtle: string;
    borderStrong: string;
    toggleTrackBg: string;
    toggleActiveBg: string;
    brand: string;
    brandHover: string;
    onBrand: string;
    badgeSubtle: string;
    badgeSoft: string;
    badgeBorder: string;
    badgeText: string;
    badgeSolid: string;
    badgeOnSolid: string;
  };
}

export function computeThemeTokens(brandHex: string | null): ShiftedThemeTokens {
  const hex = brandHex ? normalizeHex(brandHex) : null;
  if (!hex) {
    return {
      dark: {
        pageBg: '#0a0a0a',
        cardBg: '#111111',
        cardHover: '#171717',
        stageBg: '#0d0d0d',
        borderSubtle: '#1f1f1f',
        borderStrong: '#333333',
        toggleTrackBg: '#1e1e22',
        toggleActiveBg: '#0c0c0e',
        brand: '#ffffff',
        brandHover: '#e5e5e5',
        onBrand: '#0a0a0a',
        badgeSubtle: '#26262f',
        badgeSoft: '#30303a',
        badgeBorder: '#e4e4e7',
        badgeText: '#fafafa',
        badgeSolid: '#fafafa',
        badgeOnSolid: '#0a0a0a'
      },
      light: {
        pageBg: '#f1f1f5',
        cardBg: '#ffffff',
        cardHover: '#eaeaf0',
        stageBg: '#f2f2f6',
        borderSubtle: '#e2e2e8',
        borderStrong: '#c8c8d2',
        toggleTrackBg: '#e6e6ec',
        toggleActiveBg: '#ffffff',
        brand: '#0a0a0a',
        brandHover: '#262626',
        onBrand: '#ffffff',
        badgeSubtle: '#dcdce6',
        badgeSoft: '#d0d0de',
        badgeBorder: '#18181b',
        badgeText: '#0e0e11',
        badgeSolid: '#0e0e11',
        badgeOnSolid: '#ffffff'
      }
    };
  }

  const ramp = generateBrandRamp(hex);
  const onBrand = getContrastInk(hex);
  const darkBrandHover = mixHex(hex, '#ffffff', 0.14);
  const lightBrandHover = mixHex(hex, '#09090b', 0.14);

  return {
    dark: {
      pageBg: mixHex('#0a0a0a', hex, 0.06),
      cardBg: mixHex('#111111', hex, 0.08),
      cardHover: mixHex('#171717', hex, 0.11),
      stageBg: mixHex('#0d0d0d', hex, 0.07),
      borderSubtle: mixHex('#1f1f1f', hex, 0.16),
      borderStrong: mixHex('#333333', hex, 0.24),
      toggleTrackBg: mixHex('#1e1e22', hex, 0.12),
      toggleActiveBg: mixHex('#0c0c0e', hex, 0.14),
      brand: hex,
      brandHover: darkBrandHover,
      onBrand,
      badgeSubtle: mixHex('#141418', hex, 0.22),
      badgeSoft: mixHex('#141418', hex, 0.34),
      badgeBorder: hex,
      badgeText: ramp[3].hex,
      badgeSolid: hex,
      badgeOnSolid: onBrand
    },
    light: {
      pageBg: mixHex('#f1f1f5', hex, 0.06),
      cardBg: mixHex('#ffffff', hex, 0.025),
      cardHover: mixHex('#eaeaf0', hex, 0.08),
      stageBg: mixHex('#f2f2f6', hex, 0.07),
      borderSubtle: mixHex('#e2e2e8', hex, 0.16),
      borderStrong: mixHex('#c8c8d2', hex, 0.26),
      toggleTrackBg: mixHex('#e6e6ec', hex, 0.12),
      toggleActiveBg: '#ffffff',
      brand: hex,
      brandHover: lightBrandHover,
      onBrand,
      badgeSubtle: ramp[1].hex,
      badgeSoft: ramp[2].hex,
      badgeBorder: hex,
      badgeText: ramp[7].hex,
      badgeSolid: hex,
      badgeOnSolid: onBrand
    }
  };
}

export function applyBrandTheme(brandHex: string | null, mode: 'dark' | 'light'): void {
  const root = document.documentElement;
  const hex = brandHex ? normalizeHex(brandHex) : null;
  if (!hex) {
    for (const key of MANAGED_CSS_VARS) {
      root.style.removeProperty(key);
    }
    return;
  }

  const tokens = computeThemeTokens(hex)[mode];
  root.style.setProperty('--page-bg', tokens.pageBg);
  root.style.setProperty('--card-bg', tokens.cardBg);
  root.style.setProperty('--card-hover', tokens.cardHover);
  root.style.setProperty('--stage-bg', tokens.stageBg);
  root.style.setProperty('--border', tokens.borderSubtle);
  root.style.setProperty('--border-strong', tokens.borderStrong);
  root.style.setProperty('--toggle-track-bg', tokens.toggleTrackBg);
  root.style.setProperty('--toggle-active-bg', tokens.toggleActiveBg);

  root.style.setProperty('--vi-bg-brand', tokens.brand);
  root.style.setProperty('--vi-bg-brand-hover', tokens.brandHover);
  root.style.setProperty('--vi-text-on-brand', tokens.onBrand);
  root.style.setProperty('--vi-border-focus', tokens.brand);
  root.style.setProperty('--pill-bg', tokens.brand);
  root.style.setProperty('--pill-text', tokens.onBrand);

  root.style.setProperty('--vi-brand-subtle', tokens.badgeSubtle);
  root.style.setProperty('--vi-brand-soft', tokens.badgeSoft);
  root.style.setProperty('--vi-brand-border', tokens.badgeBorder);
  root.style.setProperty('--vi-brand-text', tokens.badgeText);
  root.style.setProperty('--vi-brand-solid', tokens.badgeSolid);
  root.style.setProperty('--vi-brand-on-solid', tokens.badgeOnSolid);
  root.style.setProperty('--vi-brand-hover', tokens.brandHover);
}

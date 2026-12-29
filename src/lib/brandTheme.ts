export interface BrandPreset {
  id: string;
  label: string;
  hex: string;
}

export const BRAND_PRESETS: BrandPreset[] = [
  { id: 'indigo', label: 'Indigo', hex: '#6366f1' },
  { id: 'blue', label: 'Blue', hex: '#2e90fa' },
  { id: 'rose', label: 'Rose', hex: '#f43f5e' }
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

// Only brand & brand-bound component tokens — NEVER neutral surfaces, backgrounds, or borders.
const MANAGED_CSS_VARS = [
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

export interface HsvColor {
  h: number; // 0..360
  s: number; // 0..100
  v: number; // 0..100
}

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

export function hexToHsv(hex: string): HsvColor {
  const [rRaw, gRaw, bRaw] = hexToRgb(hex);
  const r = rRaw / 255;
  const g = gRaw / 255;
  const b = bRaw / 255;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const delta = max - min;

  let h = 0;
  if (delta !== 0) {
    if (max === r) h = ((g - b) / delta) % 6;
    else if (max === g) h = (b - r) / delta + 2;
    else h = (r - g) / delta + 4;
    h *= 60;
    if (h < 0) h += 360;
  }

  const s = max === 0 ? 0 : (delta / max) * 100;
  const v = max * 100;
  return { h, s, v };
}

export function hsvToHex(h: number, s: number, v: number): string {
  const hh = ((h % 360) + 360) % 360;
  const ss = Math.max(0, Math.min(100, s)) / 100;
  const vv = Math.max(0, Math.min(100, v)) / 100;
  const c = vv * ss;
  const x = c * (1 - Math.abs(((hh / 60) % 2) - 1));
  const m = vv - c;

  let r = 0;
  let g = 0;
  let b = 0;
  if (hh < 60) [r, g, b] = [c, x, 0];
  else if (hh < 120) [r, g, b] = [x, c, 0];
  else if (hh < 180) [r, g, b] = [0, c, x];
  else if (hh < 240) [r, g, b] = [0, x, c];
  else if (hh < 300) [r, g, b] = [x, 0, c];
  else [r, g, b] = [c, 0, x];

  return rgbToHex((r + m) * 255, (g + m) * 255, (b + m) * 255);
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

export interface ShiftedBrandTokens {
  brand: string;
  brandHover: string;
  onBrand: string;
  badgeSubtle: string;
  badgeSoft: string;
  badgeBorder: string;
  badgeText: string;
  badgeSolid: string;
  badgeOnSolid: string;
}

export function computeThemeTokens(brandHex: string | null): {
  dark: ShiftedBrandTokens;
  light: ShiftedBrandTokens;
} {
  const hex = brandHex ? normalizeHex(brandHex) : null;
  if (!hex) {
    return {
      dark: {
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

  return {
    dark: {
      brand: hex,
      brandHover: mixHex(hex, '#ffffff', 0.14),
      onBrand,
      badgeSubtle: mixHex('#141418', hex, 0.22),
      badgeSoft: mixHex('#141418', hex, 0.34),
      badgeBorder: hex,
      badgeText: ramp[3].hex,
      badgeSolid: hex,
      badgeOnSolid: onBrand
    },
    light: {
      brand: hex,
      brandHover: mixHex(hex, '#09090b', 0.14),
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

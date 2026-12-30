export interface BrandPreset {
  id: string;
  label: string;
  hex: string;
}

export type ViThemePresetId = 'vi-mono' | 'blaze' | 'acid' | 'imperial' | 'ghost' | 'racing';

export interface ViThemePreset {
  id: ViThemePresetId;
  name: string;
  description: string;
  defaultMode: 'dark' | 'light';
  surfacePreview: string;
  brandHex: string | null;
  codeLabel: string;
}

export interface ViThemeState {
  presetId: ViThemePresetId | 'custom';
  customHex: string | null;
}

export const VI_THEMES: ViThemePreset[] = [
  {
    id: 'vi-mono',
    name: 'Vi Mono',
    description: 'Pure monochrome polarity across obsidian and light neutral surfaces.',
    defaultMode: 'dark',
    surfacePreview: '#0a0a0a',
    brandHex: null,
    codeLabel: 'Monochrome'
  },
  {
    id: 'blaze',
    name: 'Blaze',
    description: 'High-energy vermilion primary calibrated for dark charcoal interfaces.',
    defaultMode: 'dark',
    surfacePreview: '#0d0a08',
    brandHex: '#ff5a1f',
    codeLabel: '#FF5A1F'
  },
  {
    id: 'acid',
    name: 'Acid',
    description: 'Electric volt brand fill paired with deep neutral studio surfaces.',
    defaultMode: 'dark',
    surfacePreview: '#161618',
    brandHex: '#8ffe09',
    codeLabel: '#8FFE09'
  },
  {
    id: 'imperial',
    name: 'Imperial',
    description: 'Vivid scarlet focal color balanced for low-glare dark workspaces.',
    defaultMode: 'dark',
    surfacePreview: '#000f08',
    brandHex: '#ff3b4e',
    codeLabel: '#FF3B4E'
  },
  {
    id: 'ghost',
    name: 'Ghost',
    description: 'Deep cobalt indigo ink set against crisp daylight paper surfaces.',
    defaultMode: 'light',
    surfacePreview: '#f7f7ff',
    brandHex: '#241e7e',
    codeLabel: '#241E7E'
  },
  {
    id: 'racing',
    name: 'Racing',
    description: 'Heritage British racing green tailored for bright editorial layouts.',
    defaultMode: 'light',
    surfacePreview: '#f1f1ee',
    brandHex: '#044732',
    codeLabel: '#044732'
  }
];

export const BRAND_PRESETS: BrandPreset[] = [
  { id: 'blaze', label: 'Blaze', hex: '#ff5a1f' },
  { id: 'ghost', label: 'Ghost', hex: '#241e7e' },
  { id: 'racing', label: 'Racing', hex: '#044732' }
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

// Color-only brand & navigation active pill tokens — NEVER neutral page surfaces, radii, or fonts.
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
  '--vi-brand-hover',
  '--vi-nav-active-bg',
  '--vi-nav-active-text',
  '--vi-accent',
  '--vi-accent-soft',
  '--vi-accent-text'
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

function getRelativeLuminance(hex: string): number {
  const [r, g, b] = hexToRgb(hex).map((c) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function getContrastInk(hex: string): '#ffffff' | '#0a0a0a' {
  return getRelativeLuminance(hex) > 0.17913 ? '#0a0a0a' : '#ffffff';
}

export function getContrastRatio(fgHex: string, bgHex: string): number {
  const l1 = getRelativeLuminance(fgHex);
  const l2 = getRelativeLuminance(bgHex);
  const light = Math.max(l1, l2);
  const dark = Math.min(l1, l2);
  return (light + 0.05) / (dark + 0.05);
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
  navBg: string;
  navText: string;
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
        badgeOnSolid: '#0a0a0a',
        navBg: 'rgba(255, 255, 255, 0.12)',
        navText: '#ffffff'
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
        badgeOnSolid: '#ffffff',
        navBg: 'rgba(10, 10, 10, 0.08)',
        navText: '#0a0a0a'
      }
    };
  }

  const ramp = generateBrandRamp(hex);
  const onBrand = getContrastInk(hex);

  // Ensure accessible badge & navbar text for BOTH very dark (#241e7e, #044732) and very bright (#8ffe09) brands
  const darkBadgeSubtle = mixHex('#141418', hex, 0.14);
  const darkBadgeSoft = mixHex('#141418', hex, 0.22);
  const darkBadgeBorder = mixHex('#141418', hex, 0.36);
  const darkBadgeText =
    getContrastRatio(hex, darkBadgeSoft) >= 4.5 ? hex : ramp[2].hex;
  const darkNavBg = mixHex('#141418', hex, 0.20);
  const darkNavText =
    getContrastRatio(hex, darkNavBg) >= 5.5 ? hex : ramp[2].hex;

  const lightBadgeSubtle = mixHex('#ffffff', hex, 0.08);
  const lightBadgeSoft = mixHex('#ffffff', hex, 0.14);
  const lightBadgeBorder = mixHex('#ffffff', hex, 0.28);
  const lightBadgeText =
    getContrastRatio(ramp[7].hex, lightBadgeSoft) >= 4.5
      ? ramp[7].hex
      : getContrastRatio(ramp[8].hex, lightBadgeSoft) >= 4.5
        ? ramp[8].hex
        : ramp[9].hex;
  const lightNavBg = mixHex('#ffffff', hex, 0.12);
  const lightNavText =
    getContrastRatio(hex, lightNavBg) >= 4.5
      ? hex
      : getContrastRatio(ramp[7].hex, lightNavBg) >= 4.5
        ? ramp[7].hex
        : ramp[8].hex;

  return {
    dark: {
      brand: hex,
      brandHover: mixHex(hex, '#ffffff', 0.14),
      onBrand,
      badgeSubtle: darkBadgeSubtle,
      badgeSoft: darkBadgeSoft,
      badgeBorder: darkBadgeBorder,
      badgeText: darkBadgeText,
      badgeSolid: hex,
      badgeOnSolid: onBrand,
      navBg: darkNavBg,
      navText: darkNavText
    },
    light: {
      brand: hex,
      brandHover: mixHex(hex, '#09090b', 0.14),
      onBrand,
      badgeSubtle: lightBadgeSubtle,
      badgeSoft: lightBadgeSoft,
      badgeBorder: lightBadgeBorder,
      badgeText: lightBadgeText,
      badgeSolid: hex,
      badgeOnSolid: onBrand,
      navBg: lightNavBg,
      navText: lightNavText
    }
  };
}

export function resolveThemeDescriptor(state: ViThemeState): {
  id: ViThemePresetId | 'custom';
  name: string;
  description: string;
  defaultMode: 'dark' | 'light';
  surfacePreview: string;
  brandHex: string | null;
  codeLabel: string;
} {
  if (state.presetId === 'custom' && state.customHex) {
    const valid = normalizeHex(state.customHex) ?? '#ff5a1f';
    return {
      id: 'custom',
      name: 'Custom',
      description: 'Custom brand hue with auto-calibrated hover, soft, and ink tokens.',
      defaultMode: 'dark',
      surfacePreview: '#111113',
      brandHex: valid,
      codeLabel: valid.toUpperCase()
    };
  }

  const preset = VI_THEMES.find((t) => t.id === state.presetId) ?? VI_THEMES[0];
  return {
    id: preset.id,
    name: preset.name,
    description: preset.description,
    defaultMode: preset.defaultMode,
    surfacePreview: preset.surfacePreview,
    brandHex: preset.brandHex,
    codeLabel: preset.codeLabel
  };
}

export function applyViTheme(state: ViThemeState, mode: 'dark' | 'light'): void {
  const root = document.documentElement;
  const resolved = resolveThemeDescriptor(state);
  const hex = resolved.brandHex ? normalizeHex(resolved.brandHex) : null;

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

  root.style.setProperty('--vi-nav-active-bg', tokens.navBg);
  root.style.setProperty('--vi-nav-active-text', tokens.navText);
}

export function applyBrandTheme(brandHex: string | null, mode: 'dark' | 'light'): void {
  if (!brandHex) {
    applyViTheme({ presetId: 'vi-mono', customHex: null }, mode);
    return;
  }
  applyViTheme({ presetId: 'custom', customHex: brandHex }, mode);
}

export function computeGlowColor(brandHex: string | null, mode: 'dark' | 'light'): string {
  const valid = brandHex ? normalizeHex(brandHex) : null;
  if (!valid) {
    return mode === 'dark' ? '#d4d4d8' : '#525866';
  }
  const { h, s, v } = hexToHsv(valid);
  if (mode === 'dark') {
    return hsvToHex(h, Math.min(92, s), Math.max(72, v));
  }
  return hsvToHex(h, Math.min(94, Math.max(72, s)), Math.max(66, Math.min(86, v)));
}

export function getGlowOpacity(brandHex: string | null, mode: 'dark' | 'light'): number {
  if (mode === 'dark') {
    return brandHex ? 0.26 : 0.14;
  }
  return brandHex ? 0.44 : 0.28;
}

import { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { createViLayerVariants } from '../../packages/motion';
import { ViAvatar } from '../../packages/avatars';
import { ViBadge } from '../../packages/badges';
import { ViInput } from '../../packages/inputs';
import { ViSlider } from '../../packages/progress-sliders';
import { ViButton } from '../../packages/react/ViButton';
import { ViToggle } from '../../packages/toggles';
import { SegmentedControl } from './SegmentedControl';
import { FigmaLibraryButton, RADIUS_STEPS } from './docShared';
import {
  BRAND_PRESETS,
  computeThemeTokens,
  generateBrandRamp,
  normalizeHex
} from '../lib/brandTheme';

const PAGE_BACKDROP = createViLayerVariants('backdrop', { y: 4 });
const PAGE_CONTAINER = createViLayerVariants('container', { y: 8 });

const FIGMA_COLORS_URL =
  'https://www.figma.com/design/bvsUSCCHjHugSou93igOWZ/TC-%7C--Design-System?node-id=375-2';
const FIGMA_TYPO_URL =
  'https://www.figma.com/design/bvsUSCCHjHugSou93igOWZ/TC-%7C--Design-System?node-id=392-2';
const FIGMA_SRG_URL =
  'https://www.figma.com/design/bvsUSCCHjHugSou93igOWZ/TC-%7C--Design-System?node-id=342-2';

const SATOSHI_STACK = "'Satoshi', -apple-system, BlinkMacSystemFont, sans-serif";
const ACCEPTED_FONT_EXTS = ['woff2', 'woff', 'ttf', 'otf'];

function toCssVar(token: string): string {
  return `var(--${token.replace(/\//g, '-')})`;
}

function TokenGrammarBar({
  domain,
  role,
  modifier,
  example
}: {
  domain: string;
  role: string;
  modifier?: string;
  example: string;
}) {
  return (
    <div className="fd-anatomy-bar is-compact">
      <span className="fd-token-chip">{domain}</span>
      <span className="fd-sep">/</span>
      <span className="fd-token-chip">{role}</span>
      {modifier && (
        <>
          <span className="fd-sep">-</span>
          <span className="fd-token-chip">{modifier}</span>
        </>
      )}
      <span className="fd-anatomy-example">{example}</span>
    </div>
  );
}

type SemanticGroupId = 'surfaces' | 'text' | 'borders' | 'tones';
type PrimitiveCategory = 'core' | 'semantic' | 'spectrum';

interface SemanticToken {
  name: string;
  light: string;
  dark: string;
  note: string;
}

interface SemanticGroup {
  id: SemanticGroupId;
  title: string;
  shortLabel: string;
  summary: string;
  tokens: SemanticToken[];
}

const SEMANTIC_GROUPS: SemanticGroup[] = [
  {
    id: 'surfaces',
    title: 'Surfaces',
    shortLabel: 'Surfaces',
    summary: 'Layered canvases, panels, nested stages, and segmented tracks.',
    tokens: [
      { name: 'bg/primary', light: '#ffffff', dark: '#0a0a0a', note: 'Main canvas background' },
      { name: 'bg/secondary', light: '#f5f5f7', dark: '#111111', note: 'Panels, cards & elevated bars' },
      { name: 'bg/tertiary', light: '#ededf0', dark: '#171717', note: 'Nested stages & hover fills' },
      { name: 'bg/quaternary', light: '#e4e4e7', dark: '#1f1f22', note: 'Segmented tracks & subtle chips' }
    ]
  },
  {
    id: 'text',
    title: 'Text & Ink',
    shortLabel: 'Text',
    summary: 'High-contrast typography hierarchy mapped cleanly across both themes.',
    tokens: [
      { name: 'text/primary', light: '#0a0a0a', dark: '#ffffff', note: 'Headings & primary labels' },
      { name: 'text/secondary', light: '#52525b', dark: '#8a8a8a', note: 'Body copy & descriptions' },
      { name: 'text/muted', light: '#71717a', dark: '#5c5c63', note: 'Captions, metadata & hints' },
      { name: 'text/on-solid', light: '#ffffff', dark: '#ffffff', note: 'Ink on brand & semantic solids' }
    ]
  },
  {
    id: 'borders',
    title: 'Borders & Hairlines',
    shortLabel: 'Borders',
    summary: 'Subtle dividers, control outlines, and emphasized focus boundaries.',
    tokens: [
      { name: 'border/subtle', light: '#e6e6ea', dark: '#1f1f1f', note: 'Dividers & quiet containers' },
      { name: 'border/default', light: '#d4d4d8', dark: '#2a2a2e', note: 'Inputs & outlined controls' },
      { name: 'border/strong', light: '#a1a1aa', dark: '#3f3f46', note: 'Focus rings & emphasized edges' }
    ]
  },
  {
    id: 'tones',
    title: 'Semantic Tones',
    shortLabel: 'Tones',
    summary: 'Brand monochrome action fill plus high-contrast soft & border status roles.',
    tokens: [
      { name: 'bg/brand', light: '#0a0a0a', dark: '#ffffff', note: 'Primary brand action surface' },
      { name: 'bg/success-soft', light: '#abefc6', dark: '#074d31', note: 'Soft success badge & status fill' },
      { name: 'bg/warning-soft', light: '#fedf89', dark: '#7a2e0e', note: 'Soft warning badge & status fill' },
      { name: 'bg/danger-soft', light: '#fecdca', dark: '#7a271a', note: 'Soft danger badge & status fill' },
      { name: 'bg/info-soft', light: '#b2ddff', dark: '#194185', note: 'Soft info badge & status fill' },
      { name: 'border/success', light: '#12b76a', dark: '#32d583', note: 'Positive status & verification' },
      { name: 'border/warning', light: '#f79009', dark: '#fdb022', note: 'Caution & pending states' },
      { name: 'border/danger', light: '#f04438', dark: '#f97066', note: 'Destructive & error feedback' },
      { name: 'border/info', light: '#2e90fa', dark: '#53b1fd', note: 'Neutral system highlights' }
    ]
  }
];

interface PrimitiveStop {
  step: string;
  hex: string;
}

interface PrimitiveRamp {
  name: string;
  label: string;
  category: PrimitiveCategory;
  stops: PrimitiveStop[];
}

const COLOR_PRIMITIVE_RAMPS: PrimitiveRamp[] = [
  // Core (4)
  {
    name: 'gray',
    label: 'Gray',
    category: 'core',
    stops: [
      { step: '50', hex: '#fafafa' },
      { step: '75', hex: '#f7f7f8' },
      { step: '100', hex: '#f4f4f5' },
      { step: '150', hex: '#ededf0' },
      { step: '200', hex: '#e4e4e7' },
      { step: '300', hex: '#d4d4d8' },
      { step: '400', hex: '#a1a1aa' },
      { step: '500', hex: '#71717a' },
      { step: '600', hex: '#52525b' },
      { step: '700', hex: '#3f3f46' },
      { step: '800', hex: '#27272a' },
      { step: '900', hex: '#18181b' },
      { step: '950', hex: '#0c0e12' }
    ]
  },
  {
    name: 'brand',
    label: 'Brand',
    category: 'core',
    stops: [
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
    ]
  },
  {
    name: 'slate',
    label: 'Slate',
    category: 'core',
    stops: [
      { step: '50', hex: '#f8fafc' },
      { step: '100', hex: '#f1f5f9' },
      { step: '200', hex: '#e2e8f0' },
      { step: '300', hex: '#cbd5e1' },
      { step: '400', hex: '#94a3b8' },
      { step: '500', hex: '#64748b' },
      { step: '600', hex: '#475569' },
      { step: '700', hex: '#334155' },
      { step: '800', hex: '#1e293b' },
      { step: '900', hex: '#0f172a' },
      { step: '950', hex: '#020617' }
    ]
  },
  {
    name: 'stone',
    label: 'Stone',
    category: 'core',
    stops: [
      { step: '50', hex: '#fafaf9' },
      { step: '100', hex: '#f5f5f4' },
      { step: '200', hex: '#e7e5e4' },
      { step: '300', hex: '#d6d3d1' },
      { step: '400', hex: '#a8a29e' },
      { step: '500', hex: '#78716c' },
      { step: '600', hex: '#57534e' },
      { step: '700', hex: '#44403c' },
      { step: '800', hex: '#292524' },
      { step: '900', hex: '#1c1917' },
      { step: '950', hex: '#0c0a09' }
    ]
  },
  // Semantic (4)
  {
    name: 'success',
    label: 'Success',
    category: 'semantic',
    stops: [
      { step: '50', hex: '#ecfdf3' },
      { step: '100', hex: '#dcfae6' },
      { step: '200', hex: '#abefc6' },
      { step: '300', hex: '#75e0a7' },
      { step: '400', hex: '#47cd89' },
      { step: '500', hex: '#17b26a' },
      { step: '600', hex: '#079455' },
      { step: '700', hex: '#067647' },
      { step: '800', hex: '#085d3a' },
      { step: '900', hex: '#074d31' },
      { step: '950', hex: '#053321' }
    ]
  },
  {
    name: 'warning',
    label: 'Warning',
    category: 'semantic',
    stops: [
      { step: '50', hex: '#fffaeb' },
      { step: '100', hex: '#fef0c7' },
      { step: '200', hex: '#fedf89' },
      { step: '300', hex: '#fec84b' },
      { step: '400', hex: '#fdb022' },
      { step: '500', hex: '#f79009' },
      { step: '600', hex: '#dc6803' },
      { step: '700', hex: '#b54708' },
      { step: '800', hex: '#93370d' },
      { step: '900', hex: '#7a2e0e' },
      { step: '950', hex: '#4e1d09' }
    ]
  },
  {
    name: 'danger',
    label: 'Danger',
    category: 'semantic',
    stops: [
      { step: '50', hex: '#fef3f2' },
      { step: '100', hex: '#fee4e2' },
      { step: '200', hex: '#fecdca' },
      { step: '300', hex: '#fda29b' },
      { step: '400', hex: '#f97066' },
      { step: '500', hex: '#f04438' },
      { step: '600', hex: '#d92d20' },
      { step: '700', hex: '#b42318' },
      { step: '800', hex: '#912018' },
      { step: '900', hex: '#7a271a' },
      { step: '950', hex: '#55160c' }
    ]
  },
  {
    name: 'info',
    label: 'Info',
    category: 'semantic',
    stops: [
      { step: '50', hex: '#eff8ff' },
      { step: '100', hex: '#d1e9ff' },
      { step: '200', hex: '#b2ddff' },
      { step: '300', hex: '#84caff' },
      { step: '400', hex: '#53b1fd' },
      { step: '500', hex: '#2e90fa' },
      { step: '600', hex: '#1570ef' },
      { step: '700', hex: '#175cd3' },
      { step: '800', hex: '#1849a9' },
      { step: '900', hex: '#194185' },
      { step: '950', hex: '#102a56' }
    ]
  },
  // Spectrum (10)
  {
    name: 'rose',
    label: 'Rose',
    category: 'spectrum',
    stops: [
      { step: '50', hex: '#fff1f2' },
      { step: '100', hex: '#ffe4e6' },
      { step: '200', hex: '#fecdd3' },
      { step: '300', hex: '#fda4af' },
      { step: '400', hex: '#fb7185' },
      { step: '500', hex: '#f43f5e' },
      { step: '600', hex: '#e11d48' },
      { step: '700', hex: '#be123c' },
      { step: '800', hex: '#9f1239' },
      { step: '900', hex: '#881337' },
      { step: '950', hex: '#4c0519' }
    ]
  },
  {
    name: 'pink',
    label: 'Pink',
    category: 'spectrum',
    stops: [
      { step: '50', hex: '#fdf2f8' },
      { step: '100', hex: '#fce7f3' },
      { step: '200', hex: '#fbcfe8' },
      { step: '300', hex: '#f9a8d4' },
      { step: '400', hex: '#f472b6' },
      { step: '500', hex: '#ec4899' },
      { step: '600', hex: '#db2777' },
      { step: '700', hex: '#be185d' },
      { step: '800', hex: '#9d174d' },
      { step: '900', hex: '#831843' },
      { step: '950', hex: '#500724' }
    ]
  },
  {
    name: 'purple',
    label: 'Purple',
    category: 'spectrum',
    stops: [
      { step: '50', hex: '#faf5ff' },
      { step: '100', hex: '#f3e8ff' },
      { step: '200', hex: '#e9d5ff' },
      { step: '300', hex: '#d8b4fe' },
      { step: '400', hex: '#c084fc' },
      { step: '500', hex: '#a855f7' },
      { step: '600', hex: '#9333ea' },
      { step: '700', hex: '#7e22ce' },
      { step: '800', hex: '#6b21a8' },
      { step: '900', hex: '#581c87' },
      { step: '950', hex: '#3b0764' }
    ]
  },
  {
    name: 'violet',
    label: 'Violet',
    category: 'spectrum',
    stops: [
      { step: '50', hex: '#f5f3ff' },
      { step: '100', hex: '#ede9fe' },
      { step: '200', hex: '#ddd6fe' },
      { step: '300', hex: '#c4b5fd' },
      { step: '400', hex: '#a78bfa' },
      { step: '500', hex: '#8b5cf6' },
      { step: '600', hex: '#7c3aed' },
      { step: '700', hex: '#6d28d9' },
      { step: '800', hex: '#5b21b6' },
      { step: '900', hex: '#4c1d95' },
      { step: '950', hex: '#2e1065' }
    ]
  },
  {
    name: 'indigo',
    label: 'Indigo',
    category: 'spectrum',
    stops: [
      { step: '50', hex: '#eef2ff' },
      { step: '100', hex: '#e0e7ff' },
      { step: '200', hex: '#c7d2fe' },
      { step: '300', hex: '#a5b4fc' },
      { step: '400', hex: '#818cf8' },
      { step: '500', hex: '#6366f1' },
      { step: '600', hex: '#4f46e5' },
      { step: '700', hex: '#4338ca' },
      { step: '800', hex: '#3730a3' },
      { step: '900', hex: '#312e81' },
      { step: '950', hex: '#1e1b4b' }
    ]
  },
  {
    name: 'sky',
    label: 'Sky',
    category: 'spectrum',
    stops: [
      { step: '50', hex: '#f0f9ff' },
      { step: '100', hex: '#e0f2fe' },
      { step: '200', hex: '#bae6fd' },
      { step: '300', hex: '#7dd3fc' },
      { step: '400', hex: '#38bdf8' },
      { step: '500', hex: '#0ea5e9' },
      { step: '600', hex: '#0284c7' },
      { step: '700', hex: '#0369a1' },
      { step: '800', hex: '#075985' },
      { step: '900', hex: '#0c4a6e' },
      { step: '950', hex: '#082f49' }
    ]
  },
  {
    name: 'cyan',
    label: 'Cyan',
    category: 'spectrum',
    stops: [
      { step: '50', hex: '#ecfeff' },
      { step: '100', hex: '#cffafe' },
      { step: '200', hex: '#a5f3fc' },
      { step: '300', hex: '#67e8f9' },
      { step: '400', hex: '#22d3ee' },
      { step: '500', hex: '#06b6d4' },
      { step: '600', hex: '#0891b2' },
      { step: '700', hex: '#0e7490' },
      { step: '800', hex: '#155e75' },
      { step: '900', hex: '#164e63' },
      { step: '950', hex: '#083344' }
    ]
  },
  {
    name: 'teal',
    label: 'Teal',
    category: 'spectrum',
    stops: [
      { step: '50', hex: '#f0fdfa' },
      { step: '100', hex: '#ccfbf1' },
      { step: '200', hex: '#99f6e4' },
      { step: '300', hex: '#5eead4' },
      { step: '400', hex: '#2dd4bf' },
      { step: '500', hex: '#14b8a6' },
      { step: '600', hex: '#0d9488' },
      { step: '700', hex: '#0f766e' },
      { step: '800', hex: '#115e59' },
      { step: '900', hex: '#134e4a' },
      { step: '950', hex: '#042f2e' }
    ]
  },
  {
    name: 'lime',
    label: 'Lime',
    category: 'spectrum',
    stops: [
      { step: '50', hex: '#f7fee7' },
      { step: '100', hex: '#ecfccb' },
      { step: '200', hex: '#d9f99d' },
      { step: '300', hex: '#bef264' },
      { step: '400', hex: '#a3e635' },
      { step: '500', hex: '#84cc16' },
      { step: '600', hex: '#65a30d' },
      { step: '700', hex: '#4d7c0f' },
      { step: '800', hex: '#3f6212' },
      { step: '900', hex: '#365314' },
      { step: '950', hex: '#1a2e05' }
    ]
  },
  {
    name: 'orange',
    label: 'Orange',
    category: 'spectrum',
    stops: [
      { step: '50', hex: '#fff7ed' },
      { step: '100', hex: '#ffedd5' },
      { step: '200', hex: '#fed7aa' },
      { step: '300', hex: '#fdba74' },
      { step: '400', hex: '#fb923c' },
      { step: '500', hex: '#f97316' },
      { step: '600', hex: '#ea580c' },
      { step: '700', hex: '#c2410c' },
      { step: '800', hex: '#9a3412' },
      { step: '900', hex: '#7c2d12' },
      { step: '950', hex: '#431407' }
    ]
  }
];

interface UploadedFont {
  id: string;
  name: string;
  family: string;
  stack: string;
  format: string;
  sizeLabel: string;
}

const TYPE_WEIGHTS = [
  { label: 'Regular', value: 400 },
  { label: 'Medium', value: 500 },
  { label: 'Semibold', value: 600 },
  { label: 'Bold', value: 700 }
] as const;

const TYPE_SCALE = [
  { token: 'type/display-md', name: 'Display md', size: 48, rem: '3rem', lineHeight: 56, lhRem: '3.5rem', tracking: '-0.02em', trackingLabel: '-2%' },
  { token: 'type/display-sm', name: 'Display sm', size: 32, rem: '2rem', lineHeight: 40, lhRem: '2.5rem', tracking: '-0.02em', trackingLabel: '-2%' },
  { token: 'type/display-xs', name: 'Display xs', size: 24, rem: '1.5rem', lineHeight: 32, lhRem: '2rem', tracking: '-0.02em', trackingLabel: '-2%' },
  { token: 'type/text-xl', name: 'Text xl', size: 20, rem: '1.25rem', lineHeight: 30, lhRem: '1.875rem', tracking: '0em', trackingLabel: '0%' },
  { token: 'type/text-lg', name: 'Text lg', size: 18, rem: '1.125rem', lineHeight: 28, lhRem: '1.75rem', tracking: '0em', trackingLabel: '0%' },
  { token: 'type/text-md', name: 'Text md', size: 16, rem: '1rem', lineHeight: 24, lhRem: '1.5rem', tracking: '0em', trackingLabel: '0%' },
  { token: 'type/text-sm', name: 'Text sm', size: 14, rem: '0.875rem', lineHeight: 20, lhRem: '1.25rem', tracking: '0em', trackingLabel: '0%' },
  { token: 'type/text-xs', name: 'Text xs', size: 12, rem: '0.75rem', lineHeight: 18, lhRem: '1.125rem', tracking: '0em', trackingLabel: '0%' }
];

const SPACING_TOKENS = [
  { token: 'space/xs', px: 4, rem: '0.25rem', usage: 'Icon-to-label micro gaps and tight badge clusters.' },
  { token: 'space/sm', px: 8, rem: '0.5rem', usage: 'Compact control padding and stacked helper text.' },
  { token: 'space/md', px: 16, rem: '1rem', usage: 'Default card padding, field spacing, and mobile margins.' },
  { token: 'space/lg', px: 24, rem: '1.5rem', usage: 'Bento card padding and tablet/desktop gutters.' },
  { token: 'space/xl', px: 32, rem: '2rem', usage: 'Major section breaks inside studio canvases.' },
  { token: 'space/2xl', px: 48, rem: '3rem', usage: 'Page header breathing room and editorial rhythm.' },
  { token: 'space/3xl', px: 64, rem: '4rem', usage: 'Top-level layout separation across landing sections.' }
];

const PADDING_RATIO_PAIRS = [
  { token: 'space/pad-xs', label: '4px / 8px', py: 4, px: 8, usage: 'Badges & tight chips (minimum 4px floor).' },
  { token: 'space/pad-sm', label: '6px / 12px', py: 6, px: 12, usage: 'Compact pills, tags & inline status chips.' },
  { token: 'space/pad-md', label: '8px / 16px', py: 8, px: 16, usage: 'Standard buttons, inputs & segmented tabs.' },
  { token: 'space/pad-lg', label: '10px / 20px', py: 10, px: 20, usage: 'Medium interactive surfaces & triggers.' },
  { token: 'space/pad-xl', label: '12px / 24px', py: 12, px: 24, usage: 'Large buttons & spacious toolbar pills.' },
  { token: 'space/pad-2xl', label: '16px / 32px', py: 16, px: 32, usage: 'Hero CTAs & wide floating pill docks.' }
];

type GridBreakpointId = 'desktop' | 'tablet' | 'mobile';

interface GridSpec {
  id: GridBreakpointId;
  token: string;
  name: string;
  viewport: string;
  columns: number;
  gutter: string;
  margin: string;
  notes: string;
}

const GRID_SPECS: GridSpec[] = [
  {
    id: 'desktop',
    token: 'grid/desktop',
    name: 'Desktop',
    viewport: '1440px reference · 1180px max shell',
    columns: 12,
    gutter: '24px',
    margin: '24px–48px',
    notes: '12-column responsive grid for bento studios, multi-column documentation, and wide dashboards.'
  },
  {
    id: 'tablet',
    token: 'grid/tablet',
    name: 'Tablet',
    viewport: '768px – 1024px',
    columns: 8,
    gutter: '20px',
    margin: '24px',
    notes: 'Collapsible sidebar transitions to a swipeable drawer while 2-up cards stack comfortably.'
  },
  {
    id: 'mobile',
    token: 'grid/mobile',
    name: 'Mobile (iOS)',
    viewport: '390px reference · Safe-area aware',
    columns: 4,
    gutter: '16px',
    margin: '16px',
    notes: 'iOS guide columns with thumb-reach comfort zones on bottom action bars and controls.'
  }
];

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  const kb = bytes / 1024;
  return kb < 1024 ? `${kb.toFixed(0)} KB` : `${(kb / 1024).toFixed(1)} MB`;
}

export type FoundationPageId = 'colors' | 'typography' | 'spacing-radius-grids';

export interface FoundationsBodyProps {
  page: FoundationPageId;
  brandHex?: string | null;
  onBrandHexChange?: (hex: string | null) => void;
  onNotify: (msg: string) => void;
}

export function FoundationsBody({
  page,
  brandHex = null,
  onBrandHexChange,
  onNotify
}: FoundationsBodyProps) {
  // Colors state
  const [semanticFilter, setSemanticFilter] = useState<'all' | SemanticGroupId>('surfaces');
  const [primitiveCategory, setPrimitiveCategory] = useState<'all' | PrimitiveCategory>('all');
  const [hexDraft, setHexDraft] = useState<string>(brandHex ?? '#6366f1');

  useEffect(() => {
    if (brandHex) setHexDraft(brandHex);
  }, [brandHex]);

  // Typography state (Satoshi + custom font uploader)
  const [uploadedFonts, setUploadedFonts] = useState<UploadedFont[]>([]);
  const [activeFontId, setActiveFontId] = useState<string>('satoshi');
  const [isDraggingFont, setIsDraggingFont] = useState<boolean>(false);
  const [typeWeight, setTypeWeight] = useState<number>(600);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Minimal UI preview interactive state
  const [previewWorkspace, setPreviewWorkspace] = useState<string>('Vi Design System');
  const [previewAutoSync, setPreviewAutoSync] = useState<boolean>(true);

  // Spacing, Radius & Grids state
  const [srgTab, setSrgTab] = useState<'spacing' | 'radius' | 'grids'>('spacing');
  const [activeSpaceToken, setActiveSpaceToken] = useState<string>('space/md');
  const [spacingMatrixView, setSpacingMatrixView] = useState<'scale' | 'ratio'>('scale');
  const [innerRadius, setInnerRadius] = useState<number>(12);
  const [padSize, setPadSize] = useState<number>(16);
  const [squircle, setSquircle] = useState<boolean>(false);
  const [activeGridIdx, setActiveGridIdx] = useState<number>(0);
  const [gridFilter, setGridFilter] = useState<'all' | GridBreakpointId>('all');

  const copyValue = async (val: string, label?: string) => {
    await navigator.clipboard.writeText(val);
    onNotify(`Copied ${label ?? val}`);
  };

  const handleFontFiles = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    const file = files[0];
    const ext = file.name.split('.').pop()?.toLowerCase() ?? '';
    if (!ACCEPTED_FONT_EXTS.includes(ext)) {
      onNotify('Unsupported font file — upload .woff2, .woff, .ttf, or .otf');
      return;
    }

    try {
      const buffer = await file.arrayBuffer();
      const rawName = file.name.replace(/\.[^.]+$/, '').replace(/[-_]+/g, ' ').trim();
      const displayName = rawName || 'Custom Font';
      const uniqueId = `custom-${Date.now()}`;
      const family = `ViCustomFont_${Date.now()}`;
      const face = new FontFace(family, buffer);
      await face.load();
      document.fonts.add(face);

      const entry: UploadedFont = {
        id: uniqueId,
        name: displayName,
        family,
        stack: `'${family}', 'Satoshi', -apple-system, BlinkMacSystemFont, sans-serif`,
        format: ext.toUpperCase(),
        sizeLabel: formatBytes(file.size)
      };

      setUploadedFonts((prev) => [...prev, entry]);
      setActiveFontId(uniqueId);
      onNotify(`Loaded ${displayName} — previewing live across UI & scale`);
    } catch {
      onNotify('Unsupported font file — upload .woff2, .woff, .ttf, or .otf');
    } finally {
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const removeUploadedFont = (id: string) => {
    setUploadedFonts((prev) => prev.filter((f) => f.id !== id));
    if (activeFontId === id) {
      setActiveFontId('satoshi');
    }
    onNotify('Removed custom font — reverted to Satoshi');
  };

  if (page === 'colors') {
    const shifted = computeThemeTokens(brandHex);
    const liveBrandRamp = generateBrandRamp(brandHex ?? '');
    const activePreset = BRAND_PRESETS.find(
      (p) => (p.hex ?? null) === (brandHex ? normalizeHex(brandHex) : null)
    );
    const activePresetName = activePreset ? activePreset.label : 'Custom';
    const pickerHex = brandHex ? normalizeHex(brandHex) ?? '#6366f1' : '#0a0a0a';

    const dynamicSemanticGroups: SemanticGroup[] = SEMANTIC_GROUPS.map((g) => {
      if (g.id === 'surfaces') {
        return {
          ...g,
          tokens: [
            { name: 'bg/primary', light: shifted.light.pageBg, dark: shifted.dark.pageBg, note: 'Main canvas background' },
            { name: 'bg/secondary', light: shifted.light.cardBg, dark: shifted.dark.cardBg, note: 'Panels, cards & elevated bars' },
            { name: 'bg/tertiary', light: shifted.light.stageBg, dark: shifted.dark.stageBg, note: 'Nested stages & hover fills' },
            { name: 'bg/quaternary', light: shifted.light.toggleTrackBg, dark: shifted.dark.toggleTrackBg, note: 'Segmented tracks & subtle chips' }
          ]
        };
      }
      if (g.id === 'borders') {
        return {
          ...g,
          tokens: [
            { name: 'border/subtle', light: shifted.light.borderSubtle, dark: shifted.dark.borderSubtle, note: 'Dividers & quiet containers' },
            { name: 'border/default', light: shifted.light.borderStrong, dark: shifted.dark.borderStrong, note: 'Inputs & outlined controls' },
            { name: 'border/strong', light: shifted.light.brand, dark: shifted.dark.brand, note: 'Focus rings & emphasized edges' }
          ]
        };
      }
      if (g.id === 'tones') {
        return {
          ...g,
          tokens: g.tokens.map((t) =>
            t.name === 'bg/brand'
              ? { ...t, light: shifted.light.brand, dark: shifted.dark.brand }
              : t
          )
        };
      }
      return g;
    });

    const dynamicRamps: PrimitiveRamp[] = COLOR_PRIMITIVE_RAMPS.map((r) =>
      r.name === 'brand' && brandHex ? { ...r, stops: liveBrandRamp } : r
    );

    const visibleSemanticGroups =
      semanticFilter === 'all'
        ? dynamicSemanticGroups
        : dynamicSemanticGroups.filter((g) => g.id === semanticFilter);
    const visibleRamps =
      primitiveCategory === 'all'
        ? dynamicRamps
        : dynamicRamps.filter((r) => r.category === primitiveCategory);

    return (
      <motion.main key="colors" className="shell fd-page" initial="hidden" animate="visible" exit="exit">
        <motion.section className="comp-header" variants={PAGE_BACKDROP}>
          <div className="comp-header-left">
            <span className="comp-breadcrumb">Foundations / Colors</span>
            <h1 className="comp-title">Colors</h1>
          </div>
          <FigmaLibraryButton href={FIGMA_COLORS_URL} />
        </motion.section>

        {/* Unified Live Brand Color Shifter + Semantic Token Matrix Container */}
        <motion.section className="fd-card" variants={PAGE_CONTAINER}>
          <div className="fd-type-specimen">
            <div className="fd-specimen-left">
              <span className="fd-eyebrow">Brand Theme · {activePresetName}</span>
              <div className="fd-specimen-title">
                {brandHex ? brandHex.toUpperCase() : 'Monochrome'}
              </div>
              <p className="fd-specimen-desc">
                Choose any brand color to shift surfaces, borders, primary actions, and semantic tokens live across the entire system.
              </p>

              <div className="fd-brand-ramp-bar" aria-label="Live brand color scale">
                {liveBrandRamp.map((stop) => (
                  <button
                    key={stop.step}
                    type="button"
                    className="fd-brand-ramp-stop"
                    style={{ background: stop.hex }}
                    title={`color/brand-${stop.step} · ${stop.hex}`}
                    onClick={() => copyValue(stop.hex, `color/brand-${stop.step} · ${stop.hex}`)}
                  />
                ))}
              </div>

              <div className="fd-brand-live-row">
                <ViButton
                  variant="primary"
                  size="sm"
                  onClick={() => onNotify(`Active brand: ${brandHex ? brandHex.toUpperCase() : 'Monochrome'}`)}
                >
                  Primary Action
                </ViButton>
                <ViBadge variant="soft" tone="brand" size="sm" dot>
                  Brand Soft
                </ViBadge>
                <ViBadge variant="outline" tone="brand" size="sm">
                  Outline
                </ViBadge>
                {brandHex && (
                  <ViButton
                    variant="ghost"
                    size="sm"
                    onClick={() => {
                      onBrandHexChange?.(null);
                      setHexDraft('#6366f1');
                      onNotify('Reset to default Monochrome theme');
                    }}
                  >
                    Reset
                  </ViButton>
                )}
              </div>

              <TokenGrammarBar
                domain="domain (bg | text | border)"
                role="role"
                modifier="modifier"
                example="bg/brand · var(--bg-brand)"
              />
            </div>

            <div className="fd-brand-shifter-right">
              <div className="fd-color-custom-box">
                <label className="fd-color-swatch-label" aria-label="Pick custom brand color">
                  <input
                    type="color"
                    className="fd-color-swatch-input"
                    value={pickerHex}
                    onChange={(e) => {
                      const next = e.target.value.toLowerCase();
                      setHexDraft(next);
                      onBrandHexChange?.(next);
                    }}
                  />
                </label>
                <div className="fd-color-custom-meta">
                  <strong>Custom brand color</strong>
                  <input
                    type="text"
                    className="fd-color-hex-input"
                    value={brandHex ? hexDraft : ''}
                    placeholder="#6366f1"
                    aria-label="Custom brand hex code"
                    spellCheck={false}
                    onChange={(e) => {
                      const val = e.target.value;
                      setHexDraft(val);
                      const valid = normalizeHex(val);
                      if (valid) onBrandHexChange?.(valid);
                    }}
                  />
                </div>
                {brandHex && (
                  <button
                    type="button"
                    className="fd-font-remove"
                    aria-label="Reset brand color to Monochrome"
                    onClick={() => {
                      onBrandHexChange?.(null);
                      setHexDraft('#6366f1');
                    }}
                  >
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true">
                      <path d="M18 6 6 18M6 6l12 12" />
                    </svg>
                  </button>
                )}
              </div>

              <div className="fd-preset-grid">
                {BRAND_PRESETS.map((preset) => {
                  const isActive =
                    (preset.hex === null && !brandHex) ||
                    (preset.hex !== null && normalizeHex(brandHex ?? '') === preset.hex);
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      className={`fd-preset-btn${isActive ? ' is-active' : ''}`}
                      onClick={() => {
                        onBrandHexChange?.(preset.hex);
                        if (preset.hex) setHexDraft(preset.hex);
                        onNotify(`Shifted system theme to ${preset.label}`);
                      }}
                    >
                      <span
                        className={`fd-preset-dot${preset.hex === null ? ' is-mono' : ''}`}
                        style={preset.hex ? { background: preset.hex } : undefined}
                        aria-hidden="true"
                      />
                      <span>{preset.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="fd-section-divider" />

          <div className="fd-card-head">
            <div>
              <span className="fd-eyebrow">Semantic Token Matrix</span>
              <h2>Semantic Tokens</h2>
            </div>
            <SegmentedControl
              id="fd-color-semantic-filter"
              ariaLabel="Filter semantic color group"
              options={[
                { value: 'all', label: 'All' },
                ...SEMANTIC_GROUPS.map((g) => ({ value: g.id, label: g.shortLabel }))
              ]}
              value={semanticFilter}
              onChange={setSemanticFilter}
            />
          </div>

          <div className="fd-type-matrix">
            {visibleSemanticGroups.flatMap((group) =>
              group.tokens.map((t) => {
                const cssVar = toCssVar(t.name);
                return (
                  <button
                    key={t.name}
                    type="button"
                    className="fd-token-row"
                    onClick={() => copyValue(cssVar, t.name)}
                  >
                    <div className="fd-token-row-left">
                      <span className="fd-selector-swatch" aria-hidden="true">
                        <span style={{ background: t.light }} />
                        <span style={{ background: t.dark }} />
                      </span>
                      <span className="fd-token-row-text">
                        <strong>{t.name}</strong>
                        <small>{t.note}</small>
                      </span>
                    </div>
                    <div className="fd-token-row-right">
                      <span className="fd-mono-spec">L {t.light} · D {t.dark}</span>
                      <span className="fd-pill">{cssVar}</span>
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </motion.section>

        {/* All 18 Figma Primitive Color Scales */}
        <motion.section className="fd-card" variants={PAGE_CONTAINER}>
          <div className="fd-card-head">
            <div>
              <span className="fd-eyebrow">Color Primitives · Figma _Primitives</span>
              <h2>All 18 Color Scales</h2>
            </div>
            <SegmentedControl
              id="fd-color-primitive-filter"
              ariaLabel="Filter color primitive category"
              options={[
                { value: 'all', label: 'All (18)' },
                { value: 'core', label: 'Core' },
                { value: 'semantic', label: 'Semantic' },
                { value: 'spectrum', label: 'Spectrum' }
              ]}
              value={primitiveCategory}
              onChange={setPrimitiveCategory}
            />
          </div>

          <div className="fd-ramps-list">
            {visibleRamps.map((ramp) => (
              <div key={ramp.name} className="fd-ramp-group">
                <div className="fd-ramp-group-head">
                  <div className="fd-ramp-group-title">
                    <strong>color/{ramp.name}</strong>
                    <span className="fd-pill">{ramp.category}</span>
                  </div>
                  <span className="fd-muted">{ramp.stops.length} steps · 50–950</span>
                </div>
                <div className="fd-ramp-strip">
                  {ramp.stops.map((stop) => (
                    <button
                      key={`${ramp.name}-${stop.step}`}
                      type="button"
                      className="fd-ramp-chip"
                      onClick={() => copyValue(stop.hex, `color/${ramp.name}-${stop.step} · ${stop.hex}`)}
                    >
                      <span className="fd-ramp-color" style={{ background: stop.hex }} aria-hidden="true" />
                      <strong>{stop.step}</strong>
                      <span>{stop.hex}</span>
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </motion.section>

        {/* Token Architecture Pipeline */}
        <motion.section className="fd-card" variants={PAGE_CONTAINER}>
          <div className="fd-card-head">
            <div>
              <span className="fd-eyebrow">Token Architecture</span>
              <h2>Three-Tier Color Pipeline</h2>
            </div>
            <span className="fd-pill">Synced to Figma Variables</span>
          </div>
          <div className="fd-pipeline">
            <div className="fd-pipe-step">
              <span className="fd-eyebrow">_Primitives</span>
              <h3>18 Hue Ramps (50–950)</h3>
              <p>Core, Semantic, and Spectrum scales (<code>color/*</code>). Hidden from component binding so UI never consumes raw hex directly.</p>
            </div>
            <div className="fd-pipe-step">
              <span className="fd-eyebrow">Theme</span>
              <h3>Mode-Aware Aliases</h3>
              <p>Light and Dark semantic tokens (<code>bg/*</code>, <code>text/*</code>, <code>border/*</code>) remap the whole system in one edit.</p>
            </div>
            <div className="fd-pipe-step">
              <span className="fd-eyebrow">Components</span>
              <h3>Exclusive Consumption</h3>
              <p>Buttons, Inputs, Badges, Tooltips, and docs consume Theme tokens exclusively with zero per-component overrides.</p>
            </div>
          </div>
        </motion.section>
      </motion.main>
    );
  }

  if (page === 'typography') {
    const activeUploaded = uploadedFonts.find((f) => f.id === activeFontId) ?? null;
    const activeFontName = activeUploaded ? activeUploaded.name : 'Satoshi';
    const activeFontStack = activeUploaded ? activeUploaded.stack : SATOSHI_STACK;
    const activeWeightLabel = TYPE_WEIGHTS.find((w) => w.value === typeWeight)?.label.toLowerCase() ?? 'semibold';

    return (
      <motion.main key="typography" className="shell fd-page" initial="hidden" animate="visible" exit="exit">
        <motion.section className="comp-header" variants={PAGE_BACKDROP}>
          <div className="comp-header-left">
            <span className="comp-breadcrumb">Foundations / Typography</span>
            <h1 className="comp-title">Typography</h1>
          </div>
          <FigmaLibraryButton href={FIGMA_TYPO_URL} />
        </motion.section>

        {/* Unified Typeface Specimen + Font Uploader + Scale Tiers Container */}
        <motion.section className="fd-card" variants={PAGE_CONTAINER}>
          <div className="fd-type-specimen">
            <div className="fd-specimen-left">
              <span className="fd-eyebrow">
                {activeFontName} · {activeUploaded ? 'Uploaded Font' : 'Primary Sans'}
              </span>
              <div
                className="fd-specimen-hero"
                style={{ fontFamily: activeFontStack, fontWeight: typeWeight }}
              >
                Ag
              </div>
              <div className="fd-specimen-chars" style={{ fontFamily: activeFontStack }}>
                <p>ABCDEFGHIJKLMNOPQRSTUVWXYZ</p>
                <p>abcdefghijklmnopqrstuvwxyz</p>
                <p>0123456789 !@#$%^&amp;*()</p>
              </div>
              <TokenGrammarBar
                domain="type"
                role="tier"
                modifier="weight"
                example={`type/display-md-${activeWeightLabel} · var(--type-display-md)`}
              />
            </div>

            <div className="fd-weights-stack">
              <button
                type="button"
                className={`fd-weight-row${activeFontId === 'satoshi' ? ' is-active' : ''}`}
                onClick={() => setActiveFontId('satoshi')}
              >
                <span
                  className="fd-weight-aa"
                  style={{ fontFamily: SATOSHI_STACK, fontWeight: typeWeight }}
                >
                  Aa
                </span>
                <span className="fd-weight-meta">
                  <strong>Satoshi</strong>
                  <small>Primary Sans · Built-in</small>
                </span>
              </button>

              {uploadedFonts.map((f) => (
                <div
                  key={f.id}
                  className={`fd-weight-row is-upload-item${activeFontId === f.id ? ' is-active' : ''}`}
                >
                  <button
                    type="button"
                    className="fd-font-select"
                    onClick={() => setActiveFontId(f.id)}
                  >
                    <span
                      className="fd-weight-aa"
                      style={{ fontFamily: f.stack, fontWeight: typeWeight }}
                    >
                      Aa
                    </span>
                    <span className="fd-weight-meta">
                      <strong>{f.name}</strong>
                      <small>{f.format} · {f.sizeLabel}</small>
                    </span>
                  </button>
                  <button
                    type="button"
                    className="fd-font-remove"
                    aria-label={`Remove ${f.name}`}
                    onClick={() => removeUploadedFont(f.id)}
                  >
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true">
                      <path d="M18 6 6 18M6 6l12 12" />
                    </svg>
                  </button>
                </div>
              ))}

              <button
                type="button"
                className={`fd-font-upload${isDraggingFont ? ' is-dragging' : ''}`}
                onClick={() => fileInputRef.current?.click()}
                onDragOver={(e) => {
                  e.preventDefault();
                  if (!isDraggingFont) setIsDraggingFont(true);
                }}
                onDragLeave={() => setIsDraggingFont(false)}
                onDrop={(e) => {
                  e.preventDefault();
                  setIsDraggingFont(false);
                  void handleFontFiles(e.dataTransfer.files);
                }}
              >
                <span className="fd-font-upload-icon" aria-hidden="true">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M12 16V4m0 0-4 4m4-4 4 4" />
                    <path d="M4 16v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2" />
                  </svg>
                </span>
                <span className="fd-font-upload-text">
                  <strong>Upload your own font</strong>
                  <small>Drop .woff2, .woff, .ttf or .otf — or click to test live</small>
                </span>
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept=".woff2,.woff,.ttf,.otf"
                hidden
                onChange={(e) => void handleFontFiles(e.target.files)}
              />
            </div>
          </div>

          <div className="fd-section-divider" />

          <div className="fd-card-head">
            <div>
              <span className="fd-eyebrow">Type Scale Matrix · {activeFontName}</span>
              <h2>Scale Tiers</h2>
            </div>
            <SegmentedControl
              id="fd-type-weight"
              ariaLabel="Preview font weight"
              options={TYPE_WEIGHTS.map((w) => ({ value: String(w.value), label: w.label }))}
              value={String(typeWeight)}
              onChange={(v) => setTypeWeight(Number(v))}
            />
          </div>

          <div className="fd-type-matrix">
            {TYPE_SCALE.map((tier) => {
              const cssVar = toCssVar(tier.token);
              const cssSnippet = `font-family: ${activeFontStack}; font-size: ${tier.size}px; line-height: ${tier.lineHeight}px; font-weight: ${typeWeight}; letter-spacing: ${tier.tracking};`;
              return (
                <button
                  key={tier.token}
                  type="button"
                  className="fd-type-row"
                  onClick={() => copyValue(cssSnippet, `${tier.token} (${activeFontName})`)}
                >
                  <div className="fd-type-meta">
                    <span className="fd-type-meta-left">
                      <strong>{tier.token}</strong>
                      <small>{tier.name}</small>
                    </span>
                    <span className="fd-type-meta-right">
                      <span className="fd-mono-spec">
                        {tier.size}px / {tier.rem} · LH {tier.lineHeight}px / {tier.lhRem} · LS {tier.trackingLabel}
                      </span>
                      <span className="fd-pill">{cssVar}</span>
                    </span>
                  </div>
                  <div
                    className="fd-type-sample"
                    style={{
                      fontFamily: activeFontStack,
                      fontSize: `${tier.size}px`,
                      lineHeight: `${tier.lineHeight}px`,
                      letterSpacing: tier.tracking,
                      fontWeight: typeWeight
                    }}
                  >
                    The quick brown fox jumps over the lazy dog
                  </div>
                </button>
              );
            })}
          </div>
        </motion.section>

        {/* Minimal Live Interface Preview (Bottom Section) */}
        <motion.section className="fd-card" variants={PAGE_CONTAINER}>
          <div className="fd-card-head">
            <div>
              <span className="fd-eyebrow">Live Preview</span>
              <h2>Interface Preview</h2>
            </div>
            <div className="fd-preview-head-actions">
              <span className="fd-pill">Previewing: {activeFontName}</span>
              {activeUploaded && (
                <ViButton
                  variant="ghost"
                  size="sm"
                  onClick={() => setActiveFontId('satoshi')}
                >
                  Use Satoshi
                </ViButton>
              )}
            </div>
          </div>

          <div
            className="fd-ui-preview-stage"
            style={{ '--fd-preview-font': activeFontStack } as React.CSSProperties}
          >
            <div className="fd-ui-preview-grid is-minimal">
              <div className="fd-ui-panel is-minimal">
                <div className="fd-ui-panel-head">
                  <div className="fd-ui-identity">
                    <ViAvatar name="Arsham" size="sm" status="online" />
                    <div className="fd-ui-identity-text">
                      <strong>{previewWorkspace || 'Vi Design System'}</strong>
                      <small>Production · v2.4</small>
                    </div>
                  </div>
                  <ViBadge variant="soft" tone="success" size="sm" dot>
                    Live
                  </ViBadge>
                </div>

                <p className="fd-ui-copy">
                  Consistent foundations and components synced across web and Figma.
                </p>

                <div className="fd-ui-actions">
                  <ViButton
                    variant="primary"
                    size="sm"
                    onClick={() => onNotify(`Preview action: Publish ${previewWorkspace || 'Workspace'}`)}
                  >
                    Publish
                  </ViButton>
                  <ViButton
                    variant="secondary"
                    size="sm"
                    onClick={() => onNotify('Preview action: Changelog')}
                  >
                    Changelog
                  </ViButton>
                </div>
              </div>

              <div className="fd-ui-panel is-minimal">
                <ViInput
                  label="Workspace"
                  value={previewWorkspace}
                  onChange={(e) => setPreviewWorkspace(e.target.value)}
                  size="sm"
                />

                <div className="fd-ui-pref-row">
                  <div>
                    <strong>Auto-sync tokens</strong>
                    <small>Update variables on commit</small>
                  </div>
                  <ViToggle
                    variant="minimal"
                    size="sm"
                    checked={previewAutoSync}
                    onChange={setPreviewAutoSync}
                    aria-label="Auto-sync tokens"
                  />
                </div>
              </div>
            </div>
          </div>
        </motion.section>
      </motion.main>
    );
  }

  // spacing-radius-grids
  const activeSpace = SPACING_TOKENS.find((s) => s.token === activeSpaceToken) ?? SPACING_TOKENS[2];
  const outerRadius = innerRadius + padSize;
  const cornerStyle = squircle ? 'squircle' : 'round';
  const activeGrid = GRID_SPECS[activeGridIdx] ?? GRID_SPECS[0];

  const allGridTokenRows = GRID_SPECS.flatMap((g) => [
    { id: g.id, token: `${g.token}-cols`, label: `${g.name} columns`, value: `${g.columns} cols` },
    { id: g.id, token: `${g.token}-gutter`, label: `${g.name} gutter`, value: g.gutter },
    { id: g.id, token: `${g.token}-margin`, label: `${g.name} margin`, value: g.margin }
  ]);
  const visibleGridTokenRows =
    gridFilter === 'all' ? allGridTokenRows : allGridTokenRows.filter((row) => row.id === gridFilter);

  return (
    <motion.main key="spacing-radius-grids" className="shell fd-page" initial="hidden" animate="visible" exit="exit">
      <motion.section className="comp-header" variants={PAGE_BACKDROP}>
        <div className="comp-header-left">
          <span className="comp-breadcrumb">Foundations / Spacing, Radius &amp; Grids</span>
          <h1 className="comp-title">Spacing, Radius &amp; Grids</h1>
        </div>
        <FigmaLibraryButton href={FIGMA_SRG_URL} />
      </motion.section>

      {/* Single Unified Tabbed Container */}
      <motion.section className="fd-card fd-unified-card" variants={PAGE_CONTAINER}>
        <div className="fd-unified-tabs-head">
          <SegmentedControl
            id="fd-srg-tabs"
            ariaLabel="Spacing, Radius & Grids sections"
            options={[
              { value: 'spacing', label: 'Spacing' },
              { value: 'radius', label: 'Radius' },
              { value: 'grids', label: 'Grid Layouts' }
            ]}
            value={srgTab}
            onChange={setSrgTab}
          />
        </div>

        <div className="fd-section-divider" />

        {srgTab === 'spacing' && (
          <>
            <div className="fd-type-specimen">
              <div className="fd-specimen-left">
                <span className="fd-eyebrow">Spacing Specimen · {activeSpace.token}</span>
                <div className="fd-specimen-metric">
                  <span>{activeSpace.px}px</span>
                  <small>{activeSpace.rem}</small>
                </div>
                <div className="fd-spacing-stage is-hero" aria-hidden="true">
                  <span className="fd-spacing-block" />
                  <span className="fd-spacing-gap" style={{ width: `${activeSpace.px}px` }}>
                    <span className="fd-spacing-measure">{activeSpace.px}</span>
                  </span>
                  <span className="fd-spacing-block" />
                </div>
                <p className="fd-specimen-desc">{activeSpace.usage}</p>
                <TokenGrammarBar
                  domain="space"
                  role="scale"
                  modifier="pad"
                  example={`${activeSpace.token} · ${toCssVar(activeSpace.token)}`}
                />
              </div>

              <div className="fd-weights-stack is-compact">
                {SPACING_TOKENS.map((s) => (
                  <button
                    key={s.token}
                    type="button"
                    className={`fd-weight-row is-compact${activeSpaceToken === s.token ? ' is-active' : ''}`}
                    onClick={() => setActiveSpaceToken(s.token)}
                  >
                    <span className="fd-selector-num">{s.px}</span>
                    <span className="fd-weight-meta">
                      <strong>{s.token}</strong>
                      <small>{s.rem} · {s.px}px</small>
                    </span>
                  </button>
                ))}
              </div>
            </div>

            <div className="fd-section-divider" />

            <div className="fd-card-head">
              <div>
                <span className="fd-eyebrow">Spacing Token Matrix</span>
                <h2>Scale &amp; Padding Law</h2>
              </div>
              <SegmentedControl
                id="fd-spacing-matrix-view"
                ariaLabel="Spacing matrix view"
                options={[
                  { value: 'scale', label: 'Scale Tokens' },
                  { value: 'ratio', label: '2:1 Padding Pairs' }
                ]}
                value={spacingMatrixView}
                onChange={setSpacingMatrixView}
              />
            </div>

            <div className="fd-type-matrix">
              {spacingMatrixView === 'scale'
                ? SPACING_TOKENS.map((s) => {
                    const cssVar = toCssVar(s.token);
                    return (
                      <button
                        key={s.token}
                        type="button"
                        className="fd-token-row"
                        onClick={() => copyValue(cssVar, s.token)}
                      >
                        <div className="fd-token-row-left">
                          <span className="fd-selector-num is-row">{s.px}</span>
                          <span className="fd-token-row-text">
                            <strong>{s.token}</strong>
                            <small>{s.usage}</small>
                          </span>
                        </div>
                        <div className="fd-token-row-right">
                          <span className="fd-spacing-bar-wrap" aria-hidden="true">
                            <span className="fd-spacing-bar" style={{ width: `${Math.max(8, s.px * 2)}px` }} />
                          </span>
                          <span className="fd-mono-spec">{s.px}px · {s.rem}</span>
                          <span className="fd-pill">{cssVar}</span>
                        </div>
                      </button>
                    );
                  })
                : PADDING_RATIO_PAIRS.map((p) => {
                    const cssVar = toCssVar(p.token);
                    return (
                      <button
                        key={p.token}
                        type="button"
                        className="fd-token-row"
                        onClick={() => copyValue(`padding: ${p.py}px ${p.px}px;`, p.token)}
                      >
                        <div className="fd-token-row-left">
                          <span
                            className="fd-ratio-demo-pill"
                            style={{ padding: `${Math.max(4, Math.min(8, p.py))}px ${Math.max(8, Math.min(16, p.px))}px` }}
                            aria-hidden="true"
                          >
                            2:1
                          </span>
                          <span className="fd-token-row-text">
                            <strong>{p.token}</strong>
                            <small>{p.label} · {p.usage}</small>
                          </span>
                        </div>
                        <div className="fd-token-row-right">
                          <span className="fd-mono-spec">py {p.py} · px {p.px}</span>
                          <span className="fd-pill">{cssVar}</span>
                        </div>
                      </button>
                    );
                  })}
            </div>

            <div className="fd-section-divider" />

            <div className="fd-pipeline">
              <div className="fd-pipe-step">
                <span className="fd-eyebrow">Base Unit</span>
                <h3>4px Geometric Rhythm</h3>
                <p>0.25rem core step with 2px, 6px, and 10px optical micro-steps for dense badges, toggles, and controls.</p>
              </div>
              <div className="fd-pipe-step">
                <span className="fd-eyebrow">Live Tokens</span>
                <h3>42 Structured Variables</h3>
                <p>19 raw primitives (<code>unit/*</code>), 7 semantic roles (<code>space/xs–3xl</code>), 14 utilities, and 2 containers.</p>
              </div>
              <div className="fd-pipe-step">
                <span className="fd-eyebrow">Strict Rule</span>
                <h3>2:1 Padding Ratio (min 4px)</h3>
                <p>Horizontal padding is strictly 2× vertical padding on all buttons, pills, tabs, inputs, and badges (4/8, 6/12, 8/16, 10/20, 12/24, 16/32), with a 4px vertical floor.</p>
              </div>
            </div>
          </>
        )}

        {srgTab === 'radius' && (
          <>
            <div className="fd-concentric-card">
              <div className="fd-concentric-controls">
                <span className="fd-eyebrow">Concentric Math</span>
                <h2>Outer = Inner + Padding</h2>
                <p>
                  Match nested border radii mathematically so cards, docks, modals, and buttons never look pinched.
                </p>

                <div className="fd-formula-pill">
                  <span>{outerRadius}px Outer</span>
                  <span className="fd-sep">=</span>
                  <span>{innerRadius}px Inner</span>
                  <span className="fd-sep">+</span>
                  <span>{padSize}px Padding</span>
                </div>

                <div className="fd-control-group">
                  <ViSlider
                    variant="filled"
                    size="md"
                    min={0}
                    max={32}
                    step={2}
                    value={innerRadius}
                    onChange={setInnerRadius}
                    label="Inner radius"
                    formatValue={(v) => `${v}px`}
                  />
                </div>

                <div className="fd-control-group">
                  <ViSlider
                    variant="filled"
                    size="md"
                    min={4}
                    max={32}
                    step={4}
                    value={padSize}
                    onChange={setPadSize}
                    label="Container padding"
                    formatValue={(v) => `${v}px`}
                  />
                </div>

                <button
                  type="button"
                  className={`toggle-chip${squircle ? ' active' : ''}`}
                  onClick={() => setSquircle((v) => !v)}
                  aria-pressed={squircle}
                  style={{ alignSelf: 'flex-start' }}
                >
                  {squircle ? 'Squircle smoothing: On' : 'Squircle smoothing: Off'}
                </button>

                <TokenGrammarBar
                  domain="radius"
                  role="scale"
                  modifier="shape"
                  example={`radius/${innerRadius} · var(--radius-${innerRadius})`}
                />
              </div>

              <div className="fd-concentric-stage" aria-hidden="true">
                <div
                  className="fd-outer-box"
                  style={
                    {
                      padding: `${padSize}px`,
                      borderRadius: `${outerRadius}px`,
                      cornerShape: cornerStyle
                    } as React.CSSProperties
                  }
                >
                  <div
                    className="fd-inner-box"
                    style={
                      {
                        borderRadius: `${innerRadius}px`,
                        cornerShape: cornerStyle
                      } as React.CSSProperties
                    }
                  >
                    <span>R{innerRadius}</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="fd-section-divider" />

            <div className="fd-card-head">
              <div>
                <span className="fd-eyebrow">Radius Token Matrix</span>
                <h2>Corner Scale</h2>
              </div>
              <SegmentedControl
                id="fd-radius-corner-style"
                ariaLabel="Corner geometry style"
                options={[
                  { value: 'round', label: 'Round' },
                  { value: 'squircle', label: 'Squircle' }
                ]}
                value={squircle ? 'squircle' : 'round'}
                onChange={(v) => setSquircle(v === 'squircle')}
              />
            </div>

            <div className="fd-type-matrix">
              {RADIUS_STEPS.map((step) => {
                const cssVal = step.value >= 9999 ? '9999px' : `${step.value}px`;
                const cssVar = toCssVar(step.token);
                return (
                  <button
                    key={step.token}
                    type="button"
                    className="fd-token-row"
                    onClick={() => copyValue(cssVar, step.token)}
                  >
                    <div className="fd-token-row-left">
                      <span
                        className="fd-radius-row-swatch"
                        style={
                          {
                            borderRadius: step.value >= 9999 ? '9999px' : `${Math.min(step.value, 16)}px`,
                            cornerShape: cornerStyle
                          } as React.CSSProperties
                        }
                        aria-hidden="true"
                      />
                      <span className="fd-token-row-text">
                        <strong>{step.token}</strong>
                        <small>{step.value >= 9999 ? 'Full / Pill contour' : `${step.value}px corner radius`}</small>
                      </span>
                    </div>
                    <div className="fd-token-row-right">
                      <span className="fd-mono-spec">{step.value >= 9999 ? 'Full (Pill)' : cssVal}</span>
                      <span className="fd-pill">{cssVar}</span>
                    </div>
                  </button>
                );
              })}
            </div>
          </>
        )}

        {srgTab === 'grids' && (
          <>
            <div className="fd-type-specimen">
              <div className="fd-specimen-left">
                <span className="fd-eyebrow">{activeGrid.viewport}</span>
                <div className="fd-specimen-title">{activeGrid.name}</div>

                <div
                  className="fd-grid-blueprint is-hero"
                  style={{ gridTemplateColumns: `repeat(${activeGrid.columns}, minmax(0, 1fr))` }}
                  aria-hidden="true"
                >
                  {Array.from({ length: activeGrid.columns }).map((_, idx) => (
                    <span key={idx} className="fd-grid-col" />
                  ))}
                </div>

                <div className="fd-grid-meta">
                  <span>{activeGrid.columns} cols</span>
                  <span>Gutter {activeGrid.gutter}</span>
                  <span>Margin {activeGrid.margin}</span>
                </div>
                <p className="fd-grid-note">{activeGrid.notes}</p>
                <TokenGrammarBar
                  domain="grid"
                  role="breakpoint"
                  modifier="prop"
                  example={`grid/${activeGrid.id}-cols · var(--grid-${activeGrid.id}-cols)`}
                />
              </div>

              <div className="fd-weights-stack">
                {GRID_SPECS.map((g, idx) => (
                  <button
                    key={g.id}
                    type="button"
                    className={`fd-weight-row${activeGridIdx === idx ? ' is-active' : ''}`}
                    onClick={() => {
                      setActiveGridIdx(idx);
                      setGridFilter(g.id);
                    }}
                  >
                    <span className="fd-selector-num">{g.columns}</span>
                    <span className="fd-weight-meta">
                      <strong>{g.token}</strong>
                      <small>{g.name} · {g.columns} cols · Gutter {g.gutter}</small>
                    </span>
                  </button>
                ))}
              </div>
            </div>

            <div className="fd-section-divider" />

            <div className="fd-card-head">
              <div>
                <span className="fd-eyebrow">Grid Token Matrix</span>
                <h2>Breakpoint Tokens</h2>
              </div>
              <SegmentedControl
                id="fd-grid-filter"
                ariaLabel="Filter grid breakpoint tokens"
                options={[
                  { value: 'all', label: 'All' },
                  { value: 'desktop', label: 'Desktop' },
                  { value: 'tablet', label: 'Tablet' },
                  { value: 'mobile', label: 'Mobile' }
                ]}
                value={gridFilter}
                onChange={(v) => {
                  setGridFilter(v);
                  if (v !== 'all') {
                    const idx = GRID_SPECS.findIndex((g) => g.id === v);
                    if (idx >= 0) setActiveGridIdx(idx);
                  }
                }}
              />
            </div>

            <div className="fd-type-matrix">
              {visibleGridTokenRows.map((row) => {
                const cssVar = toCssVar(row.token);
                return (
                  <button
                    key={row.token}
                    type="button"
                    className="fd-token-row"
                    onClick={() => copyValue(cssVar, row.token)}
                  >
                    <div className="fd-token-row-left">
                      <span className="fd-token-row-text">
                        <strong>{row.token}</strong>
                        <small>{row.label}</small>
                      </span>
                    </div>
                    <div className="fd-token-row-right">
                      <span className="fd-mono-spec">{row.value}</span>
                      <span className="fd-pill">{cssVar}</span>
                    </div>
                  </button>
                );
              })}
            </div>
          </>
        )}
      </motion.section>
    </motion.main>
  );
}

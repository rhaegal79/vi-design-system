import { useState } from 'react';
import { motion } from 'framer-motion';
import { createViLayerVariants } from '../../packages/motion';
import { ViSlider } from '../../packages/progress-sliders';
import { SegmentedControl } from './SegmentedControl';
import { FigmaLibraryButton, RADIUS_STEPS } from './docShared';

const PAGE_BACKDROP = createViLayerVariants('backdrop', { y: 4 });
const PAGE_CONTAINER = createViLayerVariants('container', { y: 8 });

const FIGMA_COLORS_URL =
  'https://www.figma.com/design/bvsUSCCHjHugSou93igOWZ/TC-%7C--Design-System?node-id=375-2';
const FIGMA_TYPO_URL =
  'https://www.figma.com/design/bvsUSCCHjHugSou93igOWZ/TC-%7C--Design-System?node-id=392-2';
const FIGMA_SRG_URL =
  'https://www.figma.com/design/bvsUSCCHjHugSou93igOWZ/TC-%7C--Design-System?node-id=342-2';

const SEMANTIC_GROUPS = [
  {
    title: 'Surfaces',
    tokens: [
      { name: 'bg/primary', light: '#ffffff', dark: '#0a0a0a', note: 'Main canvas background' },
      { name: 'bg/secondary', light: '#f5f5f7', dark: '#111111', note: 'Panels, cards & elevated bars' },
      { name: 'bg/tertiary', light: '#ededf0', dark: '#171717', note: 'Nested stages & hover fills' },
      { name: 'bg/quaternary', light: '#e4e4e7', dark: '#1f1f22', note: 'Segmented tracks & subtle chips' }
    ]
  },
  {
    title: 'Text & Ink',
    tokens: [
      { name: 'text/primary', light: '#0a0a0a', dark: '#ffffff', note: 'Headings & primary labels' },
      { name: 'text/secondary', light: '#52525b', dark: '#8a8a8a', note: 'Body copy & descriptions' },
      { name: 'text/muted', light: '#71717a', dark: '#5c5c63', note: 'Captions, metadata & hints' },
      { name: 'text/on-solid', light: '#ffffff', dark: '#ffffff', note: 'Ink on brand & semantic solids' }
    ]
  },
  {
    title: 'Borders & Hairlines',
    tokens: [
      { name: 'border/subtle', light: '#e6e6ea', dark: '#1f1f1f', note: 'Dividers & quiet containers' },
      { name: 'border/default', light: '#d4d4d8', dark: '#2a2a2e', note: 'Inputs & outlined controls' },
      { name: 'border/strong', light: '#a1a1aa', dark: '#3f3f46', note: 'Focus rings & emphasized edges' }
    ]
  },
  {
    title: 'Semantic Tones',
    tokens: [
      { name: 'bg/brand', light: '#0a0a0a', dark: '#ffffff', note: 'Primary brand action surface' },
      { name: 'border/success', light: '#12b76a', dark: '#32d583', note: 'Positive status & verification' },
      { name: 'border/warning', light: '#f79009', dark: '#fdb022', note: 'Caution & pending states' },
      { name: 'border/danger', light: '#f04438', dark: '#f97066', note: 'Destructive & error feedback' },
      { name: 'border/info', light: '#2e90fa', dark: '#53b1fd', note: 'Neutral system highlights' }
    ]
  }
];

const NEUTRAL_RAMP = [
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
  { step: '950', hex: '#0a0a0a' }
];

const TYPE_WEIGHTS = [
  { label: 'Regular', value: 400 },
  { label: 'Medium', value: 500 },
  { label: 'Semibold', value: 600 },
  { label: 'Bold', value: 700 }
] as const;

const TYPE_SCALE = [
  { name: 'Display md', size: 48, rem: '3rem', lineHeight: 56, lhRem: '3.5rem', tracking: '-0.02em', trackingLabel: '-2%' },
  { name: 'Display sm', size: 32, rem: '2rem', lineHeight: 40, lhRem: '2.5rem', tracking: '-0.02em', trackingLabel: '-2%' },
  { name: 'Display xs', size: 24, rem: '1.5rem', lineHeight: 32, lhRem: '2rem', tracking: '-0.02em', trackingLabel: '-2%' },
  { name: 'Text xl', size: 20, rem: '1.25rem', lineHeight: 30, lhRem: '1.875rem', tracking: '0em', trackingLabel: '0%' },
  { name: 'Text lg', size: 18, rem: '1.125rem', lineHeight: 28, lhRem: '1.75rem', tracking: '0em', trackingLabel: '0%' },
  { name: 'Text md', size: 16, rem: '1rem', lineHeight: 24, lhRem: '1.5rem', tracking: '0em', trackingLabel: '0%' },
  { name: 'Text sm', size: 14, rem: '0.875rem', lineHeight: 20, lhRem: '1.25rem', tracking: '0em', trackingLabel: '0%' },
  { name: 'Text xs', size: 12, rem: '0.75rem', lineHeight: 18, lhRem: '1.125rem', tracking: '0em', trackingLabel: '0%' }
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

const GRID_SPECS = [
  {
    name: 'Desktop',
    viewport: '1440px reference · 1180px max shell',
    columns: 12,
    gutter: '24px',
    margin: '24px–48px',
    notes: '12-column responsive grid for bento studios, multi-column documentation, and wide dashboards.'
  },
  {
    name: 'Tablet',
    viewport: '768px – 1024px',
    columns: 8,
    gutter: '20px',
    margin: '24px',
    notes: 'Collapsible sidebar transitions to a swipeable drawer while 2-up cards stack comfortably.'
  },
  {
    name: 'Mobile (iOS)',
    viewport: '390px reference · Safe-area aware',
    columns: 4,
    gutter: '16px',
    margin: '16px',
    notes: 'iOS guide columns with thumb-reach comfort zones on bottom action bars and controls.'
  }
];

export type FoundationPageId = 'colors' | 'typography' | 'spacing-radius-grids';

export interface FoundationsBodyProps {
  page: FoundationPageId;
  onNotify: (msg: string) => void;
}

export function FoundationsBody({ page, onNotify }: FoundationsBodyProps) {
  const [typeWeight, setTypeWeight] = useState<number>(600);
  const [srgTab, setSrgTab] = useState<'spacing' | 'radius' | 'grids'>('spacing');
  const [innerRadius, setInnerRadius] = useState<number>(12);
  const [padSize, setPadSize] = useState<number>(16);
  const [squircle, setSquircle] = useState<boolean>(false);

  const copyValue = async (val: string, label?: string) => {
    await navigator.clipboard.writeText(val);
    onNotify(`Copied ${label ?? val}`);
  };

  if (page === 'colors') {
    return (
      <motion.main key="colors" className="shell fd-page" initial="hidden" animate="visible" exit="exit">
        <motion.section className="comp-header" variants={PAGE_BACKDROP}>
          <div className="comp-header-left">
            <span className="comp-breadcrumb">Foundations / Colors</span>
            <h1 className="comp-title">Colors</h1>
          </div>
          <FigmaLibraryButton href={FIGMA_COLORS_URL} />
        </motion.section>

        <motion.section className="fd-card" variants={PAGE_CONTAINER}>
          <div className="fd-card-head">
            <div>
              <span className="fd-eyebrow">01 · Naming &amp; Architecture</span>
              <h2>Token Grammar</h2>
            </div>
            <span className="fd-pill">Synced to Figma Variables</span>
          </div>

          <div className="fd-anatomy-bar">
            <span className="fd-token-chip">Role</span>
            <span className="fd-sep">/</span>
            <span className="fd-token-chip">Prominence or Tone</span>
            <span className="fd-sep">-</span>
            <span className="fd-token-chip">Modifier</span>
            <span className="fd-anatomy-example">e.g. bg/brand-subtle-hover</span>
          </div>

          <div className="fd-pipeline">
            <div className="fd-pipe-step">
              <span className="fd-eyebrow">01 · _Primitives</span>
              <h3>Raw Hue Ramps (50–950)</h3>
              <p>Neutrals, Brand, Semantic, and extended scales. Hidden from component binding so UI never uses raw hex directly.</p>
            </div>
            <div className="fd-pipe-step">
              <span className="fd-eyebrow">02 · Theme</span>
              <h3>Mode-Aware Aliases</h3>
              <p>Light and Dark semantic tokens (<code>bg/*</code>, <code>text/*</code>, <code>icon/*</code>, <code>border/*</code>) remap the whole system in one edit.</p>
            </div>
            <div className="fd-pipe-step">
              <span className="fd-eyebrow">03 · Components</span>
              <h3>Exclusive Consumption</h3>
              <p>Buttons, Inputs, Badges, Tooltips, and docs consume Theme tokens exclusively with zero per-component color overrides.</p>
            </div>
          </div>
        </motion.section>

        <motion.section className="fd-stack" variants={PAGE_CONTAINER}>
          {SEMANTIC_GROUPS.map((group) => (
            <div key={group.title} className="fd-card">
              <div className="fd-card-head">
                <div>
                  <span className="fd-eyebrow">02 · Semantic Tokens</span>
                  <h2>{group.title}</h2>
                </div>
                <span className="fd-muted">Click any row to copy CSS variable</span>
              </div>

              <div className="fd-swatch-grid">
                {group.tokens.map((t) => {
                  const cssVar = `var(--${t.name.replace('/', '-')})`;
                  return (
                    <button
                      key={t.name}
                      type="button"
                      className="fd-swatch-card"
                      onClick={() => copyValue(cssVar, t.name)}
                    >
                      <div className="fd-swatch-pair" aria-hidden="true">
                        <span style={{ background: t.light }} title={`Light ${t.light}`} />
                        <span style={{ background: t.dark }} title={`Dark ${t.dark}`} />
                      </div>
                      <div className="fd-swatch-info">
                        <strong>{t.name}</strong>
                        <span className="fd-swatch-hex">L {t.light} · D {t.dark}</span>
                        <span className="fd-swatch-note">{t.note}</span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </motion.section>

        <motion.section className="fd-card" variants={PAGE_CONTAINER}>
          <div className="fd-card-head">
            <div>
              <span className="fd-eyebrow">03 · Color Primitives</span>
              <h2>Neutral Ramp</h2>
            </div>
            <span className="fd-muted">50 – 950 including 75 &amp; 150 Light elevation steps</span>
          </div>
          <div className="fd-ramp">
            {NEUTRAL_RAMP.map((stop) => (
              <button
                key={stop.step}
                type="button"
                className="fd-ramp-chip"
                onClick={() => copyValue(stop.hex, `gray/${stop.step}`)}
              >
                <span className="fd-ramp-color" style={{ background: stop.hex }} aria-hidden="true" />
                <strong>{stop.step}</strong>
                <span>{stop.hex}</span>
              </button>
            ))}
          </div>
        </motion.section>
      </motion.main>
    );
  }

  if (page === 'typography') {
    return (
      <motion.main key="typography" className="shell fd-page" initial="hidden" animate="visible" exit="exit">
        <motion.section className="comp-header" variants={PAGE_BACKDROP}>
          <div className="comp-header-left">
            <span className="comp-breadcrumb">Foundations / Typography</span>
            <h1 className="comp-title">Typography</h1>
          </div>
          <FigmaLibraryButton href={FIGMA_TYPO_URL} />
        </motion.section>

        <motion.section className="fd-card fd-type-specimen" variants={PAGE_CONTAINER}>
          <div className="fd-specimen-left">
            <span className="fd-eyebrow">Satoshi · Primary Sans</span>
            <div className="fd-specimen-hero" style={{ fontWeight: typeWeight }}>Ag</div>
            <div className="fd-specimen-chars">
              <p>ABCDEFGHIJKLMNOPQRSTUVWXYZ</p>
              <p>abcdefghijklmnopqrstuvwxyz</p>
              <p>0123456789 !@#$%^&amp;*()</p>
            </div>
          </div>

          <div className="fd-weights-stack">
            {TYPE_WEIGHTS.map((w) => (
              <button
                key={w.value}
                type="button"
                className={`fd-weight-row${typeWeight === w.value ? ' is-active' : ''}`}
                onClick={() => setTypeWeight(w.value)}
              >
                <span className="fd-weight-aa" style={{ fontWeight: w.value }}>Aa</span>
                <span className="fd-weight-meta">
                  <strong>{w.label}</strong>
                  <small>Font weight: {w.value}</small>
                </span>
              </button>
            ))}
          </div>
        </motion.section>

        <motion.section className="fd-card" variants={PAGE_CONTAINER}>
          <div className="fd-card-head">
            <div>
              <span className="fd-eyebrow">02 · Type Scale Matrix</span>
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
              const cssSnippet = `font-size: ${tier.size}px; line-height: ${tier.lineHeight}px; font-weight: ${typeWeight}; letter-spacing: ${tier.tracking};`;
              return (
                <button
                  key={tier.name}
                  type="button"
                  className="fd-type-row"
                  onClick={() => copyValue(cssSnippet, tier.name)}
                >
                  <div className="fd-type-meta">
                    <strong>{tier.name}</strong>
                    <span>
                      {tier.size}px / {tier.rem} · LH {tier.lineHeight}px / {tier.lhRem} · LS {tier.trackingLabel}
                    </span>
                  </div>
                  <div
                    className="fd-type-sample"
                    style={{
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
      </motion.main>
    );
  }

  // spacing-radius-grids
  const outerRadius = innerRadius + padSize;
  const cornerStyle = squircle ? 'squircle' : 'round';

  return (
    <motion.main key="spacing-radius-grids" className="shell fd-page" initial="hidden" animate="visible" exit="exit">
      <motion.section className="comp-header" variants={PAGE_BACKDROP}>
        <div className="comp-header-left">
          <span className="comp-breadcrumb">Foundations / Spacing, Radius &amp; Grids</span>
          <h1 className="comp-title">Spacing, Radius &amp; Grids</h1>
        </div>
        <FigmaLibraryButton href={FIGMA_SRG_URL} />
      </motion.section>

      <motion.div className="fd-subtab-bar" variants={PAGE_BACKDROP}>
        <SegmentedControl
          id="fd-srg-tabs"
          ariaLabel="Spacing, Radius & Grids sections"
          options={[
            { value: 'spacing', label: '01 · Spacing' },
            { value: 'radius', label: '02 · Radius' },
            { value: 'grids', label: '03 · Grid Layouts' }
          ]}
          value={srgTab}
          onChange={setSrgTab}
        />
      </motion.div>

      {srgTab === 'spacing' && (
        <motion.div className="fd-stack" variants={PAGE_CONTAINER}>
          <section className="fd-pipeline">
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
          </section>

          <section className="fd-spacing-grid">
            {SPACING_TOKENS.map((s) => (
              <button
                key={s.token}
                type="button"
                className="fd-spacing-card"
                onClick={() => copyValue(`${s.px}px`, s.token)}
              >
                <div className="fd-spacing-top">
                  <strong>{s.token}</strong>
                  <span>{s.px}px · {s.rem}</span>
                </div>
                <div className="fd-spacing-stage" aria-hidden="true">
                  <span className="fd-spacing-block" />
                  <span className="fd-spacing-gap" style={{ width: `${s.px}px` }}>
                    <span className="fd-spacing-measure">{s.px}</span>
                  </span>
                  <span className="fd-spacing-block" />
                </div>
                <p>{s.usage}</p>
              </button>
            ))}
          </section>
        </motion.div>
      )}

      {srgTab === 'radius' && (
        <motion.div className="fd-stack" variants={PAGE_CONTAINER}>
          <section className="fd-card fd-concentric-card">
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
          </section>

          <section className="fd-radius-grid">
            {RADIUS_STEPS.map((step) => (
              <button
                key={step.token}
                type="button"
                className="fd-radius-tile"
                onClick={() =>
                  copyValue(step.value >= 9999 ? '9999px' : `${step.value}px`, step.token)
                }
              >
                <span
                  className="fd-radius-swatch"
                  style={
                    {
                      borderRadius: step.value >= 9999 ? '9999px' : `${Math.min(step.value, 28)}px`,
                      cornerShape: cornerStyle
                    } as React.CSSProperties
                  }
                  aria-hidden="true"
                />
                <strong>{step.token}</strong>
                <span>{step.value >= 9999 ? 'Full / Pill' : `${step.value}px`}</span>
              </button>
            ))}
          </section>
        </motion.div>
      )}

      {srgTab === 'grids' && (
        <motion.section className="fd-stack" variants={PAGE_CONTAINER}>
          {GRID_SPECS.map((g) => (
            <div key={g.name} className="fd-card">
              <div className="fd-card-head">
                <div>
                  <span className="fd-eyebrow">{g.viewport}</span>
                  <h2>{g.name}</h2>
                </div>
                <div className="fd-grid-meta">
                  <span>{g.columns} cols</span>
                  <span>Gutter {g.gutter}</span>
                  <span>Margin {g.margin}</span>
                </div>
              </div>

              <div
                className="fd-grid-blueprint"
                style={{ gridTemplateColumns: `repeat(${g.columns}, minmax(0, 1fr))` }}
                aria-hidden="true"
              >
                {Array.from({ length: g.columns }).map((_, idx) => (
                  <span key={idx} className="fd-grid-col" />
                ))}
              </div>
              <p className="fd-grid-note">{g.notes}</p>
            </div>
          ))}
        </motion.section>
      )}
    </motion.main>
  );
}

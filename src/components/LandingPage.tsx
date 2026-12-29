import { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { ViButton, type ButtonStyle } from '../../packages/react/ViButton';
import { createViLayerVariants } from '../../packages/motion';
import { SegmentedControl } from './SegmentedControl';
import { ComponentFooter } from './ComponentFooter';
import type { SiteSection } from './SiteHeader';
import type { DocPage } from './ComponentHeader';
import { DARK_MONO_SOCIAL_BRANDS, scopeSvgIds } from '../icons/data/collections';
import type { IconItem, OtherIconAsset, StrokeWidthOption } from '../icons/types/icon';

const FIGMA_SYSTEM_URL =
  'https://www.figma.com/design/bvsUSCCHjHugSou93igOWZ/TC-%7C--Design-System?node-id=0-1';
const GITHUB_URL = 'https://github.com/rhaegal79/vi-design-system';

const HERO_BACKDROP = createViLayerVariants('backdrop', { y: 4 });
const HERO_CONTAINER = createViLayerVariants('container', { y: 10 });
const HERO_CONTENT = createViLayerVariants('content', { y: 6 });

const BUTTON_STYLES: { value: ButtonStyle; label: string }[] = [
  { value: 'primary', label: 'Primary' },
  { value: 'secondary', label: 'Secondary' },
  { value: 'outline', label: 'Outline' },
  { value: 'ghost', label: 'Ghost' },
  { value: 'destructive', label: 'Destructive' }
];

const RADIUS_QUICK = [0, 8, 16, 9999] as const;
const STROKE_OPTIONS: { value: string; label: string }[] = [
  { value: '1', label: '1px' },
  { value: '1.5', label: '1.5px' },
  { value: '2', label: '2px' }
];

const FEATURED_UI_SLUGS = [
  'home-01',
  'search-lg',
  'mail-01',
  'calendar',
  'settings-01',
  'fingerprint-01',
  'globe-01',
  'send-01',
  'heart',
  'code-square-01',
  'bell-01',
  'sparkles'
];

const FEATURED_SOCIAL_SLUGS = [
  'openai',
  'claude',
  'gemini',
  'grok',
  'copilot',
  'cursor',
  'figma',
  'notion',
  'deepseek',
  'mistral',
  'perplexity',
  'linear'
];

const PRODUCT_PILLARS: {
  id: SiteSection;
  eyebrow: string;
  title: string;
  description: string;
  cta: string;
}[] = [
  {
    id: 'developers',
    eyebrow: 'Engineering',
    title: 'Vi for Developers',
    description:
      'Copy production-ready React, Vue 3, Angular, Tailwind, HTML/CSS, and Framer snippets directly from every interactive studio.',
    cta: 'Explore stack support'
  },
  {
    id: 'vibe-coders',
    eyebrow: 'AI Workflows',
    title: 'Vi for Vibe Coders',
    description:
      'Hand Cursor, Claude, or Gemini our strict monochrome token, radius, and motion ruleset so generated interfaces ship right the first time.',
    cta: 'Copy AI prompt'
  },
  {
    id: 'designers',
    eyebrow: 'Figma Library',
    title: 'Vi for Designers',
    description:
      'Tokenized Light & Dark variables, Satoshi typography scale, iOS grid guides, nested radius docs, and 2,719 custom vector components.',
    cta: 'View design workflow'
  },
  {
    id: 'icons',
    eyebrow: 'Vector Assets',
    title: 'Vi Icon Pack',
    description:
      '1,495 live-stroke & masked-fill UI icons across 21 categories plus 1,224 file type, social, AI, app, payment, flag, and cursor variants.',
    cta: 'Open Icon Explorer'
  }
];

const COMPONENT_STUDIOS: { id: DocPage; label: string; meta: string }[] = [
  { id: 'badges', label: 'Badges', meta: '5 styles · 6 tones' },
  { id: 'buttons', label: 'Buttons', meta: '5 styles · 4 sizes' },
  { id: 'button-groups', label: 'Button Groups', meta: 'Segmented & split' },
  { id: 'inputs', label: 'Inputs', meta: 'Prefix, state & hint' },
  { id: 'checkboxes', label: 'Checkboxes & Radios', meta: 'Cards & controls' },
  { id: 'toggles', label: 'Toggles', meta: 'Smooth pill switches' },
  { id: 'dropdowns', label: 'Dropdowns', meta: 'Select & menus' },
  { id: 'breadcrumbs', label: 'Breadcrumbs', meta: 'Path & separators' },
  { id: 'progress-sliders', label: 'Progress & Sliders', meta: 'Linear & ranges' },
  { id: 'tags-chips', label: 'Tags & Chips', meta: 'Dismissible & filter' },
  { id: 'tooltips', label: 'Tooltips', meta: 'Compact & rich' },
  { id: 'avatars', label: 'Avatars', meta: 'Status & actions' },
  { id: 'scroll-fields', label: 'Scroll Fields', meta: 'Custom scrollbars' },
  { id: 'snackbars-toasts', label: 'Snackbars & Toasts', meta: 'Feedback & actions' }
];

export interface LandingPageProps {
  onNavigate: (section: SiteSection) => void;
  onOpenComponent: (page: DocPage) => void;
  onOpenFreeAccess: () => void;
}

export function LandingPage({
  onNavigate,
  onOpenComponent,
  onOpenFreeAccess
}: LandingPageProps) {
  const [btnStyle, setBtnStyle] = useState<ButtonStyle>('primary');
  const [btnRadius, setBtnRadius] = useState<number>(9999);
  const [btnSquircle, setBtnSquircle] = useState(false);

  const [iconTab, setIconTab] = useState<'ui' | 'social'>('ui');
  const [strokeWidth, setStrokeWidth] = useState<StrokeWidthOption>(1.5);
  const [uiIcons, setUiIcons] = useState<IconItem[]>([]);
  const [socialIcons, setSocialIcons] = useState<OtherIconAsset[]>([]);

  useEffect(() => {
    let alive = true;
    import('../icons/data/icons.json').then((mod) => {
      if (!alive) return;
      const all = mod.default as IconItem[];
      const picked: IconItem[] = [];
      for (const slug of FEATURED_UI_SLUGS) {
        const hit = all.find((x) => x.name === slug);
        if (hit) picked.push(hit);
      }
      if (picked.length < 12) {
        for (const item of all) {
          if (picked.length >= 12) break;
          if (!picked.some((p) => p.id === item.id)) picked.push(item);
        }
      }
      setUiIcons(picked);
    });
    import('../icons/data/social-ai.json').then((mod) => {
      if (!alive) return;
      const all = mod.default as OtherIconAsset[];
      const picked = FEATURED_SOCIAL_SLUGS.map((slug) =>
        all.find((x) => x.slug === slug)
      ).filter((x): x is OtherIconAsset => Boolean(x));
      setSocialIcons(picked);
    });
    return () => {
      alive = false;
    };
  }, []);

  const scopedSocial = useMemo(
    () =>
      socialIcons.map((asset) => ({
        asset,
        svg: scopeSvgIds(asset.variants.Brand || '', `landing_${asset.slug}`),
        isMonoDark: DARK_MONO_SOCIAL_BRANDS.has(asset.slug)
      })),
    [socialIcons]
  );

  const previewRadiusStyle = useMemo(
    () =>
      ({
        '--vi-radius-default': btnRadius >= 9999 ? '9999px' : `${btnRadius}px`,
        '--vi-corner-shape': btnSquircle ? 'squircle' : 'round'
      }) as React.CSSProperties,
    [btnRadius, btnSquircle]
  );

  return (
    <motion.main className="shell landing-page" initial="hidden" animate="visible" exit="exit">
      {/* 1. Hero */}
      <motion.section className="landing-hero" variants={HERO_BACKDROP}>
        <span className="landing-eyebrow">
          <span className="landing-eyebrow-dot" aria-hidden="true" />
          Vi Design System · Figma + Code
        </span>
        <h1 className="landing-title">
          One monochrome system.
          <br />
          Components, icons, and code in sync.
        </h1>
        <p className="landing-subtitle">
          Explore 14 interactive component studios, export to 6 frameworks, and pull 2,719
          precision-drawn icons straight into Figma or your codebase.
        </p>

        <div className="landing-hero-actions">
          <button
            type="button"
            className="btn-figma-arrow hero-figma-btn"
            onClick={() => onNavigate('components')}
          >
            <span className="btn-figma-fill" aria-hidden="true" />
            <span className="btn-figma-label">Explore Components</span>
            <span className="btn-figma-circle" aria-hidden="true">
              <svg
                width="14"
                height="14"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M5 12h14m-7-7 7 7-7 7" />
              </svg>
            </span>
          </button>

          <button
            type="button"
            className="site-cta-secondary landing-hero-btn"
            onClick={() => onNavigate('icons')}
          >
            Browse 2,719 Icons
          </button>

          <button
            type="button"
            className="landing-ghost-cta"
            onClick={onOpenFreeAccess}
          >
            Jump in
          </button>
        </div>

        <div className="landing-spec-rail" aria-label="System overview">
          <span>14 Component Studios</span>
          <span>6 Code Formats</span>
          <span>1,495 UI Icons</span>
          <span>1,224 Brand &amp; Asset Variants</span>
          <span>Open Access</span>
        </div>
      </motion.section>

      {/* 2. Interactive Live Preview Bento */}
      <motion.section
        className="landing-preview-grid"
        variants={HERO_CONTAINER}
        aria-label="Interactive system previews"
      >
        {/* Left: Live Component Preview */}
        <article className="landing-panel">
          <div className="landing-panel-head">
            <div>
              <span className="landing-panel-meta">Component Studio</span>
              <h2 className="landing-panel-title">Live corner &amp; style physics</h2>
            </div>
            <button
              type="button"
              className="landing-link-btn"
              onClick={() => onOpenComponent('buttons')}
            >
              Open studio →
            </button>
          </div>

          <div className="landing-stage" style={previewRadiusStyle}>
            <ViButton
              variant={btnStyle}
              size="lg"
              leadingIcon={
                <svg
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <circle cx="12" cy="12" r="8" />
                </svg>
              }
            >
              Get started
            </ViButton>
          </div>

          <div className="landing-panel-controls">
            <SegmentedControl
              id="landing-btn-style"
              ariaLabel="Preview button style"
              className="landing-seg"
              options={BUTTON_STYLES}
              value={btnStyle}
              onChange={(v) => setBtnStyle(v as ButtonStyle)}
            />
            <div className="landing-mini-row">
              <div className="landing-pill-group" role="group" aria-label="Corner radius">
                {RADIUS_QUICK.map((r) => (
                  <button
                    key={r}
                    type="button"
                    className={`landing-mini-pill${btnRadius === r ? ' is-active' : ''}`}
                    onClick={() => setBtnRadius(r)}
                  >
                    {r >= 9999 ? 'Pill' : `${r}px`}
                  </button>
                ))}
              </div>
              <button
                type="button"
                className={`landing-mini-pill${btnSquircle ? ' is-active' : ''}`}
                onClick={() => setBtnSquircle((s) => !s)}
                aria-pressed={btnSquircle}
              >
                Squircle
              </button>
            </div>
          </div>
        </article>

        {/* Right: Live Icon Explorer Preview */}
        <article className="landing-panel">
          <div className="landing-panel-head">
            <div>
              <span className="landing-panel-meta">Vi Icon Pack</span>
              <h2 className="landing-panel-title">Precision vector library</h2>
            </div>
            <button
              type="button"
              className="landing-link-btn"
              onClick={() => onNavigate('icons')}
            >
              Browse all →
            </button>
          </div>

          <div className="landing-icon-stage">
            {iconTab === 'ui' ? (
              <div className="landing-icon-grid">
                {uiIcons.map((icon) => (
                  <button
                    key={icon.id}
                    type="button"
                    className="landing-icon-cell"
                    onClick={() => onNavigate('icons')}
                    title={icon.label}
                    aria-label={icon.label}
                  >
                    <svg
                      width="22"
                      height="22"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth={strokeWidth}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden="true"
                      dangerouslySetInnerHTML={{ __html: icon.svgInner }}
                    />
                  </button>
                ))}
              </div>
            ) : (
              <div className="landing-icon-grid">
                {scopedSocial.map(({ asset, svg, isMonoDark }) => (
                  <button
                    key={asset.id}
                    type="button"
                    className={`landing-icon-cell landing-social-cell${
                      isMonoDark ? ' is-mono-dark' : ''
                    }`}
                    onClick={() => onNavigate('icons')}
                    title={asset.label}
                    aria-label={asset.label}
                    dangerouslySetInnerHTML={{ __html: svg }}
                  />
                ))}
              </div>
            )}
          </div>

          <div className="landing-panel-controls landing-icon-controls">
            <SegmentedControl
              id="landing-icon-tab"
              ariaLabel="Preview icon set"
              className="landing-seg-compact"
              options={[
                { value: 'ui', label: 'UI Icons (1,495)' },
                { value: 'social', label: 'Social & AI (52)' }
              ]}
              value={iconTab}
              onChange={(v) => setIconTab(v as 'ui' | 'social')}
            />
            {iconTab === 'ui' ? (
              <SegmentedControl
                id="landing-icon-stroke"
                ariaLabel="Stroke width"
                className="landing-seg-compact"
                options={STROKE_OPTIONS}
                value={String(strokeWidth)}
                onChange={(v) => setStrokeWidth(Number(v) as StrokeWidthOption)}
              />
            ) : (
              <span className="landing-icon-note">Official Brand &amp; Mono marks</span>
            )}
          </div>
        </article>
      </motion.section>

      {/* 3. Product Pillars */}
      <motion.section className="landing-section landing-reveal" variants={HERO_CONTENT}>
        <div className="landing-section-head">
          <span className="landing-panel-meta">Ecosystem</span>
          <h2 className="landing-section-title">Built for how you actually ship</h2>
        </div>

        <div className="landing-pillars-grid">
          {PRODUCT_PILLARS.map((item) => (
            <button
              key={item.id}
              type="button"
              className="landing-pillar-card"
              onClick={() => onNavigate(item.id)}
            >
              <span className="landing-panel-meta">{item.eyebrow}</span>
              <h3>{item.title}</h3>
              <p>{item.description}</p>
              <span className="landing-pillar-cta">{item.cta} →</span>
            </button>
          ))}
        </div>
      </motion.section>

      {/* 4. All 13 Component Studios */}
      <section className="landing-section landing-reveal">
        <div className="landing-section-head">
          <span className="landing-panel-meta">14 Interactive Studios</span>
          <h2 className="landing-section-title">Jump directly to any component</h2>
        </div>

        <div className="landing-studios-grid">
          {COMPONENT_STUDIOS.map((studio) => (
            <button
              key={studio.id}
              type="button"
              className="landing-studio-chip"
              onClick={() => onOpenComponent(studio.id)}
            >
              <span className="landing-studio-name">{studio.label}</span>
              <span className="landing-studio-meta">{studio.meta}</span>
            </button>
          ))}
        </div>
      </section>

      {/* 5. System Principles */}
      <section className="landing-section landing-reveal">
        <div className="landing-principles-grid">
          <div className="landing-principle-card">
            <span className="landing-panel-meta">Geometry</span>
            <h3>Outer = Inner + Padding</h3>
            <p>
              Consistent nested radii across cards, docks, modals, and buttons with optional
              squircle corner smoothing on every surface.
            </p>
          </div>
          <div className="landing-principle-card">
            <span className="landing-panel-meta">Motion</span>
            <h3>220ms Enter / 140ms Exit</h3>
            <p>
              Fast asymmetrical transitions staggered from backdrop to container to content so
              interactions stay crisp and calm.
            </p>
          </div>
          <div className="landing-principle-card">
            <span className="landing-panel-meta">Parity</span>
            <h3>1:1 Figma &amp; Plugin Sync</h3>
            <p>
              Variables, iconography, and component anatomy match our bundled Figma plugin — pull
              1,495 UI icons and 1,224 assets in one click.
            </p>
          </div>
        </div>
      </section>

      {/* 6. Closing CTA */}
      <section className="landing-cta-banner landing-reveal">
        <div>
          <h2 className="landing-cta-title">Ready to build with Vi Design?</h2>
          <p className="landing-cta-desc">
            Free open access to every component studio, icon collection, and Figma library link.
          </p>
        </div>
        <div className="landing-cta-actions">
          <button type="button" className="site-cta-primary" onClick={onOpenFreeAccess}>
            Jump in
          </button>
          <a
            href={FIGMA_SYSTEM_URL}
            target="_blank"
            rel="noreferrer"
            className="site-cta-secondary"
          >
            Open Figma Library
          </a>
          <a
            href={GITHUB_URL}
            target="_blank"
            rel="noreferrer"
            className="landing-ghost-cta"
          >
            View on GitHub
          </a>
        </div>
      </section>

      <ComponentFooter figmaUrl={FIGMA_SYSTEM_URL} githubUrl={GITHUB_URL} />
    </motion.main>
  );
}

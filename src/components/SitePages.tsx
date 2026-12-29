import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { createViLayerVariants } from '../../packages/motion';
import type { SiteSection } from './SiteHeader';

const PAGE_BACKDROP = createViLayerVariants('backdrop', { y: 4 });
const PAGE_CONTAINER = createViLayerVariants('container', { y: 8 });
const ACCESS_BACKDROP = createViLayerVariants('backdrop');
const ACCESS_CONTAINER = createViLayerVariants('container', { y: 10, scale: 0.98 });
const ACCESS_CONTENT = createViLayerVariants('content', { y: 6 });

const FIGMA_SYSTEM_URL =
  'https://www.figma.com/design/bvsUSCCHjHugSou93igOWZ/TC-%7C--Design-System?node-id=0-1';
const GITHUB_DS_URL = 'https://github.com/rhaegal79/vi-design-system';
const GITHUB_ICONS_URL = 'https://github.com/rhaegal79/vi-icons';
const PORTFOLIO_URL = 'https://itsarsham.com';

const VIBE_PROMPT = `Use the Vi Design System conventions:
- Typography: Satoshi only (no Inter/Roboto fallback styling).
- Surfaces: Pure monochrome palette (#0A0A0A / #111111 / #1F1F1F dark, #F5F5F7 / #FFFFFF / #E6E6EA light).
- Corners: Enforce Outer Radius = Inner Radius + Padding across nested containers (0..48/full scale with optional squircle smoothing).
- Motion: 220ms enter, 140ms exit, cubic-bezier(0.2, 0.8, 0.2, 1), staggered backdrop (0ms) -> container (40ms) -> content (80ms).
- Icons: Use Vi Icons on a 24x24 optical grid with live 1.0-2.0px stroke and SVG <mask> cutouts for filled variants.`;

interface SitePageViewProps {
  section: Exclude<SiteSection, 'home' | 'components' | 'icons'>;
  onNavigate: (section: SiteSection) => void;
  onOpenFreeAccess: () => void;
  onNotify: (msg: string) => void;
}

export function SitePageView({
  section,
  onNavigate,
  onOpenFreeAccess,
  onNotify
}: SitePageViewProps) {
  const [copiedPrompt, setCopiedPrompt] = useState(false);

  const copyPrompt = async () => {
    await navigator.clipboard.writeText(VIBE_PROMPT);
    setCopiedPrompt(true);
    onNotify('Copied AI design prompt');
    window.setTimeout(() => setCopiedPrompt(false), 1800);
  };

  if (section === 'developers') {
    return (
      <motion.main className="shell site-view" initial="hidden" animate="visible" exit="exit">
        <motion.section className="site-hero" variants={PAGE_BACKDROP}>
          <span className="comp-breadcrumb">Products / Vi for Developers</span>
          <h1 className="site-hero-title">Clean, token-bound UI primitives for every stack.</h1>
          <p className="site-hero-desc">
            Inspect live states, drag corner radius and size handles, and copy production-ready React, Vue 3, Angular, Tailwind, HTML/CSS, and Framer code directly.
          </p>
          <div className="site-hero-actions">
            <button type="button" className="site-cta-primary" onClick={() => onNavigate('components')}>
              Browse components
            </button>
            <button type="button" className="site-cta-secondary" onClick={() => onNavigate('icons')}>
              Explore 1,495+ icons
            </button>
          </div>
        </motion.section>

        <motion.section className="site-bento-grid" variants={PAGE_CONTAINER}>
          <div className="site-card">
            <h3>13 Component Studios</h3>
            <p>Buttons, Groups, Inputs, Checkboxes, Toggles, Dropdowns, Breadcrumbs, Progress &amp; Sliders, Tags &amp; Chips, Tooltips, Avatars, Scroll Fields, and Snackbars &amp; Toasts.</p>
          </div>
          <div className="site-card">
            <h3>6 Export Targets</h3>
            <p>Every interactive tweak updates React JSX, Vue 3 SFC, Angular, Tailwind, vanilla HTML/CSS, and Framer snippets in real time.</p>
          </div>
          <div className="site-card">
            <h3>2,719 Vector Assets</h3>
            <p>1,495 live-stroke UI icons across 21 categories plus 1,224 file type, social, AI, app, payment, flag, and cursor variants.</p>
          </div>
        </motion.section>
      </motion.main>
    );
  }

  if (section === 'vibe-coders') {
    return (
      <motion.main className="shell site-view" initial="hidden" animate="visible" exit="exit">
        <motion.section className="site-hero" variants={PAGE_BACKDROP}>
          <span className="comp-breadcrumb">Products / Vi for Vibe Coders</span>
          <h1 className="site-hero-title">Ship consistent UI with AI on the first prompt.</h1>
          <p className="site-hero-desc">
            Paste the Vi token ruleset into Cursor, Claude, or Gemini so generated interfaces stay crisp, monochrome, accessible, and aligned to the exact radius and motion contracts.
          </p>
          <div className="site-hero-actions">
            <button type="button" className="site-cta-primary" onClick={copyPrompt}>
              {copiedPrompt ? 'Copied prompt' : 'Copy system prompt'}
            </button>
            <button type="button" className="site-cta-secondary" onClick={() => onNavigate('components')}>
              Open live studio
            </button>
          </div>
        </motion.section>

        <motion.section className="site-card site-prompt-card" variants={PAGE_CONTAINER}>
          <div className="site-card-head">
            <h3>Vi Design System Ruleset</h3>
            <button type="button" className="site-inline-btn" onClick={copyPrompt}>
              {copiedPrompt ? 'Copied' : 'Copy'}
            </button>
          </div>
          <pre className="site-code-block"><code>{VIBE_PROMPT}</code></pre>
        </motion.section>
      </motion.main>
    );
  }

  if (section === 'designers') {
    return (
      <motion.main className="shell site-view" initial="hidden" animate="visible" exit="exit">
        <motion.section className="site-hero" variants={PAGE_BACKDROP}>
          <span className="comp-breadcrumb">Products / Vi for Designers</span>
          <h1 className="site-hero-title">Built in Figma first. Synced 1:1 with code.</h1>
          <p className="site-hero-desc">
            Tokenized Light and Dark variables, Satoshi typography hierarchy, iOS grid and touchpoint guides, spacing and squircle radius documentation, and 2,700+ custom vector components.
          </p>
          <div className="site-hero-actions">
            <a href={FIGMA_SYSTEM_URL} target="_blank" rel="noreferrer" className="site-cta-primary">
              Open Figma Library
            </a>
            <button type="button" className="site-cta-secondary" onClick={() => onNavigate('icons')}>
              Inspect icon pack
            </button>
          </div>
        </motion.section>

        <motion.section className="site-bento-grid" variants={PAGE_CONTAINER}>
          <div className="site-card">
            <h3>Nested Radius Math</h3>
            <p>Full scale from 0 to 48 and pill (`full`), enforcing Outer = Inner + Padding with optional squircle corner smoothing.</p>
          </div>
          <div className="site-card">
            <h3>Monochrome Variable Tokens</h3>
            <p>Distinct surface tiers (`primary`, `secondary`, `tertiary`) engineered for clean contrast in both light and dark modes.</p>
          </div>
          <div className="site-card">
            <h3>Complete Vector Library</h3>
            <p>1,495 UI icons plus master sets for File Types, Social &amp; AI, App Icons, Payments, 232 Country Flags, and Cursors.</p>
          </div>
        </motion.section>
      </motion.main>
    );
  }

  if (section === 'features') {
    const featureCards = [
      {
        meta: 'Interaction',
        title: 'Direct-Manipulation Handles',
        desc: 'Drag live corner radius, size, and icon slot handles directly on every studio stage to inspect exact geometry before exporting.'
      },
      {
        meta: 'Geometry',
        title: 'Nested Radius & Squircles',
        desc: 'Full 0..48 and pill scale enforcing Outer = Inner + Padding across nested containers, with optional squircle corner smoothing.'
      },
      {
        meta: 'Engineering',
        title: '6-Framework Live Export',
        desc: 'Every interactive tweak updates React JSX, Vue 3 SFC, Angular, Tailwind, HTML/CSS, and Framer snippets in real time.'
      },
      {
        meta: 'Iconography',
        title: '2,719 Precision Vector Assets',
        desc: '1,495 live-stroke UI icons across 21 categories plus 1,224 file type, social, AI, app, payment, flag, and cursor variants.'
      },
      {
        meta: 'Motion',
        title: '220ms / 140ms Staggered Motion',
        desc: 'Asymmetrical enter and exit curves staggered across backdrop (0ms), container (40ms), and content (80ms) layers.'
      },
      {
        meta: 'Figma Parity',
        title: '1-Click Figma Plugin Sync',
        desc: 'Pull the full icon library and design token bindings directly into Figma Desktop without leaving your canvas.'
      }
    ];

    return (
      <motion.main className="shell site-view" initial="hidden" animate="visible" exit="exit">
        <motion.section className="site-hero" variants={PAGE_BACKDROP}>
          <span className="comp-breadcrumb">Features</span>
          <h1 className="site-hero-title">Built for speed, precision, and zero drift.</h1>
          <p className="site-hero-desc">
            Every interaction, radius rule, icon mask, and motion curve stays unified across Figma, interactive sandboxes, and production code.
          </p>
          <div className="site-hero-actions">
            <button type="button" className="site-cta-primary" onClick={() => onNavigate('components')}>
              Open Design System
            </button>
            <button type="button" className="site-cta-secondary" onClick={() => onNavigate('icons')}>
              Explore Vi Icon Pack
            </button>
          </div>
        </motion.section>

        <motion.section className="site-bento-grid" variants={PAGE_CONTAINER}>
          {featureCards.map((item) => (
            <div key={item.title} className="site-card">
              <span className="site-card-meta">{item.meta}</span>
              <h3>{item.title}</h3>
              <p>{item.desc}</p>
            </div>
          ))}
        </motion.section>
      </motion.main>
    );
  }

  if (section === 'docs') {
    const faqs = [
      {
        q: 'Can I use Vi Icons and components in commercial projects?',
        a: 'Yes. The icon pack and component code snippets are free to use across personal, client, and commercial products.'
      },
      {
        q: 'How are the icons and component studio connected?',
        a: 'Both live inside one unified workspace now. Switch directly between Design System and Products → Vi Icon Pack from the floating navigation bar.'
      },
      {
        q: 'What frameworks are supported?',
        a: 'Every component studio generates ready-to-copy React, Vue 3, Angular, Tailwind, HTML/CSS, and Framer code.'
      },
      {
        q: 'Why do filled icons look crisp on light and dark themes?',
        a: 'Instead of overlapping solid strokes, container icons use SVG <mask> cutouts and automatic dark-mode contrast tuning for monochrome marks.'
      }
    ];

    return (
      <motion.main className="shell site-view" initial="hidden" animate="visible" exit="exit">
        <motion.section className="site-hero" variants={PAGE_BACKDROP}>
          <span className="comp-breadcrumb">Docs</span>
          <h1 className="site-hero-title">System architecture &amp; quick answers.</h1>
          <p className="site-hero-desc">
            Practical rules for geometry, radius harmony, motion timing, and scalable icon authoring — plus common setup questions.
          </p>
          <div className="site-hero-actions">
            <a href={FIGMA_SYSTEM_URL} target="_blank" rel="noreferrer" className="site-cta-primary">
              Open Figma Library
            </a>
            <a href={GITHUB_DS_URL} target="_blank" rel="noreferrer" className="site-cta-secondary">
              View on GitHub
            </a>
          </div>
        </motion.section>

        <motion.section className="site-bento-grid" variants={PAGE_CONTAINER} style={{ marginBottom: 40 }}>
          <div className="site-card">
            <span className="site-card-meta">Geometry</span>
            <h3>Outer = Inner + Padding</h3>
            <p>Matching nested border radii removes awkward corner pinching on cards, docks, modals, and buttons across every breakpoint.</p>
          </div>
          <div className="site-card">
            <span className="site-card-meta">Iconography</span>
            <h3>Live Stroke &amp; Mask Cutouts</h3>
            <p>Stroke icons scale cleanly from 1.0px to 2.0px, while filled states render solid silhouettes with SVG mask cutouts so inner details stay razor-sharp.</p>
          </div>
          <div className="site-card">
            <span className="site-card-meta">Motion</span>
            <h3>220ms Enter / 140ms Exit</h3>
            <p>Fast asymmetrical timing with a 40ms backdrop → container → content stagger gives overlays crisp responsiveness without visual drag.</p>
          </div>
        </motion.section>

        <motion.section className="site-faq-list" variants={PAGE_CONTAINER}>
          {faqs.map((item) => (
            <details key={item.q} className="site-faq-item">
              <summary>{item.q}</summary>
              <p>{item.a}</p>
            </details>
          ))}
        </motion.section>
      </motion.main>
    );
  }

  // contact
  const copyEmail = async () => {
    await navigator.clipboard.writeText('hello@itsarsham.com');
    onNotify('Copied hello@itsarsham.com');
  };

  return (
    <motion.main className="shell site-view" initial="hidden" animate="visible" exit="exit">
      <motion.section className="site-hero" variants={PAGE_BACKDROP}>
        <span className="comp-breadcrumb">Contact</span>
        <h1 className="site-hero-title">Work together or follow updates.</h1>
        <p className="site-hero-desc">
          Reach out for custom design systems, product collaborations, or feedback on Vi Design System and Vi Icons.
        </p>
      </motion.section>

      <motion.section className="site-bento-grid" variants={PAGE_CONTAINER}>
        <a href={PORTFOLIO_URL} target="_blank" rel="noreferrer" className="site-card site-link-card">
          <h3>itsarsham.com</h3>
          <p>Portfolio, case studies, and direct contact channels.</p>
        </a>
        <a href={GITHUB_DS_URL} target="_blank" rel="noreferrer" className="site-card site-link-card">
          <h3>Vi Design System on GitHub</h3>
          <p>Browse component packages, motion presets, and tokens.</p>
        </a>
        <a href={GITHUB_ICONS_URL} target="_blank" rel="noreferrer" className="site-card site-link-card">
          <h3>Vi Icons on GitHub</h3>
          <p>All 1,495 UI icons, 6 collection datasets, and the web explorer.</p>
        </a>
      </motion.section>

      <motion.section className="site-card site-prompt-card" variants={PAGE_CONTAINER} style={{ marginTop: 14 }}>
        <div className="site-card-head">
          <div>
            <span className="site-card-meta">Direct Collaboration</span>
            <h3 style={{ marginTop: 4 }}>hello@itsarsham.com</h3>
          </div>
          <button type="button" className="site-inline-btn" onClick={copyEmail}>
            Copy email
          </button>
        </div>
        <p>Available for bespoke Figma token pipelines, icon family expansions, and product design system consulting.</p>
      </motion.section>
    </motion.main>
  );
}

interface FreeAccessModalProps {
  open: boolean;
  onClose: () => void;
  onNavigate: (section: SiteSection) => void;
  user?: { name: string; email: string } | null;
  onAuthSuccess?: (user: { name: string; email: string }) => void;
  onSignOut?: () => void;
}

export function FreeAccessModal({
  open,
  onClose,
  onNavigate,
  user,
  onAuthSuccess,
  onSignOut
}: FreeAccessModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const openRef = useRef(open);
  openRef.current = open;

  const [mode, setMode] = useState<'signin' | 'signup'>('signin');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPw, setShowPw] = useState(false);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      dialog.showModal();
    }
  }, [open]);

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const cleanEmail = email.trim();
    if (!cleanEmail || !password) return;
    const derivedName =
      mode === 'signup' && name.trim()
        ? name.trim()
        : cleanEmail.split('@')[0] || 'Maker';
    onAuthSuccess?.({ name: derivedName, email: cleanEmail });
    setPassword('');
    setShowPw(false);
    onClose();
  };

  const handleProvider = (provider: 'GitHub' | 'Google') => {
    onAuthSuccess?.({
      name: `${provider} Guest`,
      email: `guest@${provider.toLowerCase()}.local`
    });
    onClose();
  };

  return (
    <dialog
      ref={dialogRef}
      className="access-dialog access-dialog-animated"
      aria-labelledby="access-dialog-title"
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
    >
      <AnimatePresence
        onExitComplete={() => {
          if (!openRef.current && dialogRef.current?.open) {
            dialogRef.current.close();
          }
        }}
      >
        {open && (
          <div key="access-modal-layers" className="access-modal-viewport">
            <motion.div
              className="access-modal-backdrop"
              aria-hidden="true"
              onClick={onClose}
              variants={ACCESS_BACKDROP}
              initial="hidden"
              animate="visible"
              exit="exit"
            />
            <motion.div
              className="access-dialog-card"
              variants={ACCESS_CONTAINER}
              initial="hidden"
              animate="visible"
              exit="exit"
            >
              <motion.div
                className="access-dialog-inner"
                variants={ACCESS_CONTENT}
                initial="hidden"
                animate="visible"
                exit="exit"
              >
                <div className="access-dialog-head">
                  <div>
                    <span className="comp-breadcrumb">
                      {user ? 'Vi Pass · Active' : 'Vi Pass · Open Access'}
                    </span>
                    <h2 id="access-dialog-title">
                      {user
                        ? `Welcome back, ${user.name.split(/\s+/)[0]}`
                        : mode === 'signin'
                          ? 'Sign in to Vi'
                          : 'Create your Vi pass'}
                    </h2>
                  </div>
                  <button
                    type="button"
                    className="access-close-btn"
                    onClick={onClose}
                    aria-label="Close modal"
                  >
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round">
                      <path d="M18 6 6 18M6 6l12 12" />
                    </svg>
                  </button>
                </div>

                {user ? (
                  <>
                    <div className="auth-pass-card">
                      <div className="auth-pass-identity">
                        <span className="auth-pass-avatar" aria-hidden="true">
                          {user.name.trim().charAt(0).toUpperCase() || 'V'}
                        </span>
                        <div>
                          <strong>{user.name}</strong>
                          <small>{user.email}</small>
                        </div>
                      </div>
                      <button
                        type="button"
                        className="site-inline-btn"
                        onClick={() => {
                          onSignOut?.();
                          onClose();
                        }}
                      >
                        Sign out
                      </button>
                    </div>

                    <div className="access-dialog-links">
                      <a href={FIGMA_SYSTEM_URL} target="_blank" rel="noreferrer" className="access-link-row">
                        <span>
                          <strong>Figma Design System</strong>
                          <small>Variables, grids, squircles &amp; all component masters</small>
                        </span>
                        <span aria-hidden="true">↗</span>
                      </a>
                      <button
                        type="button"
                        className="access-link-row"
                        onClick={() => {
                          onNavigate('components');
                          onClose();
                        }}
                      >
                        <span>
                          <strong>Interactive Component Studios</strong>
                          <small>13 live component sandboxes with 6 code targets</small>
                        </span>
                        <span aria-hidden="true">→</span>
                      </button>
                      <button
                        type="button"
                        className="access-link-row"
                        onClick={() => {
                          onNavigate('icons');
                          onClose();
                        }}
                      >
                        <span>
                          <strong>Vi Icon Pack</strong>
                          <small>1,495 UI icons + File Types, Apps, Flags, Payments &amp; Cursors</small>
                        </span>
                        <span aria-hidden="true">→</span>
                      </button>
                    </div>
                  </>
                ) : (
                  <>
                    <div className="auth-mode-tabs" role="tablist" aria-label="Authentication mode">
                      <button
                        type="button"
                        role="tab"
                        aria-selected={mode === 'signin'}
                        className={`auth-mode-tab${mode === 'signin' ? ' is-active' : ''}`}
                        onClick={() => setMode('signin')}
                      >
                        Sign in
                      </button>
                      <button
                        type="button"
                        role="tab"
                        aria-selected={mode === 'signup'}
                        className={`auth-mode-tab${mode === 'signup' ? ' is-active' : ''}`}
                        onClick={() => setMode('signup')}
                      >
                        Create account
                      </button>
                    </div>

                    <form className="auth-form" onSubmit={handleSubmit}>
                      {mode === 'signup' && (
                        <div className="auth-field">
                          <label htmlFor="vi-auth-name">Name</label>
                          <input
                            id="vi-auth-name"
                            name="fullname"
                            type="text"
                            autoComplete="name"
                            enterKeyHint="next"
                            placeholder="Your name"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            className="auth-input"
                            required
                          />
                        </div>
                      )}

                      <div className="auth-field">
                        <label htmlFor="vi-auth-email">Email</label>
                        <input
                          id="vi-auth-email"
                          name="email"
                          type="email"
                          autoComplete="username"
                          spellCheck={false}
                          enterKeyHint="next"
                          placeholder="you@domain.com"
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          className="auth-input"
                          required
                        />
                      </div>

                      <div className="auth-field">
                        <div className="auth-label-row">
                          <label htmlFor="vi-auth-password">Password</label>
                          {mode === 'signin' && (
                            <span className="auth-hint">Forgot password?</span>
                          )}
                        </div>
                        <div className="auth-pw-wrap">
                          <input
                            id="vi-auth-password"
                            name="password"
                            type={showPw ? 'text' : 'password'}
                            autoComplete={mode === 'signin' ? 'current-password' : 'new-password'}
                            enterKeyHint="done"
                            placeholder={mode === 'signin' ? 'Enter your password' : 'Create a strong password'}
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            className="auth-input auth-pw-input"
                            required
                          />
                          <button
                            type="button"
                            className="auth-pw-toggle"
                            aria-pressed={showPw}
                            aria-label={showPw ? 'Hide password' : 'Show password'}
                            onClick={() => setShowPw((v) => !v)}
                          >
                            {showPw ? 'Hide' : 'Show'}
                          </button>
                        </div>
                      </div>

                      <button type="submit" className="auth-submit-btn">
                        {mode === 'signin' ? 'Sign in' : 'Create account'}
                      </button>
                    </form>

                    <div className="auth-divider" aria-hidden="true">
                      <span>or continue with</span>
                    </div>

                    <div className="auth-oauth-row">
                      <button
                        type="button"
                        className="auth-oauth-btn"
                        onClick={() => handleProvider('GitHub')}
                      >
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                          <path d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0 1 12 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0 0 22 12.017C22 6.484 17.522 2 12 2Z" />
                        </svg>
                        <span>GitHub</span>
                      </button>
                      <button
                        type="button"
                        className="auth-oauth-btn"
                        onClick={() => handleProvider('Google')}
                      >
                        <svg width="15" height="15" viewBox="0 0 24 24" aria-hidden="true">
                          <path fill="currentColor" d="M21.35 11.1h-9.17v2.73h6.51c-.33 3.81-3.5 5.44-6.5 5.44C8.36 19.27 5 16.25 5 12c0-4.1 3.2-7.27 7.2-7.27 3.09 0 4.9 1.97 4.9 1.97L19 4.72S16.56 2 12.1 2C6.42 2 2.03 6.8 2.03 12c0 5.05 4.13 10 10.22 10 5.35 0 9.25-3.67 9.25-9.09 0-1.15-.15-1.81-.15-1.81Z" />
                        </svg>
                        <span>Google</span>
                      </button>
                    </div>

                    <div className="auth-quick-row">
                      <a href={FIGMA_SYSTEM_URL} target="_blank" rel="noreferrer">
                        Figma Library ↗
                      </a>
                      <button
                        type="button"
                        onClick={() => {
                          onNavigate('components');
                          onClose();
                        }}
                      >
                        Design System →
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          onNavigate('icons');
                          onClose();
                        }}
                      >
                        Icon Pack →
                      </button>
                    </div>
                  </>
                )}
              </motion.div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </dialog>
  );
}

import { useEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'framer-motion';
import {
  ViButton,
  ViIconButton,
  type ButtonSize,
  type ButtonStyle
} from '../packages/react/ViButton';
import {
  VI_DURATION_ENTER,
  VI_DURATION_EXIT,
  VI_EASE,
  VI_ENTER,
  VI_STAGGER,
  createViLayerVariants
} from '../packages/motion';
import { SegmentedControl } from './components/SegmentedControl';
import { type DocPage } from './components/ComponentHeader';
import { DesignSystemSidebar, getDocPageMeta } from './components/DesignSystemSidebar';
import { FoundationsBody } from './components/FoundationsBody';
import { BadgesBody } from './components/BadgesBody';
import { SiteHeader, type SiteSection } from './components/SiteHeader';
import { LandingPage } from './components/LandingPage';
import { FreeAccessModal, SitePageView } from './components/SitePages';
import { IconsWorkspace } from './icons/components/IconsWorkspace';
import { ComponentFooter } from './components/ComponentFooter';
import { ButtonGroupsBody } from './components/ButtonGroupsBody';
import { InputsBody } from './components/InputsBody';
import { SelectionBody } from './components/SelectionBody';
import { TogglesBody } from './components/TogglesBody';
import { DropdownsBody } from './components/DropdownsBody';
import { BreadcrumbsBody } from './components/BreadcrumbsBody';
import { ProgressSlidersBody } from './components/ProgressSlidersBody';
import { TagsChipsBody } from './components/TagsChipsBody';
import { TooltipsBody } from './components/TooltipsBody';
import { AvatarsBody } from './components/AvatarsBody';
import { ScrollFieldsBody } from './components/ScrollFieldsBody';
import { SnackbarsToastsBody } from './components/SnackbarsToastsBody';
import { TablesBody } from './components/TablesBody';
import {
  HandleCyclePill,
  HandleTogglePill,
  RADIUS_STEPS,
  RadiusControl,
  RadiusHandleIcon,
  SizeHandleContent,
  applySquircleToSnippet,
  cycleValue,
  radiusStageStyle,
  CodeScrollView
} from './components/docShared';
import { buildFrameworkSnippet, type FrameworkTab } from './lib/snippets';
import {
  applyViTheme,
  computeGlowColor,
  getGlowOpacity,
  resolveThemeDescriptor,
  type ViThemeState
} from './lib/brandTheme';

const FIGMA_BUTTONS_URL =
  'https://www.figma.com/design/bvsUSCCHjHugSou93igOWZ/TC-%7C--Design-System?node-id=159-358';
const GITHUB_URL = 'https://github.com/rhaegal79/vi-design-system';

const STYLES: { value: ButtonStyle; label: string }[] = [
  { value: 'primary', label: 'Primary' },
  { value: 'secondary', label: 'Secondary' },
  { value: 'outline', label: 'Outline' },
  { value: 'ghost', label: 'Ghost' },
  { value: 'destructive', label: 'Destructive' }
];

const SIZES: ButtonSize[] = ['sm', 'md', 'lg', 'xl'];

const FRAMEWORKS: { value: FrameworkTab; label: string }[] = [
  { value: 'react', label: 'React' },
  { value: 'vue', label: 'Vue 3' },
  { value: 'angular', label: 'Angular' },
  { value: 'vanilla', label: 'HTML / CSS' },
  { value: 'tailwind', label: 'Tailwind' },
  { value: 'framer', label: 'Framer' }
];

// Staggered 3-layer motion presets: backdrop (0ms) -> container (+40ms) -> content (+80ms)
const PAGE_BACKDROP_VARIANTS = createViLayerVariants('backdrop', { y: 4 });
const PAGE_CONTAINER_VARIANTS = createViLayerVariants('container', { y: 8 });
const PAGE_CONTENT_VARIANTS = createViLayerVariants('content', { y: 6 });

const HANDLE_BACKDROP_VARIANTS = createViLayerVariants('backdrop', { scale: 0.985 });
const HANDLE_CONTAINER_VARIANTS = createViLayerVariants('container', { scale: 0.84 });
const HANDLE_CONTENT_VARIANTS = createViLayerVariants('content', { y: 5, scale: 0.95 });

const TOAST_BACKDROP_VARIANTS = createViLayerVariants('backdrop', { scale: 0.95 });
const TOAST_CONTAINER_VARIANTS = createViLayerVariants('container', { y: 12, scale: 0.96 });
const TOAST_CONTENT_VARIANTS = createViLayerVariants('content', { y: 4 });

const CircleIcon = ({ size = 16 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <circle cx="12" cy="12" r="8" />
  </svg>
);

const DOC_PAGES = new Set<string>([
  'colors',
  'typography',
  'spacing-radius-grids',
  'foundation-icons',
  'badges',
  'buttons',
  'button-groups',
  'inputs',
  'checkboxes',
  'toggles',
  'dropdowns',
  'breadcrumbs',
  'progress-sliders',
  'tags-chips',
  'tooltips',
  'avatars',
  'scroll-fields',
  'snackbars-toasts',
  'tables'
]);

const SITE_SECTIONS = new Set<string>([
  'home',
  'icons',
  'developers',
  'vibe-coders',
  'designers',
  'features',
  'docs',
  'contact'
]);

const LEGACY_SECTION_MAP: Record<string, SiteSection> = {
  'design-system': 'components',
  plans: 'features',
  guides: 'docs',
  help: 'docs',
  connect: 'contact'
};

function parseRouteHash(): { section: SiteSection; docPage: DocPage } {
  const hash = window.location.hash.replace(/^#/, '');
  if (hash in LEGACY_SECTION_MAP) {
    return { section: LEGACY_SECTION_MAP[hash], docPage: 'buttons' };
  }
  if (SITE_SECTIONS.has(hash)) {
    return { section: hash as SiteSection, docPage: 'buttons' };
  }
  if (DOC_PAGES.has(hash)) {
    return { section: 'components', docPage: hash as DocPage };
  }
  return { section: 'home', docPage: 'buttons' };
}

export default function App() {
  const initialRoute = parseRouteHash();
  const [section, setSection] = useState<SiteSection>(initialRoute.section);
  const [docPage, setDocPage] = useState<DocPage>(initialRoute.docPage);
  const [freeAccessOpen, setFreeAccessOpen] = useState(false);
  const [user, setUser] = useState<{ name: string; email: string } | null>(null);
  const [theme, setTheme] = useState<'dark' | 'light'>('dark');
  const [viTheme, setViTheme] = useState<ViThemeState>({ presetId: 'vi-mono', customHex: null });
  const [themeGlow, setThemeGlow] = useState<{
    active: boolean;
    morph: boolean;
    color: string;
    peak: number;
  }>({
    active: false,
    morph: false,
    color: '#d4d4d8',
    peak: 0.14
  });
  const hasMountedThemeRef = useRef(false);
  const prevThemeRef = useRef<'dark' | 'light'>(theme);
  const prevViThemeKeyRef = useRef(`${viTheme.presetId}:${viTheme.customHex ?? ''}`);
  const transitionTimerRef = useRef<number | null>(null);
  const glowTimerRef = useRef<number | null>(null);
  const glowCooldownRef = useRef<number | null>(null);
  const glowVisibleRef = useRef(false);
  const [radius, setRadius] = useState<number>(8);
  const [squircle, setSquircle] = useState(false);

  const [variant, setVariant] = useState<ButtonStyle>('primary');
  const [size, setSize] = useState<ButtonSize>('md');
  const [iconOnly, setIconOnly] = useState(false);
  const [leadingIcon, setLeadingIcon] = useState(true);
  const [trailingIcon, setTrailingIcon] = useState(false);
  const [loading, setLoading] = useState(false);
  const [disabled, setDisabled] = useState(false);
  const [fwTab, setFwTab] = useState<FrameworkTab>('react');
  const [toast, setToast] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [showHandles, setShowHandles] = useState(false);
  const copyTimer = useRef<number | null>(null);

  const dragOrigin = useRef<{ x: number; y: number; startIdx: number } | null>(null);

  useEffect(() => {
    const onHash = () => {
      const next = parseRouteHash();
      setSection(next.section);
      if (next.section === 'components') {
        setDocPage(next.docPage);
      }
    };
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  const handleSelectSection = (next: SiteSection) => {
    setSection(next);
    const targetHash =
      next === 'home' ? '#home' : next === 'components' ? `#${docPage}` : `#${next}`;
    window.history.replaceState(null, '', targetHash);
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const handlePageChange = (next: DocPage) => {
    if (section === 'components' && next === docPage) return;
    setSection('components');
    setDocPage(next);
    window.history.replaceState(null, '', `#${next}`);
  };

  useEffect(() => {
    const root = document.documentElement;
    const nextKey = `${viTheme.presetId}:${viTheme.customHex ?? ''}`;
    if (hasMountedThemeRef.current) {
      const modeChanged = prevThemeRef.current !== theme;
      const paletteChanged = prevViThemeKeyRef.current !== nextKey;
      prevThemeRef.current = theme;
      prevViThemeKeyRef.current = nextKey;

      if (modeChanged) {
        // Light ↔ Dark switches stay instant and completely flash-free
        root.classList.remove('is-theme-transitioning');
        if (transitionTimerRef.current) window.clearTimeout(transitionTimerRef.current);
        if (glowTimerRef.current) window.clearTimeout(glowTimerRef.current);
        if (glowCooldownRef.current) window.clearTimeout(glowCooldownRef.current);
        glowVisibleRef.current = false;
        setThemeGlow((curr) => (curr.active || curr.morph ? { ...curr, active: false, morph: false } : curr));
      } else if (paletteChanged) {
        root.classList.add('is-theme-transitioning');
        if (transitionTimerRef.current) window.clearTimeout(transitionTimerRef.current);
        transitionTimerRef.current = window.setTimeout(() => {
          root.classList.remove('is-theme-transitioning');
        }, 320);

        const resolved = resolveThemeDescriptor(viTheme);
        const color = computeGlowColor(resolved.brandHex, theme);
        const peak = getGlowOpacity(resolved.brandHex, theme);
        const morph = glowVisibleRef.current;

        glowVisibleRef.current = true;
        setThemeGlow({ active: true, morph, color, peak });

        if (glowTimerRef.current) window.clearTimeout(glowTimerRef.current);
        if (glowCooldownRef.current) window.clearTimeout(glowCooldownRef.current);

        glowTimerRef.current = window.setTimeout(() => {
          setThemeGlow((curr) => ({ ...curr, active: false, morph: true }));
        }, 950);

        glowCooldownRef.current = window.setTimeout(() => {
          glowVisibleRef.current = false;
        }, 2550);
      }
    } else {
      hasMountedThemeRef.current = true;
      prevThemeRef.current = theme;
      prevViThemeKeyRef.current = nextKey;
    }

    root.setAttribute('data-theme', theme);
    applyViTheme(viTheme, theme);
    const meta = document.querySelector('meta[name="color-scheme"]');
    if (meta) meta.setAttribute('content', theme);
  }, [theme, viTheme]);

  useEffect(
    () => () => {
      if (transitionTimerRef.current) window.clearTimeout(transitionTimerRef.current);
      if (glowTimerRef.current) window.clearTimeout(glowTimerRef.current);
      if (glowCooldownRef.current) window.clearTimeout(glowCooldownRef.current);
    },
    []
  );

  const code = useMemo(
    () =>
      applySquircleToSnippet(
        buildFrameworkSnippet(fwTab, {
          variant,
          size,
          label: 'Button',
          iconOnly,
          leadingIcon,
          trailingIcon,
          loading,
          disabled,
          radius
        }),
        fwTab,
        squircle
      ),
    [fwTab, variant, size, iconOnly, leadingIcon, trailingIcon, loading, disabled, radius, squircle]
  );

  const notify = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast((curr) => (curr === msg ? null : curr)), 1600);
  };

  const copyCode = async () => {
    await navigator.clipboard.writeText(code);
    setCopied(true);
    if (copyTimer.current) window.clearTimeout(copyTimer.current);
    copyTimer.current = window.setTimeout(() => setCopied(false), 2200);
    notify(`Copied ${FRAMEWORKS.find((f) => f.value === fwTab)?.label} code`);
  };

  // Direct-manipulation handle: drag horizontally/vertically to step button size smoothly
  const onSizeHandleDown = (e: React.PointerEvent<HTMLButtonElement>) => {
    e.preventDefault();
    e.currentTarget.setPointerCapture(e.pointerId);
    const startIdx = SIZES.indexOf(size);
    dragOrigin.current = { x: e.clientX, y: e.clientY, startIdx };
  };

  const onSizeHandleMove = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (!dragOrigin.current) return;
    const delta = (e.clientX - dragOrigin.current.x) + (e.clientY - dragOrigin.current.y) * 0.5;
    const step = Math.round(delta / 24);
    const nextIdx = Math.max(0, Math.min(SIZES.length - 1, dragOrigin.current.startIdx + step));
    const nextSize = SIZES[nextIdx];
    if (nextSize !== size) setSize(nextSize);
  };

  const onSizeHandleUp = () => {
    dragOrigin.current = null;
  };

  // Direct-manipulation handle: drag diagonally inward/outward to step corner radius smoothly
  const onRadiusHandleDown = (e: React.PointerEvent<HTMLButtonElement>) => {
    e.preventDefault();
    e.currentTarget.setPointerCapture(e.pointerId);
    const startIdx = RADIUS_STEPS.findIndex((r) => r.value === radius);
    dragOrigin.current = { x: e.clientX, y: e.clientY, startIdx: startIdx < 0 ? 4 : startIdx };
  };

  const onRadiusHandleMove = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (!dragOrigin.current) return;
    const delta = (e.clientX - dragOrigin.current.x) + (e.clientY - dragOrigin.current.y);
    const step = Math.round(delta / 16);
    const nextIdx = Math.max(0, Math.min(RADIUS_STEPS.length - 1, dragOrigin.current.startIdx + step));
    const nextR = RADIUS_STEPS[nextIdx];
    if (nextR.value !== radius) setRadius(nextR.value);
  };

  const onRadiusHandleUp = () => {
    dragOrigin.current = null;
  };

  // Swap icon side (leading <-> trailing)
  const swapIconSide = () => {
    if (iconOnly) return;
    if (leadingIcon && !trailingIcon) {
      setLeadingIcon(false);
      setTrailingIcon(true);
    } else if (!leadingIcon && trailingIcon) {
      setLeadingIcon(true);
      setTrailingIcon(false);
    } else {
      setLeadingIcon(true);
      setTrailingIcon(false);
    }
  };

  const iconSizePx = size === 'sm' ? 14 : size === 'md' ? 16 : 18;

  return (
    <MotionConfig reducedMotion="user" transition={VI_ENTER}>
      {/* 1. Unified Floating-Pill Site Header */}
      <SiteHeader
        section={section}
        onSelectSection={handleSelectSection}
        theme={theme}
        onToggleTheme={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
        onOpenFreeAccess={() => setFreeAccessOpen(true)}
        user={user}
      />

      {/* 2. Body */}
      <AnimatePresence mode="wait">
        {section === 'home' ? (
          <LandingPage
            key="home"
            onNavigate={handleSelectSection}
            onOpenComponent={handlePageChange}
            onOpenFreeAccess={() => setFreeAccessOpen(true)}
          />
        ) : section === 'icons' ? (
          <motion.div
            key="icons-workspace"
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0, transition: VI_ENTER }}
            exit={{ opacity: 0, y: -4, transition: { duration: VI_DURATION_EXIT, ease: VI_EASE } }}
          >
            <IconsWorkspace
              scheme={theme}
              onToggleTheme={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
              onNotify={notify}
            />
          </motion.div>
        ) : section !== 'components' ? (
          <SitePageView
            key={section}
            section={section}
            onNavigate={handleSelectSection}
            onOpenFreeAccess={() => setFreeAccessOpen(true)}
            onNotify={notify}
          />
        ) : (
          <div key="ds-workspace" className="ds-workspace">
            <DesignSystemSidebar page={docPage} onPageChange={handlePageChange} />
            <div className="ds-main">
              <AnimatePresence mode="wait">
                {docPage === 'colors' || docPage === 'typography' || docPage === 'spacing-radius-grids' ? (
                  <FoundationsBody
                    key={docPage}
                    page={docPage}
                    viTheme={viTheme}
                    onViThemeChange={setViTheme}
                    mode={theme}
                    onModeChange={setTheme}
                    onNotify={notify}
                  />
                ) : docPage === 'foundation-icons' ? (
                  <motion.div
                    key="foundation-icons"
                    className="ds-icons-embed"
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0, transition: VI_ENTER }}
                    exit={{ opacity: 0, y: -4, transition: { duration: VI_DURATION_EXIT, ease: VI_EASE } }}
                  >
                    <IconsWorkspace
                      scheme={theme}
                      onToggleTheme={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
                      onNotify={notify}
                    />
                  </motion.div>
                ) : docPage === 'badges' ? (
                  <BadgesBody key="badges" onNotify={notify} />
                ) : docPage === 'tables' ? (
                  <TablesBody key="tables" onNotify={notify} />
                ) : docPage === 'button-groups' ? (
                  <ButtonGroupsBody key="button-groups" onNotify={notify} />
                ) : docPage === 'inputs' ? (
                  <InputsBody key="inputs" onNotify={notify} />
                ) : docPage === 'checkboxes' ? (
                  <SelectionBody key="checkboxes" onNotify={notify} />
                ) : docPage === 'toggles' ? (
                  <TogglesBody key="toggles" onNotify={notify} />
                ) : docPage === 'dropdowns' ? (
                  <DropdownsBody key="dropdowns" onNotify={notify} />
                ) : docPage === 'breadcrumbs' ? (
                  <BreadcrumbsBody key="breadcrumbs" onNotify={notify} />
                ) : docPage === 'progress-sliders' ? (
                  <ProgressSlidersBody key="progress-sliders" onNotify={notify} />
                ) : docPage === 'tags-chips' ? (
                  <TagsChipsBody key="tags-chips" onNotify={notify} />
                ) : docPage === 'tooltips' ? (
                  <TooltipsBody key="tooltips" onNotify={notify} />
                ) : docPage === 'avatars' ? (
                  <AvatarsBody key="avatars" onNotify={notify} />
                ) : docPage === 'scroll-fields' ? (
                  <ScrollFieldsBody key="scroll-fields" onNotify={notify} />
                ) : docPage === 'snackbars-toasts' ? (
                  <SnackbarsToastsBody key="snackbars-toasts" onNotify={notify} />
                ) : (
                  <motion.main
                    key="buttons"
                    className="shell"
                    initial="hidden"
            animate="visible"
            exit="exit"
          >
            {/* Layer 1 (0ms): Header Shell */}
            <motion.section className="comp-header" variants={PAGE_BACKDROP_VARIANTS}>
              <div className="comp-header-left">
                <span className="comp-breadcrumb">Components / Button</span>
                <h1 className="comp-title">Button</h1>
              </div>
              <a
                href={FIGMA_BUTTONS_URL}
                target="_blank"
                rel="noreferrer"
                className="btn-figma-arrow hero-figma-btn"
              >
                <span className="btn-figma-fill" aria-hidden="true" />
                <span className="btn-figma-label">Open Figma Library</span>
                <span className="btn-figma-circle" aria-hidden="true">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M5 12h14m-7-7 7 7-7 7" />
                  </svg>
                </span>
              </a>
            </motion.section>

            {/* 2-Column Bento Studio: Layer 2 (+40ms) Containers -> Layer 3 (+80ms) Content */}
            <section className="studio-bento" aria-label="Interactive button workbench">
              {/* Left Column Container (+40ms) */}
              <motion.div className="sandbox-col" variants={PAGE_CONTAINER_VARIANTS}>
                <div
                  className="sandbox-stage"
                  data-squircle={squircle ? 'true' : undefined}
                  style={radiusStageStyle(radius, squircle, 48)}
                >
                  <motion.div className="manip-frame" variants={PAGE_CONTENT_VARIANTS}>
                    {/* Layer 1 (0ms): Dashed Manipulation Backdrop Ring */}
                    <AnimatePresence>
                      {showHandles && (
                        <motion.span
                          key="manip-ring"
                          aria-hidden="true"
                          className="manip-backdrop-ring"
                          variants={HANDLE_BACKDROP_VARIANTS}
                          initial="hidden"
                          animate="visible"
                          exit="exit"
                        />
                      )}
                    </AnimatePresence>

                    {/* Layer 2 (+40ms): Top-Left Radius Drag Handle */}
                    <AnimatePresence>
                      {showHandles && (
                        <motion.button
                          key="manip-radius"
                          type="button"
                          className="manip-radius-dot"
                          title="Drag diagonally to adjust corner radius"
                          aria-label="Drag to adjust corner radius"
                          variants={HANDLE_CONTAINER_VARIANTS}
                          initial="hidden"
                          animate="visible"
                          exit="exit"
                          onPointerDown={onRadiusHandleDown}
                          onPointerMove={onRadiusHandleMove}
                          onPointerUp={onRadiusHandleUp}
                          onPointerCancel={onRadiusHandleUp}
                        >
                          <RadiusHandleIcon radius={radius} squircle={squircle} />
                        </motion.button>
                      )}
                    </AnimatePresence>

                    {/* Layer 2 (+40ms): Left Icon Slot Toggle */}
                    <AnimatePresence>
                      {showHandles && !iconOnly && (
                        <motion.button
                          key="manip-left-slot"
                          type="button"
                          className={`manip-slot-btn manip-slot-left${leadingIcon ? ' active' : ''}`}
                          onClick={() => setLeadingIcon((v) => !v)}
                          title="Toggle leading icon"
                          aria-label="Toggle leading icon"
                          variants={HANDLE_CONTAINER_VARIANTS}
                          initial="hidden"
                          animate="visible"
                          exit="exit"
                        >
                          <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
                            {leadingIcon ? <path d="M5 12h14" /> : <path d="M12 5v14M5 12h14" />}
                          </svg>
                        </motion.button>
                      )}
                    </AnimatePresence>

                    {/* Live Button (220ms snappy ease-out layout morph) */}
                    <motion.div
                      layout
                      transition={VI_ENTER}
                      style={{ display: 'inline-flex', position: 'relative', zIndex: 1 }}
                    >
                      {iconOnly ? (
                        <ViIconButton
                          variant={variant}
                          size={size === 'xl' ? 'lg' : size}
                          loading={loading}
                          disabled={disabled}
                          aria-label="Button"
                          icon={<CircleIcon size={iconSizePx + 2} />}
                        />
                      ) : (
                        <ViButton
                          variant={variant}
                          size={size}
                          loading={loading}
                          disabled={disabled}
                          leadingIcon={leadingIcon ? <CircleIcon size={iconSizePx} /> : undefined}
                          trailingIcon={trailingIcon ? <CircleIcon size={iconSizePx} /> : undefined}
                        >
                          {loading ? 'Loading…' : 'Button'}
                        </ViButton>
                      )}
                    </motion.div>

                    {/* Layer 2 (+40ms): Right Icon Slot Toggle */}
                    <AnimatePresence>
                      {showHandles && !iconOnly && (
                        <motion.button
                          key="manip-right-slot"
                          type="button"
                          className={`manip-slot-btn manip-slot-right${trailingIcon ? ' active' : ''}`}
                          onClick={() => setTrailingIcon((v) => !v)}
                          title="Toggle trailing icon"
                          aria-label="Toggle trailing icon"
                          variants={HANDLE_CONTAINER_VARIANTS}
                          initial="hidden"
                          animate="visible"
                          exit="exit"
                        >
                          <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
                            {trailingIcon ? <path d="M5 12h14" /> : <path d="M12 5v14M5 12h14" />}
                          </svg>
                        </motion.button>
                      )}
                    </AnimatePresence>

                    {/* Layer 2 (+40ms): Right Edge Size Drag Handle */}
                    <AnimatePresence>
                      {showHandles && (
                        <motion.div
                          key="manip-size"
                          className="manip-size-bar-wrap"
                          variants={HANDLE_CONTAINER_VARIANTS}
                          initial="hidden"
                          animate="visible"
                          exit="exit"
                        >
                          <button
                            type="button"
                            className="manip-size-bar"
                            title="Drag horizontally to resize (sm, md, lg, xl)"
                            aria-label="Drag to resize button"
                            onPointerDown={onSizeHandleDown}
                            onPointerMove={onSizeHandleMove}
                            onPointerUp={onSizeHandleUp}
                            onPointerCancel={onSizeHandleUp}
                          >
                            <SizeHandleContent size={iconOnly && size === 'xl' ? 'lg' : size} />
                          </button>
                        </motion.div>
                      )}
                    </AnimatePresence>

                    {/* Layer 3 (+80ms): Top Style Cycle Handle */}
                    <AnimatePresence>
                      {showHandles && (
                        <div className="manip-top-bar-wrap">
                          <motion.div
                            key="manip-top"
                            className="manip-top-bar"
                            variants={HANDLE_CONTENT_VARIANTS}
                            initial="hidden"
                            animate="visible"
                            exit="exit"
                          >
                            <HandleCyclePill
                              prefix="Style"
                              label={STYLES.find((s) => s.value === variant)?.label ?? variant}
                              onClick={() => setVariant(cycleValue(STYLES.map((s) => s.value), variant))}
                            />
                          </motion.div>
                        </div>
                      )}
                    </AnimatePresence>

                    {/* Layer 3 (+80ms): Bottom Micro Action Strip Content (Matches Options 1:1) */}
                    <AnimatePresence>
                      {showHandles && (
                        <div className="manip-bottom-bar-wrap">
                          <motion.div
                            key="manip-bottom"
                            className="manip-bottom-bar"
                            variants={HANDLE_CONTENT_VARIANTS}
                            initial="hidden"
                            animate="visible"
                            exit="exit"
                          >
                            <HandleTogglePill
                              label="Icon only"
                              icon="icon"
                              active={iconOnly}
                              onClick={() => setIconOnly((v) => !v)}
                            />
                            {!iconOnly && (
                              <HandleTogglePill
                                label="Swap"
                                icon="axis"
                                onClick={swapIconSide}
                                title="Swap leading and trailing icon"
                              />
                            )}
                            <HandleTogglePill
                              label="Loading"
                              icon="loader"
                              active={loading}
                              onClick={() => setLoading((v) => !v)}
                            />
                            <HandleTogglePill
                              label="Disabled"
                              icon="ban"
                              active={disabled}
                              onClick={() => setDisabled((v) => !v)}
                            />
                          </motion.div>
                        </div>
                      )}
                    </AnimatePresence>
                  </motion.div>

                  <div className="sandbox-stage-foot">
                    <button
                      type="button"
                      aria-pressed={showHandles}
                      className={`handles-pill-btn${showHandles ? ' active' : ''}`}
                      onClick={() => setShowHandles((v) => !v)}
                    >
                      <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                        <path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" />
                      </svg>
                      <span>Handles</span>
                    </button>
                  </div>
                </div>

                <motion.div className="controls-box" variants={PAGE_CONTENT_VARIANTS}>
                  <div className="ctrl-row">
                    <span className="ctrl-label">Style</span>
                    <SegmentedControl
                      id="btn-style"
                      ariaLabel="Button style"
                      fill
                      className="style-tabs"
                      options={STYLES}
                      value={variant}
                      onChange={setVariant}
                    />
                  </div>

                  <div className="ctrl-row">
                    <span className="ctrl-label">Options</span>
                    <div className="modifier-grid">
                      <button type="button" className={`toggle-chip${iconOnly ? ' active' : ''}`} onClick={() => setIconOnly((v) => !v)}>
                        Icon Only
                      </button>
                      <button
                        type="button"
                        disabled={iconOnly}
                        className={`toggle-chip${!iconOnly && leadingIcon ? ' active' : ''}`}
                        onClick={() => setLeadingIcon((v) => !v)}
                      >
                        Leading
                      </button>
                      <button
                        type="button"
                        disabled={iconOnly}
                        className={`toggle-chip${!iconOnly && trailingIcon ? ' active' : ''}`}
                        onClick={() => setTrailingIcon((v) => !v)}
                      >
                        Trailing
                      </button>
                      <button type="button" className={`toggle-chip${loading ? ' active' : ''}`} onClick={() => setLoading((v) => !v)}>
                        Loading
                      </button>
                      <button type="button" className={`toggle-chip${disabled ? ' active' : ''}`} onClick={() => setDisabled((v) => !v)}>
                        Disabled
                      </button>
                    </div>
                  </div>

                  <div className="ctrl-row">
                    <span className="ctrl-label">Size</span>
                    <SegmentedControl
                      id="btn-size"
                      ariaLabel="Button size"
                      fill
                      options={SIZES.map((sz) => ({ value: sz, label: sz }))}
                      value={size}
                      onChange={setSize}
                    />
                  </div>

                  <RadiusControl
                    radius={radius}
                    onRadiusChange={setRadius}
                    squircle={squircle}
                    onSquircleChange={setSquircle}
                  />
                </motion.div>
              </motion.div>

              {/* Right Column Container (+40ms) -> Content (+80ms) */}
              <motion.div className="code-box" variants={PAGE_CONTAINER_VARIANTS}>
                <SegmentedControl
                  id="btn-framework"
                  role="tablist"
                  ariaLabel="Frontend framework"
                  fill
                  className="code-tabs"
                  options={FRAMEWORKS}
                  value={fwTab}
                  onChange={setFwTab}
                />

                <motion.div className="code-editor-shell" variants={PAGE_CONTENT_VARIANTS}>
                  <CodeScrollView code={code} />

                  <div className="code-editor-foot">
                    <motion.button
                      type="button"
                      className={`copy-anim-btn${copied ? ' is-copied' : ''}`}
                      onClick={copyCode}
                      whileTap={{ scale: 0.96, transition: { duration: VI_DURATION_ENTER, ease: VI_EASE } }}
                      transition={{ duration: VI_DURATION_EXIT, ease: VI_EASE }}
                    >
                      {/* Layer 1 (0ms): Radial Emerald Fill Backdrop Sweep */}
                      <span className="copy-green-fill" aria-hidden="true" />

                      {/* Invisible Sizer Locks Exact Width (Zero Size Jump) */}
                      <span className="copy-sizer" aria-hidden="true">
                        <span className="copy-icon-box" />
                        <span>Copy {FRAMEWORKS.find((f) => f.value === fwTab)?.label}</span>
                      </span>

                      {/* Layer 3 (+80ms on copied entrance, 140ms on exit): Content Morph */}
                      <AnimatePresence initial={false}>
                        {copied ? (
                          <motion.span
                            key="copied"
                            className="copy-anim-layer"
                            initial={{ opacity: 0, y: 8, filter: 'blur(3px)' }}
                            animate={{
                              opacity: 1,
                              y: 0,
                              filter: 'blur(0px)',
                              transition: {
                                duration: VI_DURATION_ENTER,
                                delay: VI_STAGGER.content,
                                ease: VI_EASE
                              }
                            }}
                            exit={{
                              opacity: 0,
                              y: -6,
                              filter: 'blur(2px)',
                              transition: { duration: VI_DURATION_EXIT, ease: VI_EASE }
                            }}
                          >
                            <motion.svg
                              width="15"
                              height="15"
                              viewBox="0 0 24 24"
                              fill="none"
                              stroke="currentColor"
                              strokeWidth="2.4"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              aria-hidden="true"
                              initial={{ scale: 0.7, rotate: -16 }}
                              animate={{
                                scale: 1,
                                rotate: 0,
                                transition: {
                                  duration: VI_DURATION_ENTER,
                                  delay: VI_STAGGER.content,
                                  ease: VI_EASE
                                }
                              }}
                              exit={{
                                scale: 0.7,
                                rotate: 16,
                                transition: { duration: VI_DURATION_EXIT, ease: VI_EASE }
                              }}
                            >
                              <motion.path
                                d="M5 13l4 4L19 7"
                                initial={{ pathLength: 0 }}
                                animate={{
                                  pathLength: 1,
                                  transition: {
                                    duration: VI_DURATION_ENTER,
                                    delay: VI_STAGGER.content,
                                    ease: VI_EASE
                                  }
                                }}
                              />
                            </motion.svg>
                            <span>Copied</span>
                          </motion.span>
                        ) : (
                          <motion.span
                            key="idle"
                            className="copy-anim-layer"
                            initial={{ opacity: 0, y: -8, filter: 'blur(3px)' }}
                            animate={{
                              opacity: 1,
                              y: 0,
                              filter: 'blur(0px)',
                              transition: { duration: VI_DURATION_ENTER, ease: VI_EASE }
                            }}
                            exit={{
                              opacity: 0,
                              y: 6,
                              filter: 'blur(2px)',
                              transition: { duration: VI_DURATION_EXIT, ease: VI_EASE }
                            }}
                          >
                            <svg
                              width="14"
                              height="14"
                              viewBox="0 0 24 24"
                              fill="none"
                              stroke="currentColor"
                              strokeWidth="1.9"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              aria-hidden="true"
                            >
                              <rect x="9" y="9" width="13" height="13" rx="2" />
                              <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
                            </svg>
                            <span>Copy {FRAMEWORKS.find((f) => f.value === fwTab)?.label}</span>
                          </motion.span>
                        )}
                      </AnimatePresence>
                    </motion.button>
                  </div>
                </motion.div>

                <a
                  href={GITHUB_URL}
                  target="_blank"
                  rel="noreferrer"
                  className="vi-btn vi-btn--secondary vi-btn--lg code-github-btn"
                >
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.403 5.403 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4" />
                    <path d="M9 18c-4.51 2-5-2-7-2" />
                  </svg>
                  <span>View on GitHub</span>
                </a>
              </motion.div>
            </section>

            {/* Real UI Context Showcase */}
            <section>
              <motion.div className="section-head" variants={PAGE_BACKDROP_VARIANTS}>
                <h2>In Real Interfaces</h2>
              </motion.div>

              <div className="real-ui-grid">
                {/* 1. Desktop — Release Dialog Hierarchy */}
                <motion.div className="real-ui-card" variants={PAGE_CONTAINER_VARIANTS}>
                  <motion.div className="real-ui-surface" variants={PAGE_CONTENT_VARIANTS}>
                    <div className="real-ui-top">
                      <h3>Publish release v2.4</h3>
                      <p>Push branch main to production edge nodes.</p>
                    </div>
                    <div className="real-ui-actions">
                      <ViButton variant="ghost" size="md">Cancel</ViButton>
                      <ViButton variant="secondary" size="md">Save draft</ViButton>
                      <ViButton variant="primary" size="md">Publish</ViButton>
                    </div>
                  </motion.div>
                  <div className="real-ui-caption">
                    <span>Desktop hierarchy</span>
                    <span>Ghost, Secondary, Primary</span>
                  </div>
                </motion.div>

                {/* 2. Mobile — Floating Toolbar & Loading (44px Apple HIG lg Tap Targets) */}
                <motion.div className="real-ui-card" variants={PAGE_CONTAINER_VARIANTS}>
                  <motion.div className="real-ui-surface real-ui-canvas" variants={PAGE_CONTENT_VARIANTS}>
                    <div className="real-ui-toolbar">
                      <ViIconButton
                        variant="ghost"
                        size="lg"
                        aria-label="Zoom out"
                        icon={
                          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
                            <path d="M5 12h14" />
                          </svg>
                        }
                      />
                      <ViIconButton
                        variant="ghost"
                        size="lg"
                        aria-label="Zoom in"
                        icon={
                          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
                            <path d="M12 5v14M5 12h14" />
                          </svg>
                        }
                      />
                      <span className="real-ui-sep" aria-hidden="true" />
                      <ViButton variant="secondary" size="lg">Preview</ViButton>
                      <ViButton variant="primary" size="lg" loading>Syncing</ViButton>
                    </div>
                  </motion.div>
                  <div className="real-ui-caption">
                    <span>Mobile toolbar</span>
                    <span>44px Apple HIG, Secondary, Loading</span>
                  </div>
                </motion.div>
              </div>
            </section>
          </motion.main>
                )}
              </AnimatePresence>
            </div>
          </div>
        )}
      </AnimatePresence>

      {/* 3. Footer */}
      <ComponentFooter
        figmaUrl={
          section === 'icons'
            ? 'https://www.figma.com/design/bvsUSCCHjHugSou93igOWZ/TC-%7C--Design-System?node-id=41-9'
            : getDocPageMeta(docPage).figmaUrl
        }
        githubUrl={
          section === 'icons'
            ? 'https://github.com/rhaegal79/vi-icons'
            : getDocPageMeta(docPage).item.githubUrl
        }
      />

      <FreeAccessModal
        open={freeAccessOpen}
        onClose={() => setFreeAccessOpen(false)}
        onNavigate={handleSelectSection}
        user={user}
        onAuthSuccess={(nextUser) => {
          setUser(nextUser);
          notify(`Welcome, ${nextUser.name.split(/\s+/)[0]}`);
        }}
        onSignOut={() => {
          setUser(null);
          notify('Signed out');
        }}
      />

      {/* Single Persistent GPU-Composited Ambient Bottom Glow */}
      <div
        className="vi-theme-bottom-glow"
        data-active={themeGlow.active ? 'true' : 'false'}
        data-morph={themeGlow.morph ? 'true' : 'false'}
        aria-hidden="true"
        style={
          {
            '--vi-glow-color': themeGlow.color,
            '--vi-glow-peak': themeGlow.peak
          } as CSSProperties
        }
      />

      {/* Staggered Toast Notification: Backdrop (0ms) -> Container (+40ms) -> Content (+80ms) */}
      <div className="toast-portal" aria-live="polite" aria-atomic="true">
        <AnimatePresence>
          {toast && (
            <motion.div key={toast} style={{ position: 'relative', display: 'inline-flex' }}>
              <motion.span
                aria-hidden="true"
                className="toast-backdrop"
                variants={TOAST_BACKDROP_VARIANTS}
                initial="hidden"
                animate="visible"
                exit="exit"
              />
              <motion.div
                className="toast"
                role="status"
                variants={TOAST_CONTAINER_VARIANTS}
                initial="hidden"
                animate="visible"
                exit="exit"
              >
                <motion.span
                  className="toast-content"
                  variants={TOAST_CONTENT_VARIANTS}
                  initial="hidden"
                  animate="visible"
                  exit="exit"
                >
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M20 6 9 17l-5-5" />
                  </svg>
                  <span>{toast}</span>
                </motion.span>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </MotionConfig>
  );
}

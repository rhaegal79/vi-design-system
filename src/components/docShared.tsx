import type { CSSProperties } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ViScrollArea } from '../../packages/scroll-fields';
import { ViSlider } from '../../packages/progress-sliders';
import { VI_DURATION_ENTER, VI_DURATION_EXIT, VI_EASE, VI_STAGGER } from '../../packages/motion';
import type { FrameworkTab } from '../lib/snippets';

export const CODE_TABS: { value: FrameworkTab; label: string }[] = [
  { value: 'react', label: 'React' },
  { value: 'vue', label: 'Vue 3' },
  { value: 'angular', label: 'Angular' },
  { value: 'vanilla', label: 'HTML / CSS' },
  { value: 'tailwind', label: 'Tailwind' },
  { value: 'framer', label: 'Framer' }
];

export const RADIUS_STEPS = [
  { label: 'None (0px)', shortLabel: '0px', token: 'radius/0', value: 0, glyphR: 0 },
  { label: '2px', shortLabel: '2px', token: 'radius/2', value: 2, glyphR: 1.5 },
  { label: '4px', shortLabel: '4px', token: 'radius/4', value: 4, glyphR: 2.6 },
  { label: '6px', shortLabel: '6px', token: 'radius/6', value: 6, glyphR: 3.6 },
  { label: '8px', shortLabel: '8px', token: 'radius/8', value: 8, glyphR: 4.6 },
  { label: '10px', shortLabel: '10px', token: 'radius/10', value: 10, glyphR: 5.5 },
  { label: '12px', shortLabel: '12px', token: 'radius/12', value: 12, glyphR: 6.4 },
  { label: '16px', shortLabel: '16px', token: 'radius/16', value: 16, glyphR: 7.4 },
  { label: '20px', shortLabel: '20px', token: 'radius/20', value: 20, glyphR: 8.4 },
  { label: '24px', shortLabel: '24px', token: 'radius/24', value: 24, glyphR: 9.3 },
  { label: '32px', shortLabel: '32px', token: 'radius/32', value: 32, glyphR: 10.3 },
  { label: '48px', shortLabel: '48px', token: 'radius/48', value: 48, glyphR: 11.2 },
  { label: 'Full (Pill)', shortLabel: 'Full', token: 'radius/full', value: 9999, glyphR: 12 }
] as const;

export const RADIUS_PRESETS = RADIUS_STEPS;

export function getRadiusStepIndex(radius: number): number {
  const exact = RADIUS_STEPS.findIndex((s) => s.value === radius);
  if (exact >= 0) return exact;
  let bestIdx = 4;
  let bestDiff = Infinity;
  for (let i = 0; i < RADIUS_STEPS.length; i++) {
    const diff = Math.abs(RADIUS_STEPS[i].value - radius);
    if (diff < bestDiff) {
      bestDiff = diff;
      bestIdx = i;
    }
  }
  return bestIdx;
}

export const FIGMA_CORNER_SMOOTHING = 0.6;
export const FIGMA_SQUIRCLE_SHAPE = 'superellipse(1.35)';
export const FIGMA_SQUIRCLE_SCALE = 1.22;

export function supportsSuperellipse(): boolean {
  return (
    typeof CSS !== 'undefined' &&
    typeof CSS.supports === 'function' &&
    CSS.supports('corner-shape', FIGMA_SQUIRCLE_SHAPE)
  );
}

/** Exact Figma 60% iOS cubic-Bézier + circular arc corner params (s = cornerSmoothing) */
function computeFigmaCornerParams(r: number, s: number, maxP: number) {
  const p = Math.min((1 + s) * r, maxP);
  const effS = r > 0 ? Math.max(0, p / r - 1) : 0;
  const angleAlpha = (45 * effS * Math.PI) / 180;
  const angleBeta = (90 * (1 - effS) * Math.PI) / 180;
  const p3p4 = r * Math.tan(angleAlpha / 2);
  const circLen = Math.sin(angleBeta / 2) * r * Math.SQRT2;
  const c = p3p4 * Math.cos(angleAlpha);
  const d = c * Math.tan(angleAlpha);
  const b = (p - circLen - c - d) / 3;
  const a = 2 * b;
  return { p, a, b, c, d };
}

function sampleCubic(
  p0: [number, number],
  p1: [number, number],
  p2: [number, number],
  p3: [number, number],
  t: number
): [number, number] {
  const mt = 1 - t;
  return [
    mt * mt * mt * p0[0] + 3 * mt * mt * t * p1[0] + 3 * mt * t * t * p2[0] + t * t * t * p3[0],
    mt * mt * mt * p0[1] + 3 * mt * mt * t * p1[1] + 3 * mt * t * t * p2[1] + t * t * t * p3[1]
  ];
}

/**
 * Fixed-topology (17-point) corner arc path matching Figma's 60% iOS continuous corner smoothing
 * (s=0.6: cubic Bézier + central circular arc + symmetric cubic Bézier) vs 0% circular arc.
 */
export function buildCornerPath(r: number, squircle: boolean): string {
  const ox = 4;
  const oy = 4;
  const pts: string[] = [];

  if (!squircle || r <= 0) {
    const segments = 16;
    for (let k = 0; k <= segments; k++) {
      const t = (k / segments) * (Math.PI / 2);
      const x = ox + r * (1 - Math.cos(t));
      const y = oy + r * (1 - Math.sin(t));
      pts.push(`L ${x.toFixed(2)} ${y.toFixed(2)}`);
    }
    return `M 4 16 ${pts.join(' ')} L 16 4`;
  }

  const { p, a, b, c, d } = computeFigmaCornerParams(r, FIGMA_CORNER_SMOOTHING, 12);
  const effS = r > 0 ? Math.max(0, p / r - 1) : 0;
  // When p clamps to maxP (e.g. Full/Pill glyphR = 12), zero smoothing fits — draw a clean circular arc (just like Figma)
  if (effS <= 0.001) {
    const segments = 16;
    for (let k = 0; k <= segments; k++) {
      const t = (k / segments) * (Math.PI / 2);
      const x = ox + r * (1 - Math.cos(t));
      const y = oy + r * (1 - Math.sin(t));
      pts.push(`L ${x.toFixed(2)} ${y.toFixed(2)}`);
    }
    return `M 4 16 ${pts.join(' ')} L 16 4`;
  }

  // Entry cubic Bézier (from vertical edge inward to circular arc start)
  const b1p0: [number, number] = [0, p];
  const b1p1: [number, number] = [0, p - a];
  const b1p2: [number, number] = [0, p - a - b];
  const b1p3: [number, number] = [d, p - a - b - c];
  // Exit cubic Bézier (from circular arc end to horizontal edge)
  const b2p0: [number, number] = [p - a - b - c, d];
  const b2p1: [number, number] = [p - a - b, 0];
  const b2p2: [number, number] = [p - a, 0];
  const b2p3: [number, number] = [p, 0];

  // Normalize both angles into [-π, -π/2] so atan2 never wraps across +π/-π
  let a1 = Math.atan2(b1p3[1] - r, b1p3[0] - r);
  let a2 = Math.atan2(b2p0[1] - r, b2p0[0] - r);
  if (a1 > 0) a1 -= Math.PI * 2;
  if (a2 > 0) a2 -= Math.PI * 2;

  // 5 points on Bézier 1 + 6 points on circular arc + 6 points on Bézier 2 = 17 points
  for (let i = 0; i < 5; i++) {
    const [px, py] = sampleCubic(b1p0, b1p1, b1p2, b1p3, i / 5);
    pts.push(`L ${(ox + px).toFixed(2)} ${(oy + py).toFixed(2)}`);
  }
  for (let i = 0; i <= 5; i++) {
    const ang = a1 + (i / 5) * (a2 - a1);
    const px = r + r * Math.cos(ang);
    const py = r + r * Math.sin(ang);
    pts.push(`L ${(ox + px).toFixed(2)} ${(oy + py).toFixed(2)}`);
  }
  for (let i = 1; i <= 6; i++) {
    const [px, py] = sampleCubic(b2p0, b2p1, b2p2, b2p3, i / 6);
    pts.push(`L ${(ox + px).toFixed(2)} ${(oy + py).toFixed(2)}`);
  }
  return `M 4 16 ${pts.join(' ')} L 16 4`;
}

export function MorphingRadiusIcon({
  radius,
  squircle = false,
  size = 18
}: {
  radius: number;
  squircle?: boolean;
  size?: number;
}) {
  const step = RADIUS_STEPS[getRadiusStepIndex(radius)];
  const d = buildCornerPath(step.glyphR, squircle);
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <motion.path
        d={d}
        animate={{ d }}
        transition={{ duration: VI_DURATION_ENTER, ease: VI_EASE }}
      />
    </svg>
  );
}

export function RadiusGlyph({ value, squircle = false }: { value: number; squircle?: boolean }) {
  return <MorphingRadiusIcon radius={value} squircle={squircle} size={16} />;
}

export function SquircleGlyph({ size = 13 }: { size?: number }) {
  // Exact closed Figma 60% iOS continuous-curvature squircle (14×14 centered in 20×20, r=4.2, s=0.6)
  const side = 14;
  const o = (20 - side) / 2;
  const r = 4.2;
  const { p, a, b, c, d } = computeFigmaCornerParams(r, FIGMA_CORNER_SMOOTHING, side / 2);
  const f = (n: number) => n.toFixed(2);
  const path = [
    `M ${f(o + p)} ${f(o)}`,
    `L ${f(o + side - p)} ${f(o)}`,
    `C ${f(o + side - (p - a))} ${f(o)} ${f(o + side - (p - a - b))} ${f(o)} ${f(o + side - (p - a - b - c))} ${f(o + d)}`,
    `A ${f(r)} ${f(r)} 0 0 1 ${f(o + side - d)} ${f(o + p - a - b - c)}`,
    `C ${f(o + side)} ${f(o + p - a - b)} ${f(o + side)} ${f(o + p - a)} ${f(o + side)} ${f(o + p)}`,
    `L ${f(o + side)} ${f(o + side - p)}`,
    `C ${f(o + side)} ${f(o + side - (p - a))} ${f(o + side)} ${f(o + side - (p - a - b))} ${f(o + side - d)} ${f(o + side - (p - a - b - c))}`,
    `A ${f(r)} ${f(r)} 0 0 1 ${f(o + side - (p - a - b - c))} ${f(o + side - d)}`,
    `C ${f(o + side - (p - a - b))} ${f(o + side)} ${f(o + side - (p - a))} ${f(o + side)} ${f(o + side - p)} ${f(o + side)}`,
    `L ${f(o + p)} ${f(o + side)}`,
    `C ${f(o + p - a)} ${f(o + side)} ${f(o + p - a - b)} ${f(o + side)} ${f(o + p - a - b - c)} ${f(o + side - d)}`,
    `A ${f(r)} ${f(r)} 0 0 1 ${f(o + d)} ${f(o + side - (p - a - b - c))}`,
    `C ${f(o)} ${f(o + side - (p - a - b))} ${f(o)} ${f(o + side - (p - a))} ${f(o)} ${f(o + side - p)}`,
    `L ${f(o)} ${f(o + p)}`,
    `C ${f(o)} ${f(o + p - a)} ${f(o)} ${f(o + p - a - b)} ${f(o + d)} ${f(o + p - a - b - c)}`,
    `A ${f(r)} ${f(r)} 0 0 1 ${f(o + p - a - b - c)} ${f(o + d)}`,
    `C ${f(o + p - a - b)} ${f(o)} ${f(o + p - a)} ${f(o)} ${f(o + p)} ${f(o)}`,
    'Z'
  ].join(' ');
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d={path} />
    </svg>
  );
}

export function radiusStageStyle(radius: number, squircle: boolean, fullClampPx?: number): CSSProperties {
  const isPillOrZero = radius <= 0 || radius >= 9999;
  if (squircle && !isPillOrZero) {
    const scale = supportsSuperellipse() ? FIGMA_SQUIRCLE_SCALE : 1;
    const val = `${+(radius * scale).toFixed(2)}px`;
    return {
      '--vi-radius-default': val,
      '--radius-default': val,
      '--vi-corner-shape': FIGMA_SQUIRCLE_SHAPE,
      '--vi-radius-scale': String(scale)
    } as CSSProperties;
  }
  const val = radius >= 9999 ? (fullClampPx ? `${fullClampPx}px` : '9999px') : `${radius}px`;
  return {
    '--vi-radius-default': val,
    '--radius-default': val,
    '--vi-corner-shape': 'round',
    '--vi-radius-scale': '1'
  } as CSSProperties;
}

export function applySquircleToSnippet(code: string, tab: FrameworkTab, squircle: boolean): string {
  if (!squircle) return code;
  const isMarkup = tab === 'vanilla' || tab === 'vue';
  const note =
    'Set --vi-corner-shape: superellipse(1.35); --vi-radius-scale: 1.22; (Figma 60% iOS corner smoothing)';
  return isMarkup ? `<!-- ${note} -->\n${code}` : `// ${note}\n${code}`;
}

export function RadiusControl({
  radius,
  onRadiusChange,
  squircle,
  onSquircleChange,
  disabled = false
}: {
  radius: number;
  onRadiusChange: (next: number) => void;
  squircle: boolean;
  onSquircleChange: (next: boolean) => void;
  disabled?: boolean;
}) {
  const stepIdx = getRadiusStepIndex(radius);

  return (
    <div className="ctrl-row ctrl-row--radius">
      <span className="ctrl-label">Radius</span>
      <div className="radius-ctrl-wrap">
        <span className="radius-morph-badge" aria-hidden="true">
          <MorphingRadiusIcon radius={radius} squircle={squircle} size={16} />
        </span>

        <div className="radius-slider-slot">
          <ViSlider
            variant="filled"
            size="md"
            min={0}
            max={RADIUS_STEPS.length - 1}
            step={1}
            value={stepIdx}
            onChange={(idx) => {
              const step = RADIUS_STEPS[idx];
              if (step) onRadiusChange(step.value);
            }}
            showValue={false}
            formatValue={(idx) => RADIUS_STEPS[idx]?.shortLabel ?? ''}
            disabled={disabled}
            aria-label="Border radius"
          />
        </div>

        <button
          type="button"
          className={`squircle-trigger${squircle ? ' active' : ''}`}
          aria-pressed={squircle}
          disabled={disabled}
          title="Toggle Figma 60% iOS corner smoothing (cornerSmoothing: 0.6 · CSS superellipse(1.35) + 1.22× radius)"
          onClick={() => onSquircleChange(!squircle)}
        >
          <SquircleGlyph size={12} />
          <span>Squircle</span>
        </button>
      </div>
    </div>
  );
}

export const StrokeIcon = ({ path, size = 14 }: { path: string; size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d={path} />
  </svg>
);

export const CircleGlyph = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <circle cx="12" cy="12" r="8" />
  </svg>
);

export function FigmaLibraryButton({ href }: { href: string }) {
  return (
    <a href={href} target="_blank" rel="noreferrer" className="btn-figma-arrow hero-figma-btn">
      <span className="btn-figma-fill" aria-hidden="true" />
      <span className="btn-figma-label">Open Figma Library</span>
      <span className="btn-figma-circle" aria-hidden="true">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M5 12h14m-7-7 7 7-7 7" />
        </svg>
      </span>
    </a>
  );
}

export function GitHubButton({ href }: { href: string }) {
  return (
    <a href={href} target="_blank" rel="noreferrer" className="vi-btn vi-btn--secondary vi-btn--lg code-github-btn">
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.403 5.403 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4" />
        <path d="M9 18c-4.51 2-5-2-7-2" />
      </svg>
      <span>View on GitHub</span>
    </a>
  );
}

export function CodeScrollView({ code }: { code: string }) {
  return (
    <ViScrollArea
      orientation="both"
      size="sm"
      inset={14}
      autoHide
      className="code-scroll-area"
      viewportClassName="code-scroll-viewport"
      ariaLabel="Code snippet"
    >
      <pre className="code-pre">
        <code>{code}</code>
      </pre>
    </ViScrollArea>
  );
}

/** Floating copy pill: emerald backdrop sweep (0ms) then content morph (+80ms), 220ms enter / 140ms exit */
export function CopyCodeButton({ copied, label, onCopy }: { copied: boolean; label: string; onCopy: () => void }) {
  const enter = (delay = 0) => ({ duration: VI_DURATION_ENTER, delay, ease: VI_EASE });
  const exit = { duration: VI_DURATION_EXIT, ease: VI_EASE };

  return (
    <motion.button
      type="button"
      className={`copy-anim-btn${copied ? ' is-copied' : ''}`}
      onClick={onCopy}
      whileTap={{ scale: 0.96, transition: enter() }}
      transition={exit}
    >
      <span className="copy-green-fill" aria-hidden="true" />
      <span className="copy-sizer" aria-hidden="true">
        <span className="copy-icon-box" />
        <span>Copy {label}</span>
      </span>
      <AnimatePresence initial={false}>
        {copied ? (
          <motion.span
            key="copied"
            className="copy-anim-layer"
            initial={{ opacity: 0, y: 8, filter: 'blur(3px)' }}
            animate={{ opacity: 1, y: 0, filter: 'blur(0px)', transition: enter(VI_STAGGER.content) }}
            exit={{ opacity: 0, y: -6, filter: 'blur(2px)', transition: exit }}
          >
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <motion.path
                d="M5 13l4 4L19 7"
                initial={{ pathLength: 0 }}
                animate={{ pathLength: 1, transition: enter(VI_STAGGER.content) }}
              />
            </svg>
            <span>Copied</span>
          </motion.span>
        ) : (
          <motion.span
            key="idle"
            className="copy-anim-layer"
            initial={{ opacity: 0, y: -8, filter: 'blur(3px)' }}
            animate={{ opacity: 1, y: 0, filter: 'blur(0px)', transition: enter() }}
            exit={{ opacity: 0, y: 6, filter: 'blur(2px)', transition: exit }}
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <rect x="9" y="9" width="13" height="13" rx="2" />
              <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
            </svg>
            <span>Copy {label}</span>
          </motion.span>
        )}
      </AnimatePresence>
    </motion.button>
  );
}

export function RadiusHandleIcon({ radius, squircle = false }: { radius?: number; squircle?: boolean } = {}) {
  if (radius !== undefined) {
    return <MorphingRadiusIcon radius={radius} squircle={squircle} size={13} />;
  }
  return (
    <svg width="13" height="13" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M4 16v-3a9 9 0 0 1 9-9h3" />
    </svg>
  );
}

export function SizeHandleContent({ size }: { size: string }) {
  return (
    <>
      <svg className="manip-size-chev manip-size-chev--l" width="9" height="9" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M7.5 2.5 4 6l3.5 3.5" />
      </svg>
      <span className="manip-size-label">{size}</span>
      <svg className="manip-size-chev manip-size-chev--r" width="9" height="9" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M4.5 2.5 8 6l-3.5 3.5" />
      </svg>
    </>
  );
}

export function HandlesToggle({ active, onToggle }: { active: boolean; onToggle: () => void }) {
  return (
    <div className="sandbox-stage-foot">
      <button
        type="button"
        aria-pressed={active}
        className={`handles-pill-btn${active ? ' active' : ''}`}
        onClick={onToggle}
      >
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" />
        </svg>
        <span>Handles</span>
      </button>
    </div>
  );
}

export type HandleIconName =
  | 'ban'
  | 'loader'
  | 'tag'
  | 'icon'
  | 'eyeOff'
  | 'split'
  | 'search'
  | 'home'
  | 'collapse'
  | 'axis'
  | 'mixed'
  | 'rows'
  | 'sep'
  | 'power';

const HANDLE_ICON_PATHS: Record<HandleIconName, string> = {
  ban: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18ZM5.7 5.7l12.6 12.6',
  loader: 'M12 3a9 9 0 1 0 9 9',
  tag: 'M4 7V5a1 1 0 0 1 1-1h14a1 1 0 0 1 1 1v2M12 4v16M9 20h6',
  icon: 'M12 12m-4 0a4 4 0 1 0 8 0a4 4 0 1 0-8 0',
  eyeOff: 'M3 3l18 18M10.6 10.6a2 2 0 0 0 2.8 2.8M9.9 5.2A9.8 9.8 0 0 1 12 5c6 0 10 7 10 7a17 17 0 0 1-3.2 4M6.6 6.6A17 17 0 0 0 2 12s4 7 10 7a9.7 9.7 0 0 0 4-.8',
  split: 'M6 3v12M18 9a3 3 0 1 0 0-6 3 3 0 0 0 0 6ZM6 21a3 3 0 1 0 0-6 3 3 0 0 0 0 6ZM18 9a9 9 0 0 1-9 9',
  search: 'M11 19a8 8 0 1 0 0-16 8 8 0 0 0 0 16Zm10 2-4.35-4.35',
  home: 'M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5.5v-6.5h-5V21H4a1 1 0 0 1-1-1v-9.5Z',
  collapse: 'M5 12h.01M12 12h.01M19 12h.01',
  axis: 'M16 3l4 4-4 4M20 7H4M8 21l-4-4 4-4M4 17h16',
  mixed: 'M5 12h14',
  rows: 'M4 6h16M4 12h16M4 18h16',
  sep: 'M15 4 9 20',
  power: 'M12 2v10M18.4 6.6a9 9 0 1 1-12.8 0'
};

export function HandleIcon({ name, size = 11 }: { name: HandleIconName; size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={name === 'collapse' ? '2.8' : '2'}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d={HANDLE_ICON_PATHS[name]} />
    </svg>
  );
}

/** Tactile pill that cycles through discrete variants/types/separators directly on the canvas */
export function HandleCyclePill({
  prefix,
  label,
  title,
  disabled,
  onClick
}: {
  prefix?: string;
  label: string;
  title?: string;
  disabled?: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      disabled={disabled}
      title={title ?? (prefix ? `Click to cycle ${prefix.toLowerCase()}` : 'Click to cycle')}
      className="manip-micro-pill manip-cycle-pill"
      onClick={onClick}
    >
      {prefix && <span className="manip-cycle-prefix">{prefix}</span>}
      <span className="manip-cycle-val">{label}</span>
      <svg className="manip-cycle-chev" width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="m7 15 5 5 5-5M7 9l5-5 5 5" />
      </svg>
    </button>
  );
}

/** Icon-led micro toggle pill with optional semantic dot for Error / Success / Power states */
export function HandleTogglePill({
  label,
  active,
  disabled,
  tone = 'default',
  icon,
  dot = false,
  title,
  onClick
}: {
  label: string;
  active?: boolean;
  disabled?: boolean;
  tone?: 'default' | 'danger' | 'success';
  icon?: HandleIconName;
  dot?: boolean;
  title?: string;
  onClick: () => void;
}) {
  const toneCls = tone === 'danger' ? ' manip-micro-pill--danger' : tone === 'success' ? ' manip-micro-pill--success' : '';
  return (
    <button
      type="button"
      disabled={disabled}
      aria-pressed={active}
      title={title ?? label}
      className={`manip-micro-pill${toneCls}${active ? ' active' : ''}`}
      onClick={onClick}
    >
      {dot && <span className={`manip-pill-dot${tone !== 'default' ? ` manip-pill-dot--${tone}` : active ? ' manip-pill-dot--on' : ''}`} aria-hidden="true" />}
      {icon && <HandleIcon name={icon} />}
      <span>{label}</span>
    </button>
  );
}

/** Inline - value + stepper pill for numeric canvas controls (e.g. Pagination total pages) */
export function HandleStepperPill({
  label,
  value,
  min,
  max,
  onChange
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  onChange: (next: number) => void;
}) {
  return (
    <span className="manip-stepper-pill" aria-label={`${label}: ${value}`}>
      <button
        type="button"
        className="manip-stepper-btn"
        aria-label={`Decrease ${label}`}
        disabled={value <= min}
        onClick={() => onChange(Math.max(min, value - 1))}
      >
        -
      </button>
      <span className="manip-stepper-val">
        {label} {value}
      </span>
      <button
        type="button"
        className="manip-stepper-btn"
        aria-label={`Increase ${label}`}
        disabled={value >= max}
        onClick={() => onChange(Math.min(max, value + 1))}
      >
        +
      </button>
    </span>
  );
}

export function cycleValue<T>(list: readonly T[], current: T): T {
  const idx = list.indexOf(current);
  return list[(idx + 1) % list.length];
}

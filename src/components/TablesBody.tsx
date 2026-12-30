import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import type { BadgeTone } from '../../packages/badges';
import { ViInput } from '../../packages/inputs';
import { VI_DURATION_ENTER, VI_DURATION_EXIT, VI_EASE, createViLayerVariants } from '../../packages/motion';
import { ViButton } from '../../packages/react/ViButton';
import { ViToggle } from '../../packages/toggles';
import arshamProfile from '../assets/avatars/arsham-profile.jpg';
import {
  VI_RESIZE_EW_CURSOR,
  ViLibraryUiIcon,
  ViTable,
  ViTableCellActions,
  ViTableCellFile,
  ViTableCellIdentity,
  ViTableCellMetric,
  ViTableCellProgress,
  ViTableCellStatus,
  ViTableCellTags,
  ViTableCellToggle,
  type TableFileExt,
  type TablePaymentBrand,
  type TableTagItem,
  type ViTableActiveFilter,
  type ViTableColumn,
  type ViTableDensity,
  type ViTableHeaderSize,
  type ViTableSort,
  type ViTableSurface
} from '../../packages/tables';
import { ViTableCellPayment } from '../../packages/tables';
import { SegmentedControl } from './SegmentedControl';
import {
  CODE_TABS,
  CodeScrollView,
  CopyCodeButton,
  FigmaLibraryButton,
  RadiusControl,
  applySquircleToSnippet,
  radiusStageStyle
} from './docShared';
import { buildTableSnippet } from '../lib/tableSnippets';
import type { FrameworkTab } from '../lib/snippets';

const FIGMA_TABLES_URL =
  'https://www.figma.com/design/bvsUSCCHjHugSou93igOWZ/TC-%7C--Design-System?node-id=634-3';

const PAGE_BACKDROP = createViLayerVariants('backdrop', { y: 4 });
const PAGE_CONTAINER = createViLayerVariants('container', { y: 8 });

type HeaderMode = 'split' | 'tabbar' | 'hidden';
type HeaderLeftType = 'tabs' | 'title';
type HeaderActionId = 'search' | 'export' | 'add';
type FooterMode = 'pagination' | 'infinite' | 'hidden';
type ConfigTab = 'header' | 'titles' | 'body' | 'footer';
type ViewTab = 'all' | 'active' | 'design' | 'engineering' | 'pending';

type ColumnId =
  | 'member'
  | 'role'
  | 'status'
  | 'artifact'
  | 'payment'
  | 'metric'
  | 'labels'
  | 'rollout'
  | 'autosync'
  | 'actions';

const COLUMN_CATALOG: { id: ColumnId; label: string }[] = [
  { id: 'member', label: 'Member' },
  { id: 'role', label: 'Role' },
  { id: 'status', label: 'Status' },
  { id: 'artifact', label: 'Artifact' },
  { id: 'payment', label: 'Payment' },
  { id: 'metric', label: 'Usage' },
  { id: 'labels', label: 'Labels' },
  { id: 'rollout', label: 'Rollout' },
  { id: 'autosync', label: 'Auto-Sync' },
  { id: 'actions', label: 'Actions' }
];

const TAB_COLUMNS: Record<ViewTab, ColumnId[]> = {
  all: ['member', 'role', 'status', 'metric', 'rollout', 'actions'],
  active: ['member', 'payment', 'metric', 'autosync', 'status', 'actions'],
  design: ['artifact', 'member', 'labels', 'rollout', 'status', 'actions'],
  engineering: ['member', 'artifact', 'labels', 'metric', 'autosync', 'rollout'],
  pending: ['member', 'status', 'payment', 'artifact', 'labels', 'actions']
};

const TAB_META: Record<
  ViewTab,
  { title: string; subtitle: string; searchPlaceholder: string; actionLabel: string }
> = {
  all: {
    title: 'Workspace Access',
    subtitle: 'Directory across roles, usage metrics, and rollout progress.',
    searchPlaceholder: 'Search members, roles, or usage…',
    actionLabel: 'Manage'
  },
  active: {
    title: 'Active Billing & Sync',
    subtitle: 'Live payment rails, monthly spend trends, and auto-sync controls.',
    searchPlaceholder: 'Search payment rails or spend…',
    actionLabel: 'Invoice'
  },
  design: {
    title: 'Design Artifacts & Specs',
    subtitle: 'Latest Figma libraries, vector specs, tags, and review status.',
    searchPlaceholder: 'Search design files or tags…',
    actionLabel: 'Download'
  },
  engineering: {
    title: 'Engineering Builds & Telemetry',
    subtitle: 'Source packages, token bundles, auto-sync switches, and telemetry.',
    searchPlaceholder: 'Search bundles, code, or metrics…',
    actionLabel: 'Inspect'
  },
  pending: {
    title: 'Pending Approvals & Reviews',
    subtitle: 'Invites, billing rails, and submitted artifacts awaiting sign-off.',
    searchPlaceholder: 'Search pending requests…',
    actionLabel: 'Approve'
  }
};

const DEFAULT_COLUMNS: ColumnId[] = TAB_COLUMNS.all;
const MIN_COLUMNS = 4;
const MAX_COLUMNS = 10;
const MIN_TABLE_WIDTH = 340;
const DEFAULT_RADIUS = 12;

const PAYMENT_LABEL_MAP: Record<TablePaymentBrand, string> = {
  visa: 'Visa',
  mastercard: 'Mastercard',
  'apple-pay': 'Apple Pay',
  'google-pay': 'Google Pay',
  stripe: 'Stripe',
  paypal: 'PayPal',
  wise: 'Wise',
  revolut: 'Revolut',
  'american-express': 'Amex',
  tether: 'Tether'
};

interface MasterRow {
  id: string;
  name: string;
  handle: string;
  email: string;
  initials: string;
  avatarSrc?: string;
  presence: 'online' | 'away' | 'busy';
  role: 'Admin' | 'Design Lead' | 'Engineer' | 'Reviewer';
  teams: ('design' | 'engineering')[];
  status: 'Active' | 'Pending' | 'Invited';
  statusTone: BadgeTone;
  fileName: string;
  fileSize: string;
  fileExt: TableFileExt;
  paymentBrand: TablePaymentBrand;
  paymentLabel: string;
  paymentSub: string;
  spend: number;
  spendLabel: string;
  spendDelta: {
    label: string;
    direction: 'up' | 'down';
  };
  autoSync: boolean;
  tags: TableTagItem[];
  rollout: number;
}

const MASTER_ROWS: MasterRow[] = [
  {
    id: 'row-01',
    name: 'Arsham Jafarian',
    handle: '@arsham.j',
    email: 'arshamjaf79@gmail.com',
    initials: 'AJ',
    avatarSrc: arshamProfile,
    presence: 'online',
    role: 'Admin',
    teams: ['design', 'engineering'],
    status: 'Active',
    statusTone: 'success',
    fileName: 'Design tokens spec.fig',
    fileSize: '24.8 MB',
    fileExt: 'fig',
    paymentBrand: 'visa',
    paymentLabel: 'Visa ending 4821',
    paymentSub: 'Expires 09/2028',
    spend: 4820,
    spendLabel: '$4,820',
    spendDelta: { label: '18.4%', direction: 'up' },
    autoSync: true,
    tags: [
      { label: 'Tokens', tone: 'info' },
      { label: 'Core', tone: 'neutral' },
      { label: 'v2.4', tone: 'success' },
      { label: 'Owner', tone: 'info' }
    ],
    rollout: 96
  },
  {
    id: 'row-02',
    name: 'Elena Vance',
    handle: '@elena.v',
    email: 'elena@vi.studio',
    initials: 'EV',
    presence: 'online',
    role: 'Design Lead',
    teams: ['design'],
    status: 'Active',
    statusTone: 'success',
    fileName: 'Library master.fig',
    fileSize: '18.6 MB',
    fileExt: 'fig',
    paymentBrand: 'mastercard',
    paymentLabel: 'Mastercard ending 9042',
    paymentSub: 'Expires 11/2027',
    spend: 3140,
    spendLabel: '$3,140',
    spendDelta: { label: '12.1%', direction: 'up' },
    autoSync: true,
    tags: [
      { label: 'Figma', tone: 'info' },
      { label: 'Sync', tone: 'success' },
      { label: 'System', tone: 'neutral' }
    ],
    rollout: 88
  },
  {
    id: 'row-03',
    name: 'Marcus Chen',
    handle: '@marcus.c',
    email: 'marcus@vi.studio',
    initials: 'MC',
    presence: 'away',
    role: 'Engineer',
    teams: ['engineering'],
    status: 'Active',
    statusTone: 'success',
    fileName: 'vi-table-engine.ts',
    fileSize: '84 KB',
    fileExt: 'ts',
    paymentBrand: 'stripe',
    paymentLabel: 'Stripe Enterprise',
    paymentSub: 'Auto-settled',
    spend: 3890,
    spendLabel: '$3,890',
    spendDelta: { label: '9.6%', direction: 'up' },
    autoSync: true,
    tags: [
      { label: 'React', tone: 'info' },
      { label: 'Motion', tone: 'success' },
      { label: 'CI', tone: 'neutral' },
      { label: 'Perf', tone: 'success' }
    ],
    rollout: 82
  },
  {
    id: 'row-04',
    name: 'Nadia Okafor',
    handle: '@nadia.o',
    email: 'nadia@vi.studio',
    initials: 'NO',
    presence: 'online',
    role: 'Engineer',
    teams: ['engineering'],
    status: 'Active',
    statusTone: 'success',
    fileName: 'theme-tokens.json',
    fileSize: '142 KB',
    fileExt: 'json',
    paymentBrand: 'apple-pay',
    paymentLabel: 'Apple Pay Team',
    paymentSub: 'Linked card 3310',
    spend: 2650,
    spendLabel: '$2,650',
    spendDelta: { label: '4.2%', direction: 'down' },
    autoSync: false,
    tags: [
      { label: 'A11y', tone: 'success' },
      { label: 'Themes', tone: 'info' },
      { label: 'Docs', tone: 'neutral' }
    ],
    rollout: 76
  },
  {
    id: 'row-05',
    name: 'Liam Lindholm',
    handle: '@liam.l',
    email: 'liam@vi.studio',
    initials: 'LL',
    presence: 'busy',
    role: 'Reviewer',
    teams: [],
    status: 'Active',
    statusTone: 'success',
    fileName: 'Audit checklist.pdf',
    fileSize: '1.1 MB',
    fileExt: 'pdf',
    paymentBrand: 'american-express',
    paymentLabel: 'Amex Platinum 6019',
    paymentSub: 'Expires 04/2028',
    spend: 1290,
    spendLabel: '$1,290',
    spendDelta: { label: '2.8%', direction: 'down' },
    autoSync: true,
    tags: [
      { label: 'QA', tone: 'warning' },
      { label: 'Review', tone: 'neutral' },
      { label: 'Spec', tone: 'info' }
    ],
    rollout: 64
  },
  {
    id: 'row-06',
    name: 'Hana Takahashi',
    handle: '@hana.t',
    email: 'hana@vi.studio',
    initials: 'HT',
    presence: 'away',
    role: 'Design Lead',
    teams: ['design'],
    status: 'Pending',
    statusTone: 'warning',
    fileName: 'Icon sprites.svg',
    fileSize: '3.4 MB',
    fileExt: 'svg',
    paymentBrand: 'paypal',
    paymentLabel: 'PayPal Studio',
    paymentSub: 'hana@vi.studio',
    spend: 1860,
    spendLabel: '$1,860',
    spendDelta: { label: '6.3%', direction: 'up' },
    autoSync: false,
    tags: [
      { label: 'Icons', tone: 'info' },
      { label: 'Plugin', tone: 'warning' },
      { label: 'Vectors', tone: 'neutral' }
    ],
    rollout: 54
  },
  {
    id: 'row-07',
    name: 'Clara Moretti',
    handle: '@clara.m',
    email: 'clara@vi.studio',
    initials: 'CM',
    presence: 'online',
    role: 'Engineer',
    teams: ['engineering'],
    status: 'Invited',
    statusTone: 'info',
    fileName: 'Adapter matrix.xlsx',
    fileSize: '610 KB',
    fileExt: 'xlsx',
    paymentBrand: 'revolut',
    paymentLabel: 'Revolut Business',
    paymentSub: 'EUR multi-currency',
    spend: 1120,
    spendLabel: '$1,120',
    spendDelta: { label: '3.1%', direction: 'down' },
    autoSync: false,
    tags: [
      { label: 'Vue', tone: 'success' },
      { label: 'Angular', tone: 'neutral' },
      { label: 'Adapters', tone: 'info' }
    ],
    rollout: 48
  },
  {
    id: 'row-08',
    name: 'Tariq Al-Mansoor',
    handle: '@tariq.a',
    email: 'tariq@vi.studio',
    initials: 'TA',
    presence: 'away',
    role: 'Reviewer',
    teams: [],
    status: 'Pending',
    statusTone: 'warning',
    fileName: 'Contrast report.pdf',
    fileSize: '840 KB',
    fileExt: 'pdf',
    paymentBrand: 'wise',
    paymentLabel: 'Wise Treasury',
    paymentSub: 'IBAN ·· 2201',
    spend: 940,
    spendLabel: '$940',
    spendDelta: { label: '5.5%', direction: 'up' },
    autoSync: false,
    tags: [
      { label: 'Contrast', tone: 'success' },
      { label: 'Audit', tone: 'warning' },
      { label: 'WCAG', tone: 'info' }
    ],
    rollout: 72
  },
  {
    id: 'row-09',
    name: 'Freya Lind',
    handle: '@freya.l',
    email: 'freya@vi.studio',
    initials: 'FL',
    presence: 'online',
    role: 'Design Lead',
    teams: ['design'],
    status: 'Active',
    statusTone: 'success',
    fileName: 'Motion reel.mp4',
    fileSize: '42.1 MB',
    fileExt: 'mp4',
    paymentBrand: 'google-pay',
    paymentLabel: 'Google Pay Desk',
    paymentSub: 'Linked card 8820',
    spend: 2790,
    spendLabel: '$2,790',
    spendDelta: { label: '14.2%', direction: 'up' },
    autoSync: true,
    tags: [
      { label: 'Grids', tone: 'info' },
      { label: 'Brand', tone: 'neutral' },
      { label: 'Motion', tone: 'success' }
    ],
    rollout: 91
  },
  {
    id: 'row-10',
    name: 'Mateo Silva',
    handle: '@mateo.s',
    email: 'mateo@vi.studio',
    initials: 'MS',
    presence: 'online',
    role: 'Engineer',
    teams: ['engineering'],
    status: 'Pending',
    statusTone: 'warning',
    fileName: 'vi-release-2.4.zip',
    fileSize: '14.2 MB',
    fileExt: 'zip',
    paymentBrand: 'stripe',
    paymentLabel: 'Stripe Enterprise',
    paymentSub: 'Pending approval',
    spend: 2180,
    spendLabel: '$2,180',
    spendDelta: { label: '7.4%', direction: 'down' },
    autoSync: true,
    tags: [
      { label: 'CSS', tone: 'info' },
      { label: 'Bundle', tone: 'neutral' },
      { label: 'Release', tone: 'warning' }
    ],
    rollout: 68
  },
  {
    id: 'row-11',
    name: 'Amir Rahimi',
    handle: '@amir.r',
    email: 'amir@vi.studio',
    initials: 'AR',
    presence: 'online',
    role: 'Engineer',
    teams: ['engineering'],
    status: 'Active',
    statusTone: 'success',
    fileName: 'scroll-spec.doc',
    fileSize: '510 KB',
    fileExt: 'doc',
    paymentBrand: 'tether',
    paymentLabel: 'Tether USDT Vault',
    paymentSub: 'TRC20 ·· 3904',
    spend: 3410,
    spendLabel: '$3,410',
    spendDelta: { label: '15.8%', direction: 'up' },
    autoSync: true,
    tags: [
      { label: 'Tables', tone: 'info' },
      { label: 'Perf', tone: 'success' },
      { label: 'Scroll', tone: 'neutral' }
    ],
    rollout: 85
  },
  {
    id: 'row-12',
    name: 'Sofia Novak',
    handle: '@sofia.n',
    email: 'sofia@vi.studio',
    initials: 'SN',
    presence: 'away',
    role: 'Design Lead',
    teams: ['design'],
    status: 'Active',
    statusTone: 'success',
    fileName: 'Type specimens.png',
    fileSize: '3.2 MB',
    fileExt: 'png',
    paymentBrand: 'mastercard',
    paymentLabel: 'Mastercard ending 5418',
    paymentSub: 'Expires 01/2029',
    spend: 2480,
    spendLabel: '$2,480',
    spendDelta: { label: '8.9%', direction: 'up' },
    autoSync: true,
    tags: [
      { label: 'Satoshi', tone: 'neutral' },
      { label: 'Type', tone: 'info' },
      { label: 'Scale', tone: 'success' }
    ],
    rollout: 94
  },
  {
    id: 'row-13',
    name: 'Jonas Berg',
    handle: '@jonas.b',
    email: 'jonas@vi.studio',
    initials: 'JB',
    presence: 'busy',
    role: 'Reviewer',
    teams: [],
    status: 'Invited',
    statusTone: 'info',
    fileName: 'Release v2.4.csv',
    fileSize: '290 KB',
    fileExt: 'csv',
    paymentBrand: 'visa',
    paymentLabel: 'Visa ending 1124',
    paymentSub: 'Expires 06/2027',
    spend: 780,
    spendLabel: '$780',
    spendDelta: { label: '1.9%', direction: 'down' },
    autoSync: false,
    tags: [
      { label: 'Release', tone: 'info' },
      { label: 'Notes', tone: 'neutral' },
      { label: 'Governance', tone: 'warning' }
    ],
    rollout: 41
  },
  {
    id: 'row-14',
    name: 'Priya Nair',
    handle: '@priya.n',
    email: 'priya@vi.studio',
    initials: 'PN',
    presence: 'online',
    role: 'Engineer',
    teams: ['design', 'engineering'],
    status: 'Active',
    statusTone: 'success',
    fileName: 'easing-curves.json',
    fileSize: '96 KB',
    fileExt: 'json',
    paymentBrand: 'wise',
    paymentLabel: 'Wise Engineering',
    paymentSub: 'USD auto-sweep',
    spend: 3260,
    spendLabel: '$3,260',
    spendDelta: { label: '11.3%', direction: 'up' },
    autoSync: true,
    tags: [
      { label: 'Motion', tone: 'info' },
      { label: 'Core', tone: 'success' },
      { label: 'Curves', tone: 'neutral' }
    ],
    rollout: 89
  },
  {
    id: 'row-15',
    name: 'Devon Brooks',
    handle: '@devon.b',
    email: 'devon@vi.studio',
    initials: 'DB',
    presence: 'away',
    role: 'Reviewer',
    teams: [],
    status: 'Active',
    statusTone: 'success',
    fileName: 'API audit.doc',
    fileSize: '740 KB',
    fileExt: 'doc',
    paymentBrand: 'apple-pay',
    paymentLabel: 'Apple Pay Team',
    paymentSub: 'Linked card 4901',
    spend: 1620,
    spendLabel: '$1,620',
    spendDelta: { label: '3.7%', direction: 'down' },
    autoSync: false,
    tags: [
      { label: 'Docs', tone: 'neutral' },
      { label: 'QA', tone: 'success' },
      { label: 'Naming', tone: 'info' }
    ],
    rollout: 79
  },
  {
    id: 'row-16',
    name: 'Yuki Sato',
    handle: '@yuki.s',
    email: 'yuki@vi.studio',
    initials: 'YS',
    presence: 'online',
    role: 'Admin',
    teams: [],
    status: 'Active',
    statusTone: 'success',
    fileName: 'SSO policy.pdf',
    fileSize: '980 KB',
    fileExt: 'pdf',
    paymentBrand: 'paypal',
    paymentLabel: 'PayPal Corporate',
    paymentSub: 'Verified merchant',
    spend: 4190,
    spendLabel: '$4,190',
    spendDelta: { label: '13.5%', direction: 'up' },
    autoSync: true,
    tags: [
      { label: 'Billing', tone: 'warning' },
      { label: 'Security', tone: 'success' },
      { label: 'SSO', tone: 'info' }
    ],
    rollout: 97
  }
];

const collator = new Intl.Collator(undefined, { numeric: true, sensitivity: 'base' });

function formatMultiValues(values: string[], mapLabel?: (v: string) => string): string {
  const labels = mapLabel ? values.map(mapLabel) : values;
  if (labels.length <= 3) return labels.join(', ');
  return `${labels.slice(0, 2).join(', ')} +${labels.length - 2}`;
}

function SettingToggle({
  label,
  checked,
  onChange,
  disabled = false
}: {
  label: string;
  checked: boolean;
  onChange: (next: boolean) => void;
  disabled?: boolean;
}) {
  return (
    <div
      className={`tb-toggle-item${checked ? ' is-active' : ''}${disabled ? ' is-disabled' : ''}`}
      onClick={() => {
        if (!disabled) onChange(!checked);
      }}
    >
      <span>{label}</span>
      <span className="tb-toggle-switch-hit" onClick={(e) => e.stopPropagation()}>
        <ViToggle
          variant="minimal"
          size="sm"
          checked={checked}
          disabled={disabled}
          onChange={onChange}
          aria-label={label}
        />
      </span>
    </div>
  );
}

function ColumnsMultiDropdown({
  activeCols,
  onToggle
}: {
  activeCols: ColumnId[];
  onToggle: (id: ColumnId) => void;
}) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onDocDown = (e: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', onDocDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDocDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  return (
    <div ref={rootRef} className="tb-dd" data-open={open || undefined}>
      <button
        type="button"
        className="tb-dd-trigger"
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
      >
        <span>
          {activeCols.length} / {MAX_COLUMNS} columns
        </span>
        <ViLibraryUiIcon name="chevron-down" size={13} strokeWidth={1.8} className="tb-dd-chev" />
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            className="tb-dd-menu"
            initial={{ opacity: 0, y: -4, scale: 0.98 }}
            animate={{
              opacity: 1,
              y: 0,
              scale: 1,
              transition: { duration: VI_DURATION_ENTER, ease: VI_EASE }
            }}
            exit={{
              opacity: 0,
              y: -3,
              scale: 0.985,
              transition: { duration: VI_DURATION_EXIT, ease: VI_EASE }
            }}
          >
            <ul role="listbox" aria-multiselectable="true" aria-label="Toggle columns" className="tb-dd-list">
              {COLUMN_CATALOG.map((col) => {
                const selected = activeCols.includes(col.id);
                const disabled = selected && activeCols.length <= MIN_COLUMNS;
                return (
                  <li key={col.id} role="option" aria-selected={selected}>
                    <button
                      type="button"
                      className={`tb-dd-option${selected ? ' is-selected' : ''}`}
                      disabled={disabled}
                      onClick={() => onToggle(col.id)}
                    >
                      <span
                        className="vi-cb-box vi-cb-box--sm vi-th-opt-cb"
                        data-checked={selected || undefined}
                        aria-hidden="true"
                      >
                        {selected && (
                          <svg viewBox="0 0 12 12" fill="none">
                            <path
                              d="M2.25 6.25L4.75 8.75L9.75 3.5"
                              stroke="currentColor"
                              strokeWidth="1.9"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                            />
                          </svg>
                        )}
                      </span>
                      <span>{col.label}</span>
                    </button>
                  </li>
                );
              })}
            </ul>
            <div className="tb-dd-foot">
              <span>Min {MIN_COLUMNS} · Max {MAX_COLUMNS}</span>
              <span>{activeCols.length} active</span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export function TablesBody({ onNotify }: { onNotify: (msg: string) => void }) {
  // 1. Header section controls
  const [headerMode, setHeaderMode] = useState<HeaderMode>('split');
  const [headerLeftType, setHeaderLeftType] = useState<HeaderLeftType>('tabs');
  const [headerActions, setHeaderActions] = useState<HeaderActionId[]>(['search', 'add']);
  const [viewTab, setViewTab] = useState<ViewTab>('all');
  const [searchQuery, setSearchQuery] = useState('');

  // 2. Column titles controls
  const [headerSize, setHeaderSize] = useState<ViTableHeaderSize>('md');
  const [activeCols, setActiveCols] = useState<ColumnId[]>(DEFAULT_COLUMNS);
  const [selectable, setSelectable] = useState(true);
  const [stickyHeader, setStickyHeader] = useState(true);

  // 3. Body & surface controls
  const [surface, setSurface] = useState<ViTableSurface>('card');
  const [density, setDensity] = useState<ViTableDensity>('comfortable');
  const [borderedRows, setBorderedRows] = useState(true);
  const [striped, setStriped] = useState(false);
  const [forceEmpty, setForceEmpty] = useState(false);

  // Active configuration section tab
  const [configTab, setConfigTab] = useState<ConfigTab>('header');
  const [radius, setRadius] = useState(DEFAULT_RADIUS);
  const [squircle, setSquircle] = useState(false);

  // 4. Footer & scroll controls
  const [footerMode, setFooterMode] = useState<FooterMode>('pagination');
  const [scrollBody, setScrollBody] = useState(false);
  const [horizontalScroll, setHorizontalScroll] = useState(false);
  const [showPageSize, setShowPageSize] = useState(true);
  const [showRange, setShowRange] = useState(true);
  const [showPager, setShowPager] = useState(true);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(5);
  const [loadedCount, setLoadedCount] = useState(6);
  const [loadingMore, setLoadingMore] = useState(false);
  const loadTimerRef = useRef<number | null>(null);

  // Live filters, sorting, per-row toggles & selection
  const [rowAutoSync, setRowAutoSync] = useState<Record<string, boolean>>(() =>
    Object.fromEntries(MASTER_ROWS.map((r) => [r.id, r.autoSync]))
  );
  const [memberFilter, setMemberFilter] = useState<string[]>([]);
  const [roleFilter, setRoleFilter] = useState<string[]>([]);
  const [statusFilter, setStatusFilter] = useState<string[]>([]);
  const [artifactFilter, setArtifactFilter] = useState<string[]>([]);
  const [paymentFilter, setPaymentFilter] = useState<string[]>([]);
  const [metricFilter, setMetricFilter] = useState('all');
  const [autoSyncFilter, setAutoSyncFilter] = useState('all');
  const [labelFilter, setLabelFilter] = useState<string[]>([]);
  const [rolloutFilter, setRolloutFilter] = useState('all');
  const [sort, setSort] = useState<ViTableSort | null>(null);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  // Free-resize state
  const stageRef = useRef<HTMLDivElement>(null);
  const wrapRef = useRef<HTMLDivElement>(null);
  const dragRef = useRef<{ startX: number; startW: number; maxW: number } | null>(null);
  const hintTimerRef = useRef<number | null>(null);
  const [customWidth, setCustomWidth] = useState<number | null>(null);
  const [isResizing, setIsResizing] = useState(false);
  const [edgeHovered, setEdgeHovered] = useState(false);
  const [showHandleHint, setShowHandleHint] = useState(false);

  // Code card state
  const [codeTab, setCodeTab] = useState<FrameworkTab>('react');
  const [copied, setCopied] = useState(false);
  const copyTimer = useRef<number | null>(null);

  useEffect(
    () => () => {
      if (copyTimer.current) window.clearTimeout(copyTimer.current);
      if (hintTimerRef.current) window.clearTimeout(hintTimerRef.current);
      if (loadTimerRef.current) window.clearTimeout(loadTimerRef.current);
      document.body.style.cursor = '';
      document.body.style.userSelect = '';
    },
    []
  );

  const flashHandle = () => {
    setShowHandleHint(true);
    if (hintTimerRef.current) window.clearTimeout(hintTimerRef.current);
    hintTimerRef.current = window.setTimeout(() => setShowHandleHint(false), 1200);
  };

  const sizeLabel =
    customWidth === null
      ? 'Full'
      : `${Math.round(customWidth)}px · ${customWidth < 680 ? 'Mobile' : customWidth < 900 ? 'Tablet' : 'Desktop'}`;

  const onResizePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    const wrapW = wrapRef.current?.getBoundingClientRect().width ?? 800;
    const maxW = stageRef.current?.clientWidth || wrapW;
    dragRef.current = { startX: e.clientX, startW: wrapW, maxW };
    setIsResizing(true);
    e.currentTarget.setPointerCapture(e.pointerId);
    document.body.style.cursor = VI_RESIZE_EW_CURSOR;
    document.body.style.userSelect = 'none';
  };

  const onResizePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const d = dragRef.current;
    if (!d) return;
    const next = Math.max(MIN_TABLE_WIDTH, Math.min(d.maxW, d.startW + (e.clientX - d.startX)));
    setCustomWidth(Math.round(next));
  };

  const finishResize = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragRef.current) return;
    dragRef.current = null;
    setIsResizing(false);
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
    document.body.style.cursor = '';
    document.body.style.userSelect = '';
    flashHandle();
  };

  const toggleHeaderAction = (id: HeaderActionId) => {
    setHeaderActions((curr) =>
      curr.includes(id)
        ? curr.filter((x) => x !== id)
        : curr.length < 3
          ? [...curr, id]
          : curr
    );
  };

  const handleViewTabChange = (next: ViewTab) => {
    setViewTab(next);
    setActiveCols(TAB_COLUMNS[next]);
    setSort(null);
    setPage(1);
  };

  const toggleColumn = (id: ColumnId) => {
    setActiveCols((curr) => {
      if (curr.includes(id)) {
        if (curr.length <= MIN_COLUMNS) return curr;
        return curr.filter((x) => x !== id);
      }
      if (curr.length >= MAX_COLUMNS) return curr;
      const actionsIdx = curr.indexOf('actions');
      if (actionsIdx === curr.length - 1 && id !== 'actions') {
        return [...curr.slice(0, actionsIdx), id, 'actions'];
      }
      return [...curr, id];
    });
  };

  const clearAllFilters = () => {
    setMemberFilter([]);
    setRoleFilter([]);
    setStatusFilter([]);
    setArtifactFilter([]);
    setPaymentFilter([]);
    setMetricFilter('all');
    setAutoSyncFilter('all');
    setLabelFilter([]);
    setRolloutFilter('all');
    setSearchQuery('');
    setViewTab('all');
    setActiveCols(TAB_COLUMNS.all);
    setForceEmpty(false);
    setPage(1);
    setLoadedCount(6);
  };

  const resetAllAdjustments = () => {
    setHeaderMode('split');
    setHeaderLeftType('tabs');
    setHeaderActions(['search', 'add']);
    setHeaderSize('md');
    setSelectable(true);
    setStickyHeader(true);
    setSurface('card');
    setDensity('comfortable');
    setBorderedRows(true);
    setStriped(false);
    setForceEmpty(false);
    setRadius(DEFAULT_RADIUS);
    setSquircle(false);
    setFooterMode('pagination');
    setScrollBody(false);
    setHorizontalScroll(false);
    setShowPageSize(true);
    setShowRange(true);
    setShowPager(true);
    setCustomWidth(null);
    setSort(null);
    setSelectedIds([]);
    setRowAutoSync(Object.fromEntries(MASTER_ROWS.map((r) => [r.id, r.autoSync])));
    clearAllFilters();
    onNotify('Reset all table adjustments');
  };

  const filteredRows = useMemo(() => {
    if (forceEmpty) return [];
    const q = searchQuery.trim().toLowerCase();
    let list = MASTER_ROWS.filter((r) => {
      if (viewTab === 'active' && r.status !== 'Active') return false;
      if (viewTab === 'design' && !r.teams.includes('design')) return false;
      if (viewTab === 'engineering' && !r.teams.includes('engineering')) return false;
      if (viewTab === 'pending' && r.status === 'Active') return false;
      if (memberFilter.length > 0 && !memberFilter.includes(r.name)) return false;
      if (roleFilter.length > 0 && !roleFilter.includes(r.role)) return false;
      if (statusFilter.length > 0 && !statusFilter.includes(r.status)) return false;
      if (artifactFilter.length > 0 && !artifactFilter.includes(r.fileExt)) return false;
      if (paymentFilter.length > 0 && !paymentFilter.includes(r.paymentBrand)) return false;
      if (metricFilter === 'high' && r.spend < 3000) return false;
      if (metricFilter === 'mid' && (r.spend < 1500 || r.spend >= 3000)) return false;
      if (metricFilter === 'low' && r.spend >= 1500) return false;
      if (metricFilter === 'up' && r.spendDelta.direction !== 'up') return false;
      if (metricFilter === 'down' && r.spendDelta.direction !== 'down') return false;
      if (autoSyncFilter === 'on' && !rowAutoSync[r.id]) return false;
      if (autoSyncFilter === 'off' && rowAutoSync[r.id]) return false;
      if (labelFilter.length > 0 && !r.tags.some((t) => labelFilter.includes(t.label))) return false;
      if (rolloutFilter === 'high' && r.rollout < 80) return false;
      if (rolloutFilter === 'mid' && (r.rollout < 55 || r.rollout >= 80)) return false;
      if (rolloutFilter === 'low' && r.rollout >= 55) return false;
      if (
        q &&
        !`${r.name} ${r.handle} ${r.email} ${r.role} ${r.fileName} ${r.paymentLabel} ${r.spendLabel} ${r.tags.map((t) => t.label).join(' ')}`
          .toLowerCase()
          .includes(q)
      ) {
        return false;
      }
      return true;
    });

    if (sort) {
      const factor = sort.direction === 'ascending' ? 1 : -1;
      list = [...list].sort((a, b) => {
        if (sort.columnId === 'role') return factor * collator.compare(a.role, b.role);
        if (sort.columnId === 'status') return factor * collator.compare(a.status, b.status);
        if (sort.columnId === 'artifact') return factor * collator.compare(a.fileName, b.fileName);
        if (sort.columnId === 'payment') return factor * collator.compare(a.paymentLabel, b.paymentLabel);
        if (sort.columnId === 'metric') return factor * (a.spend - b.spend);
        if (sort.columnId === 'autosync') return factor * (Number(Boolean(rowAutoSync[a.id])) - Number(Boolean(rowAutoSync[b.id])));
        if (sort.columnId === 'rollout') return factor * (a.rollout - b.rollout);
        return factor * collator.compare(a.name, b.name);
      });
    }
    return list;
  }, [
    forceEmpty,
    searchQuery,
    viewTab,
    memberFilter,
    roleFilter,
    statusFilter,
    artifactFilter,
    paymentFilter,
    metricFilter,
    autoSyncFilter,
    rowAutoSync,
    labelFilter,
    rolloutFilter,
    sort
  ]);

  const displayedRows = useMemo(() => {
    if (footerMode === 'pagination') {
      const start = (page - 1) * pageSize;
      return filteredRows.slice(start, start + pageSize);
    }
    if (footerMode === 'infinite') {
      return filteredRows.slice(0, loadedCount);
    }
    return filteredRows;
  }, [filteredRows, footerMode, page, pageSize, loadedCount]);

  const handleLoadMore = () => {
    if (loadingMore || loadedCount >= filteredRows.length) return;
    setLoadingMore(true);
    if (loadTimerRef.current) window.clearTimeout(loadTimerRef.current);
    loadTimerRef.current = window.setTimeout(() => {
      setLoadedCount((curr) => Math.min(filteredRows.length, curr + 5));
      setLoadingMore(false);
    }, 360);
  };

  const labelOptions = useMemo(() => {
    const s = new Set<string>();
    for (const r of MASTER_ROWS) for (const t of r.tags) s.add(t.label);
    return Array.from(s).map((label) => ({ value: label, label }));
  }, []);

  const fileExtOptions = useMemo(() => {
    const s = new Set<TableFileExt>();
    for (const r of MASTER_ROWS) s.add(r.fileExt);
    return Array.from(s).map((ext) => ({ value: ext, label: ext.toUpperCase() }));
  }, []);

  const paymentOptions = useMemo(() => {
    const s = new Set<TablePaymentBrand>();
    for (const r of MASTER_ROWS) s.add(r.paymentBrand);
    return Array.from(s).map((brand) => ({
      value: brand,
      label: PAYMENT_LABEL_MAP[brand] ?? brand
    }));
  }, []);

  const activeFilters: ViTableActiveFilter[] = useMemo(() => {
    const out: ViTableActiveFilter[] = [];
    if (searchQuery.trim()) {
      out.push({
        id: 'search',
        label: 'Search',
        value: searchQuery.trim(),
        onRemove: () => {
          setSearchQuery('');
          setPage(1);
        }
      });
    }
    if (memberFilter.length > 0) {
      out.push({
        id: 'member',
        label: 'Member',
        value: formatMultiValues(memberFilter),
        onRemove: () => {
          setMemberFilter([]);
          setPage(1);
        }
      });
    }
    if (roleFilter.length > 0) {
      out.push({
        id: 'role',
        label: 'Role',
        value: formatMultiValues(roleFilter),
        onRemove: () => {
          setRoleFilter([]);
          setPage(1);
        }
      });
    }
    if (statusFilter.length > 0) {
      out.push({
        id: 'status',
        label: 'Status',
        value: formatMultiValues(statusFilter),
        onRemove: () => {
          setStatusFilter([]);
          setPage(1);
        }
      });
    }
    if (artifactFilter.length > 0) {
      out.push({
        id: 'artifact',
        label: 'Artifact',
        value: formatMultiValues(artifactFilter, (v) => v.toUpperCase()),
        onRemove: () => {
          setArtifactFilter([]);
          setPage(1);
        }
      });
    }
    if (paymentFilter.length > 0) {
      out.push({
        id: 'payment',
        label: 'Payment',
        value: formatMultiValues(
          paymentFilter,
          (v) => PAYMENT_LABEL_MAP[v as TablePaymentBrand] ?? v
        ),
        onRemove: () => {
          setPaymentFilter([]);
          setPage(1);
        }
      });
    }
    if (metricFilter !== 'all') {
      const map: Record<string, string> = {
        high: '$3,000+',
        mid: '$1,500–$2,999',
        low: 'Under $1,500',
        up: 'Trending up',
        down: 'Trending down'
      };
      out.push({
        id: 'metric',
        label: 'Usage',
        value: map[metricFilter] ?? metricFilter,
        onRemove: () => {
          setMetricFilter('all');
          setPage(1);
        }
      });
    }
    if (autoSyncFilter !== 'all') {
      out.push({
        id: 'autosync',
        label: 'Auto-Sync',
        value: autoSyncFilter === 'on' ? 'Enabled' : 'Paused',
        onRemove: () => {
          setAutoSyncFilter('all');
          setPage(1);
        }
      });
    }
    if (labelFilter.length > 0) {
      out.push({
        id: 'labels',
        label: 'Labels',
        value: formatMultiValues(labelFilter),
        onRemove: () => {
          setLabelFilter([]);
          setPage(1);
        }
      });
    }
    if (rolloutFilter !== 'all') {
      const map: Record<string, string> = { high: '80%+', mid: '55%–79%', low: 'Under 55%' };
      out.push({
        id: 'rollout',
        label: 'Rollout',
        value: map[rolloutFilter] ?? rolloutFilter,
        onRemove: () => {
          setRolloutFilter('all');
          setPage(1);
        }
      });
    }
    return out;
  }, [
    searchQuery,
    memberFilter,
    roleFilter,
    statusFilter,
    artifactFilter,
    paymentFilter,
    metricFilter,
    autoSyncFilter,
    labelFilter,
    rolloutFilter
  ]);

  const toggleSampleFilter = () => {
    if (activeFilters.length > 0) {
      clearAllFilters();
    } else {
      setRoleFilter(['Design Lead', 'Engineer']);
      setPage(1);
    }
  };

  const allColumnsMap = useMemo<Record<ColumnId, ViTableColumn<MasterRow>>>(
    () => ({
      member: {
        id: 'member',
        header: 'Member / Handle',
        sortable: true,
        isRowHeader: viewTab !== 'design',
        filter: {
          label: 'Member',
          multiple: true,
          value: memberFilter,
          options: MASTER_ROWS.map((r) => ({ value: r.name, label: r.name })),
          onChange: (v) => {
            setMemberFilter(v);
            setPage(1);
          }
        },
        cell: (r) => (
          <ViTableCellIdentity
            name={r.name}
            subtitle={`${r.handle} · ${r.email}`}
            initials={r.initials}
            src={r.avatarSrc}
            status={r.presence}
          />
        )
      },
      role: {
        id: 'role',
        header: 'Role',
        sortable: true,
        filter: {
          label: 'Role',
          multiple: true,
          value: roleFilter,
          options: [
            { value: 'Admin', label: 'Admin' },
            { value: 'Design Lead', label: 'Design Lead' },
            { value: 'Engineer', label: 'Engineer' },
            { value: 'Reviewer', label: 'Reviewer' }
          ],
          onChange: (v) => {
            setRoleFilter(v);
            setPage(1);
          }
        },
        cell: (r) => <ViTableCellStatus label={r.role} tone="neutral" variant="subtle" />
      },
      status: {
        id: 'status',
        header: 'Status',
        sortable: true,
        filter: {
          label: 'Status',
          multiple: true,
          value: statusFilter,
          options: [
            { value: 'Active', label: 'Active' },
            { value: 'Pending', label: 'Pending' },
            { value: 'Invited', label: 'Invited' }
          ],
          onChange: (v) => {
            setStatusFilter(v);
            setPage(1);
          }
        },
        cell: (r) => (
          <ViTableCellStatus label={r.status} tone={r.statusTone} variant="subtle" dot />
        )
      },
      artifact: {
        id: 'artifact',
        header: 'Artifact',
        sortable: true,
        isRowHeader: viewTab === 'design',
        filter: {
          label: 'Artifact',
          multiple: true,
          value: artifactFilter,
          options: fileExtOptions,
          onChange: (v) => {
            setArtifactFilter(v);
            setPage(1);
          }
        },
        cell: (r) => <ViTableCellFile name={r.fileName} size={r.fileSize} ext={r.fileExt} />
      },
      payment: {
        id: 'payment',
        header: 'Payment',
        sortable: true,
        filter: {
          label: 'Payment',
          multiple: true,
          value: paymentFilter,
          options: paymentOptions,
          onChange: (v) => {
            setPaymentFilter(v);
            setPage(1);
          }
        },
        cell: (r) => (
          <ViTableCellPayment
            brand={r.paymentBrand}
            label={r.paymentLabel}
            subtitle={r.paymentSub}
          />
        )
      },
      metric: {
        id: 'metric',
        header: 'Usage',
        sortable: true,
        filter: {
          label: 'Usage',
          value: metricFilter,
          options: [
            { value: 'all', label: 'All' },
            { value: 'high', label: '$3,000+' },
            { value: 'mid', label: '$1,500–$2,999' },
            { value: 'low', label: 'Under $1,500' },
            { value: 'up', label: 'Trending up' },
            { value: 'down', label: 'Trending down' }
          ],
          onChange: (v: string) => {
            setMetricFilter(v);
            setPage(1);
          }
        },
        cell: (r) => <ViTableCellMetric value={r.spendLabel} delta={r.spendDelta} />
      },
      labels: {
        id: 'labels',
        header: 'Labels',
        filter: {
          label: 'Labels',
          multiple: true,
          value: labelFilter,
          options: labelOptions,
          onChange: (v) => {
            setLabelFilter(v);
            setPage(1);
          }
        },
        cell: (r) => <ViTableCellTags tags={r.tags} maxVisible={2} />
      },
      rollout: {
        id: 'rollout',
        header: 'Rollout',
        sortable: true,
        filter: {
          label: 'Rollout',
          value: rolloutFilter,
          options: [
            { value: 'all', label: 'All' },
            { value: 'high', label: '80%+' },
            { value: 'mid', label: '55%–79%' },
            { value: 'low', label: 'Under 55%' }
          ],
          onChange: (v: string) => {
            setRolloutFilter(v);
            setPage(1);
          }
        },
        cell: (r) => (
          <ViTableCellProgress
            value={r.rollout}
            tone={r.rollout >= 85 ? 'success' : r.rollout < 55 ? 'warning' : 'default'}
          />
        )
      },
      autosync: {
        id: 'autosync',
        header: 'Auto-Sync',
        align: 'center',
        compact: true,
        sortable: true,
        filter: {
          label: 'Auto-Sync',
          value: autoSyncFilter,
          options: [
            { value: 'all', label: 'All' },
            { value: 'on', label: 'Enabled' },
            { value: 'off', label: 'Paused' }
          ],
          onChange: (v: string) => {
            setAutoSyncFilter(v);
            setPage(1);
          }
        },
        cell: (r) => {
          const checked = Boolean(rowAutoSync[r.id]);
          return (
            <ViTableCellToggle
              checked={checked}
              ariaLabel={`Toggle auto-sync for ${r.name}`}
              onChange={(next) => {
                setRowAutoSync((prev) => ({ ...prev, [r.id]: next }));
                onNotify(`${next ? 'Enabled' : 'Paused'} auto-sync for ${r.name}`);
              }}
            />
          );
        }
      },
      actions: {
        id: 'actions',
        header: 'Actions',
        align: 'center',
        compact: true,
        cell: (r) => {
          const actionLabel = TAB_META[viewTab].actionLabel;
          return (
            <ViTableCellActions
              primaryAction={{
                label: actionLabel,
                onClick: () => onNotify(`${actionLabel}: ${r.name}`)
              }}
            />
          );
        }
      }
    }),
    [
      viewTab,
      memberFilter,
      roleFilter,
      statusFilter,
      artifactFilter,
      fileExtOptions,
      paymentFilter,
      paymentOptions,
      metricFilter,
      autoSyncFilter,
      rowAutoSync,
      labelFilter,
      labelOptions,
      rolloutFilter,
      onNotify
    ]
  );

  const columns = useMemo(
    () => activeCols.map((id) => allColumnsMap[id]),
    [activeCols, allColumnsMap]
  );

  const renderHeaderActions = () => {
    if (headerActions.length === 0) return null;
    return (
      <>
        {headerActions.includes('search') && (
          <div className="tb-search-inline">
            <ViInput
              size="sm"
              variant="outline"
              placeholder={TAB_META[viewTab].searchPlaceholder}
              value={searchQuery}
              leadingIcon={<ViLibraryUiIcon name="search" size={14} strokeWidth={1.75} />}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setPage(1);
              }}
              clearable
              onClear={() => {
                setSearchQuery('');
                setPage(1);
              }}
              aria-label="Search table records"
            />
          </div>
        )}
        {headerActions.includes('export') && (
          <ViButton
            variant="outline"
            size="sm"
            leadingIcon={<ViLibraryUiIcon name="download-01" size={14} strokeWidth={1.75} />}
            onClick={() => onNotify(`Exported ${filteredRows.length} records`)}
          >
            Export
          </ViButton>
        )}
        {headerActions.includes('add') && (
          <ViButton
            variant="primary"
            size="sm"
            leadingIcon={<ViLibraryUiIcon name="plus" size={14} strokeWidth={2} />}
            onClick={() => onNotify('Opened add member modal')}
          >
            Add Member
          </ViButton>
        )}
      </>
    );
  };

  const tabOptions: { value: ViewTab; label: string }[] = [
    { value: 'all', label: `All (${MASTER_ROWS.length})` },
    { value: 'active', label: `Active (${MASTER_ROWS.filter((r) => r.status === 'Active').length})` },
    { value: 'design', label: `Design (${MASTER_ROWS.filter((r) => r.teams.includes('design')).length})` },
    {
      value: 'engineering',
      label: `Engineering (${MASTER_ROWS.filter((r) => r.teams.includes('engineering')).length})`
    },
    { value: 'pending', label: `Pending (${MASTER_ROWS.filter((r) => r.status !== 'Active').length})` }
  ];

  const activeMeta = TAB_META[viewTab];

  const aboveHeaderNode =
    headerMode === 'tabbar' ? (
      <>
        <div className="vi-table-above-copy">
          <h2 className="vi-table-above-title">{activeMeta.title}</h2>
          <p className="vi-table-above-sub">
            {filteredRows.length} matching records · {activeMeta.subtitle}
          </p>
        </div>
        {headerActions.length > 0 && (
          <div className="vi-table-above-actions">{renderHeaderActions()}</div>
        )}
      </>
    ) : undefined;

  const toolbarLeftNode =
    headerMode === 'split' ? (
      headerLeftType === 'tabs' ? (
        <SegmentedControl
          id="tb-split-tabs"
          ariaLabel="Access filter tabs"
          options={tabOptions.slice(0, 3)}
          value={viewTab === 'engineering' || viewTab === 'pending' ? 'all' : viewTab}
          onChange={handleViewTabChange}
        />
      ) : (
        <div className="tb-header-title-slot">
          <strong>{activeMeta.title}</strong>
          <span>{filteredRows.length} records</span>
        </div>
      )
    ) : headerMode === 'tabbar' ? (
      <SegmentedControl
        id="tb-full-tabbar"
        ariaLabel="Full-width access tabs"
        fill
        options={tabOptions}
        value={viewTab}
        onChange={handleViewTabChange}
      />
    ) : undefined;

  const toolbarRightNode =
    headerMode === 'split' && headerActions.length > 0 ? renderHeaderActions() : undefined;

  const effectiveScrollHeight =
    footerMode === 'infinite' || scrollBody ? 380 : undefined;

  const code = useMemo(
    () =>
      applySquircleToSnippet(
        buildTableSnippet(codeTab, {
          dataset: activeCols.includes('artifact') ? 'workspace' : 'wallet',
          density: density === 'relaxed' ? 'comfortable' : density,
          selectable,
          striped,
          radius: Math.min(radius, 32)
        }),
        codeTab,
        squircle
      ),
    [codeTab, activeCols, density, selectable, striped, radius, squircle]
  );

  const copyCode = async () => {
    await navigator.clipboard.writeText(code);
    setCopied(true);
    if (copyTimer.current) window.clearTimeout(copyTimer.current);
    copyTimer.current = window.setTimeout(() => setCopied(false), 2000);
    onNotify(`Copied ${CODE_TABS.find((t) => t.value === codeTab)?.label} snippet`);
  };

  const wrapStyle: React.CSSProperties = {
    ...radiusStageStyle(Math.min(radius, 32), squircle, 32),
    width: customWidth === null ? '100%' : `${customWidth}px`,
    transition: isResizing ? 'none' : 'width 260ms var(--vi-ease)'
  };

  const handleVisible = edgeHovered || isResizing || showHandleHint;

  const renderHeaderControls = () => (
    <>
      <div className="tb-adjust-row-pair">
        <div className="tb-adjust-field">
          <span className="tb-adjust-label">Layout</span>
          <SegmentedControl
            id="tb-header-mode"
            ariaLabel="Header layout mode"
            options={[
              { value: 'split', label: 'Split' },
              { value: 'tabbar', label: 'Tab Bar' },
              { value: 'hidden', label: 'Hidden' }
            ]}
            value={headerMode}
            onChange={setHeaderMode}
          />
        </div>

        <div className={`tb-adjust-field${headerMode !== 'split' ? ' is-disabled' : ''}`}>
          <span className="tb-adjust-label">Left Slot</span>
          <SegmentedControl
            id="tb-header-left"
            ariaLabel="Header left slot"
            options={[
              { value: 'tabs', label: 'Tabs' },
              { value: 'title', label: 'Title' }
            ]}
            value={headerLeftType}
            onChange={setHeaderLeftType}
          />
        </div>
      </div>

      <div className={`tb-adjust-field--stack${headerMode === 'hidden' ? ' is-disabled' : ''}`}>
        <span className="tb-adjust-label">
          {headerMode === 'tabbar' ? 'Above-Table Actions' : 'Actions'}
        </span>
        <div className="tb-toggle-grid">
          <SettingToggle
            label="Search"
            checked={headerActions.includes('search')}
            disabled={headerMode === 'hidden'}
            onChange={() => toggleHeaderAction('search')}
          />
          <SettingToggle
            label="Export"
            checked={headerActions.includes('export')}
            disabled={headerMode === 'hidden'}
            onChange={() => toggleHeaderAction('export')}
          />
          <SettingToggle
            label="Add Member"
            checked={headerActions.includes('add')}
            disabled={headerMode === 'hidden'}
            onChange={() => toggleHeaderAction('add')}
          />
        </div>
      </div>
    </>
  );

  const renderTitlesControls = () => (
    <>
      <div className="tb-adjust-row-pair">
        <div className="tb-adjust-field">
          <span className="tb-adjust-label">Height</span>
          <SegmentedControl
            id="tb-head-size"
            ariaLabel="Title row height"
            options={[
              { value: 'sm', label: 'SM' },
              { value: 'md', label: 'MD' },
              { value: 'lg', label: 'LG' }
            ]}
            value={headerSize}
            onChange={setHeaderSize}
          />
        </div>

        <div className="tb-adjust-field">
          <span className="tb-adjust-label">Columns</span>
          <ColumnsMultiDropdown activeCols={activeCols} onToggle={toggleColumn} />
        </div>
      </div>

      <div className="tb-adjust-field--stack">
        <span className="tb-adjust-label">Controls</span>
        <div className="tb-toggle-grid">
          <SettingToggle
            label="Checkboxes"
            checked={selectable}
            onChange={setSelectable}
          />
          <SettingToggle
            label="Applied Filters"
            checked={activeFilters.length > 0}
            onChange={toggleSampleFilter}
          />
          <SettingToggle
            label="Sticky Header"
            checked={stickyHeader}
            onChange={setStickyHeader}
          />
        </div>
      </div>
    </>
  );

  const renderBodyControls = () => (
    <>
      <div className="tb-adjust-row-pair">
        <div className="tb-adjust-field">
          <span className="tb-adjust-label">Surface</span>
          <SegmentedControl
            id="tb-surface"
            ariaLabel="Table surface style"
            options={[
              { value: 'card', label: 'Card' },
              { value: 'flat', label: 'Seamless' }
            ]}
            value={surface}
            onChange={setSurface}
          />
        </div>

        <div className="tb-adjust-field">
          <span className="tb-adjust-label">Density</span>
          <SegmentedControl
            id="tb-density"
            ariaLabel="Row density"
            options={[
              { value: 'compact', label: 'Compact' },
              { value: 'comfortable', label: 'Default' },
              { value: 'relaxed', label: 'Relaxed' }
            ]}
            value={density}
            onChange={setDensity}
          />
        </div>
      </div>

      <div className="tb-adjust-field--stack">
        <span className="tb-adjust-label">Rows</span>
        <div className="tb-toggle-grid">
          <SettingToggle
            label="Row Borders"
            checked={borderedRows}
            onChange={setBorderedRows}
          />
          <SettingToggle
            label="Striped"
            checked={striped}
            onChange={setStriped}
          />
          <SettingToggle
            label="Empty State"
            checked={forceEmpty}
            onChange={setForceEmpty}
          />
        </div>
      </div>
    </>
  );

  const renderFooterControls = () => (
    <>
      <div className="tb-adjust-field">
        <span className="tb-adjust-label">Footer</span>
        <SegmentedControl
          id="tb-footer-mode"
          ariaLabel="Footer mode"
          options={[
            { value: 'pagination', label: 'Pagination' },
            { value: 'infinite', label: 'Infinite' },
            { value: 'hidden', label: 'Hidden' }
          ]}
          value={footerMode}
          onChange={(next) => {
            setFooterMode(next);
            if (next === 'infinite') {
              setScrollBody(true);
              setLoadedCount(6);
            }
          }}
        />
      </div>

      <div className="tb-adjust-field--stack">
        <span className="tb-adjust-label">Elements</span>
        <div className="tb-toggle-grid">
          <SettingToggle
            label="Scroll Body"
            checked={scrollBody || footerMode === 'infinite'}
            disabled={footerMode === 'infinite'}
            onChange={setScrollBody}
          />
          <SettingToggle
            label="Horizontal Scroll"
            checked={horizontalScroll}
            onChange={setHorizontalScroll}
          />
          <SettingToggle
            label="Range Count"
            checked={showRange}
            disabled={footerMode === 'hidden'}
            onChange={setShowRange}
          />
          <SettingToggle
            label="Page Size"
            checked={showPageSize}
            disabled={footerMode !== 'pagination'}
            onChange={setShowPageSize}
          />
          <SettingToggle
            label="Page Numbers"
            checked={showPager}
            disabled={footerMode !== 'pagination'}
            onChange={setShowPager}
          />
        </div>
      </div>
    </>
  );

  return (
    <motion.main className="shell tb-page" initial="hidden" animate="visible" exit="exit">
      {/* Page Header */}
      <motion.section className="comp-header" variants={PAGE_BACKDROP}>
        <div className="comp-header-left">
          <span className="comp-breadcrumb">Compound Components / Tables</span>
          <h1 className="comp-title">Tables</h1>
        </div>
        <FigmaLibraryButton href={FIGMA_TABLES_URL} />
      </motion.section>

      {/* Live Table */}
      <section className="tb-workbench">
        <div ref={stageRef} className="tb-stage-free">
            <div className="tb-stage-table-col">
              <div
                ref={wrapRef}
                className={`tb-resizable-wrap${isResizing ? ' is-resizing' : ''}`}
                data-squircle={squircle ? 'true' : undefined}
                style={wrapStyle}
              >
                <ViTable
                  caption="Workspace access members, roles, artifacts, and billing"
                  columns={columns}
                  rows={displayedRows}
                  getRowId={(r) => r.id}
                  density={density}
                  surface={surface}
                  headerSize={headerSize}
                  borderedRows={borderedRows}
                  stickyHeader={stickyHeader}
                  maxBodyHeight={effectiveScrollHeight}
                  horizontalScroll={horizontalScroll}
                  zeroRadius={radius === 0}
                  striped={striped}
                  selectable={selectable}
                  selectedIds={selectedIds}
                  onSelectionChange={setSelectedIds}
                  sort={sort}
                  onSortChange={(next) => {
                    setSort(next);
                    setPage(1);
                  }}
                  aboveHeader={aboveHeaderNode}
                  toolbarLeft={toolbarLeftNode}
                  toolbarRight={toolbarRightNode}
                  activeFilters={activeFilters}
                  onClearAllFilters={clearAllFilters}
                  bulkActions={
                    <ViButton
                      variant="secondary"
                      size="sm"
                      onClick={() => onNotify(`Exported ${selectedIds.length} selected members`)}
                    >
                      Export selected
                    </ViButton>
                  }
                  pagination={
                    footerMode === 'pagination'
                      ? {
                          page,
                          pageSize,
                          totalItems: filteredRows.length,
                          pageSizeOptions: [5, 10, 16],
                          showPageSize,
                          showRange,
                          showPager,
                          onPageChange: setPage,
                          onPageSizeChange: (next) => {
                            setPageSize(next);
                            setPage(1);
                          }
                        }
                      : undefined
                  }
                  infiniteScroll={
                    footerMode === 'infinite'
                      ? {
                          hasMore: loadedCount < filteredRows.length,
                          loading: loadingMore,
                          loadedItems: Math.min(loadedCount, filteredRows.length),
                          totalItems: filteredRows.length,
                          showRange,
                          onLoadMore: handleLoadMore
                        }
                      : undefined
                  }
                  emptyIcon={searchQuery.trim() ? 'search' : 'inbox-01'}
                  emptyTitle={
                    searchQuery.trim()
                      ? `No results for “${searchQuery.trim()}”`
                      : 'No matching records'
                  }
                  emptyDescription="Try broadening your search terms, removing column filters, or resetting back to all members."
                  emptyAction={
                    <>
                      <ViButton variant="primary" size="sm" onClick={clearAllFilters}>
                        Reset filters
                      </ViButton>
                      {forceEmpty && (
                        <ViButton variant="outline" size="sm" onClick={() => setForceEmpty(false)}>
                          Restore rows
                        </ViButton>
                      )}
                    </>
                  }
                />

                {/* Outside Right-Edge Free-Resize Handle with Vi Library Cursor */}
                <div
                  className={`tb-resize-hit${handleVisible ? ' is-visible' : ''}${isResizing ? ' is-active' : ''}`}
                  role="separator"
                  aria-orientation="vertical"
                  aria-label="Drag to resize table width"
                  title="Drag to resize width · Double-click to reset"
                  style={{ cursor: VI_RESIZE_EW_CURSOR }}
                  onPointerEnter={() => setEdgeHovered(true)}
                  onPointerLeave={() => setEdgeHovered(false)}
                  onPointerDown={onResizePointerDown}
                  onPointerMove={onResizePointerMove}
                  onPointerUp={finishResize}
                  onPointerCancel={finishResize}
                  onDoubleClick={() => {
                    setCustomWidth(null);
                    flashHandle();
                  }}
                >
                  <span className="tb-resize-handle" aria-hidden="true" />
                  <span className="tb-resize-readout" aria-hidden="true">
                    {sizeLabel}
                  </span>
                </div>
              </div>
            </div>
        </div>

        {/* Single-Tab Configuration Panel + Compact Inline Radius */}
        <div className="tb-adjust-card" aria-label="Table adjustments">
          <div className="tb-adjust-top">
            <SegmentedControl
              id="tb-config-tab"
              role="tablist"
              ariaLabel="Table configuration section"
              options={[
                { value: 'header', label: 'Header' },
                { value: 'titles', label: 'Titles' },
                { value: 'body', label: 'Body' },
                { value: 'footer', label: 'Footer' }
              ]}
              value={configTab}
              onChange={setConfigTab}
            />
            <div className="tb-adjust-top-right">
              <div className="tb-radius-inline">
                <RadiusControl
                  radius={radius}
                  onRadiusChange={setRadius}
                  squircle={squircle}
                  onSquircleChange={setSquircle}
                />
              </div>
              <button
                type="button"
                className="tb-reset-btn"
                onClick={resetAllAdjustments}
              >
                Reset
              </button>
            </div>
          </div>

          <div className="tb-adjust-group">
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={configTab}
                className="tb-adjust-panel-inner"
                initial={{ opacity: 0, y: 4 }}
                animate={{
                  opacity: 1,
                  y: 0,
                  transition: { duration: VI_DURATION_ENTER, ease: VI_EASE }
                }}
                exit={{
                  opacity: 0,
                  y: -4,
                  transition: { duration: VI_DURATION_EXIT, ease: VI_EASE }
                }}
              >
                {configTab === 'header' && renderHeaderControls()}
                {configTab === 'titles' && renderTitlesControls()}
                {configTab === 'body' && renderBodyControls()}
                {configTab === 'footer' && renderFooterControls()}
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </section>

      {/* Code Only */}
      <motion.section className="fd-card tb-code-card" variants={PAGE_CONTAINER}>
        <div className="code-box" style={{ padding: 0, background: 'transparent' }}>
          <SegmentedControl
            id="tb-framework"
            role="tablist"
            ariaLabel="Frontend framework"
            fill
            className="code-tabs"
            options={CODE_TABS}
            value={codeTab}
            onChange={setCodeTab}
          />
          <div className="code-editor-shell">
            <CodeScrollView code={code} />
            <div className="code-editor-foot">
              <CopyCodeButton
                copied={copied}
                label={`Copy ${CODE_TABS.find((t) => t.value === codeTab)?.label}`}
                onCopy={copyCode}
              />
            </div>
          </div>
        </div>
      </motion.section>
    </motion.main>
  );
}

import type { ReactNode } from 'react';
import { ViAvatar, type AvatarStatus } from '../avatars';
import { ViBadge, type BadgeStyle, type BadgeTone } from '../badges';
import { ViDropdown, type DropdownItem } from '../dropdowns';
import { ViProgress, type ProgressTone } from '../progress-sliders';
import { ViButton } from '../react/ViButton';
import { ViToggle, type ToggleVariant } from '../toggles';
import { ViTooltip } from '../tooltips';
import {
  ViLibraryFileIcon,
  ViLibraryPaymentIcon,
  ViLibraryUiIcon,
  type ViLibraryFileExt,
  type ViLibraryPaymentBrand
} from './ViTableIcons';
import './vi-table.css';

/* 1. Text Cell (Single or Two-line, Calm Hierarchy) */
export interface ViTableCellTextProps {
  primary: string;
  secondary?: string;
  tabular?: boolean;
  strong?: boolean;
  muted?: boolean;
}

export function ViTableCellText({
  primary,
  secondary,
  tabular = false,
  strong = false,
  muted = false
}: ViTableCellTextProps) {
  return (
    <div className="vi-tcell-text">
      <span
        className={`vi-tcell-primary${strong ? ' is-strong' : ''}${muted ? ' is-muted' : ''}${tabular ? ' is-tabular' : ''}`}
      >
        {primary}
      </span>
      {secondary && (
        <span className={`vi-tcell-secondary${tabular ? ' is-tabular' : ''}`}>
          {secondary}
        </span>
      )}
    </div>
  );
}

/* 2. Identity Cell (ViAvatar + Name + Handle/Email) */
export interface ViTableCellIdentityProps {
  name: string;
  subtitle?: string;
  initials?: string;
  src?: string;
  status?: AvatarStatus;
}

export function ViTableCellIdentity({
  name,
  subtitle,
  initials,
  src,
  status = 'none'
}: ViTableCellIdentityProps) {
  return (
    <div className="vi-tcell-identity">
      <ViAvatar name={name} initials={initials} src={src} size="sm" status={status} />
      <ViTableCellText primary={name} secondary={subtitle} />
    </div>
  );
}

/* 3. File Attachment Cell (Real Vi Icons library asset) */
export type TableFileExt = ViLibraryFileExt;

export interface ViTableCellFileProps {
  name: string;
  size: string;
  ext: TableFileExt;
}

export function ViTableCellFile({ name, size, ext }: ViTableCellFileProps) {
  return (
    <div className="vi-tcell-file">
      <ViLibraryFileIcon ext={ext} size={32} variant="Solid" />
      <ViTableCellText primary={name} secondary={size} tabular />
    </div>
  );
}

/* 4. Payment Method Cell (Real Vi Icons library asset) */
export type TablePaymentBrand = ViLibraryPaymentBrand;

export interface ViTableCellPaymentProps {
  brand: TablePaymentBrand;
  label: string;
  subtitle: string;
}

export function ViTableCellPayment({ brand, label, subtitle }: ViTableCellPaymentProps) {
  return (
    <div className="vi-tcell-payment">
      <ViLibraryPaymentIcon brand={brand} width={38} height={26} variant="Light" />
      <ViTableCellText primary={label} secondary={subtitle} tabular />
    </div>
  );
}

/* 5. Status / Role Badge Cell (Revamped ViBadge) */
export interface ViTableCellStatusProps {
  label: string;
  tone?: BadgeTone;
  variant?: BadgeStyle;
  dot?: boolean;
}

export function ViTableCellStatus({
  label,
  tone = 'success',
  variant = 'subtle',
  dot = false
}: ViTableCellStatusProps) {
  return (
    <ViBadge variant={variant} tone={tone} size="sm" dot={dot}>
      {label}
    </ViBadge>
  );
}

/* 6. Multi-Tag Group Cell with Overflow Tooltip (+N) */
export interface TableTagItem {
  label: string;
  tone?: BadgeTone;
}

export interface ViTableCellTagsProps {
  tags: TableTagItem[];
  maxVisible?: number;
}

export function ViTableCellTags({ tags, maxVisible = 3 }: ViTableCellTagsProps) {
  const visible = tags.slice(0, maxVisible);
  const hidden = tags.slice(maxVisible);

  return (
    <div className="vi-tcell-tags">
      {visible.map((t) => (
        <ViBadge key={t.label} variant="subtle" tone={t.tone ?? 'neutral'} size="sm">
          {t.label}
        </ViBadge>
      ))}
      {hidden.length > 0 && (
        <ViTooltip
          content={hidden.map((h) => h.label).join(', ')}
          placement="top"
          size="sm"
        >
          <span tabIndex={0} style={{ display: 'inline-flex', cursor: 'default' }}>
            <ViBadge variant="outline" tone="neutral" size="sm">
              +{hidden.length}
            </ViBadge>
          </span>
        </ViTooltip>
      )}
    </div>
  );
}

/* 7. Metric + Trend Delta Cell (Real Vi Library arrows) */
export interface ViTableCellMetricProps {
  value: string;
  delta?: {
    label: string;
    direction: 'up' | 'down';
  };
}

export function ViTableCellMetric({ value, delta }: ViTableCellMetricProps) {
  return (
    <div className="vi-tcell-metric">
      <span className="vi-tcell-metric-val">{value}</span>
      {delta && (
        <ViBadge
          variant="subtle"
          tone={delta.direction === 'up' ? 'success' : 'error'}
          size="sm"
          leadingIcon={
            <ViLibraryUiIcon
              name={delta.direction === 'up' ? 'arrow-up' : 'arrow-down'}
              size={11}
              strokeWidth={2}
            />
          }
        >
          {delta.label}
        </ViBadge>
      )}
    </div>
  );
}

/* 8. Linear Progress Cell */
export interface ViTableCellProgressProps {
  value: number;
  tone?: ProgressTone;
}

export function ViTableCellProgress({ value, tone = 'default' }: ViTableCellProgressProps) {
  return (
    <div className="vi-tcell-progress">
      <ViProgress
        variant="linear"
        value={value}
        tone={tone}
        size="sm"
        showValue={false}
        aria-label={`${Math.round(value)}% complete`}
      />
      <span className="vi-tcell-progress-val">{Math.round(value)}%</span>
    </div>
  );
}

/* 9. Inline Toggle Cell */
export interface ViTableCellToggleProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  ariaLabel: string;
  variant?: ToggleVariant;
}

export function ViTableCellToggle({
  checked,
  onChange,
  ariaLabel,
  variant = 'minimal'
}: ViTableCellToggleProps) {
  return (
    <ViToggle
      variant={variant}
      size="sm"
      checked={checked}
      onChange={onChange}
      aria-label={ariaLabel}
    />
  );
}

/* 10. Row Actions Cell (Compact SC1 Pill Button + Optional Menu) */
export interface ViTableCellActionsProps {
  primaryAction?: {
    label: string;
    onClick: () => void;
  };
  menuItems?: DropdownItem[];
  onMenuSelect?: (id: string) => void;
  extra?: ReactNode;
}

export function ViTableCellActions({
  primaryAction,
  menuItems,
  onMenuSelect,
  extra
}: ViTableCellActionsProps) {
  return (
    <div className="vi-tcell-actions">
      {extra}
      {primaryAction && (
        <ViButton
          variant="outline"
          size="sm"
          className="vi-tcell-action-btn"
          onClick={primaryAction.onClick}
        >
          {primaryAction.label}
        </ViButton>
      )}
      {menuItems && menuItems.length > 0 && (
        <div className="vi-tcell-menu-wrap">
          <ViDropdown
            mode="menu"
            size="sm"
            triggerStyle="outline"
            placeholder="•••"
            align="end"
            items={menuItems}
            onSelect={onMenuSelect}
            aria-label="Row actions"
          />
        </div>
      )}
    </div>
  );
}

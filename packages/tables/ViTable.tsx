import { useCallback, useEffect, useId, useMemo, useRef, useState, type ReactNode, type RefObject } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { VI_DURATION_ENTER, VI_DURATION_EXIT, VI_EASE } from '../motion';
import { ViButton } from '../react/ViButton';
import { ViScrollbar } from '../scroll-fields';
import { ViCheckbox } from '../selection';
import { ViTag } from '../tags-chips';
import { ViLibraryUiIcon } from './ViTableIcons';
import './vi-table.css';

export type ViTableDensity = 'compact' | 'comfortable' | 'relaxed';
export type ViTableSurface = 'card' | 'flat';
export type ViTableHeaderSize = 'sm' | 'md' | 'lg';
export type ViTableSortDirection = 'ascending' | 'descending';
export type ViTablePartId = 'header' | 'titles' | 'body' | 'footer';

export interface ViTableSort {
  columnId: string;
  direction: ViTableSortDirection;
}

export type ViTableColumnFilter =
  | {
      label?: string;
      multiple?: false;
      value: string;
      options: ViTableFilterOption[];
      onChange: (value: string) => void;
    }
  | {
      label?: string;
      multiple: true;
      value: string[];
      options: ViTableFilterOption[];
      onChange: (value: string[]) => void;
    };

export interface ViTableColumn<T> {
  id: string;
  header: string;
  align?: 'left' | 'center' | 'right';
  compact?: boolean;
  sortable?: boolean;
  filter?: ViTableColumnFilter;
  isRowHeader?: boolean;
  cell: (row: T) => ReactNode;
}

export interface ViTableActiveFilter {
  id: string;
  label: string;
  value: string;
  onRemove: () => void;
}

export interface ViTablePaginationConfig {
  page: number;
  pageSize: number;
  totalItems: number;
  pageSizeOptions?: number[];
  showPageSize?: boolean;
  showRange?: boolean;
  showPager?: boolean;
  onPageChange: (page: number) => void;
  onPageSizeChange: (size: number) => void;
}

export interface ViTableInfiniteScrollConfig {
  hasMore: boolean;
  loading?: boolean;
  loadedItems: number;
  totalItems: number;
  showRange?: boolean;
  onLoadMore: () => void;
}

export interface ViTableFilterOption {
  value: string;
  label: string;
}

/* Compact SC1 Filter Pill Dropdown (prefix muted + selected value + Vi Library chevron) */
export interface ViTableFilterPillProps {
  prefix?: string;
  value: string;
  options: ViTableFilterOption[];
  onChange: (value: string) => void;
  direction?: 'down' | 'up';
  align?: 'start' | 'end';
  ariaLabel?: string;
  compact?: boolean;
}

export function ViTableFilterPill({
  prefix,
  value,
  options,
  onChange,
  direction = 'down',
  align = 'end',
  ariaLabel,
  compact = false
}: ViTableFilterPillProps) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const activeOption = options.find((o) => o.value === value) ?? options[0];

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
    <div ref={rootRef} className="vi-tfilter" data-open={open || undefined}>
      <button
        type="button"
        className={`vi-tfilter-trigger${compact ? ' is-compact' : ''}`}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={ariaLabel ?? (prefix ? `${prefix}: ${activeOption?.label}` : activeOption?.label)}
        onClick={() => setOpen((v) => !v)}
      >
        {prefix && <span className="vi-tfilter-prefix">{prefix}:</span>}
        <span className="vi-tfilter-val">{activeOption?.label ?? value}</span>
        <ViLibraryUiIcon name="chevron-down" size={13} strokeWidth={1.8} className="vi-tfilter-chev" />
      </button>

      <AnimatePresence>
        {open && (
          <motion.ul
            role="listbox"
            className={`vi-tfilter-menu is-${direction} is-align-${align}`}
            initial={{ opacity: 0, y: direction === 'up' ? 4 : -4, scale: 0.98 }}
            animate={{
              opacity: 1,
              y: 0,
              scale: 1,
              transition: { duration: VI_DURATION_ENTER, ease: VI_EASE }
            }}
            exit={{
              opacity: 0,
              y: direction === 'up' ? 3 : -3,
              scale: 0.985,
              transition: { duration: VI_DURATION_EXIT, ease: VI_EASE }
            }}
          >
            {options.map((opt) => {
              const selected = opt.value === value;
              return (
                <li key={opt.value} role="option" aria-selected={selected}>
                  <button
                    type="button"
                    className={`vi-tfilter-option${selected ? ' is-selected' : ''}`}
                    onClick={() => {
                      onChange(opt.value);
                      setOpen(false);
                    }}
                  >
                    <span>{opt.label}</span>
                    {selected && <ViLibraryUiIcon name="check" size={13} strokeWidth={2} />}
                  </button>
                </li>
              );
            })}
          </motion.ul>
        )}
      </AnimatePresence>
    </div>
  );
}

/* Custom Connected Hairline Pill Footer & Pagination (matching SC1) */
function buildPages(current: number, total: number): (number | 'ellipsis-l' | 'ellipsis-r')[] {
  if (total <= 6) {
    return Array.from({ length: total }, (_, i) => i + 1);
  }
  if (current <= 3) return [1, 2, 3, 'ellipsis-r', total - 1, total];
  if (current >= total - 2) return [1, 2, 'ellipsis-l', total - 2, total - 1, total];
  return [1, 'ellipsis-l', current - 1, current, current + 1, 'ellipsis-r', total];
}

export interface ViTableFooterBarProps {
  page: number;
  pageSize: number;
  totalItems: number;
  pageSizeOptions?: number[];
  showPageSize?: boolean;
  showRange?: boolean;
  showPager?: boolean;
  onPageChange: (page: number) => void;
  onPageSizeChange: (size: number) => void;
}

export function ViTableFooterBar({
  page,
  pageSize,
  totalItems,
  pageSizeOptions = [5, 10, 20],
  showPageSize = true,
  showRange = true,
  showPager = true,
  onPageChange,
  onPageSizeChange
}: ViTableFooterBarProps) {
  if (!showPageSize && !showRange && !showPager) return null;
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
  const safePage = Math.min(Math.max(1, page), totalPages);
  const start = totalItems === 0 ? 0 : (safePage - 1) * pageSize + 1;
  const end = Math.min(totalItems, safePage * pageSize);
  const pages = buildPages(safePage, totalPages);

  return (
    <div className="vi-table-footer">
      {(showPageSize || showRange) ? (
        <div className="vi-table-footer-left">
          {showPageSize && (
            <ViTableFilterPill
              value={String(pageSize)}
              options={pageSizeOptions.map((n) => ({ value: String(n), label: String(n) }))}
              onChange={(v) => onPageSizeChange(Number(v))}
              direction="up"
              align="start"
              compact
              ariaLabel="Rows per page"
            />
          )}
          {showRange && (
            <span className="vi-table-page-info">
              Showing {start}–{end} of {totalItems}
            </span>
          )}
        </div>
      ) : (
        <span />
      )}

      {showPager && (
      <nav className="vi-tpage" aria-label="Pagination">
        <button
          type="button"
          className="vi-tpage-btn vi-tpage-nav"
          disabled={safePage <= 1}
          onClick={() => onPageChange(safePage - 1)}
          aria-label="Previous page"
        >
          <ViLibraryUiIcon name="arrow-left" size={14} strokeWidth={1.75} />
          <span className="vi-tpage-nav-label">Previous</span>
        </button>

        <span className="vi-tpage-compact-label" aria-hidden="true">
          {safePage} / {totalPages}
        </span>

        <div className="vi-tpage-nums">
          {pages.map((p) => {
            if (typeof p !== 'number') {
              return (
                <span key={p} className="vi-tpage-ellipsis" aria-hidden="true">
                  …
                </span>
              );
            }
            const active = p === safePage;
            return (
              <button
                key={p}
                type="button"
                className={`vi-tpage-btn vi-tpage-num${active ? ' is-active' : ''}`}
                aria-current={active ? 'page' : undefined}
                onClick={() => onPageChange(p)}
              >
                {p}
              </button>
            );
          })}
        </div>

        <button
          type="button"
          className="vi-tpage-btn vi-tpage-nav"
          disabled={safePage >= totalPages}
          onClick={() => onPageChange(safePage + 1)}
          aria-label="Next page"
        >
          <span className="vi-tpage-nav-label">Next</span>
          <ViLibraryUiIcon name="arrow-right" size={14} strokeWidth={1.75} />
        </button>
      </nav>
      )}
    </div>
  );
}

export interface ViTableProps<T> {
  caption: string;
  columns: ViTableColumn<T>[];
  rows: T[];
  getRowId: (row: T) => string;
  density?: ViTableDensity;
  surface?: ViTableSurface;
  headerSize?: ViTableHeaderSize;
  borderedRows?: boolean;
  stickyHeader?: boolean;
  zeroRadius?: boolean;
  striped?: boolean;
  selectable?: boolean;
  selectedIds?: string[];
  onSelectionChange?: (ids: string[]) => void;
  sort?: ViTableSort | null;
  onSortChange?: (next: ViTableSort | null) => void;
  aboveHeader?: ReactNode;
  toolbarLeft?: ReactNode;
  toolbarRight?: ReactNode;
  activeFilters?: ViTableActiveFilter[];
  onClearAllFilters?: () => void;
  attachStatusToHeader?: boolean;
  bulkActions?: ReactNode;
  pagination?: ViTablePaginationConfig;
  infiniteScroll?: ViTableInfiniteScrollConfig;
  maxBodyHeight?: number | string;
  horizontalScroll?: boolean;
  emptyIcon?: string;
  emptyTitle?: string;
  emptyDescription?: string;
  emptyAction?: ReactNode;
  inspectMode?: boolean;
  focusedPart?: ViTablePartId | null;
  onSelectPart?: (part: ViTablePartId) => void;
  className?: string;
}

function HandlesCornerIcon() {
  return (
    <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" />
    </svg>
  );
}

function SortIcon({ direction }: { direction?: ViTableSortDirection }) {
  return (
    <span
      className="vi-table-sort-icons"
      data-dir={direction ?? 'none'}
      aria-hidden="true"
    >
      <ViLibraryUiIcon name="arrow-up" size={11} strokeWidth={2} className="vi-sort-up" />
      <ViLibraryUiIcon name="arrow-down" size={11} strokeWidth={2} className="vi-sort-down" />
    </span>
  );
}

interface ViTableHeaderCellProps<T> {
  col: ViTableColumn<T>;
  isSorted: boolean;
  sortDirection?: ViTableSortDirection;
  canSort: boolean;
  onSort: () => void;
  onSetSort: (direction: ViTableSortDirection | null) => void;
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  shellRef: RefObject<HTMLDivElement | null>;
  portalRef: RefObject<HTMLDivElement | null>;
}

function ViTableHeaderCell<T>({
  col,
  isSorted,
  sortDirection,
  canSort,
  onSort,
  onSetSort,
  isOpen,
  onOpenChange,
  shellRef,
  portalRef
}: ViTableHeaderCellProps<T>) {
  const controlRef = useRef<HTMLDivElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const [menuPos, setMenuPos] = useState<{ top: number; left: number }>({ top: 0, left: 0 });
  const filter = col.filter;
  const selectedCount = filter
    ? filter.multiple
      ? filter.value.length
      : filter.value !== 'all'
        ? 1
        : 0
    : 0;
  const isFiltered = selectedCount > 0;

  useEffect(() => {
    if (!isOpen) return;

    const updatePos = () => {
      const shell = shellRef.current;
      const trigger = controlRef.current;
      if (!shell || !trigger) return;
      const shellRect = shell.getBoundingClientRect();
      const trigRect = trigger.getBoundingClientRect();
      const menuWidth = menuRef.current?.offsetWidth || 184;
      const desiredLeft =
        col.align === 'right'
          ? trigRect.right - shellRect.left - menuWidth
          : col.align === 'center'
            ? trigRect.left - shellRect.left + trigRect.width / 2 - menuWidth / 2
            : trigRect.left - shellRect.left;
      const clampedLeft = Math.max(8, Math.min(desiredLeft, shell.clientWidth - menuWidth - 8));
      const top = trigRect.bottom - shellRect.top + 8;
      setMenuPos({ top, left: clampedLeft });
    };

    updatePos();
    const raf = window.requestAnimationFrame(updatePos);

    const onDocDown = (e: MouseEvent) => {
      const target = e.target as Node;
      if (controlRef.current?.contains(target)) return;
      if (menuRef.current?.contains(target)) return;
      onOpenChange(false);
    };

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onOpenChange(false);
    };

    const onResize = () => onOpenChange(false);

    document.addEventListener('mousedown', onDocDown);
    document.addEventListener('keydown', onKey);
    window.addEventListener('resize', onResize);
    return () => {
      window.cancelAnimationFrame(raf);
      document.removeEventListener('mousedown', onDocDown);
      document.removeEventListener('keydown', onKey);
      window.removeEventListener('resize', onResize);
    };
  }, [isOpen, col.align, shellRef, onOpenChange]);

  if (!filter && !canSort) {
    return col.header;
  }

  if (!filter && canSort) {
    return (
      <button
        type="button"
        className="vi-table-sort-btn"
        aria-description="Sortable"
        onClick={onSort}
      >
        <span>{col.header}</span>
        <SortIcon direction={isSorted ? sortDirection : undefined} />
      </button>
    );
  }

  if (!filter) return col.header;

  return (
    <div
      ref={controlRef}
      className="vi-th-control"
      data-filterable={filter ? 'true' : undefined}
      data-open={isOpen || undefined}
      data-filtered={isFiltered || undefined}
    >
      <button
        type="button"
        className="vi-th-filter-btn"
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        aria-label={`Filter by ${filter.label ?? col.header}`}
        onClick={() => onOpenChange(!isOpen)}
      >
        <span>{col.header}</span>
        {isFiltered &&
          (filter.multiple && selectedCount > 1 ? (
            <span className="vi-th-filter-count" aria-hidden="true">
              {selectedCount}
            </span>
          ) : (
            <span className="vi-th-filter-dot" aria-hidden="true" />
          ))}
      </button>

      <AnimatePresence initial={false}>
        {canSort && isSorted && (
          <motion.button
            key="sort-indicator"
            type="button"
            className="vi-th-sort-btn"
            aria-label={`Sort by ${col.header}`}
            title={`Sort by ${col.header}`}
            initial={{ opacity: 0, width: 0, scale: 0.85 }}
            animate={{
              opacity: 1,
              width: 'auto',
              scale: 1,
              transition: { duration: VI_DURATION_ENTER, ease: VI_EASE }
            }}
            exit={{
              opacity: 0,
              width: 0,
              scale: 0.85,
              transition: { duration: VI_DURATION_EXIT, ease: VI_EASE }
            }}
            onClick={(e) => {
              e.stopPropagation();
              onSort();
            }}
          >
            <SortIcon direction={sortDirection} />
          </motion.button>
        )}
      </AnimatePresence>

      {portalRef.current &&
        createPortal(
          <AnimatePresence>
            {isOpen && (
              <motion.div
                ref={menuRef}
                className="vi-tfilter-menu vi-th-filter-menu"
                style={{ top: menuPos.top, left: menuPos.left }}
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
                {canSort && (
                  <div className="vi-th-sort-section">
                    <button
                      type="button"
                      className={`vi-tfilter-option${isSorted && sortDirection === 'ascending' ? ' is-selected' : ''}`}
                      onClick={() => {
                        onSetSort(isSorted && sortDirection === 'ascending' ? null : 'ascending');
                        onOpenChange(false);
                      }}
                    >
                      <span className="vi-th-sort-opt-left">
                        <ViLibraryUiIcon name="arrow-up" size={12} strokeWidth={2} />
                        <span>Sort ascending</span>
                      </span>
                      {isSorted && sortDirection === 'ascending' && (
                        <ViLibraryUiIcon name="check" size={13} strokeWidth={2} />
                      )}
                    </button>
                    <button
                      type="button"
                      className={`vi-tfilter-option${isSorted && sortDirection === 'descending' ? ' is-selected' : ''}`}
                      onClick={() => {
                        onSetSort(isSorted && sortDirection === 'descending' ? null : 'descending');
                        onOpenChange(false);
                      }}
                    >
                      <span className="vi-th-sort-opt-left">
                        <ViLibraryUiIcon name="arrow-down" size={12} strokeWidth={2} />
                        <span>Sort descending</span>
                      </span>
                      {isSorted && sortDirection === 'descending' && (
                        <ViLibraryUiIcon name="check" size={13} strokeWidth={2} />
                      )}
                    </button>
                  </div>
                )}
                <ul
                  role="listbox"
                  aria-multiselectable={filter.multiple || undefined}
                  aria-label={`${filter.label ?? col.header} filter`}
                  className="vi-th-filter-list"
                >
                  {filter.options.map((opt) => {
                    const selected = filter.multiple
                      ? filter.value.includes(opt.value)
                      : opt.value === filter.value;
                    return (
                      <li key={opt.value} role="option" aria-selected={selected}>
                        <button
                          type="button"
                          className={`vi-tfilter-option${selected ? ' is-selected' : ''}`}
                          onClick={() => {
                            if (filter.multiple) {
                              const next = selected
                                ? filter.value.filter((v) => v !== opt.value)
                                : [...filter.value, opt.value];
                              filter.onChange(next);
                            } else {
                              filter.onChange(opt.value);
                              onOpenChange(false);
                            }
                          }}
                        >
                          {filter.multiple ? (
                            <span className="vi-th-opt-left">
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
                              <span>{opt.label}</span>
                            </span>
                          ) : (
                            <>
                              <span>{opt.label}</span>
                              {selected && <ViLibraryUiIcon name="check" size={13} strokeWidth={2} />}
                            </>
                          )}
                        </button>
                      </li>
                    );
                  })}
                </ul>
                <div className="vi-th-filter-footer">
                  <button
                    type="button"
                    className="vi-th-filter-clear"
                    disabled={!isFiltered && !isSorted}
                    onClick={() => {
                      if (filter.multiple) {
                        filter.onChange([]);
                      } else {
                        filter.onChange('all');
                      }
                      if (isSorted) {
                        onSetSort(null);
                      }
                      onOpenChange(false);
                    }}
                  >
                    Clear
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>,
          portalRef.current
        )}
    </div>
  );
}

export function ViTable<T>({
  caption,
  columns,
  rows,
  getRowId,
  density = 'comfortable',
  surface = 'card',
  headerSize = 'md',
  borderedRows = true,
  stickyHeader = true,
  zeroRadius = false,
  striped = false,
  selectable = false,
  selectedIds = [],
  onSelectionChange,
  sort = null,
  onSortChange,
  aboveHeader,
  toolbarLeft,
  toolbarRight,
  activeFilters = [],
  onClearAllFilters,
  attachStatusToHeader = false,
  bulkActions,
  pagination,
  infiniteScroll,
  maxBodyHeight,
  horizontalScroll = false,
  emptyIcon = 'search',
  emptyTitle = 'No matching records',
  emptyDescription = 'Try adjusting your search or clearing active filters.',
  emptyAction,
  inspectMode = false,
  focusedPart = null,
  onSelectPart,
  className = ''
}: ViTableProps<T>) {
  const captionId = useId();
  const shellRef = useRef<HTMLDivElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const tableRef = useRef<HTMLTableElement>(null);
  const tbodyRef = useRef<HTMLTableSectionElement>(null);
  const portalRef = useRef<HTMLDivElement>(null);
  const [openHeaderFilterId, setOpenHeaderFilterId] = useState<string | null>(null);
  const [bodyHeight, setBodyHeight] = useState<number | null>(null);
  const [heightReady, setHeightReady] = useState(false);
  const [isDragSelecting, setIsDragSelecting] = useState(false);
  const [scrollX, setScrollX] = useState({
    canScroll: false,
    ratio: 1,
    progress: 0,
    canLeft: false,
    canRight: false
  });
  const pointerToggledRef = useRef(false);
  const dragCleanupRef = useRef<(() => void) | null>(null);

  const syncScrollX = useCallback(() => {
    const el = scrollRef.current;
    if (!el) return;
    const canScroll = el.scrollWidth > el.clientWidth + 2;
    const maxScroll = Math.max(1, el.scrollWidth - el.clientWidth);
    const progress = canScroll ? Math.max(0, Math.min(1, el.scrollLeft / maxScroll)) : 0;
    const ratio = canScroll ? Math.max(0.14, Math.min(1, el.clientWidth / el.scrollWidth)) : 1;
    const canLeft = canScroll && el.scrollLeft > 2;
    const canRight = canScroll && el.scrollLeft < el.scrollWidth - el.clientWidth - 2;
    setScrollX((prev) => {
      if (
        prev.canScroll === canScroll &&
        prev.canLeft === canLeft &&
        prev.canRight === canRight &&
        Math.abs(prev.ratio - ratio) < 0.002 &&
        Math.abs(prev.progress - progress) < 0.002
      ) {
        return prev;
      }
      return { canScroll, ratio, progress, canLeft, canRight };
    });
  }, []);

  useEffect(() => {
    const scroller = scrollRef.current;
    if (!scroller) return;
    const onScroll = () => {
      syncScrollX();
      if (openHeaderFilterId) setOpenHeaderFilterId(null);
      if (
        infiniteScroll?.hasMore &&
        !infiniteScroll.loading &&
        scroller.scrollHeight > scroller.clientHeight + 8 &&
        scroller.scrollTop + scroller.clientHeight >= scroller.scrollHeight - 40
      ) {
        infiniteScroll.onLoadMore();
      }
    };
    scroller.addEventListener('scroll', onScroll, { passive: true });
    return () => scroller.removeEventListener('scroll', onScroll);
  }, [openHeaderFilterId, infiniteScroll, syncScrollX]);

  useEffect(() => {
    const el = scrollRef.current;
    if (!el || typeof ResizeObserver === 'undefined') return;
    let rafId: number | null = null;
    const measure = () => {
      const nextH = Math.ceil(el.getBoundingClientRect().height);
      if (nextH > 0) setBodyHeight(nextH);
      syncScrollX();
    };
    measure();
    rafId = window.requestAnimationFrame(() => setHeightReady(true));
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    if (tableRef.current) ro.observe(tableRef.current);
    return () => {
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      ro.disconnect();
    };
  }, [syncScrollX]);

  useEffect(() => {
    const rafId = window.requestAnimationFrame(syncScrollX);
    return () => window.cancelAnimationFrame(rafId);
  }, [columns, rows.length, horizontalScroll, density, selectable, syncScrollX]);

  useEffect(
    () => () => {
      dragCleanupRef.current?.();
    },
    []
  );

  const rowIds = useMemo(() => rows.map(getRowId), [rows, getRowId]);
  const selectedSet = useMemo(() => new Set(selectedIds), [selectedIds]);
  const rowIdsRef = useRef(rowIds);
  rowIdsRef.current = rowIds;
  const onSelectionChangeRef = useRef(onSelectionChange);
  onSelectionChangeRef.current = onSelectionChange;

  const interactiveColumns = useMemo(
    () => columns.filter((c) => Boolean(c.filter || (c.sortable && onSortChange))),
    [columns, onSortChange]
  );

  const startRowDragSelect = (
    e: React.PointerEvent,
    rowIdx: number,
    rowId: string
  ) => {
    if (!selectable || !onSelectionChange || e.button !== 0) return;
    e.preventDefault();
    dragCleanupRef.current?.();
    pointerToggledRef.current = true;
    setIsDragSelecting(true);

    const mode: 'select' | 'deselect' = selectedSet.has(rowId) ? 'deselect' : 'select';
    const baseIds = new Set(selectedIds);
    let lastIdx = rowIdx;

    const applyRange = (endIdx: number) => {
      const next = new Set(baseIds);
      const from = Math.min(rowIdx, endIdx);
      const to = Math.max(rowIdx, endIdx);
      for (let k = from; k <= to; k++) {
        const rid = rowIdsRef.current[k];
        if (!rid) continue;
        if (mode === 'select') next.add(rid);
        else next.delete(rid);
      }
      onSelectionChangeRef.current?.(Array.from(next));
    };

    applyRange(rowIdx);

    const onPointerMove = (ev: PointerEvent) => {
      const tbody = tbodyRef.current;
      if (!tbody) return;
      const trs = tbody.querySelectorAll<HTMLTableRowElement>('tr[data-row-index]');
      if (trs.length === 0) return;

      let nextIdx = lastIdx;
      const firstRect = trs[0].getBoundingClientRect();
      const lastRect = trs[trs.length - 1].getBoundingClientRect();
      if (ev.clientY <= firstRect.top) {
        nextIdx = 0;
      } else if (ev.clientY >= lastRect.bottom) {
        nextIdx = trs.length - 1;
      } else {
        for (let i = 0; i < trs.length; i++) {
          const r = trs[i].getBoundingClientRect();
          if (ev.clientY >= r.top && ev.clientY <= r.bottom) {
            nextIdx = i;
            break;
          }
        }
      }

      if (nextIdx !== lastIdx) {
        lastIdx = nextIdx;
        applyRange(nextIdx);
      }
    };

    const cleanup = () => {
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('pointercancel', onPointerUp);
      dragCleanupRef.current = null;
      setIsDragSelecting(false);
      window.setTimeout(() => {
        pointerToggledRef.current = false;
      }, 0);
    };

    const onPointerUp = () => cleanup();

    dragCleanupRef.current = cleanup;
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
    window.addEventListener('pointercancel', onPointerUp);
  };
  const selectedOnPage = useMemo(
    () => rowIds.filter((id) => selectedSet.has(id)).length,
    [rowIds, selectedSet]
  );

  const allSelected = rowIds.length > 0 && selectedOnPage === rowIds.length;
  const someSelected = selectedOnPage > 0 && selectedOnPage < rowIds.length;

  const toggleSelectAll = (checked: boolean) => {
    if (!onSelectionChange) return;
    if (checked) {
      const merged = new Set([...selectedIds, ...rowIds]);
      onSelectionChange(Array.from(merged));
    } else {
      const pageSet = new Set(rowIds);
      onSelectionChange(selectedIds.filter((id) => !pageSet.has(id)));
    }
  };

  const toggleRow = (id: string, checked: boolean) => {
    if (!onSelectionChange) return;
    if (checked) {
      onSelectionChange(selectedSet.has(id) ? selectedIds : [...selectedIds, id]);
    } else {
      onSelectionChange(selectedIds.filter((curr) => curr !== id));
    }
  };

  const handleSort = (columnId: string) => {
    if (!onSortChange) return;
    const nextDirection: ViTableSortDirection =
      sort && sort.columnId === columnId && sort.direction === 'ascending'
        ? 'descending'
        : 'ascending';
    onSortChange({ columnId, direction: nextDirection });
  };

  const handleSetSort = (columnId: string, direction: ViTableSortDirection | null) => {
    if (!onSortChange) return;
    onSortChange(direction ? { columnId, direction } : null);
  };

  const hasActiveFilters = activeFilters.length > 0;
  const hasBulkBar = selectable && selectedIds.length > 0;
  const isAttached = Boolean(attachStatusToHeader && (hasActiveFilters || hasBulkBar));
  const hasFooter = Boolean(
    (pagination && (pagination.showPageSize !== false || pagination.showRange !== false || pagination.showPager !== false)) ||
      infiniteScroll
  );

  const liveAnnouncement = useMemo(() => {
    const parts: string[] = [];
    if (sort) {
      const col = columns.find((c) => c.id === sort.columnId);
      if (col) parts.push(`Sorted by ${col.header}, ${sort.direction}.`);
    }
    if (activeFilters.length > 0) {
      parts.push(`${activeFilters.length} active filter${activeFilters.length === 1 ? '' : 's'}.`);
    }
    return parts.join(' ');
  }, [sort, columns, activeFilters.length]);

  const colClass = (col: ViTableColumn<T>, isHeader = false) => {
    const parts: string[] = [];
    if (col.align === 'right') parts.push(isHeader ? 'vi-table-th--right' : 'vi-table-td--right');
    else if (col.align === 'center') parts.push(isHeader ? 'vi-table-th--center' : 'vi-table-td--center');
    if (col.compact) parts.push('vi-table-col--compact');
    return parts.join(' ');
  };

  const handlePartClick = (part: ViTablePartId) => (e: React.MouseEvent) => {
    if (!inspectMode || !onSelectPart) return;
    e.preventDefault();
    e.stopPropagation();
    onSelectPart(part);
  };

  const renderHandlePill = (part: ViTablePartId, label: string) => {
    if (!inspectMode || !onSelectPart) return null;
    const isActive = focusedPart === part;
    return (
      <button
        type="button"
        className={`vi-tb-handle-pill vi-tb-handle-pill--${part}`}
        data-active={isActive || undefined}
        onClick={(e) => {
          e.stopPropagation();
          onSelectPart(part);
        }}
      >
        <HandlesCornerIcon />
        <span>{label}</span>
      </button>
    );
  };

  const tableShell = (
    <div
      ref={shellRef}
      className={`vi-table-shell${surface === 'flat' ? ' vi-table-shell--flat' : ''} ${className}`.trim()}
      data-head-size={headerSize}
      data-status-attached={isAttached ? 'true' : undefined}
      data-radius-zero={zeroRadius ? 'true' : undefined}
      data-inspect={inspectMode ? 'true' : undefined}
      data-focused-part={focusedPart ?? undefined}
    >
      {/* 1. Header Toolbar (Smooth Height Collapse/Expand) */}
      <AnimatePresence initial={false}>
        {(toolbarLeft || toolbarRight) && (
          <motion.div
            key="table-toolbar"
            className="vi-table-toolbar"
            data-tb-part="header"
            onClickCapture={handlePartClick('header')}
            initial={{ opacity: 0, height: 0, marginBottom: 0, overflow: 'hidden' }}
            animate={{
              opacity: 1,
              height: 'auto',
              marginBottom: 14,
              transition: { duration: VI_DURATION_ENTER, ease: VI_EASE },
              transitionEnd: { overflow: 'visible' }
            }}
            exit={{
              opacity: 0,
              height: 0,
              marginBottom: 0,
              overflow: 'hidden',
              transition: { duration: VI_DURATION_EXIT, ease: VI_EASE }
            }}
          >
            {toolbarLeft && <div className="vi-table-toolbar-left">{toolbarLeft}</div>}
            {toolbarRight && <div className="vi-table-toolbar-right">{toolbarRight}</div>}
            {!aboveHeader && renderHandlePill('header', 'Header')}
          </motion.div>
        )}
      </AnimatePresence>

      {/* 2 & 3. Unified Filters + Selection Status Stack (Glued with Mellow Divider) */}
      <AnimatePresence initial={false}>
        {(hasActiveFilters || hasBulkBar) && (
          <motion.div
            key="status-stack"
            className="vi-table-status-stack"
            data-tb-part="titles"
            data-glued={hasActiveFilters && hasBulkBar ? 'true' : undefined}
            onClickCapture={handlePartClick('titles')}
            initial={{ opacity: 0, height: 0, marginBottom: 0 }}
            animate={{
              opacity: 1,
              height: 'auto',
              marginBottom: isAttached ? 0 : 14,
              transition: { duration: VI_DURATION_ENTER, ease: VI_EASE }
            }}
            exit={{
              opacity: 0,
              height: 0,
              marginBottom: 0,
              transition: { duration: VI_DURATION_EXIT, ease: VI_EASE }
            }}
          >
            <AnimatePresence initial={false}>
              {hasActiveFilters && (
                <motion.div
                  key="applied-filters"
                  className="vi-table-active-filters"
                  initial={{ opacity: 0, height: 0 }}
                  animate={{
                    opacity: 1,
                    height: 'auto',
                    transition: { duration: VI_DURATION_ENTER, ease: VI_EASE }
                  }}
                  exit={{
                    opacity: 0,
                    height: 0,
                    transition: { duration: VI_DURATION_EXIT, ease: VI_EASE }
                  }}
                >
                  <div className="vi-table-filter-chips">
                    <AnimatePresence initial={false}>
                      {activeFilters.map((f) => (
                        <ViTag
                          key={f.id}
                          variant="outline"
                          size="sm"
                          removable
                          onRemove={f.onRemove}
                        >
                          {f.label}: {f.value}
                        </ViTag>
                      ))}
                    </AnimatePresence>
                  </div>
                  <div className="vi-table-filter-end">
                    {(pagination || infiniteScroll) && (
                      <span className="vi-table-filter-count">
                        {(pagination?.totalItems ?? infiniteScroll?.totalItems ?? rows.length)}{' '}
                        {(pagination?.totalItems ?? infiniteScroll?.totalItems ?? rows.length) === 1
                          ? 'result'
                          : 'results'}
                      </span>
                    )}
                    {onClearAllFilters && (
                      <ViButton variant="ghost" size="sm" onClick={onClearAllFilters}>
                        Clear all
                      </ViButton>
                    )}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            <AnimatePresence initial={false}>
              {hasBulkBar && (
                <motion.div
                  key="bulk-bar"
                  className="vi-table-bulk-bar"
                  initial={{ opacity: 0, height: 0 }}
                  animate={{
                    opacity: 1,
                    height: 'auto',
                    transition: { duration: VI_DURATION_ENTER, ease: VI_EASE }
                  }}
                  exit={{
                    opacity: 0,
                    height: 0,
                    transition: { duration: VI_DURATION_EXIT, ease: VI_EASE }
                  }}
                >
                  <div className="vi-table-bulk-left">
                    <span className="vi-table-bulk-count">
                      {selectedIds.length} selected
                    </span>
                    {bulkActions}
                  </div>
                  <div className="vi-table-bulk-right">
                    {onSelectionChange && (
                      <ViButton variant="ghost" size="sm" onClick={() => onSelectionChange([])}>
                        Clear selection
                      </ViButton>
                    )}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Mobile Filter & Sort Strip (Shown below 680px when thead is hidden) */}
      {interactiveColumns.length > 0 && (
        <div
          className="vi-table-mobile-filters"
          data-tb-part="titles"
          onClickCapture={handlePartClick('titles')}
          aria-label="Filter and sort columns"
        >
          <span className="vi-table-mobile-filters-icon" aria-hidden="true">
            <ViLibraryUiIcon name="filter-lines" size={13} strokeWidth={1.8} />
          </span>
          {interactiveColumns.map((col) => {
            const isSorted = sort?.columnId === col.id;
            const canSort = Boolean(col.sortable && onSortChange);
            return (
              <ViTableHeaderCell
                key={`mobile-${col.id}`}
                col={col}
                isSorted={isSorted}
                sortDirection={sort?.direction}
                canSort={canSort}
                onSort={() => handleSort(col.id)}
                onSetSort={(dir) => handleSetSort(col.id, dir)}
                isOpen={openHeaderFilterId === `mobile:${col.id}`}
                onOpenChange={(open) => setOpenHeaderFilterId(open ? `mobile:${col.id}` : null)}
                shellRef={shellRef}
                portalRef={portalRef}
              />
            );
          })}
        </div>
      )}

      {/* 4. Scrollable Semantic Table Region (Smooth Animated Height Frame) */}
      <div
        className={`vi-table-body-frame${heightReady ? ' is-ready' : ''}`}
        data-scroll-x={scrollX.canScroll || undefined}
        data-scroll-left={scrollX.canLeft || undefined}
        data-scroll-right={scrollX.canRight || undefined}
        style={bodyHeight !== null ? { height: `${bodyHeight}px` } : undefined}
      >
        {renderHandlePill('titles', 'Titles')}
        {renderHandlePill('body', 'Body')}
        <div
          ref={scrollRef}
          className={`vi-table-scroll${maxBodyHeight ? ' vi-table-scroll--vertical' : ''}`}
          style={
            maxBodyHeight
              ? { maxHeight: typeof maxBodyHeight === 'number' ? `${maxBodyHeight}px` : maxBodyHeight }
              : undefined
          }
          tabIndex={0}
          role="region"
          aria-labelledby={captionId}
        >
        <table
          ref={tableRef}
          className={`vi-table vi-table--${density}${striped ? ' vi-table--striped' : ''}${!borderedRows ? ' vi-table--borderless' : ''}${!stickyHeader ? ' vi-table--unsticky' : ''}${isDragSelecting ? ' vi-table--drag-selecting' : ''}${horizontalScroll ? ' vi-table--scroll-x' : ''}`}
        >
          <caption id={captionId} className="vi-sr-only">
            {caption}
          </caption>
          <thead data-tb-part="titles" onClickCapture={handlePartClick('titles')}>
            <tr>
              {selectable && (
                <th scope="col" className="vi-table-check-col">
                  <ViCheckbox
                    size="sm"
                    cardStyle="filled"
                    checked={allSelected}
                    indeterminate={someSelected}
                    onChange={toggleSelectAll}
                    aria-label="Select all rows on page"
                  />
                </th>
              )}
              {columns.map((col) => {
                const isSorted = sort?.columnId === col.id;
                const ariaSort = isSorted ? sort.direction : undefined;
                const canSort = Boolean(col.sortable && onSortChange);
                return (
                  <th
                    key={col.id}
                    scope="col"
                    aria-sort={ariaSort}
                    className={colClass(col, true)}
                  >
                    <ViTableHeaderCell
                      col={col}
                      isSorted={isSorted}
                      sortDirection={sort?.direction}
                      canSort={canSort}
                      onSort={() => handleSort(col.id)}
                      onSetSort={(dir) => handleSetSort(col.id, dir)}
                      isOpen={openHeaderFilterId === `desktop:${col.id}`}
                      onOpenChange={(open) => setOpenHeaderFilterId(open ? `desktop:${col.id}` : null)}
                      shellRef={shellRef}
                      portalRef={portalRef}
                    />
                  </th>
                );
              })}
            </tr>
          </thead>

          <tbody ref={tbodyRef} data-tb-part="body" onClickCapture={handlePartClick('body')}>
            {rows.length === 0 ? (
              <tr>
                <td
                  colSpan={columns.length + (selectable ? 1 : 0)}
                  className="vi-table-empty"
                >
                  <motion.div
                    className="vi-table-empty-inner"
                    initial={{ opacity: 0, y: 6, scale: 0.985 }}
                    animate={{
                      opacity: 1,
                      y: 0,
                      scale: 1,
                      transition: { duration: VI_DURATION_ENTER, ease: VI_EASE }
                    }}
                  >
                    <div className="vi-table-empty-emblem" aria-hidden="true">
                      <span className="vi-table-empty-dot-a" />
                      <span className="vi-table-empty-dot-b" />
                      <span className="vi-table-empty-dot-c" />
                      <div className="vi-table-empty-ring">
                        <ViLibraryUiIcon name={emptyIcon} size={20} strokeWidth={1.65} />
                      </div>
                    </div>
                    <strong>{emptyTitle}</strong>
                    <p>{emptyDescription}</p>
                    {emptyAction && <div className="vi-table-empty-actions">{emptyAction}</div>}
                  </motion.div>
                </td>
              </tr>
            ) : (
              rows.map((row, rowIdx) => {
                const id = getRowId(row);
                const isSelected = selectedSet.has(id);
                return (
                  <tr
                    key={id}
                    data-row-index={rowIdx}
                    data-selected={isSelected || undefined}
                  >
                    {selectable && (
                      <td
                        className="vi-table-check-col"
                        onPointerDown={(e) => startRowDragSelect(e, rowIdx, id)}
                        onClick={(e) => {
                          if (pointerToggledRef.current) {
                            e.preventDefault();
                            e.stopPropagation();
                          }
                        }}
                      >
                        <ViCheckbox
                          size="sm"
                          cardStyle="filled"
                          checked={isSelected}
                          onChange={(checked) => {
                            if (!pointerToggledRef.current) toggleRow(id, checked);
                          }}
                          aria-label={`Select row ${id}`}
                        />
                      </td>
                    )}
                    {columns.map((col, idx) => {
                      const useRowHeader =
                        col.isRowHeader || (idx === 0 && !columns.some((c) => c.isRowHeader));
                      if (useRowHeader) {
                        return (
                          <th
                            key={col.id}
                            scope="row"
                            className={colClass(col)}
                          >
                            {col.cell(row)}
                          </th>
                        );
                      }
                      return (
                        <td
                          key={col.id}
                          data-label={col.header}
                          className={colClass(col)}
                        >
                          {col.cell(row)}
                        </td>
                      );
                    })}
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
        </div>
      </div>

      {/* Vi Design System Horizontal Scrollbar (replaces native horizontal bar) */}
      <AnimatePresence initial={false}>
        {scrollX.canScroll && (
          <motion.div
            key="table-xbar"
            className="vi-table-xbar"
            initial={{ opacity: 0, height: 0, marginTop: 0 }}
            animate={{
              opacity: 1,
              height: 'auto',
              marginTop: 8,
              transition: { duration: VI_DURATION_ENTER, ease: VI_EASE }
            }}
            exit={{
              opacity: 0,
              height: 0,
              marginTop: 0,
              transition: { duration: VI_DURATION_EXIT, ease: VI_EASE }
            }}
          >
            <ViScrollbar
              orientation="horizontal"
              size="md"
              showTrack
              length="100%"
              value={scrollX.progress}
              thumbRatio={scrollX.ratio}
              ariaLabel="Scroll table horizontally"
              onChange={(v) => {
                const el = scrollRef.current;
                if (!el) return;
                el.scrollLeft = v * Math.max(0, el.scrollWidth - el.clientWidth);
              }}
            />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Live region announcing sort & filter changes */}
      <div role="status" aria-live="polite" className="vi-sr-only">
        {liveAnnouncement}
      </div>

      {/* 5. Custom Connected SC1 Footer or Infinite Scroll Bar (Smooth Height Collapse/Expand) */}
      <AnimatePresence initial={false}>
        {hasFooter && (
          <motion.div
            key="table-footer-wrap"
            className="vi-table-footer-wrap"
            data-tb-part="footer"
            onClickCapture={handlePartClick('footer')}
            initial={{ opacity: 0, height: 0, marginTop: 0, overflow: 'hidden' }}
            animate={{
              opacity: 1,
              height: 'auto',
              marginTop: maxBodyHeight ? 8 : 14,
              transition: { duration: VI_DURATION_ENTER, ease: VI_EASE },
              transitionEnd: { overflow: 'visible' }
            }}
            exit={{
              opacity: 0,
              height: 0,
              marginTop: 0,
              overflow: 'hidden',
              transition: { duration: VI_DURATION_EXIT, ease: VI_EASE }
            }}
          >
            {renderHandlePill('footer', 'Footer')}
            {pagination ? (
              <ViTableFooterBar {...pagination} />
            ) : infiniteScroll ? (
              <div className="vi-table-infinite-footer">
                {infiniteScroll.showRange !== false ? (
                  <span className="vi-table-page-info">
                    Showing {infiniteScroll.loadedItems} of {infiniteScroll.totalItems}
                  </span>
                ) : (
                  <span />
                )}
                <div className="vi-table-infinite-status">
                  {infiniteScroll.loading ? (
                    <>
                      <span className="vi-table-infinite-dot" aria-hidden="true" />
                      <span>Loading more…</span>
                    </>
                  ) : infiniteScroll.hasMore ? (
                    <ViButton variant="outline" size="sm" onClick={infiniteScroll.onLoadMore}>
                      Load more
                    </ViButton>
                  ) : (
                    <span>All {infiniteScroll.totalItems} records loaded</span>
                  )}
                </div>
              </div>
            ) : null}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Portal layer for column-header filter menus (outside horizontal scroller) */}
      <div ref={portalRef} className="vi-table-portal-layer" />
    </div>
  );

  if (!aboveHeader) return tableShell;

  return (
    <div
      className="vi-table-block"
      data-inspect={inspectMode ? 'true' : undefined}
      data-focused-part={focusedPart ?? undefined}
    >
      <AnimatePresence initial={false}>
        <motion.div
          key="vi-table-above"
          className="vi-table-above"
          data-tb-part="header"
          onClickCapture={handlePartClick('header')}
          initial={{ opacity: 0, height: 0, marginBottom: 0 }}
          animate={{
            opacity: 1,
            height: 'auto',
            marginBottom: 14,
            transition: { duration: VI_DURATION_ENTER, ease: VI_EASE }
          }}
          exit={{
            opacity: 0,
            height: 0,
            marginBottom: 0,
            transition: { duration: VI_DURATION_EXIT, ease: VI_EASE }
          }}
        >
          {aboveHeader}
          {renderHandlePill('header', 'Header')}
        </motion.div>
      </AnimatePresence>
      {tableShell}
    </div>
  );
}

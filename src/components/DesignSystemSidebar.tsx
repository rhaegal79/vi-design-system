import { useCallback, useEffect, useId, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { VI_DURATION_ENTER, VI_DURATION_EXIT, VI_EASE, VI_ENTER } from '../../packages/motion';
import { ViScrollArea } from '../../packages/scroll-fields';
import type { DocPage } from './ComponentHeader';

export const FIGMA_FILE_BASE =
  'https://www.figma.com/design/bvsUSCCHjHugSou93igOWZ/TC-%7C--Design-System';
export const GITHUB_DS_BASE = 'https://github.com/rhaegal79/vi-design-system';

export interface DsNavItem {
  id: DocPage;
  label: string;
  figmaNodeId: string;
  githubUrl: string;
  keywords?: string[];
}

export interface DsNavGroup {
  id: 'foundations' | 'base-components' | 'compound-components';
  label: string;
  figmaNodeId: string;
  defaultExpanded: boolean;
  items: DsNavItem[];
}

export const DS_NAV_TREE: DsNavGroup[] = [
  {
    id: 'foundations',
    label: 'Foundations',
    figmaNodeId: '207-358',
    defaultExpanded: false,
    items: [
      {
        id: 'colors',
        label: 'Colors',
        figmaNodeId: '375-2',
        githubUrl: GITHUB_DS_BASE,
        keywords: ['tokens', 'primitives', 'theme', 'palette', 'semantic', 'surfaces']
      },
      {
        id: 'typography',
        label: 'Typography',
        figmaNodeId: '392-2',
        githubUrl: GITHUB_DS_BASE,
        keywords: ['satoshi', 'font', 'type', 'scale', 'weights', 'display', 'text']
      },
      {
        id: 'spacing-radius-grids',
        label: 'Spacing, Radius & Grids',
        figmaNodeId: '342-2',
        githubUrl: GITHUB_DS_BASE,
        keywords: ['space', 'padding', 'squircle', 'corner', 'layout', 'ios', 'grid']
      },
      {
        id: 'foundation-icons',
        label: 'Icons',
        figmaNodeId: '41-9',
        githubUrl: 'https://github.com/rhaegal79/vi-icons',
        keywords: ['svg', 'ui', 'flags', 'social', 'ai', 'apps', 'payments', 'cursors', 'file types']
      }
    ]
  },
  {
    id: 'base-components',
    label: 'Base Components',
    figmaNodeId: '154-358',
    defaultExpanded: true,
    items: [
      {
        id: 'badges',
        label: 'Badges',
        figmaNodeId: '94-144',
        githubUrl: `${GITHUB_DS_BASE}/tree/main/packages/badges`,
        keywords: ['status', 'label', 'pill', 'indicator']
      },
      {
        id: 'buttons',
        label: 'Buttons',
        figmaNodeId: '155-527',
        githubUrl: `${GITHUB_DS_BASE}/tree/main/packages/react`,
        keywords: ['action', 'cta', 'primary', 'secondary', 'outline', 'ghost', 'destructive']
      },
      {
        id: 'button-groups',
        label: 'Button Groups',
        figmaNodeId: '181-358',
        githubUrl: `${GITHUB_DS_BASE}/tree/main/packages/button-groups`,
        keywords: ['segmented', 'split', 'toolbar']
      },
      {
        id: 'inputs',
        label: 'Inputs',
        figmaNodeId: '227-2',
        githubUrl: `${GITHUB_DS_BASE}/tree/main/packages/inputs`,
        keywords: ['text', 'field', 'form', 'search', 'textarea']
      },
      {
        id: 'checkboxes',
        label: 'Checkboxes & Radios',
        figmaNodeId: '253-2',
        githubUrl: `${GITHUB_DS_BASE}/tree/main/packages/selection`,
        keywords: ['selection', 'checkbox', 'radio', 'card', 'form']
      },
      {
        id: 'toggles',
        label: 'Toggles',
        figmaNodeId: '260-1184',
        githubUrl: `${GITHUB_DS_BASE}/tree/main/packages/toggles`,
        keywords: ['switch', 'boolean', 'on', 'off']
      },
      {
        id: 'breadcrumbs',
        label: 'Breadcrumbs',
        figmaNodeId: '267-2',
        githubUrl: `${GITHUB_DS_BASE}/tree/main/packages/breadcrumbs`,
        keywords: ['navigation', 'path', 'trail']
      },
      {
        id: 'progress-sliders',
        label: 'Progress & Sliders',
        figmaNodeId: '281-2',
        githubUrl: `${GITHUB_DS_BASE}/tree/main/packages/progress-sliders`,
        keywords: ['range', 'bar', 'meter', 'slider', 'progress']
      },
      {
        id: 'tags-chips',
        label: 'Tags & Chips',
        figmaNodeId: '287-2',
        githubUrl: `${GITHUB_DS_BASE}/tree/main/packages/tags-chips`,
        keywords: ['filter', 'token', 'dismissible', 'chip', 'tag']
      },
      {
        id: 'tooltips',
        label: 'Tooltips',
        figmaNodeId: '293-436',
        githubUrl: `${GITHUB_DS_BASE}/tree/main/packages/tooltips`,
        keywords: ['hint', 'popover', 'rich', 'hover']
      },
      {
        id: 'avatars',
        label: 'Avatars',
        figmaNodeId: '305-2',
        githubUrl: `${GITHUB_DS_BASE}/tree/main/packages/avatars`,
        keywords: ['profile', 'user', 'status', 'presence', 'photo']
      },
      {
        id: 'dropdowns',
        label: 'Dropdowns',
        figmaNodeId: '264-2',
        githubUrl: `${GITHUB_DS_BASE}/tree/main/packages/dropdowns`,
        keywords: ['select', 'menu', 'picker', 'options']
      },
      {
        id: 'scroll-fields',
        label: 'Scroll Fields',
        figmaNodeId: '313-2',
        githubUrl: `${GITHUB_DS_BASE}/tree/main/packages/scroll-fields`,
        keywords: ['scrollbar', 'overflow', 'track', 'handle']
      },
      {
        id: 'snackbars-toasts',
        label: 'Snackbars & Toasts',
        figmaNodeId: '329-2',
        githubUrl: `${GITHUB_DS_BASE}/tree/main/packages/snackbars-toasts`,
        keywords: ['notification', 'alert', 'feedback', 'banner', 'toast']
      }
    ]
  },
  {
    id: 'compound-components',
    label: 'Compound Components',
    figmaNodeId: '0-1',
    defaultExpanded: false,
    items: [
      {
        id: 'tables',
        label: 'Tables',
        figmaNodeId: '0-1',
        githubUrl: `${GITHUB_DS_BASE}/tree/main/packages/tables`,
        keywords: ['data', 'grid', 'rows', 'cells', 'filter', 'sort', 'pagination', 'responsive']
      }
    ]
  }
];

export function getDocPageMeta(page: DocPage): {
  group: DsNavGroup;
  item: DsNavItem;
  figmaUrl: string;
} {
  for (const group of DS_NAV_TREE) {
    const item = group.items.find((x) => x.id === page);
    if (item) {
      return {
        group,
        item,
        figmaUrl: `${FIGMA_FILE_BASE}?node-id=${item.figmaNodeId}`
      };
    }
  }
  const fallbackGroup = DS_NAV_TREE[1];
  const fallbackItem = fallbackGroup.items[1];
  return {
    group: fallbackGroup,
    item: fallbackItem,
    figmaUrl: `${FIGMA_FILE_BASE}?node-id=${fallbackItem.figmaNodeId}`
  };
}

function GroupIcon({ id }: { id: DsNavGroup['id'] }) {
  if (id === 'foundations') {
    return (
      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M12 3 3 8l9 5 9-5-9-5Z" />
        <path d="m3 12 9 5 9-5" />
        <path d="m3 16 9 5 9-5" />
      </svg>
    );
  }
  if (id === 'compound-components') {
    return (
      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <rect x="3" y="4" width="18" height="16" rx="3" />
        <path d="M3 10h18M9 10v10" />
      </svg>
    );
  }
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="3" y="3" width="8" height="8" rx="2" />
      <rect x="13" y="3" width="8" height="8" rx="2" />
      <rect x="3" y="13" width="8" height="8" rx="2" />
      <rect x="13" y="13" width="8" height="8" rx="2" />
    </svg>
  );
}

interface SidebarTreeContentProps {
  page: DocPage;
  query: string;
  onQueryChange: (val: string) => void;
  expanded: Record<string, boolean>;
  onToggleGroup: (groupId: string) => void;
  onSelectItem: (id: DocPage) => void;
  inputId: string;
  inputRef?: React.RefObject<HTMLInputElement | null>;
}

function SidebarTreeContent({
  page,
  query,
  onQueryChange,
  expanded,
  onToggleGroup,
  onSelectItem,
  inputId,
  inputRef
}: SidebarTreeContentProps) {
  const prefersReduced = useReducedMotion();
  const navRef = useRef<HTMLElement | null>(null);
  const linkRefs = useRef<Record<string, HTMLAnchorElement | null>>({});
  const [pill, setPill] = useState<{ x: number; y: number; width: number; height: number } | null>(null);
  const [dragging, setDragging] = useState(false);
  const [previewId, setPreviewId] = useState<DocPage | null>(null);
  const suppressClickRef = useRef(false);
  const dragMeta = useRef<{
    pointerId: number;
    startY: number;
    moved: boolean;
    rects: { id: DocPage; x: number; y: number; width: number; height: number; centerY: number }[];
    minY: number;
    maxY: number;
    lastY: number;
    pillH: number;
  } | null>(null);

  const trimmed = query.trim().toLowerCase();

  const filteredGroups = useMemo(() => {
    if (!trimmed) return DS_NAV_TREE;
    return DS_NAV_TREE.map((group) => {
      const groupMatch = group.label.toLowerCase().includes(trimmed);
      const items = groupMatch
        ? group.items
        : group.items.filter(
            (item) =>
              item.label.toLowerCase().includes(trimmed) ||
              item.id.toLowerCase().includes(trimmed) ||
              item.keywords?.some((kw) => kw.includes(trimmed))
          );
      return { ...group, items };
    }).filter((g) => g.items.length > 0);
  }, [trimmed]);

  const highlightedId = dragging && previewId ? previewId : page;
  const activeGroup = filteredGroups.find((g) => g.items.some((i) => i.id === page));
  const isActiveGroupOpen = Boolean(
    activeGroup && (trimmed ? true : expanded[activeGroup.id])
  );

  const syncPill = useCallback(() => {
    const nav = navRef.current;
    const el = linkRefs.current[page];
    if (!nav || !el || el.offsetParent === null) {
      return;
    }
    const nRect = nav.getBoundingClientRect();
    const r = el.getBoundingClientRect();
    setPill({
      x: r.left - nRect.left,
      y: r.top - nRect.top,
      width: r.width,
      height: r.height
    });
  }, [page]);

  useLayoutEffect(() => {
    if (!dragging) syncPill();
  }, [dragging, syncPill, expanded, filteredGroups]);

  useEffect(() => {
    const nav = navRef.current;
    if (!nav) return;
    const ro = new ResizeObserver(() => {
      if (!dragging) syncPill();
    });
    ro.observe(nav);
    return () => ro.disconnect();
  }, [dragging, syncPill]);

  const findNearestLink = (
    centerY: number,
    rects: { id: DocPage; x: number; y: number; width: number; height: number; centerY: number }[]
  ) => {
    let best = rects[0];
    let bestDist = Infinity;
    for (const r of rects) {
      const d = Math.abs(r.centerY - centerY);
      if (d < bestDist) {
        bestDist = d;
        best = r;
      }
    }
    return best;
  };

  const onNavPointerDown = (e: React.PointerEvent<HTMLElement>) => {
    if (e.button !== 0 || e.pointerType === 'touch') return;
    const target = e.target as HTMLElement | null;
    if (!target?.closest('.ds-tree-link')) return;
    const nav = navRef.current;
    if (!nav) return;

    const nRect = nav.getBoundingClientRect();
    const rects: { id: DocPage; x: number; y: number; width: number; height: number; centerY: number }[] = [];
    for (const g of filteredGroups) {
      const isOpen = trimmed ? true : Boolean(expanded[g.id]);
      if (!isOpen) continue;
      for (const item of g.items) {
        const el = linkRefs.current[item.id];
        if (!el || el.offsetParent === null) continue;
        const r = el.getBoundingClientRect();
        const y = r.top - nRect.top;
        rects.push({
          id: item.id,
          x: r.left - nRect.left,
          y,
          width: r.width,
          height: r.height,
          centerY: y + r.height / 2
        });
      }
    }
    if (!rects.length) return;
    const activeRect = rects.find((r) => r.id === page) ?? rects[0];
    const last = rects[rects.length - 1];
    dragMeta.current = {
      pointerId: e.pointerId,
      startY: e.clientY,
      moved: false,
      rects,
      minY: rects[0].y,
      maxY: Math.max(rects[0].y, last.y),
      lastY: activeRect.y,
      pillH: activeRect.height
    };
  };

  const onNavPointerMove = (e: React.PointerEvent<HTMLElement>) => {
    const meta = dragMeta.current;
    const nav = navRef.current;
    if (!meta || !nav) return;

    if (!meta.moved && Math.abs(e.clientY - meta.startY) > 4) {
      meta.moved = true;
      setDragging(true);
      nav.setPointerCapture(meta.pointerId);
    }
    if (!meta.moved) return;

    const nRect = nav.getBoundingClientRect();
    const localY = e.clientY - nRect.top;
    const nearest = findNearestLink(localY, meta.rects);
    const h = nearest ? nearest.height : meta.pillH;
    const clampedY = Math.max(meta.minY, Math.min(meta.maxY, localY - h / 2));

    meta.lastY = clampedY;
    meta.pillH = h;
    setPill({
      x: nearest.x,
      y: clampedY,
      width: nearest.width,
      height: h
    });
    if (nearest) setPreviewId(nearest.id);
  };

  const finishNavDrag = (e: React.PointerEvent<HTMLElement>) => {
    const meta = dragMeta.current;
    const nav = navRef.current;
    if (!meta) return;

    if (meta.moved) {
      if (nav && nav.hasPointerCapture(meta.pointerId)) {
        nav.releasePointerCapture(meta.pointerId);
      }
      const nearest = findNearestLink(meta.lastY + meta.pillH / 2, meta.rects);
      setDragging(false);
      setPreviewId(null);
      dragMeta.current = null;
      suppressClickRef.current = true;
      window.setTimeout(() => {
        suppressClickRef.current = false;
      }, 60);

      if (nearest) {
        setPill({
          x: nearest.x,
          y: nearest.y,
          width: nearest.width,
          height: nearest.height
        });
        onSelectItem(nearest.id);
      } else {
        syncPill();
      }
      e.preventDefault();
    } else {
      dragMeta.current = null;
    }
  };

  return (
    <div className="ds-sidebar-shell">
      <div className="ds-filter-wrap">
        <div className="ds-filter-box">
          <svg
            className="ds-filter-icon"
            width="15"
            height="15"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.9"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <circle cx="11" cy="11" r="7" />
            <path d="m20 20-3.5-3.5" />
          </svg>
          <input
            ref={inputRef}
            id={inputId}
            type="text"
            className="ds-filter-input"
            placeholder="Search"
            aria-label="Search design system sections"
            value={query}
            onChange={(e) => onQueryChange(e.target.value)}
            autoComplete="off"
            spellCheck={false}
          />
          {query ? (
            <button
              type="button"
              className="ds-filter-clear"
              aria-label="Clear search"
              onClick={() => onQueryChange('')}
            >
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true">
                <path d="M18 6 6 18M6 6l12 12" />
              </svg>
            </button>
          ) : (
            <kbd className="ds-search-kbd" aria-hidden="true">/</kbd>
          )}
        </div>
      </div>

      <ViScrollArea
        orientation="vertical"
        size="sm"
        fade
        inset={6}
        className="ds-tree-scroll"
        ariaLabel="Design system navigation"
      >
        <nav
          ref={navRef}
          className={`ds-tree-nav${dragging ? ' is-dragging' : ''}`}
          aria-label="Design system"
          onPointerDown={onNavPointerDown}
          onPointerMove={onNavPointerMove}
          onPointerUp={finishNavDrag}
          onPointerCancel={finishNavDrag}
        >
          {pill && (
            <motion.span
              aria-hidden="true"
              className="ds-tree-active-pill"
              initial={false}
              animate={{
                x: pill.x,
                y: pill.y,
                width: pill.width,
                height: pill.height,
                scale: dragging ? 1.02 : 1,
                opacity: isActiveGroupOpen ? 1 : 0
              }}
              transition={dragging || prefersReduced ? { duration: 0 } : VI_ENTER}
            />
          )}
          {filteredGroups.length === 0 ? (
            <div className="ds-tree-empty">
              <span>No matches for &ldquo;{query.trim()}&rdquo;</span>
              <button type="button" onClick={() => onQueryChange('')}>
                Clear filter
              </button>
            </div>
          ) : (
            <ul className="ds-tree-root">
              {filteredGroups.map((group) => {
                const hasActiveChild = group.items.some((i) => i.id === page);
                const isOpen = trimmed ? true : Boolean(expanded[group.id]);
                const listId = `ds-group-${group.id}`;

                return (
                  <li key={group.id} className="ds-tree-branch">
                    <button
                      type="button"
                      className={`ds-tree-group${hasActiveChild ? ' has-active' : ''}`}
                      aria-expanded={isOpen}
                      aria-controls={listId}
                      onClick={() => onToggleGroup(group.id)}
                    >
                      <svg
                        className={`ds-tree-chevron${isOpen ? ' is-open' : ''}`}
                        width="11"
                        height="11"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2.3"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        aria-hidden="true"
                      >
                        <path d="m9 6 6 6-6 6" />
                      </svg>
                      <span className="ds-tree-group-icon">
                        <GroupIcon id={group.id} />
                      </span>
                      <span className="ds-tree-group-label">{group.label}</span>
                      <span className="ds-tree-group-count">{group.items.length}</span>
                    </button>

                    <AnimatePresence initial={false}>
                      {isOpen && (
                        <motion.ul
                          key={listId}
                          id={listId}
                          className="ds-tree-children"
                          initial={prefersReduced ? false : { height: 0, opacity: 0 }}
                          animate={{
                            height: 'auto',
                            opacity: 1,
                            transition: prefersReduced
                              ? { duration: 0 }
                              : {
                                  height: { duration: VI_DURATION_ENTER, ease: VI_EASE },
                                  opacity: { duration: VI_DURATION_ENTER, ease: VI_EASE }
                                }
                          }}
                          exit={
                            prefersReduced
                              ? { opacity: 0, transition: { duration: 0 } }
                              : {
                                  height: 0,
                                  opacity: 0,
                                  transition: {
                                    height: { duration: VI_DURATION_EXIT, ease: VI_EASE },
                                    opacity: { duration: VI_DURATION_EXIT * 0.85, ease: VI_EASE }
                                  }
                                }
                          }
                          style={{ overflow: 'hidden' }}
                          onUpdate={() => {
                            if (!dragging) syncPill();
                          }}
                          onAnimationComplete={() => {
                            if (!dragging) syncPill();
                          }}
                        >
                          {group.items.map((item) => {
                            const active = item.id === page;
                            const highlighted = item.id === highlightedId;
                            return (
                              <li key={item.id}>
                                <a
                                  ref={(el) => {
                                    linkRefs.current[item.id] = el;
                                  }}
                                  href={`#${item.id}`}
                                  className={`ds-tree-link${highlighted ? ' is-active' : ''}`}
                                  aria-current={active ? 'page' : undefined}
                                  onDragStart={(e) => e.preventDefault()}
                                  onClick={(e) => {
                                    e.preventDefault();
                                    if (suppressClickRef.current) return;
                                    onSelectItem(item.id);
                                  }}
                                >
                                  {item.label}
                                </a>
                              </li>
                            );
                          })}
                        </motion.ul>
                      )}
                    </AnimatePresence>
                  </li>
                );
              })}
            </ul>
          )}
        </nav>
      </ViScrollArea>

      <a
        href={`${FIGMA_FILE_BASE}?node-id=0-1`}
        target="_blank"
        rel="noreferrer"
        className="ds-sync-foot"
      >
        <span className="ds-sync-dot" aria-hidden="true" />
        <span>Synced with Figma</span>
        <span className="ds-sync-arrow" aria-hidden="true">↗</span>
      </a>
    </div>
  );
}

export interface DesignSystemSidebarProps {
  page: DocPage;
  onPageChange: (page: DocPage) => void;
}

export function DesignSystemSidebar({ page, onPageChange }: DesignSystemSidebarProps) {
  const [query, setQuery] = useState('');
  const [expanded, setExpanded] = useState<Record<string, boolean>>(() => {
    const activeGroupId = getDocPageMeta(page).group.id;
    return { [activeGroupId]: true };
  });

  const drawerRef = useRef<HTMLDialogElement>(null);
  const scrollerRef = useRef<HTMLDivElement>(null);
  const sheetRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const desktopInputRef = useRef<HTMLInputElement>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);

  const drawerId = `ds-drawer-${useId().replace(/:/g, '')}`;
  const desktopFilterId = `ds-filter-${useId().replace(/:/g, '')}`;
  const mobileFilterId = `ds-filter-m-${useId().replace(/:/g, '')}`;

  const activeMeta = useMemo(() => getDocPageMeta(page), [page]);

  // Press "/" to focus the desktop sidebar Search pill
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== '/' || e.metaKey || e.ctrlKey || e.altKey) return;
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable)
      ) {
        return;
      }
      const input = desktopInputRef.current;
      if (input && input.offsetParent !== null) {
        e.preventDefault();
        input.focus();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  // Auto-expand only the branch containing the active route
  useEffect(() => {
    setExpanded((prev) => {
      const openIds = Object.keys(prev).filter((k) => prev[k]);
      if (openIds.length === 1 && openIds[0] === activeMeta.group.id) return prev;
      return { [activeMeta.group.id]: true };
    });
  }, [activeMeta.group.id]);

  const toggleGroup = (groupId: string) => {
    setExpanded((prev) => (prev[groupId] ? {} : { [groupId]: true }));
  };

  // Native <dialog> scroll-snap drawer wiring (Modern Web Guidance navigation-drawer)
  useEffect(() => {
    const drawer = drawerRef.current;
    const scroller = scrollerRef.current;
    const sheet = sheetRef.current;
    if (!drawer || !scroller || !sheet) return;

    const visibleThreshold = 1 / Math.max(320, window.innerWidth);
    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[entries.length - 1];
        if (!entry) return;
        if (entry.intersectionRatio < visibleThreshold && drawer.open) {
          drawer.close();
          setDrawerOpen(false);
        } else if (entry.intersectionRatio >= 0.99) {
          setDrawerOpen(true);
        }
      },
      { root: drawer, threshold: [visibleThreshold, 1] }
    );
    observer.observe(sheet);

    const onScrollFallback = () => {
      if (sheet.offsetWidth <= 0) return;
      const ratio = Math.max(0, Math.min(1, 1 - scroller.scrollLeft / sheet.offsetWidth));
      drawer.style.setProperty('--ds-drawer-backdrop', String(ratio));
    };

    const needsBackdropFallback = !CSS.supports('animation-timeline: scroll()');
    if (needsBackdropFallback) {
      scroller.addEventListener('scroll', onScrollFallback, { passive: true });
    }

    return () => {
      observer.disconnect();
      if (needsBackdropFallback) {
        scroller.removeEventListener('scroll', onScrollFallback);
      }
    };
  }, []);

  const openDrawer = async () => {
    const drawer = drawerRef.current;
    const scroller = scrollerRef.current;
    if (!drawer || !scroller) return;
    if (!drawer.open) drawer.showModal();
    if (!CSS.supports('scroll-initial-target', 'nearest')) {
      scroller.scrollTo({ left: scroller.offsetWidth, behavior: 'instant' as ScrollBehavior });
      await new Promise<void>((r) => requestAnimationFrame(() => requestAnimationFrame(() => r())));
    }
    scroller.scrollTo({ left: 0, behavior: 'auto' });
  };

  const closeDrawer = () => {
    const drawer = drawerRef.current;
    const scroller = scrollerRef.current;
    if (!drawer || !scroller || !drawer.open) return;
    scroller.scrollTo({ left: scroller.offsetWidth, behavior: 'auto' });
  };

  const handleSelectDesktop = (id: DocPage) => {
    onPageChange(id);
  };

  const handleSelectMobile = (id: DocPage) => {
    onPageChange(id);
    closeDrawer();
  };

  return (
    <>
      {/* Mobile / Tablet Compact Trigger Bar */}
      <div className="ds-mobile-bar">
        <button
          ref={triggerRef}
          type="button"
          className="ds-mobile-trigger"
          aria-expanded={drawerOpen}
          aria-controls={drawerId}
          onClick={openDrawer}
        >
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" aria-hidden="true">
            <path d="M4 6h16M4 12h16M4 18h10" />
          </svg>
          <span className="ds-mobile-trigger-group">{activeMeta.group.label}</span>
          <span className="ds-mobile-trigger-sep" aria-hidden="true">/</span>
          <span className="ds-mobile-trigger-page">{activeMeta.item.label}</span>
        </button>
      </div>

      {/* Desktop Sticky Left Sidebar */}
      <aside className="ds-sidebar" aria-label="Design system sidebar">
        <SidebarTreeContent
          page={page}
          query={query}
          onQueryChange={setQuery}
          expanded={expanded}
          onToggleGroup={toggleGroup}
          onSelectItem={handleSelectDesktop}
          inputId={desktopFilterId}
          inputRef={desktopInputRef}
        />
      </aside>

      {/* Mobile Swipeable Navigation Drawer (<dialog> + scroll snap) */}
      <dialog
        ref={drawerRef}
        id={drawerId}
        className="ds-drawer"
        aria-label="Design system navigation"
        onClick={(e) => {
          if (sheetRef.current && !sheetRef.current.contains(e.target as Node)) {
            closeDrawer();
          }
        }}
        onCancel={(e) => {
          if (e.cancelable) {
            e.preventDefault();
            closeDrawer();
          }
        }}
      >
        <div ref={scrollerRef} className="ds-drawer-scroller">
          <div ref={sheetRef} className="ds-drawer-sheet">
            <div className="ds-drawer-head">
              <span className="ds-drawer-title">Design System</span>
              <button
                type="button"
                className="ds-drawer-close"
                aria-label="Close navigation menu"
                autoFocus
                onClick={closeDrawer}
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                  <path d="M18 6 6 18M6 6l12 12" />
                </svg>
              </button>
            </div>
            <SidebarTreeContent
              page={page}
              query={query}
              onQueryChange={setQuery}
              expanded={expanded}
              onToggleGroup={toggleGroup}
              onSelectItem={handleSelectMobile}
              inputId={mobileFilterId}
            />
          </div>
        </div>
      </dialog>
    </>
  );
}

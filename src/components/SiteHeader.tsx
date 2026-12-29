import { useCallback, useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { VI_DURATION_ENTER, VI_DURATION_EXIT, VI_EASE, VI_ENTER } from '../../packages/motion';

export type SiteSection =
  | 'home'
  | 'components'
  | 'icons'
  | 'developers'
  | 'vibe-coders'
  | 'designers'
  | 'features'
  | 'docs'
  | 'contact';

export interface ProductNavItem {
  id: SiteSection;
  title: string;
  description: string;
  href: string;
}

export const PRODUCT_NAV_ITEMS: ProductNavItem[] = [
  {
    id: 'developers',
    title: 'Vi for Developers',
    description: 'React, Vue, Angular, Tailwind & CSS packages',
    href: '#developers'
  },
  {
    id: 'vibe-coders',
    title: 'Vi for Vibe Coders',
    description: 'Copyable AI prompts, token rules & snippets',
    href: '#vibe-coders'
  },
  {
    id: 'designers',
    title: 'Vi for Designers',
    description: 'Token-bound Figma library, grids & squircles',
    href: '#designers'
  },
  {
    id: 'icons',
    title: 'Vi Icon Pack',
    description: '1,495 UI icons + 1,224 brand, flag & file assets',
    href: '#icons'
  }
];

const MIDDLE_LINKS: { id: SiteSection; label: string; href: string }[] = [
  { id: 'features', label: 'Features', href: '#features' },
  { id: 'components', label: 'Design System', href: '#buttons' },
  { id: 'docs', label: 'Docs', href: '#docs' },
  { id: 'contact', label: 'Contact', href: '#contact' }
];

const PRODUCT_IDS = new Set<SiteSection>(['developers', 'vibe-coders', 'designers', 'icons']);

export interface SiteHeaderProps {
  section: SiteSection;
  onSelectSection: (section: SiteSection) => void;
  theme: 'dark' | 'light';
  onToggleTheme: () => void;
  onResetAll?: () => void;
  onOpenFreeAccess: () => void;
  user?: { name: string; email: string } | null;
}

export function SiteHeader({
  section,
  onSelectSection,
  theme,
  onToggleTheme,
  onResetAll,
  onOpenFreeAccess,
  user
}: SiteHeaderProps) {
  const headerRef = useRef<HTMLElement>(null);
  const innerRef = useRef<HTMLDivElement>(null);
  const navRef = useRef<HTMLElement>(null);
  const menuListRef = useRef<HTMLUListElement>(null);
  const dropdownItemRef = useRef<HTMLLIElement>(null);
  const dropdownBtnRef = useRef<HTMLButtonElement>(null);
  const submenuRef = useRef<HTMLUListElement>(null);

  const prefersReduced = useReducedMotion();
  const [isWide, setIsWide] = useState(true);
  const [submenuOpen, setSubmenuOpen] = useState(false);
  const navItemRefs = useRef<Record<string, HTMLElement | null>>({});
  const [navPill, setNavPill] = useState<{ x: number; width: number } | null>(null);
  const [navDragging, setNavDragging] = useState(false);
  const [previewNavKey, setPreviewNavKey] = useState<string | null>(null);
  const navDragMeta = useRef<{
    pointerId: number;
    startX: number;
    moved: boolean;
    pillW: number;
    rects: { key: string; left: number; width: number; center: number }[];
    minX: number;
    lastX: number;
  } | null>(null);
  const suppressNavClickRef = useRef(false);

  const activeNavKey =
    section === 'home' ? '' : PRODUCT_IDS.has(section) ? 'products' : section;
  const highlightedNavKey = navDragging && previewNavKey ? previewNavKey : activeNavKey;
  const NAV_KEYS = ['products', ...MIDDLE_LINKS.map((l) => l.id)];

  const isWideRef = useRef(true);
  const lastHeaderWidthRef = useRef(0);
  const hoverPreviewRef = useRef(false);
  const menuId = `vi-site-menu-${useId().replace(/:/g, '')}`;
  const submenuId = `vi-products-menu-${useId().replace(/:/g, '')}`;

  const isProductActive = PRODUCT_IDS.has(section);

  const syncNavPill = useCallback(() => {
    if (!isWideRef.current) return;
    if (!activeNavKey) {
      setNavPill(null);
      return;
    }
    const el = navItemRefs.current[activeNavKey];
    if (!el) return;
    setNavPill({ x: el.offsetLeft, width: el.offsetWidth });
  }, [activeNavKey]);

  useLayoutEffect(() => {
    if (isWide && !navDragging) syncNavPill();
  }, [isWide, navDragging, syncNavPill]);

  useEffect(() => {
    const list = menuListRef.current;
    if (!list) return;
    const ro = new ResizeObserver(() => {
      if (!navDragging) syncNavPill();
    });
    ro.observe(list);
    const onResize = () => {
      if (!navDragging) syncNavPill();
    };
    window.addEventListener('resize', onResize);
    return () => {
      ro.disconnect();
      window.removeEventListener('resize', onResize);
    };
  }, [navDragging, syncNavPill]);

  const onNavPointerDown = (e: React.PointerEvent<HTMLUListElement>) => {
    const list = menuListRef.current;
    if (e.button !== 0 || !isWideRef.current || !list) return;
    const lRect = list.getBoundingClientRect();
    const borderL = list.clientLeft || 0;
    const rects: { key: string; left: number; width: number; center: number }[] = [];
    for (const key of NAV_KEYS) {
      const el = navItemRefs.current[key];
      if (!el) continue;
      const r = el.getBoundingClientRect();
      const left = r.left - lRect.left - borderL;
      rects.push({ key, left, width: r.width, center: left + r.width / 2 });
    }
    if (!rects.length) return;
    const activeRect = rects.find((r) => r.key === activeNavKey) ?? rects[0];
    navDragMeta.current = {
      pointerId: e.pointerId,
      startX: e.clientX,
      moved: false,
      pillW: activeRect.width,
      rects,
      minX: rects[0].left,
      lastX: activeRect.left
    };
  };

  const findNearestNav = (
    centerX: number,
    rects: { key: string; left: number; width: number; center: number }[]
  ) => {
    let best = rects[0];
    let bestDist = Infinity;
    for (const r of rects) {
      const d = Math.abs(r.center - centerX);
      if (d < bestDist) {
        bestDist = d;
        best = r;
      }
    }
    return best;
  };

  const onNavPointerMove = (e: React.PointerEvent<HTMLUListElement>) => {
    const meta = navDragMeta.current;
    const list = menuListRef.current;
    if (!meta || !list) return;

    if (!meta.moved && Math.abs(e.clientX - meta.startX) > 4) {
      meta.moved = true;
      setNavDragging(true);
      hideWideSubmenu();
      hoverPreviewRef.current = false;
      list.setPointerCapture(meta.pointerId);
    }
    if (!meta.moved) return;

    const lRect = list.getBoundingClientRect();
    const localX = e.clientX - lRect.left - (list.clientLeft || 0);
    const nearest = findNearestNav(localX, meta.rects);
    const w = nearest ? nearest.width : meta.pillW;
    const last = meta.rects[meta.rects.length - 1];
    const maxX = Math.max(meta.minX, last.left + last.width - w);
    const clampedX = Math.max(meta.minX, Math.min(maxX, localX - w / 2));

    meta.lastX = clampedX;
    meta.pillW = w;
    setNavPill({ x: clampedX, width: w });
    if (nearest) setPreviewNavKey(nearest.key);
  };

  const finishNavDrag = (e: React.PointerEvent<HTMLUListElement>) => {
    const meta = navDragMeta.current;
    const list = menuListRef.current;
    if (!meta) return;

    if (meta.moved) {
      if (list && list.hasPointerCapture(meta.pointerId)) {
        list.releasePointerCapture(meta.pointerId);
      }
      const nearest = findNearestNav(meta.lastX + meta.pillW / 2, meta.rects);
      setNavDragging(false);
      setPreviewNavKey(null);
      navDragMeta.current = null;
      suppressNavClickRef.current = true;
      window.setTimeout(() => {
        suppressNavClickRef.current = false;
      }, 60);

      if (nearest) {
        setNavPill({ x: nearest.left, width: nearest.width });
        if (nearest.key === 'products') {
          if (!PRODUCT_IDS.has(section)) handleNavigate('developers');
        } else {
          handleNavigate(nearest.key as SiteSection);
        }
      } else {
        syncNavPill();
      }
      e.preventDefault();
    } else {
      navDragMeta.current = null;
    }
  };

  // Sync native popover attributes + fallback positioning based on inline fit
  useLayoutEffect(() => {
    const header = headerRef.current;
    const inner = innerRef.current;
    const menuList = menuListRef.current;
    const submenu = submenuRef.current;
    const trigger = dropdownBtnRef.current;
    if (!header || !inner || !menuList || !submenu || !trigger) return;

    const applyMode = (wide: boolean) => {
      const wasMenuOpen = menuList.matches(':popover-open');
      isWideRef.current = wide;
      setIsWide(wide);
      header.classList.toggle('is-wide', wide);

      if (wide) {
        menuList.removeAttribute('popover');
        submenu.setAttribute('popover', 'auto');
        submenu.hidden = false;
      } else {
        menuList.setAttribute('popover', 'auto');
        submenu.removeAttribute('popover');
        submenu.hidden = true;
        setSubmenuOpen(false);
        trigger.setAttribute('aria-expanded', 'false');
        if (wasMenuOpen) {
          try {
            (menuList as HTMLElement & { showPopover?: () => void }).showPopover?.();
          } catch {
            // ignore if already open
          }
        }
      }
    };

    const measure = (force = false) => {
      const w = header.clientWidth;
      if (!force && !isWideRef.current && w <= lastHeaderWidthRef.current) {
        return;
      }
      lastHeaderWidthRef.current = w;

      header.classList.add('is-measuring');
      header.classList.add('is-wide');
      menuList.removeAttribute('popover');
      submenu.removeAttribute('popover');
      submenu.hidden = true;

      // Force synchronous layout check against natural inline row width
      const fits = inner.scrollWidth <= inner.clientWidth + 1;
      applyMode(fits);

      window.requestAnimationFrame(() => {
        header.classList.remove('is-measuring');
      });
    };

    measure(true);

    const ro = new ResizeObserver(() => measure(false));
    ro.observe(header);
    if (navRef.current) ro.observe(navRef.current);

    return () => ro.disconnect();
  }, []);

  // Native toggle event drives aria-expanded + non-anchor fallback positioning in wide mode
  useEffect(() => {
    const submenu = submenuRef.current;
    const trigger = dropdownBtnRef.current;
    if (!submenu || !trigger) return;

    const positionFallback = () => {
      if (CSS.supports('position-area', 'block-end')) return;
      const tRect = trigger.getBoundingClientRect();
      const sRect = submenu.getBoundingClientRect();
      let top = tRect.bottom + 10;
      if (top + sRect.height > window.innerHeight - 12) {
        top = Math.max(12, tRect.top - sRect.height - 10);
      }
      const left = Math.max(
        12,
        Math.min(window.innerWidth - sRect.width - 12, tRect.left + tRect.width / 2 - sRect.width / 2)
      );
      submenu.style.top = `${top}px`;
      submenu.style.left = `${left}px`;
    };

    const onToggle = (ev: Event) => {
      const e = ev as Event & { newState?: string };
      const open = e.newState === 'open';
      setSubmenuOpen(open);
      trigger.setAttribute('aria-expanded', open ? 'true' : 'false');
      if (!open) {
        hoverPreviewRef.current = false;
      } else if (isWideRef.current) {
        window.requestAnimationFrame(positionFallback);
      }
    };

    submenu.addEventListener('toggle', onToggle);
    return () => submenu.removeEventListener('toggle', onToggle);
  }, []);

  const hideWideSubmenu = () => {
    const submenu = submenuRef.current;
    if (!submenu || !isWideRef.current) return;
    try {
      if (submenu.matches(':popover-open')) {
        (submenu as HTMLElement & { hidePopover?: () => void }).hidePopover?.();
      }
    } catch {
      // ignore
    }
  };

  const hideMobileMenu = () => {
    const menuList = menuListRef.current;
    if (!menuList || isWideRef.current) return;
    try {
      if (menuList.matches(':popover-open')) {
        (menuList as HTMLElement & { hidePopover?: () => void }).hidePopover?.();
      }
    } catch {
      // ignore
    }
  };

  const handlePointerEnter = (e: React.PointerEvent<HTMLLIElement>) => {
    if (!isWideRef.current) return;
    if (!window.matchMedia('(hover: hover)').matches || e.pointerType === 'touch') return;
    const submenu = submenuRef.current;
    const trigger = dropdownBtnRef.current;
    if (!submenu || !trigger) return;
    try {
      if (!submenu.matches(':popover-open')) {
        hoverPreviewRef.current = true;
        (submenu as HTMLElement & { showPopover?: (opts?: { source?: HTMLElement }) => void }).showPopover?.({
          source: trigger
        });
      }
    } catch {
      // ignore browsers without source option
      try {
        (submenu as HTMLElement & { showPopover?: () => void }).showPopover?.();
      } catch {
        // ignore
      }
    }
  };

  const handlePointerLeave = (e: React.PointerEvent<HTMLLIElement>) => {
    if (!isWideRef.current || e.pointerType === 'touch') return;
    if (hoverPreviewRef.current) {
      hideWideSubmenu();
      hoverPreviewRef.current = false;
    }
  };

  const handleDropdownClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    const submenu = submenuRef.current;
    const trigger = dropdownBtnRef.current;
    if (!submenu || !trigger) return;

    if (isWideRef.current) {
      if (hoverPreviewRef.current && submenu.matches(':popover-open')) {
        // Pin open instead of immediately toggling closed on click after hover preview
        e.preventDefault();
        hoverPreviewRef.current = false;
      }
      return;
    }

    // Narrow layout: inline disclosure controlled by hidden + aria-expanded
    e.preventDefault();
    const nextOpen = submenu.hidden;
    submenu.hidden = !nextOpen;
    setSubmenuOpen(nextOpen);
    trigger.setAttribute('aria-expanded', nextOpen ? 'true' : 'false');
  };

  const handleDropdownFocusOut = (e: React.FocusEvent<HTMLLIElement>) => {
    if (!isWideRef.current) return;
    const next = e.relatedTarget as Node | null;
    if (next && dropdownItemRef.current?.contains(next)) return;
    hideWideSubmenu();
  };

  const handleNavigate = (target: SiteSection) => {
    onSelectSection(target);
    hideWideSubmenu();
    hideMobileMenu();
  };

  return (
    <header ref={headerRef} className="site-topbar is-wide">
      <div ref={innerRef} className="site-topbar-inner">
        {/* Left: Logo + Brand Name */}
        <a
          href="#home"
          className="site-brand"
          id="top"
          onClick={(e) => {
            e.preventDefault();
            handleNavigate('home');
          }}
        >
          <span className="brand-dot" aria-hidden="true">Vi</span>
          <span className="site-brand-name">Vi Design</span>
        </a>

        {/* Middle: Single Semantic Nav Tree (Floating Pill Surface on Wide Viewports) */}
        <nav ref={navRef} className="site-nav" aria-label="Primary">
          <button
            className="site-menu-button"
            type="button"
            {...({
              popovertarget: menuId,
              popovertargetaction: 'toggle'
            } as Record<string, string>)}
            aria-controls={menuId}
            aria-label="Open navigation menu"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" aria-hidden="true">
              <path d="M4 7h16M4 12h16M4 17h16" />
            </svg>
            <span>Menu</span>
          </button>

          <ul
            ref={menuListRef}
            id={menuId}
            className={`site-nav-pill${navDragging ? ' is-dragging' : ''}`}
            onPointerDown={onNavPointerDown}
            onPointerMove={onNavPointerMove}
            onPointerUp={finishNavDrag}
            onPointerCancel={finishNavDrag}
          >
            {isWide && navPill && (
              <motion.li
                aria-hidden="true"
                className="site-nav-active-pill"
                initial={false}
                animate={{ x: navPill.x, width: navPill.width, scale: navDragging ? 1.03 : 1 }}
                transition={navDragging || prefersReduced ? { duration: 0 } : VI_ENTER}
              />
            )}
            <li
              ref={dropdownItemRef}
              className="site-nav-dropdown"
              onPointerEnter={handlePointerEnter}
              onPointerLeave={handlePointerLeave}
              onBlur={handleDropdownFocusOut}
            >
              <button
                ref={(el) => {
                  dropdownBtnRef.current = el;
                  navItemRefs.current.products = el;
                }}
                type="button"
                className={`site-nav-item site-nav-trigger${
                  highlightedNavKey === 'products' ? ' is-current' : ''
                }`}
                aria-expanded={submenuOpen}
                aria-controls={submenuId}
                {...(isWide ? ({ popovertarget: submenuId } as Record<string, string>) : {})}
                onClick={(e) => {
                  if (suppressNavClickRef.current) {
                    e.preventDefault();
                    return;
                  }
                  handleDropdownClick(e);
                }}
              >
                <span>Products</span>
                <svg
                  className="site-nav-chevron"
                  width="12"
                  height="12"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.1"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="m6 9 6 6 6-6" />
                </svg>
              </button>

              <ul ref={submenuRef} id={submenuId} className="site-dropdown-list">
                {PRODUCT_NAV_ITEMS.map((item) => {
                  const active = section === item.id;
                  return (
                    <li key={item.id}>
                      <a
                        href={item.href}
                        className="site-dropdown-link"
                        aria-current={active ? 'page' : undefined}
                        onClick={(e) => {
                          e.preventDefault();
                          handleNavigate(item.id);
                        }}
                      >
                        <span className="site-dropdown-title">{item.title}</span>
                        <span className="site-dropdown-desc">{item.description}</span>
                      </a>
                    </li>
                  );
                })}
              </ul>
            </li>

            {MIDDLE_LINKS.map((link) => {
              const active = section === link.id;
              const highlighted = highlightedNavKey === link.id;
              return (
                <li key={link.id}>
                  <a
                    ref={(el) => {
                      navItemRefs.current[link.id] = el;
                    }}
                    href={link.href}
                    className={`site-nav-item${highlighted ? ' is-current' : ''}`}
                    aria-current={active ? 'page' : undefined}
                    onClick={(e) => {
                      e.preventDefault();
                      if (suppressNavClickRef.current) return;
                      handleNavigate(link.id);
                    }}
                  >
                    {link.label}
                  </a>
                </li>
              );
            })}
          </ul>
        </nav>

        {/* Right: Reset + Theme Toggle + Get Free Access CTA */}
        <div className="site-topbar-right">
          {onResetAll && (
            <button
              type="button"
              className="icon-toggle"
              onClick={onResetAll}
              aria-label="Reset all adjustments"
              title="Reset all adjustments"
            >
              <svg
                width="15"
                height="15"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.75"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M3 12a9 9 0 1 0 3-6.7L3 8" />
                <path d="M3 3v5h5" />
              </svg>
            </button>
          )}
          <button
            type="button"
            className="icon-toggle"
            onClick={onToggleTheme}
            aria-label="Toggle Light and Dark mode"
            title="Toggle Light / Dark mode"
          >
            <AnimatePresence mode="wait" initial={false}>
              <motion.svg
                key={theme}
                width="15"
                height="15"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.75"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
                initial={{ opacity: 0, rotate: -35, scale: 0.72 }}
                animate={{
                  opacity: 1,
                  rotate: 0,
                  scale: 1,
                  transition: { duration: VI_DURATION_ENTER, ease: VI_EASE }
                }}
                exit={{
                  opacity: 0,
                  rotate: 35,
                  scale: 0.72,
                  transition: { duration: VI_DURATION_EXIT, ease: VI_EASE }
                }}
              >
                {theme === 'dark' ? (
                  <path d="M12 3v2m0 14v2M4.93 4.93l1.41 1.41m11.32 11.32 1.41 1.41M3 12h2m14 0h2M4.93 19.07l1.41-1.41m11.32-11.32 1.41-1.41M16 12a4 4 0 1 1-8 0 4 4 0 0 1 8 0Z" />
                ) : (
                  <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79Z" />
                )}
              </motion.svg>
            </AnimatePresence>
          </button>

          <button
            type="button"
            className={`site-access-cta${user ? ' is-signed-in' : ''}`}
            onClick={onOpenFreeAccess}
            aria-label={user ? `Account menu for ${user.name}` : 'Jump in — Sign in or create account'}
          >
            {user ? (
              <>
                <span className="site-enter-avatar" aria-hidden="true">
                  {user.name.trim().charAt(0).toUpperCase() || 'V'}
                </span>
                <span className="site-enter-user">{user.name.trim().split(/\s+/)[0]}</span>
              </>
            ) : (
              'Jump in'
            )}
          </button>
        </div>
      </div>
    </header>
  );
}

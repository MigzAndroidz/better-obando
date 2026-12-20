import React, { useEffect, useId, useRef, useState } from 'react';
import { X, Menu, ChevronDown, Search } from 'lucide-react';
import { mainNavigation } from '../../data/navigation';
import { Link, useLocation } from 'react-router';
import { useTranslation } from 'react-i18next';
import TopUtilityStrip from './TopUtilityStrip';
import HotlinesMenu from './HotlinesMenu';
import { cn } from '../../lib/utils';

const Navbar: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [activeMenu, setActiveMenu] = useState<string | null>(null);
  const { t, i18n } = useTranslation('common');
  const location = useLocation();
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const restoreFocus = useRef(false);
  const menuId = useId();
  const isFilipino = i18n.language?.startsWith('fil');

  useEffect(() => {
    if (!isOpen) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const menuButton = menuButtonRef.current;
    closeButtonRef.current?.focus();
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        restoreFocus.current = true;
        setIsOpen(false);
        setActiveMenu(null);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener('keydown', onKey);
      if (restoreFocus.current) {
        menuButton?.focus();
        restoreFocus.current = false;
      }
    };
  }, [isOpen]);

  const closeMenu = () => {
    setIsOpen(false);
    setActiveMenu(null);
  };

  const closeMenuAndRestore = () => {
    restoreFocus.current = true;
    closeMenu();
  };

  const getNavLabel = (label: string) => {
    switch (label) {
      case 'Services':
        return t('navbar.services', 'Services');
      case 'Forms & Permits':
        return t('navbar.forms', 'Forms & Permits');
      case 'Discover':
        return t('navbar.discover', 'Discover');
      case 'Open Data':
        return t('navbar.openData', 'Open Data');
      case 'Barangays':
        return t('navbar.barangays', 'Barangays');
      case 'Community Tools':
        return t('navbar.communitytools', 'Community Tools');
      case 'Government':
        return t('navbar.government', 'Government');
      case 'About':
        return t('navbar.about', 'About');
      default:
        return label;
    }
  };

  const getChildLabel = (child: { label: string; i18nKey?: string }) =>
    child.i18nKey ? t(child.i18nKey, child.label) : child.label;

  const isActive = (href: string, children?: { href: string }[]) => {
    const path = location.pathname;
    const matches = (target: string) => {
      const base = target.split(/[?#]/)[0];
      return path === base || path.startsWith(`${base}/`);
    };
    return matches(href) || !!children?.some(child => matches(child.href));
  };

  return (
    <header className="sticky top-0 z-50 border-b border-line bg-surface">
      <div inert={isOpen ? true : undefined}>
        <TopUtilityStrip />

        <nav
          className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4 sm:px-6 lg:h-[4.5rem]"
          aria-label="Main Navigation"
        >
          <Link
            to="/"
            className="flex min-w-0 items-center gap-2.5 rounded-lg lg:shrink-0"
            aria-label="Better Obando Home"
            onClick={closeMenu}
          >
            <img
              src="/images/better-obando-logo.png"
              alt=""
              className="h-10 w-10 shrink-0 object-contain sm:h-11 sm:w-11"
              width={44}
              height={44}
            />
            <span className="min-w-0">
              <span className="block whitespace-nowrap font-display text-lg font-extrabold leading-tight text-royal sm:text-xl">
                Better Obando
              </span>
              <span className="block whitespace-nowrap text-xs leading-tight text-muted sm:text-[0.8125rem]">
                Obando, Bulacan
              </span>
            </span>
          </Link>

          <div className="hidden h-full items-stretch lg:flex">
            {mainNavigation.map((item, index) => {
              const active = isActive(item.href, item.children);
              return (
                <div key={item.label} className="group relative flex">
                  <Link
                    to={item.href}
                    className={cn(
                      'relative inline-flex items-center whitespace-nowrap px-2.5 text-sm font-semibold transition-colors xl:px-3.5',
                      'after:absolute after:inset-x-2.5 after:bottom-0 after:h-[3px] after:rounded-t-full xl:after:inset-x-3.5',
                      active
                        ? 'text-royal after:bg-royal'
                        : 'text-ink after:bg-transparent hover:text-royal'
                    )}
                    aria-current={active ? 'page' : undefined}
                  >
                    {getNavLabel(item.label)}
                    {item.children && (
                      <ChevronDown
                        className="ml-1 h-3.5 w-3.5 opacity-60"
                        aria-hidden
                      />
                    )}
                  </Link>
                  {item.children && (
                    <div
                      className={cn(
                        'invisible absolute top-full z-50 w-72 pt-1 opacity-0 transition',
                        index >= mainNavigation.length - 2
                          ? 'right-0'
                          : 'left-0',
                        'group-focus-within:visible group-focus-within:opacity-100 group-hover:visible group-hover:opacity-100'
                      )}
                    >
                      <div className="max-h-96 overflow-y-auto rounded-xl border border-line bg-surface py-2 shadow-xl">
                        {item.children.map(child => (
                          <Link
                            key={child.label}
                            to={child.href}
                            className="block px-4 py-2.5 text-sm text-ink hover:bg-royal-soft hover:text-royal"
                          >
                            {getChildLabel(child)}
                          </Link>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          <div className="hidden items-center gap-2 lg:flex">
            <Link
              to="/search"
              aria-label={isFilipino ? 'Maghanap' : 'Search'}
              title={isFilipino ? 'Maghanap' : 'Search'}
              className={cn(
                'inline-flex h-10 w-10 items-center justify-center rounded-lg border',
                isActive('/search')
                  ? 'border-royal bg-royal-soft text-royal'
                  : 'border-line text-ink hover:border-royal hover:text-royal'
              )}
            >
              <Search className="h-[1.125rem] w-[1.125rem]" aria-hidden />
            </Link>
            <Link
              to="/about"
              className="btn btn-solid min-h-10 whitespace-nowrap px-4 text-sm"
            >
              {t('navbar.about', 'About')}
            </Link>
          </div>

          <div className="flex items-center gap-1.5 lg:hidden">
            <HotlinesMenu compact className="md:hidden" />
            <Link
              to="/search"
              aria-label={isFilipino ? 'Maghanap' : 'Search'}
              className="hidden h-10 w-10 items-center justify-center rounded-lg text-ink hover:bg-subtle sm:inline-flex"
            >
              <Search className="h-5 w-5" aria-hidden />
            </Link>
            <button
              ref={menuButtonRef}
              type="button"
              onClick={() => setIsOpen(open => !open)}
              aria-label={isFilipino ? 'Buksan ang menu' : 'Open menu'}
              aria-expanded={isOpen}
              aria-controls={menuId}
              className="inline-flex h-10 w-10 items-center justify-center rounded-lg text-ink hover:bg-subtle sm:h-11 sm:w-11"
            >
              <Menu className="h-6 w-6" />
            </button>
          </div>
        </nav>
      </div>

      {isOpen && (
        <div
          id={menuId}
          role="dialog"
          aria-modal="true"
          aria-label="Menu"
          className="fixed inset-0 z-50 flex flex-col bg-surface lg:hidden"
        >
          <div className="flex h-16 items-center justify-between border-b border-line px-4">
            <span className="flex items-center gap-2.5">
              <img
                src="/images/better-obando-logo.png"
                alt=""
                className="h-9 w-9 object-contain"
                width={36}
                height={36}
              />
              <span className="font-display text-lg font-extrabold text-royal">
                Better Obando
              </span>
            </span>
            <button
              ref={closeButtonRef}
              type="button"
              onClick={closeMenuAndRestore}
              className="inline-flex h-10 w-10 items-center justify-center rounded-lg text-ink hover:bg-subtle sm:h-11 sm:w-11"
              aria-label={isFilipino ? 'Isara ang menu' : 'Close menu'}
            >
              <X className="h-6 w-6" />
            </button>
          </div>
          <div className="flex-1 overflow-y-auto bg-canvas px-4 py-4">
            <Link
              to="/search"
              onClick={closeMenu}
              className="mb-4 flex min-h-12 items-center gap-3 rounded-xl border border-line-strong bg-surface px-4 text-base font-medium text-muted"
            >
              <Search className="h-5 w-5 text-royal" aria-hidden />
              {isFilipino ? 'Maghanap sa Obando' : 'Search Obando'}
            </Link>
            <ul className="overflow-hidden rounded-xl border border-line bg-surface">
              {mainNavigation.map(item => {
                const active = isActive(item.href, item.children);
                return (
                  <li
                    key={item.label}
                    className="border-b border-line last:border-b-0"
                  >
                    <div className="flex items-stretch">
                      <Link
                        to={item.href}
                        onClick={closeMenu}
                        className={cn(
                          'flex min-h-13 flex-1 items-center border-l-[3px] px-4 text-base font-semibold',
                          active
                            ? 'border-royal text-royal'
                            : 'border-transparent text-ink'
                        )}
                        aria-current={active ? 'page' : undefined}
                      >
                        {getNavLabel(item.label)}
                      </Link>
                      {item.children && (
                        <button
                          type="button"
                          onClick={() =>
                            setActiveMenu(current =>
                              current === item.label ? null : item.label
                            )
                          }
                          aria-expanded={activeMenu === item.label}
                          aria-label={
                            isFilipino
                              ? `Ipakita ang ${getNavLabel(item.label)}`
                              : `Show ${getNavLabel(item.label)} links`
                          }
                          className="inline-flex w-13 items-center justify-center border-l border-line text-muted"
                        >
                          <ChevronDown
                            className={cn(
                              'h-5 w-5 transition-transform',
                              activeMenu === item.label && 'rotate-180'
                            )}
                          />
                        </button>
                      )}
                    </div>
                    {item.children && activeMenu === item.label && (
                      <ul className="space-y-0.5 border-t border-line bg-subtle p-2">
                        {item.children.map(child => (
                          <li key={child.label}>
                            <Link
                              to={child.href}
                              onClick={closeMenu}
                              className="block rounded-lg px-3 py-3 text-sm font-medium text-ink hover:bg-surface hover:text-royal"
                            >
                              {getChildLabel(child)}
                            </Link>
                          </li>
                        ))}
                      </ul>
                    )}
                  </li>
                );
              })}
            </ul>
            <Link
              to="/about"
              onClick={closeMenu}
              className="btn btn-solid mt-4 w-full"
            >
              {t('navbar.about', 'About Better Obando')}
            </Link>
          </div>
        </div>
      )}
    </header>
  );
};

export default Navbar;

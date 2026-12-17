import React, { useEffect, useId, useRef, useState } from 'react';
import { X, Menu, ChevronDown, Search, Moon, Sun, Palette } from 'lucide-react';
import { mainNavigation } from '../../data/navigation';
import { Link, useLocation } from 'react-router';
import { useTranslation } from 'react-i18next';
import EmergencyBar from './EmergencyBar';
import { useAppearance } from '../../hooks/useAppearance';

function LanguageSwitch({
  isFilipino,
  onChange,
  className = '',
}: {
  isFilipino: boolean;
  onChange: (language: 'en' | 'fil') => void;
  className?: string;
}) {
  return (
    <div
      className={`inline-flex rounded-full border border-net bg-foam p-1 text-sm font-semibold ${className}`}
    >
      <button
        type="button"
        onClick={() => onChange('en')}
        className={`min-h-10 min-w-9 rounded-full px-2 text-sm sm:min-h-9 sm:min-w-10 sm:px-2.5 ${
          !isFilipino ? 'bg-lagoon text-white' : 'text-muted hover:text-ink'
        }`}
        aria-pressed={!isFilipino}
        aria-label="Switch to English"
      >
        EN
      </button>
      <button
        type="button"
        onClick={() => onChange('fil')}
        className={`min-h-10 min-w-9 rounded-full px-2 text-sm sm:min-h-9 sm:min-w-10 sm:px-2.5 ${
          isFilipino ? 'bg-lagoon text-white' : 'text-muted hover:text-ink'
        }`}
        aria-pressed={isFilipino}
        aria-label="Switch to Filipino"
      >
        FIL
      </button>
    </div>
  );
}

const Navbar: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [activeMenu, setActiveMenu] = useState<string | null>(null);
  const { palette, scheme, togglePalette, toggleScheme } = useAppearance();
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

  const getChildLabel = (label: string) => {
    if (label === 'Audits, Budget & Projects') {
      return t('navbar.transparency', 'Audits, Budget & Projects');
    }
    return label;
  };

  const isActive = (href: string) =>
    location.pathname === href || location.pathname.startsWith(`${href}/`);

  const paletteLabel =
    palette === 'river'
      ? t('navbar.riverPalette', 'River & Mangrove')
      : t('navbar.heritagePalette', 'Fiesta & Heritage');

  const schemeLabel = isFilipino
    ? scheme === 'dark'
      ? 'Gabi'
      : 'Araw'
    : scheme === 'dark'
      ? 'Dark'
      : 'Light';

  return (
    <header className="sticky top-0 z-50 border-b border-net bg-foam">
      <div inert={isOpen ? true : undefined}>
        <EmergencyBar />

        <div className="hidden lg:block border-b border-net/80 bg-shore/70 text-sm">
          <div className="mx-auto flex h-11 max-w-6xl items-center justify-between px-6">
            <p className="text-muted">
              <span>Bayan ng Obando, Bulacan</span>
              <span aria-hidden> · </span>
              <a
                href="https://bettergov.ph"
                target="_blank"
                rel="noreferrer"
                className="text-link font-semibold hover:underline"
              >
                BetterGov.ph Project
              </a>
            </p>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={togglePalette}
                className="inline-flex min-h-9 items-center gap-1.5 rounded-full border border-net bg-foam px-3 text-sm font-medium text-ink"
              >
                <Palette className="h-3.5 w-3.5 text-sun" aria-hidden />
                <span>{t('navbar.switchTheme', 'Theme')}:</span>
                <span className="font-semibold">{paletteLabel}</span>
              </button>
              <button
                type="button"
                onClick={toggleScheme}
                className="inline-flex min-h-9 items-center gap-1.5 rounded-full border border-net bg-foam px-3 text-sm font-semibold text-ink"
                aria-label={
                  isFilipino
                    ? scheme === 'dark'
                      ? 'Gawing maliwanag'
                      : 'Gawing madilim'
                    : scheme === 'dark'
                      ? 'Switch to light mode'
                      : 'Switch to dark mode'
                }
              >
                {scheme === 'dark' ? (
                  <Sun className="h-4 w-4" aria-hidden />
                ) : (
                  <Moon className="h-4 w-4" aria-hidden />
                )}
                {schemeLabel}
              </button>
              <LanguageSwitch
                isFilipino={!!isFilipino}
                onChange={language => i18n.changeLanguage(language)}
              />
            </div>
          </div>
        </div>

        <nav
          className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-2.5 sm:px-6"
          aria-label="Main Navigation"
        >
          <Link
            to="/"
            className="flex min-w-0 items-center gap-2.5 rounded-xl"
            aria-label="Better Obando Home"
            onClick={closeMenu}
          >
            <img
              src="/images/better-obando-logo.png"
              alt=""
              className="h-9 w-9 shrink-0 object-contain sm:h-11 sm:w-11"
              width={44}
              height={44}
            />
            <span className="min-w-0">
              <span className="block whitespace-nowrap font-display text-base font-semibold leading-tight text-ink sm:text-lg">
                Better Obando
              </span>
              <span className="hidden sm:block text-sm leading-tight text-muted">
                Municipality of Obando, Bulacan
              </span>
            </span>
          </Link>

          <div className="hidden lg:flex items-center gap-1">
            {mainNavigation.map(item => (
              <div key={item.label} className="relative group">
                <Link
                  to={item.href}
                  className={`inline-flex items-center rounded-full px-3 py-2 text-sm font-semibold ${
                    isActive(item.href)
                      ? 'bg-shore text-link'
                      : 'text-ink hover:bg-shore'
                  }`}
                  aria-current={isActive(item.href) ? 'page' : undefined}
                >
                  {getNavLabel(item.label)}
                  {item.children && (
                    <ChevronDown className="ml-1 h-3.5 w-3.5 opacity-70" />
                  )}
                </Link>
                {item.children && (
                  <div className="invisible absolute left-0 top-full z-50 w-72 pt-2 opacity-0 transition group-hover:visible group-hover:opacity-100 group-focus-within:visible group-focus-within:opacity-100">
                    <div className="max-h-96 overflow-y-auto rounded-2xl border border-net bg-foam py-2 shadow-lg">
                      {item.children.map(child => (
                        <Link
                          key={child.label}
                          to={child.href}
                          className="block px-4 py-2.5 text-sm text-ink hover:bg-shore hover:text-link"
                        >
                          {getChildLabel(child.label)}
                        </Link>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ))}
            <Link
              to="/search"
              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-2 text-sm font-semibold ${
                isActive('/search')
                  ? 'bg-shore text-link'
                  : 'text-ink hover:bg-shore'
              }`}
            >
              <Search className="h-4 w-4" aria-hidden />
              {isFilipino ? 'Maghanap' : 'Search'}
            </Link>
            <Link to="/about" className="btn btn-solid ml-2 px-4 text-sm">
              {t('navbar.about', 'About')}
            </Link>
          </div>

          <div className="flex items-center gap-1 lg:hidden">
            <LanguageSwitch
              isFilipino={!!isFilipino}
              onChange={language => i18n.changeLanguage(language)}
            />
            <button
              type="button"
              onClick={toggleScheme}
              className="inline-flex h-10 w-10 items-center justify-center rounded-full text-ink hover:bg-shore sm:h-11 sm:w-11"
              aria-label={
                isFilipino
                  ? scheme === 'dark'
                    ? 'Gawing maliwanag'
                    : 'Gawing madilim'
                  : scheme === 'dark'
                    ? 'Switch to light mode'
                    : 'Switch to dark mode'
              }
            >
              {scheme === 'dark' ? (
                <Sun className="h-5 w-5" />
              ) : (
                <Moon className="h-5 w-5" />
              )}
            </button>
            <button
              ref={menuButtonRef}
              type="button"
              onClick={() => setIsOpen(open => !open)}
              aria-label={isFilipino ? 'Buksan ang menu' : 'Open menu'}
              aria-expanded={isOpen}
              aria-controls={menuId}
              className="inline-flex h-10 w-10 items-center justify-center rounded-full text-ink hover:bg-shore sm:h-11 sm:w-11"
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
          aria-label={isFilipino ? 'Menu' : 'Menu'}
          className="fixed inset-0 z-50 flex flex-col bg-sand lg:hidden"
        >
          <div className="flex items-center justify-between border-b border-net bg-foam px-4 py-2.5">
            <span className="font-display text-lg font-semibold text-ink">
              {isFilipino ? 'Menu' : 'Menu'}
            </span>
            <button
              ref={closeButtonRef}
              type="button"
              onClick={closeMenuAndRestore}
              className="inline-flex h-10 w-10 items-center justify-center rounded-full text-ink hover:bg-shore sm:h-11 sm:w-11"
              aria-label={isFilipino ? 'Isara ang menu' : 'Close menu'}
            >
              <X className="h-6 w-6" />
            </button>
          </div>
          <div className="flex-1 overflow-y-auto px-4 py-4">
            <Link
              to="/search"
              onClick={closeMenu}
              className="mb-3 flex min-h-12 items-center gap-3 rounded-2xl border border-net bg-foam px-4 text-base font-semibold text-ink"
            >
              <Search className="h-5 w-5 text-lagoon" aria-hidden />
              {isFilipino ? 'Maghanap sa Obando' : 'Search Obando'}
            </Link>
            <ul className="space-y-1">
              {mainNavigation.map(item => (
                <li key={item.label} className="border-b border-net/80">
                  <div className="flex items-stretch">
                    <Link
                      to={item.href}
                      onClick={closeMenu}
                      className={`flex min-h-12 flex-1 items-center text-base font-semibold ${
                        isActive(item.href) ? 'text-link' : 'text-ink'
                      }`}
                      aria-current={isActive(item.href) ? 'page' : undefined}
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
                        className="inline-flex w-12 items-center justify-center text-muted"
                      >
                        <ChevronDown
                          className={`h-5 w-5 transition-transform ${
                            activeMenu === item.label ? 'rotate-180' : ''
                          }`}
                        />
                      </button>
                    )}
                  </div>
                  {item.children && activeMenu === item.label && (
                    <ul className="mb-3 space-y-1 rounded-2xl bg-foam p-2">
                      {item.children.map(child => (
                        <li key={child.label}>
                          <Link
                            to={child.href}
                            onClick={closeMenu}
                            className="block rounded-xl px-3 py-3 text-sm font-medium text-ink hover:bg-shore"
                          >
                            {getChildLabel(child.label)}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  )}
                </li>
              ))}
            </ul>
            <div className="mt-4 space-y-2">
              <Link
                to="/about"
                onClick={closeMenu}
                className="btn btn-solid w-full"
              >
                {t('navbar.about', 'About Better Obando')}
              </Link>
              <button
                type="button"
                onClick={togglePalette}
                className="btn btn-foam w-full"
              >
                <Palette className="h-4 w-4 text-sun" aria-hidden />
                {paletteLabel}
              </button>
            </div>
          </div>
        </div>
      )}
    </header>
  );
};

export default Navbar;

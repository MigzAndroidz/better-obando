import React from 'react';
import { Facebook, Twitter, Instagram, Youtube } from 'lucide-react';
import { footerNavigation } from '../../data/navigation';
import { Link } from 'react-router';
import { useTranslation } from 'react-i18next';

const Footer: React.FC = () => {
  const { t } = useTranslation('common');

  const getSocialIcon = (label: string) => {
    switch (label) {
      case 'Facebook':
        return <Facebook className="h-5 w-5" />;
      case 'Twitter':
        return <Twitter className="h-5 w-5" />;
      case 'Instagram':
        return <Instagram className="h-5 w-5" />;
      case 'YouTube':
        return <Youtube className="h-5 w-5" />;
      default:
        return null;
    }
  };

  const isExternal = (url: string) =>
    url.startsWith('http://') || url.startsWith('https://');

  return (
    <footer className="mt-8 bg-royal-dark text-on-royal on-royal">
      <div className="h-1 bg-sun" aria-hidden />
      <div className="mx-auto max-w-6xl px-4 pb-8 pt-10 sm:px-6">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-4">
          <div>
            <div className="mb-4 flex items-center gap-3">
              <img
                src="/images/better-obando-logo.png"
                alt=""
                className="h-12 w-12 shrink-0 object-contain"
                width={48}
                height={48}
              />
              <div>
                <div className="font-display text-lg font-bold">
                  {t('site_name')}
                </div>
                <div className="text-sm text-on-royal/75">
                  Bayan ng Obando, Bulacan
                </div>
              </div>
            </div>
            <p className="mb-4 text-sm leading-relaxed text-on-royal/80">
              {t(
                'footer.tagline',
                'An independent, volunteer-built guide to services, hotlines, open data, and heritage for the people and pilgrims of Obando.'
              )}
            </p>
            <div className="flex gap-2">
              {footerNavigation.socialLinks.map(link => (
                <a
                  key={link.label}
                  href={link.href}
                  className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-white/10 text-on-royal hover:bg-white/20"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={link.label}
                >
                  {getSocialIcon(link.label)}
                </a>
              ))}
            </div>
          </div>

          {footerNavigation.mainSections.map(section => (
            <div key={section.title}>
              <h2 className="mb-3 font-display text-base font-bold text-sun">
                {t(section.i18nKey, section.title)}
              </h2>
              <ul className="space-y-1">
                {section.links.map(link => {
                  const label = t(link.i18nKey, link.label);
                  return (
                    <li key={link.href}>
                      {isExternal(link.href) ? (
                        <a
                          href={link.href}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex min-h-8 items-center text-sm text-on-royal/80 hover:text-on-royal hover:underline"
                        >
                          {label}
                          <span className="sr-only"> {t('a11y.newTab')}</span>
                        </a>
                      ) : (
                        <Link
                          to={link.href}
                          className="inline-flex min-h-8 items-center text-sm text-on-royal/80 hover:text-on-royal hover:underline"
                        >
                          {label}
                        </Link>
                      )}
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-10 flex flex-col gap-3 border-t border-white/15 pt-6 text-sm text-on-royal/70 sm:flex-row sm:items-center sm:justify-between">
          <p>{t('footer.copyright')}</p>
          <div className="flex flex-wrap gap-x-4 gap-y-2">
            <Link to="/about" className="hover:text-on-royal">
              {t('footer.links.about', 'About Better Obando')}
            </Link>
            <a
              href="https://bettergov.ph/join-us"
              target="_blank"
              rel="noreferrer"
              className="hover:text-on-royal"
            >
              {t('footer.links.volunteer', 'Volunteer')}
            </a>
            <a
              href="https://bettergov.ph"
              target="_blank"
              rel="noreferrer"
              className="font-semibold text-sun hover:underline"
            >
              BetterGov.ph
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;

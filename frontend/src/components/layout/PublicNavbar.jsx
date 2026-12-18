import { Link } from 'react-router-dom';
import Button from '../ui/Button';
import LanguageSwitcher from '../ui/LanguageSwitcher';
import { useLanguage } from '../../context/LanguageContext';

export default function PublicNavbar() {
  const { t } = useLanguage();

  return (
    <header className="sticky top-0 z-30 bg-light-surface-container-lowest border-b border-light-outline-variant">
      <div className="max-w-7xl mx-auto px-4 lg:px-6 min-h-[64px] lg:min-h-[80px] py-2.5 lg:py-3 flex flex-wrap items-center justify-between gap-3">
        <Link to="/" className="flex items-center gap-2.5 lg:gap-3">
          <div className="w-9 h-9 lg:w-10 lg:h-10 rounded-md bg-light-primary flex items-center justify-center text-harvest-gold">
            <span className="material-symbols-outlined text-[20px] lg:text-[24px]" aria-hidden="true">
              agriculture
            </span>
          </div>
          <div className="flex flex-col">
            <span className="font-headline text-title-lg text-light-primary leading-none">
              {t('brand.name')}
            </span>
            <span className="hidden sm:block font-label text-label-sm text-light-on-surface-variant">
              {t('brand.subtitle')}
            </span>
          </div>
        </Link>

        <nav className="hidden md:flex items-center gap-6 lg:gap-8" aria-label="Primary">
          <a
            href="#how-it-works"
            className="font-label text-label-md lg:text-label-lg text-light-on-surface hover:text-light-primary transition-colors whitespace-nowrap"
          >
            {t('nav.howItWorks')}
          </a>
          <a
            href="#features"
            className="font-label text-label-md lg:text-label-lg text-light-on-surface hover:text-light-primary transition-colors whitespace-nowrap"
          >
            {t('nav.features')}
          </a>
          <a
            href="#market-preview"
            className="font-label text-label-md lg:text-label-lg text-light-on-surface hover:text-light-primary transition-colors whitespace-nowrap"
          >
            {t('nav.marketPreview')}
          </a>
          <a
            href="#benefits"
            className="font-label text-label-md lg:text-label-lg text-light-on-surface hover:text-light-primary transition-colors whitespace-nowrap"
          >
            {t('nav.benefits')}
          </a>
        </nav>

        <div className="flex items-center gap-2 sm:gap-3">
          <LanguageSwitcher tone="light" />
          <Button
            to="/login"
            variant="outline"
            size="sm"
            className="hidden sm:inline-flex"
          >
            {t('common.login')}
          </Button>
          <Button
            to="/dashboard"
            variant="outline"
            size="sm"
            className="hidden lg:inline-flex"
          >
            {t('common.dashboard')}
          </Button>
          <Button to="/register" variant="gold" size="sm">
            <span>{t('common.getStarted')}</span>
            <span
              className="hidden sm:inline-block material-symbols-outlined text-[18px]"
              aria-hidden="true"
            >
              arrow_forward
            </span>
          </Button>
        </div>
      </div>
    </header>
  );
}

import { Link } from 'react-router-dom';
import LanguageSwitcher from '../ui/LanguageSwitcher';
import { useLanguage } from '../../context/LanguageContext';

export default function AuthHeader() {
  const { t } = useLanguage();

  return (
    <header className="bg-light-surface-container-lowest border-b border-light-outline-variant">
      <div className="max-w-6xl mx-auto px-4 lg:px-6 h-16 lg:h-20 flex items-center justify-between gap-3">
        <Link to="/" className="flex items-center gap-2.5 lg:gap-3">
          <div className="w-9 h-9 lg:w-10 lg:h-10 rounded-md bg-light-primary flex items-center justify-center text-harvest-gold">
            <span
              className="material-symbols-outlined text-[22px] lg:text-[24px]"
              aria-hidden="true"
            >
              agriculture
            </span>
          </div>
          <span className="font-headline text-title-lg text-light-primary">
            {t('brand.name')}
          </span>
        </Link>

        <div className="flex items-center gap-3">
          <LanguageSwitcher tone="light" />
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 font-label text-label-md lg:text-label-lg text-light-primary hover:underline whitespace-nowrap"
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              arrow_back
            </span>
            <span className="hidden sm:inline">{t('common.backToHome')}</span>
          </Link>
        </div>
      </div>
    </header>
  );
}

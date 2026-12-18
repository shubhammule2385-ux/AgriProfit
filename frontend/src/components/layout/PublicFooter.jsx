import { Link } from 'react-router-dom';
import { useLanguage } from '../../context/LanguageContext';

export default function PublicFooter() {
  const { t } = useLanguage();

  return (
    <footer className="bg-light-primary text-light-on-primary py-8 lg:py-10 border-t border-light-primary-container">
      <div className="max-w-7xl mx-auto px-4 lg:px-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="flex items-center gap-3">
          <span
            className="material-symbols-outlined text-harvest-gold text-[26px] lg:text-[28px]"
            aria-hidden="true"
          >
            agriculture
          </span>
          <div>
            <p className="font-headline text-title-lg text-light-on-primary">
              {t('brand.name')}
            </p>
            <p className="font-body text-body-md text-light-on-primary-container">
              {t('brand.tagline')}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-5 lg:gap-6 font-label text-label-md text-light-on-primary-container">
          <Link to="/register" className="hover:text-light-on-primary">
            {t('nav.farmerRegistration')}
          </Link>
          <Link to="/login" className="hover:text-light-on-primary">
            {t('common.login')}
          </Link>
          <Link to="/dashboard" className="hover:text-light-on-primary">
            {t('nav.dashboard')}
          </Link>
          <Link to="/market-prices" className="hover:text-light-on-primary">
            {t('nav.marketPrices')}
          </Link>
          <Link to="/profit-comparison" className="hover:text-light-on-primary">
            {t('nav.profitComparison')}
          </Link>
        </div>
      </div>
    </footer>
  );
}

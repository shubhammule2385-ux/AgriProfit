import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import { useLanguage } from '../../context/LanguageContext';
import LanguageSwitcher from '../ui/LanguageSwitcher';

const NAV_ITEMS = [
  { to: '/dashboard', labelKey: 'nav.dashboard', mobileKey: 'nav.dashboard', icon: 'dashboard' },
  { to: '/add-product', labelKey: 'nav.addProduct', mobileKey: 'nav.addCropMobile', icon: 'add_circle' },
  { to: '/market-prices', labelKey: 'nav.marketPrices', mobileKey: 'nav.pricesMobile', icon: 'storefront' },
  { to: '/profit-comparison', labelKey: 'nav.profitComparison', mobileKey: 'nav.profitMobile', icon: 'trending_up' },
  { to: '/profit-history', labelKey: 'nav.profitHistory', mobileKey: 'nav.historyMobile', icon: 'history' },
  { to: '/profile', labelKey: 'nav.profile', mobileKey: 'nav.profileMobile', icon: 'person' },
];

export default function PortalLayout({
  title,
  subtitle,
  headerAction,
  children,
}) {
  const navigate = useNavigate();
  const { farmer, isAuthenticated, logout } = useApp();
  const { t } = useLanguage();

  const activeDistrict = farmer?.district || 'Nashik';
  const activeState = farmer?.state || 'Maharashtra';

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="min-h-screen flex flex-col lg:flex-row pb-20 lg:pb-0">
      {/* Desktop Persistent Sidebar */}
      <aside className="hidden lg:flex w-64 shrink-0 bg-light-primary text-light-on-primary min-h-screen flex-col justify-between p-5 border-r border-light-primary-container">
        <div className="flex flex-col gap-8">
          <Link to="/" className="flex items-center gap-3 px-2">
            <div className="w-10 h-10 rounded-md bg-light-primary-container flex items-center justify-center text-harvest-gold">
              <span className="material-symbols-outlined text-[24px]" aria-hidden="true">
                agriculture
              </span>
            </div>
            <div className="flex flex-col">
              <span className="font-headline text-title-lg text-light-on-primary leading-none">
                {t('brand.name')}
              </span>
              <span className="font-label text-label-sm text-light-on-primary-container">
                {t('brand.portal')}
              </span>
            </div>
          </Link>

          <nav className="flex flex-col gap-2" aria-label={t('brand.portal')}>
            {NAV_ITEMS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-4 py-3 rounded-md font-label text-label-lg transition-colors ${
                    isActive
                      ? 'bg-harvest-gold text-on-harvest-gold'
                      : 'text-light-on-primary hover:bg-light-primary-container'
                  }`
                }
              >
                <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                  {item.icon}
                </span>
                <span className="truncate">{t(item.labelKey)}</span>
              </NavLink>
            ))}
          </nav>
        </div>

        <div className="bg-light-primary-container rounded-lg p-4 flex flex-col gap-2">
          <span className="font-label text-label-sm text-harvest-gold">
            {isAuthenticated ? t('common.signedIn') : t('common.regionActive')}
          </span>
          <span className="font-title text-title-md text-light-on-primary truncate">
            {isAuthenticated ? farmer.fullName : `${activeDistrict}, ${activeState}`}
          </span>
          {isAuthenticated && (
            <span className="font-body text-body-md text-light-on-primary-container">
              {activeDistrict}, {activeState}
            </span>
          )}
          {isAuthenticated ? (
            <div className="mt-1 flex items-center justify-between gap-2">
              <Link
                to="/profile"
                className="font-label text-label-md text-light-on-primary-container hover:text-light-on-primary whitespace-nowrap"
              >
                {t('common.editProfile')}
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                className="inline-flex items-center gap-1 font-label text-label-md text-light-on-primary-container hover:text-light-on-primary cursor-pointer whitespace-nowrap"
              >
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                  logout
                </span>
                <span>{t('common.logout')}</span>
              </button>
            </div>
          ) : (
            <Link
              to="/login"
              className="font-label text-label-md text-light-on-primary-container hover:text-light-on-primary"
            >
              {t('common.signIn')}
            </Link>
          )}
        </div>
      </aside>

      {/* Mobile Top Bar */}
      <header className="lg:hidden sticky top-0 z-30 bg-light-primary text-light-on-primary px-3 h-16 flex items-center justify-between gap-2">
        <Link to="/" className="flex items-center gap-2 shrink-0">
          <span
            className="material-symbols-outlined text-harvest-gold text-[22px]"
            aria-hidden="true"
          >
            agriculture
          </span>
          <span className="font-headline text-title-md text-light-on-primary">
            {t('brand.name')}
          </span>
        </Link>
        <div className="flex items-center gap-2">
          <LanguageSwitcher tone="dark" />
          {isAuthenticated ? (
            <button
              type="button"
              onClick={handleLogout}
              aria-label={t('common.logout')}
              className="w-9 h-9 inline-flex items-center justify-center rounded-md bg-light-primary-container text-light-on-primary hover:bg-light-secondary cursor-pointer shrink-0"
            >
              <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                logout
              </span>
            </button>
          ) : (
            <Link
              to="/login"
              className="px-3 py-1 rounded-full bg-harvest-gold text-on-harvest-gold font-label text-label-sm whitespace-nowrap"
            >
              {t('common.login')}
            </Link>
          )}
        </div>
      </header>

      {/* Main Workspace */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Desktop Workspace Top Bar */}
        <header className="hidden lg:flex bg-light-surface-container-lowest border-b border-light-outline-variant px-8 min-h-[80px] py-3 flex-wrap items-center justify-between gap-4">
          <div className="min-w-0">
            <h1 className="font-headline text-headline-md text-light-on-surface">
              {title}
            </h1>
            {subtitle && (
              <p className="font-body text-body-md text-light-on-surface-variant">
                {subtitle}
              </p>
            )}
          </div>
          <div className="flex items-center gap-3 shrink-0">
            <LanguageSwitcher tone="light" />
            {headerAction && <div className="flex items-center gap-3">{headerAction}</div>}
          </div>
        </header>

        {/* Mobile Title Header */}
        <div className="lg:hidden px-4 pt-5 pb-1 flex items-start justify-between gap-3">
          <div>
            <h1 className="font-headline text-headline-lg-mobile text-light-on-surface">
              {title}
            </h1>
            {subtitle && (
              <p className="font-body text-body-md text-light-on-surface-variant">
                {subtitle}
              </p>
            )}
          </div>
        </div>

        <main className="flex-1 px-4 py-4 lg:p-8 flex flex-col gap-5 lg:gap-8 max-w-6xl w-full">
          {children}
        </main>
      </div>

      {/* Mobile Bottom Navigation */}
      <nav
        className="lg:hidden fixed bottom-0 inset-x-0 z-30 bg-light-surface-container-lowest border-t border-light-outline-variant grid grid-cols-6 h-18"
        aria-label="Mobile Navigation"
      >
        {NAV_ITEMS.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            className={({ isActive }) =>
              `flex flex-col items-center justify-center py-2 px-0.5 transition-colors ${
                isActive
                  ? 'text-light-primary bg-light-secondary-container'
                  : 'text-light-on-surface-variant'
              }`
            }
          >
            <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
              {item.icon}
            </span>
            <span className="font-label text-[10px] leading-tight text-center truncate w-full">
              {t(item.mobileKey)}
            </span>
          </NavLink>
        ))}
      </nav>
    </div>
  );
}

import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import PortalLayout from '../components/layout/PortalLayout';
import Badge from '../components/ui/Badge';
import Button from '../components/ui/Button';
import ConfirmDialog from '../components/ui/ConfirmDialog';
import EmptyState from '../components/ui/EmptyState';
import LoadingSpinner from '../components/ui/LoadingSpinner';
import { useApp } from '../context/AppContext';
import { useLanguage } from '../context/LanguageContext';
import { fetchProfitHistoryApi } from '../utils/profitHistoryApi';
import { formatINR, getUnitInQuintals } from '../data/demoData';

function formatDateTime(isoString, lang) {
  if (!isoString) return '—';
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return isoString;
  return date.toLocaleString(lang === 'mr' ? 'mr-IN' : 'en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

const QUICK_ACTIONS = [
  { to: '/add-product', labelKey: 'dashboard.qaAddProduct', icon: 'add_circle', variant: 'primary' },
  { to: '/market-prices', labelKey: 'dashboard.qaMarketPrices', icon: 'storefront', variant: 'outline' },
  { to: '/profit-comparison', labelKey: 'dashboard.qaProfitComparison', icon: 'trending_up', variant: 'gold' },
  { to: '/profit-history', labelKey: 'dashboard.qaProfitHistory', icon: 'history', variant: 'outline' },
];

export default function FarmerDashboardPage() {
  const navigate = useNavigate();
  const {
    token,
    farmer,
    isAuthenticated,
    crops,
    productsLoading,
    productsError,
    refreshProducts,
    setSelectedCropId,
    removeCrop,
    showToast,
  } = useApp();
  const { t, language, cropLabel, unitLabel, statusLabel } = useLanguage();

  const [history, setHistory] = useState([]);
  const [historyLoading, setHistoryLoading] = useState(false);
  const [historyError, setHistoryError] = useState('');

  const [cropToDelete, setCropToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const loadHistory = useCallback(async () => {
    if (!token) {
      setHistory([]);
      setHistoryError('');
      setHistoryLoading(false);
      return;
    }

    setHistoryLoading(true);
    setHistoryError('');
    try {
      const data = await fetchProfitHistoryApi(token);
      setHistory(Array.isArray(data.records) ? data.records : []);
    } catch (err) {
      setHistory([]);
      setHistoryError(err.message || t('common.networkError'));
    } finally {
      setHistoryLoading(false);
    }
  }, [token, t]);

  useEffect(() => {
    if (isAuthenticated) {
      loadHistory();
    } else {
      setHistory([]);
      setHistoryError('');
      setHistoryLoading(false);
    }
  }, [isAuthenticated, loadHistory]);

  const totalQuintals = useMemo(
    () => crops.reduce((sum, c) => sum + getUnitInQuintals(c.quantity, c.unit), 0),
    [crops]
  );

  const uniqueCropCount = useMemo(
    () => new Set(crops.map((c) => (c.cropName || '').trim().toLowerCase()).filter(Boolean)).size,
    [crops]
  );

  const recentAnalyses = useMemo(() => history.slice(0, 3), [history]);
  const latestAnalysis = recentAnalyses[0] || null;
  const bestMarket = latestAnalysis?.recommendedMarket || null;

  const handleCompareCrop = (cropId) => {
    setSelectedCropId(cropId);
    navigate('/profit-comparison');
  };

  const handleConfirmDelete = async () => {
    if (!cropToDelete) return;
    setDeleting(true);
    try {
      await removeCrop(cropToDelete.id);
      setCropToDelete(null);
    } catch (err) {
      showToast(err.message || t('common.networkError'), 'error');
    } finally {
      setDeleting(false);
    }
  };

  const displayName = isAuthenticated
    ? farmer.fullName
    : t('dashboard.guestFarmer');
  const displaySubtitle = isAuthenticated
    ? t('dashboard.locationSub', {
        village: farmer.village,
        district: farmer.district,
      })
    : t('dashboard.guestSub');

  return (
    <PortalLayout
      title={t('dashboard.welcome', { name: displayName })}
      subtitle={displaySubtitle}
      headerAction={
        <Button to="/add-product" variant="primary" size="md">
          <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
            add_circle
          </span>
          <span>{t('dashboard.addProductBtn')}</span>
        </Button>
      }
    >
      {/* KPI Summary Strip (100% live MongoDB data) */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-3 lg:gap-5 items-stretch">
        <article className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-4 lg:p-5 flex flex-col justify-between gap-2 h-full">
          <header className="flex items-center justify-between gap-2">
            <h2 className="font-label text-label-sm lg:text-label-md text-light-on-surface-variant">
              {t('dashboard.kpiProducts')}
            </h2>
            <span className="hidden sm:inline-block material-symbols-outlined text-light-primary text-[22px]" aria-hidden="true">
              inventory_2
            </span>
          </header>
          <div>
            <p className="font-headline text-headline-md lg:text-headline-lg text-light-on-surface tabular-nums">
              {productsLoading ? '—' : crops.length}
            </p>
            <p className="font-body text-body-md text-light-on-surface-variant">
              {productsLoading
                ? t('dashboard.kpiProductsLoading')
                : t('dashboard.kpiQuintals', {
                    count: Math.round(totalQuintals * 10) / 10,
                  })}
            </p>
          </div>
        </article>

        <article className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-4 lg:p-5 flex flex-col justify-between gap-2 h-full">
          <header className="flex items-center justify-between gap-2">
            <h2 className="font-label text-label-sm lg:text-label-md text-light-on-surface-variant">
              {t('dashboard.kpiTotalCrops')}
            </h2>
            <span className="hidden sm:inline-block material-symbols-outlined text-light-primary text-[22px]" aria-hidden="true">
              eco
            </span>
          </header>
          <div>
            <p className="font-headline text-headline-md lg:text-headline-lg text-light-on-surface tabular-nums">
              {productsLoading ? '—' : uniqueCropCount}
            </p>
            <p className="font-body text-body-md text-light-on-surface-variant">
              {t('dashboard.kpiUniqueTypes')}
            </p>
          </div>
        </article>

        <article className="bg-cream border border-light-outline-variant rounded-lg p-4 lg:p-5 flex flex-col justify-between gap-2 h-full">
          <header className="flex items-center justify-between gap-2">
            <h2 className="font-label text-label-sm lg:text-label-md text-light-on-surface-variant">
              {t('dashboard.kpiRecentAnalysis')}
            </h2>
            <span className="hidden sm:inline-block material-symbols-outlined text-light-primary text-[22px]" aria-hidden="true">
              savings
            </span>
          </header>
          <div>
            <p className="font-headline text-headline-md lg:text-headline-lg text-light-primary tabular-nums">
              {historyLoading
                ? '—'
                : bestMarket
                  ? formatINR(bestMarket.netProfit)
                  : '—'}
            </p>
            <p className="font-body text-body-md text-light-on-surface-variant">
              {historyLoading
                ? t('common.loading')
                : history.length > 0
                  ? t('dashboard.kpiSavedAnalyses', { count: history.length })
                  : t('dashboard.kpiNoAnalysis')}
            </p>
          </div>
        </article>

        <article className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-4 lg:p-5 flex flex-col justify-between gap-2 h-full">
          <header className="flex items-center justify-between gap-2">
            <h2 className="font-label text-label-sm lg:text-label-md text-light-on-surface-variant">
              {t('dashboard.kpiBestMarket')}
            </h2>
            <span className="hidden sm:inline-block material-symbols-outlined text-harvest-yellow text-[22px]" aria-hidden="true">
              star
            </span>
          </header>
          <div>
            <p className="font-title text-title-md lg:text-title-lg text-light-on-surface truncate">
              {historyLoading
                ? '—'
                : bestMarket
                  ? bestMarket.market
                  : t('dashboard.kpiNoBestMarket')}
            </p>
            <p className="font-body text-body-md text-light-primary font-label truncate">
              {latestAnalysis
                ? cropLabel(latestAnalysis.cropName)
                : t('dashboard.kpiFromLatest')}
            </p>
          </div>
        </article>
      </section>

      {/* Quick Actions */}
      <section className="flex flex-col gap-3">
        <h2 className="font-title text-title-md lg:text-title-lg text-light-on-surface">
          {t('dashboard.quickActions')}
        </h2>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          {QUICK_ACTIONS.map((action) => (
            <Button
              key={action.to}
              to={action.to}
              variant={action.variant}
              size="md"
              className="w-full"
            >
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                {action.icon}
              </span>
              <span className="truncate">{t(action.labelKey)}</span>
            </Button>
          ))}
        </div>
      </section>

      {/* Most Profitable Market & Recent Profit Analysis (Latest 3) */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-6">
        <div className="lg:col-span-5 flex flex-col gap-3 lg:gap-4">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-title text-title-lg lg:font-headline lg:text-headline-md text-light-on-surface">
              {t('dashboard.bestMarketCardTitle')}
            </h2>
            <Link
              to="/profit-comparison"
              className="font-label text-label-md text-light-primary hover:underline whitespace-nowrap"
            >
              {t('dashboard.compareAll')}
            </Link>
          </div>

          {!isAuthenticated ? (
            <EmptyState
              icon="lock"
              title={t('dashboard.noRecTitle')}
              description={t('dashboard.noRecDescGuest')}
              actionLabel={t('common.signIn')}
              actionTo="/login"
            />
          ) : historyLoading ? (
            <LoadingSpinner label={t('dashboard.loadingHistory')} />
          ) : latestAnalysis && bestMarket ? (
            <article className="bg-cream border-2 border-harvest-gold rounded-xl p-4 lg:p-6 flex flex-col gap-4">
              <header className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <Badge tone="gold" className="mb-2 px-3 py-1">
                    {t('dashboard.highestNetProfit')}
                  </Badge>
                  <h3 className="font-title text-title-lg text-on-cream">
                    {bestMarket.market}
                  </h3>
                  <p className="font-body text-body-md text-light-on-surface-variant">
                    {cropLabel(latestAnalysis.cropName)} ({latestAnalysis.quantity}{' '}
                    {t('common.qtl')}) • {bestMarket.district}
                  </p>
                </div>
                <span className="material-symbols-outlined text-light-primary text-[24px] shrink-0" aria-hidden="true">
                  emoji_events
                </span>
              </header>

              <div className="grid grid-cols-2 gap-3 bg-light-surface-container-lowest p-3 rounded-md border border-light-outline-variant">
                <div>
                  <span className="font-label text-label-sm text-light-on-surface-variant block">
                    {t('dashboard.modalPrice')}
                  </span>
                  <span className="font-mono text-mono-md text-light-on-surface tabular-nums">
                    {formatINR(bestMarket.modalPrice)} / {t('common.qtl')}
                  </span>
                </div>
                <div>
                  <span className="font-label text-label-sm text-light-on-surface-variant block">
                    {t('dashboard.estNetProfit')}
                  </span>
                  <span className="font-title text-title-md text-light-primary tabular-nums">
                    {formatINR(bestMarket.netProfit)}
                  </span>
                </div>
              </div>

              <p className="font-body text-label-sm text-light-on-surface-variant">
                {t('dashboard.latestSnapshotNote')} •{' '}
                {formatDateTime(latestAnalysis.analysisDate, language)}
              </p>

              <Button
                to={`/profit-history/${latestAnalysis.id}`}
                variant="primary"
                size="md"
                className="w-full"
              >
                <span>{t('dashboard.viewDetails')}</span>
              </Button>
            </article>
          ) : (
            <EmptyState
              icon="storefront"
              title={t('dashboard.noRecTitle')}
              description={t('dashboard.noHistoryDescAuth')}
              actionLabel={t('dashboard.qaProfitComparison')}
              actionTo="/profit-comparison"
            />
          )}
        </div>

        <div className="lg:col-span-7 flex flex-col gap-3 lg:gap-4">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-title text-title-lg lg:font-headline lg:text-headline-md text-light-on-surface">
              {t('dashboard.recentAnalysesTitle')}
            </h2>
            {isAuthenticated && (
              <Link
                to="/profit-history"
                className="font-label text-label-md text-light-primary hover:underline whitespace-nowrap"
              >
                {t('dashboard.viewAllHistory')}
              </Link>
            )}
          </div>

          {!isAuthenticated ? (
            <EmptyState
              icon="history"
              title={t('dashboard.noHistoryTitle')}
              description={t('dashboard.noHistoryDescGuest')}
              actionLabel={t('common.signIn')}
              actionTo="/login"
            />
          ) : historyLoading ? (
            <LoadingSpinner label={t('dashboard.loadingHistory')} />
          ) : historyError ? (
            <div
              role="alert"
              className="bg-light-error-container border border-light-error rounded-xl p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-light-on-error-container"
            >
              <div className="flex items-start gap-2.5">
                <span className="material-symbols-outlined text-[22px] shrink-0 mt-0.5" aria-hidden="true">
                  error
                </span>
                <p className="font-body text-body-md">{historyError}</p>
              </div>
              <Button variant="outline" size="sm" onClick={loadHistory}>
                {t('common.retry')}
              </Button>
            </div>
          ) : recentAnalyses.length === 0 ? (
            <EmptyState
              icon="history"
              title={t('dashboard.noHistoryTitle')}
              description={t('dashboard.noHistoryDescAuth')}
              actionLabel={t('dashboard.qaProfitComparison')}
              actionTo="/profit-comparison"
            />
          ) : (
            <div className="flex flex-col gap-3">
              {recentAnalyses.map((item, idx) => (
                <article
                  key={item.id}
                  className={`rounded-lg p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                    idx === 0
                      ? 'bg-cream border border-harvest-gold'
                      : 'bg-light-surface-container-lowest border border-light-outline-variant'
                  }`}
                >
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-title text-title-md text-light-on-surface">
                        {cropLabel(item.cropName)} ({item.quantity} {t('common.qtl')})
                      </h3>
                      {idx === 0 && <Badge tone="gold">{t('common.best')}</Badge>}
                    </div>
                    <p className="font-body text-body-md text-light-on-surface-variant">
                      {item.recommendedMarket?.market || '—'}
                      {item.recommendedMarket?.district
                        ? `, ${item.recommendedMarket.district}`
                        : ''}
                    </p>
                    <p className="font-mono text-label-sm text-light-on-surface-variant">
                      {formatDateTime(item.analysisDate, language)}
                    </p>
                  </div>

                  <div className="flex sm:flex-col items-center sm:items-end justify-between gap-2 shrink-0">
                    <span className="font-title text-title-lg text-light-primary tabular-nums">
                      {formatINR(item.recommendedMarket?.netProfit)}
                    </span>
                    <Link
                      to={`/profit-history/${item.id}`}
                      className="font-label text-label-md text-light-primary hover:underline whitespace-nowrap"
                    >
                      {t('dashboard.viewDetails')}
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* My Products (real MongoDB listings) */}
      <section className="flex flex-col gap-3 lg:gap-4">
        <div className="flex items-center justify-between gap-3">
          <h2 className="font-title text-title-lg lg:font-headline lg:text-headline-md text-light-on-surface">
            {t('dashboard.myProductsSection')}
          </h2>
          {isAuthenticated && (
            <Link
              to="/add-product"
              className="font-label text-label-md text-light-primary hover:underline"
            >
              {t('dashboard.addAnotherCrop')}
            </Link>
          )}
        </div>

        {!isAuthenticated ? (
          <EmptyState
            icon="lock"
            title={t('dashboard.signInCropsTitle')}
            description={t('dashboard.signInCropsDesc')}
            actionLabel={t('common.signIn')}
            actionTo="/login"
          />
        ) : productsLoading ? (
          <LoadingSpinner label={t('dashboard.loadingProducts')} />
        ) : productsError ? (
          <div
            role="alert"
            className="bg-light-error-container border border-light-error rounded-xl p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-light-on-error-container"
          >
            <div className="flex items-start gap-2.5">
              <span className="material-symbols-outlined text-[22px] shrink-0 mt-0.5" aria-hidden="true">
                error
              </span>
              <p className="font-body text-body-md">{productsError}</p>
            </div>
            <Button variant="outline" size="sm" onClick={refreshProducts}>
              {t('common.retry')}
            </Button>
          </div>
        ) : crops.length === 0 ? (
          <EmptyState
            icon="inventory_2"
            title={t('dashboard.noCropsTitle')}
            description={t('dashboard.noCropsDesc')}
            actionLabel={t('dashboard.addProductBtn')}
            actionTo="/add-product"
          />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 lg:gap-6 items-stretch">
            {crops.map((crop) => {
              const isExport = (crop.quality || '').toLowerCase().includes('export');
              const statusTone =
                crop.status === 'sold'
                  ? 'neutral'
                  : crop.status === 'reserved'
                    ? 'amber'
                    : 'green';

              return (
                <article
                  key={crop.id}
                  className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg overflow-hidden flex md:flex-col p-3 md:p-0 gap-3 md:gap-0 h-full"
                >
                  <img
                    src={crop.image}
                    alt={`${cropLabel(crop.cropName)} ${crop.quality}`}
                    className="w-16 h-16 md:w-full md:h-40 object-cover rounded-md md:rounded-none shrink-0"
                  />
                  <div className="flex-1 min-w-0 md:p-5 flex flex-col justify-between gap-2 md:gap-3">
                    <div>
                      <div className="flex items-center justify-between gap-2 mb-0.5 md:mb-1">
                        <h3 className="font-title text-title-md md:text-title-lg text-light-on-surface truncate">
                          {cropLabel(crop.cropName)}
                        </h3>
                        <div className="flex items-center gap-1.5 shrink-0">
                          <Badge tone={isExport ? 'amber' : 'green'}>
                            {crop.quality}
                          </Badge>
                          {crop.status !== 'available' && (
                            <Badge tone={statusTone}>
                              {statusLabel(crop.status)}
                            </Badge>
                          )}
                        </div>
                      </div>
                      <p className="font-body text-body-md text-light-on-surface-variant">
                        {crop.quantity} {unitLabel(crop.unit)} • {crop.district}
                      </p>
                      {crop.expectedPrice !== '' && crop.expectedPrice !== null && (
                        <p className="font-mono text-mono-md text-light-on-surface-variant tabular-nums">
                          {t('dashboard.expectedLabel')} {formatINR(crop.expectedPrice)} / {unitLabel(crop.unit)}
                        </p>
                      )}
                    </div>

                    <div className="pt-2 md:pt-3 border-t border-light-outline-variant flex items-center justify-between gap-2">
                      <span className="font-label text-label-sm text-light-on-surface-variant">
                        {statusLabel(crop.status)}
                      </span>
                      <div className="flex items-center gap-2.5">
                        <button
                          type="button"
                          onClick={() => handleCompareCrop(crop.id)}
                          className="font-label text-label-md text-light-primary hover:underline cursor-pointer"
                        >
                          {t('dashboard.compare')}
                        </button>
                        <Link
                          to={`/edit-product/${crop.id}`}
                          aria-label={t('common.edit')}
                          className="text-light-on-surface-variant hover:text-light-primary transition-colors"
                        >
                          <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                            edit
                          </span>
                        </Link>
                        <button
                          type="button"
                          onClick={() => setCropToDelete(crop)}
                          aria-label={t('common.delete')}
                          className="text-light-on-surface-variant hover:text-light-error transition-colors cursor-pointer"
                        >
                          <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                            delete
                          </span>
                        </button>
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      <ConfirmDialog
        open={!!cropToDelete}
        title={t('dashboard.deleteDialogTitle')}
        message={
          cropToDelete
            ? t('dashboard.deleteDialogMsg', {
                crop: cropLabel(cropToDelete.cropName),
                qty: cropToDelete.quantity,
                unit: unitLabel(cropToDelete.unit),
              })
            : ''
        }
        confirmLabel={
          deleting
            ? t('dashboard.removingBtn')
            : t('dashboard.removeCropBtn')
        }
        onCancel={() => {
          if (!deleting) setCropToDelete(null);
        }}
        onConfirm={handleConfirmDelete}
      />
    </PortalLayout>
  );
}

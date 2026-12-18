import { useCallback, useEffect, useMemo, useState } from 'react';
import PortalLayout from '../components/layout/PortalLayout';
import Badge from '../components/ui/Badge';
import Button from '../components/ui/Button';
import EmptyState from '../components/ui/EmptyState';
import LoadingSpinner from '../components/ui/LoadingSpinner';
import { getInputClasses } from '../components/ui/FormField';
import { useLanguage } from '../context/LanguageContext';
import { fetchMarketPricesApi } from '../utils/marketPriceApi';
import { INDIAN_STATES, formatINR, getCropImage } from '../data/demoData';

const PAGE_SIZE = 15;

// Keep exact API crop keys untranslated for backend requests
const CROP_TABS = [
  { key: 'Red Onion', apiCommodity: 'Red Onion' },
  { key: 'Soybean', apiCommodity: 'Soybean' },
  { key: 'Pomegranate', apiCommodity: 'Pomegranate' },
];

function formatTimestamp(isoString, lang) {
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

function formatPriceCell(value) {
  return value === null || value === undefined ? '—' : formatINR(value);
}

export default function MarketPriceComparisonPage() {
  const { t, language, cropLabel } = useLanguage();

  const [activeCrop, setActiveCrop] = useState('Red Onion');
  const [stateFilter, setStateFilter] = useState('Maharashtra');
  const [districtInput, setDistrictInput] = useState('');
  const [marketInput, setMarketInput] = useState('');

  const [appliedDistrict, setAppliedDistrict] = useState('');
  const [appliedMarket, setAppliedMarket] = useState('');
  const [offset, setOffset] = useState(0);

  const [records, setRecords] = useState([]);
  const [totalRecords, setTotalRecords] = useState(0);
  const [lastFetched, setLastFetched] = useState('');
  const [updatedDate, setUpdatedDate] = useState('');
  const [isCached, setIsCached] = useState(false);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadPrices = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const selectedTab =
        CROP_TABS.find((tab) => tab.key === activeCrop) || CROP_TABS[0];
      const data = await fetchMarketPricesApi({
        commodity: selectedTab.apiCommodity,
        state: stateFilter,
        district: appliedDistrict,
        market: appliedMarket,
        limit: PAGE_SIZE,
        offset,
      });

      setRecords(Array.isArray(data.data) ? data.data : []);
      setTotalRecords(Number(data.totalRecords) || 0);
      setLastFetched(data.lastFetched || '');
      setUpdatedDate(data.updatedDate || '');
      setIsCached(Boolean(data.cached));
    } catch (err) {
      setRecords([]);
      setTotalRecords(0);
      setError(err.message || t('marketPrices.errorTitle'));
    } finally {
      setLoading(false);
    }
  }, [activeCrop, stateFilter, appliedDistrict, appliedMarket, offset, t]);

  useEffect(() => {
    loadPrices();
  }, [loadPrices]);

  const handleSelectCrop = (cropKey) => {
    if (cropKey === activeCrop) return;
    setActiveCrop(cropKey);
    setOffset(0);
  };

  const handleStateChange = (e) => {
    setStateFilter(e.target.value);
    setOffset(0);
  };

  const handleApplyFilters = (e) => {
    e.preventDefault();
    setAppliedDistrict(districtInput.trim());
    setAppliedMarket(marketInput.trim());
    setOffset(0);
  };

  const handleResetFilters = () => {
    setStateFilter('Maharashtra');
    setDistrictInput('');
    setMarketInput('');
    setAppliedDistrict('');
    setAppliedMarket('');
    setOffset(0);
  };

  const highestModal = useMemo(() => {
    if (records.length === 0) return null;
    return records.reduce((best, r) => {
      const currentVal = Number(r.modalPrice) || 0;
      const bestVal = Number(best?.modalPrice) || 0;
      return currentVal > bestVal ? r : best;
    }, records[0]);
  }, [records]);

  const districtSuggestions = useMemo(
    () => Array.from(new Set(records.map((r) => r.district).filter(Boolean))).sort(),
    [records]
  );

  const marketSuggestions = useMemo(
    () => Array.from(new Set(records.map((r) => r.market).filter(Boolean))).sort(),
    [records]
  );

  const latestArrivalDate = records[0]?.arrivalDate || '';
  const startIndex = totalRecords === 0 ? 0 : offset + 1;
  const endIndex = Math.min(offset + records.length, totalRecords);
  const canPrev = offset > 0 && !loading;
  const canNext = offset + PAGE_SIZE < totalRecords && !loading;

  return (
    <PortalLayout
      title={t('marketPrices.title')}
      subtitle={t('marketPrices.subtitle')}
      headerAction={
        <div className="flex items-center gap-2">
          <Button variant="outline" size="md" onClick={loadPrices} disabled={loading}>
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              refresh
            </span>
            <span>{t('common.refresh')}</span>
          </Button>
          <Button to="/profit-comparison" variant="gold" size="md">
            <span>{t('marketPrices.compareNetProfit')}</span>
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              arrow_forward
            </span>
          </Button>
        </div>
      }
    >
      {/* Data Transparency Banner */}
      <section className="bg-light-secondary-container/70 border border-light-outline-variant rounded-lg px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div className="flex items-start gap-2.5">
          <span
            className="material-symbols-outlined text-light-primary text-[20px] shrink-0 mt-0.5"
            aria-hidden="true"
          >
            verified
          </span>
          <div className="font-body text-body-md text-light-on-secondary-container">
            <strong>{t('common.agmarknetSource')}</strong>{' '}
            {t('common.viaDataGov')} {t('common.dailyPricesNote')}
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 font-mono text-mono-md text-light-on-secondary-container shrink-0">
          {latestArrivalDate && (
            <span>
              {t('common.arrivalDateLabel')} {latestArrivalDate}
            </span>
          )}
          {lastFetched && (
            <span>
              {t('common.lastFetchedLabel')} {formatTimestamp(lastFetched, language)}
              {isCached ? ` ${t('common.cached')}` : ''}
            </span>
          )}
        </div>
      </section>

      {/* Crop & Location Filter Bar */}
      <section className="bg-cream border border-light-outline-variant rounded-lg p-4 lg:p-5 flex flex-col gap-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3 lg:gap-4">
            <img
              src={getCropImage(activeCrop)}
              alt={cropLabel(activeCrop)}
              className="w-14 h-12 lg:w-16 lg:h-12 object-cover rounded-md border border-light-outline-variant shrink-0"
            />
            <div>
              <span className="font-label text-label-sm text-light-on-surface-variant block">
                {t('marketPrices.selectedCrop')}
              </span>
              <h2 className="font-title text-title-md lg:text-title-lg text-on-cream">
                {cropLabel(activeCrop)} • {stateFilter || t('common.allStates')}
              </h2>
            </div>
          </div>

          <div
            className="flex flex-wrap items-center gap-2"
            role="tablist"
            aria-label={t('marketPrices.selectedCrop')}
          >
            {CROP_TABS.map((tab) => {
              const isSelected = tab.key === activeCrop;
              return (
                <button
                  key={tab.key}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => handleSelectCrop(tab.key)}
                  className={`px-4 py-2 rounded-full font-label text-label-md transition-colors cursor-pointer ${
                    isSelected
                      ? 'bg-light-primary text-light-on-primary'
                      : 'bg-light-surface-container-lowest border border-light-outline text-light-on-surface hover:bg-light-surface-container'
                  }`}
                >
                  {cropLabel(tab.key)}
                </button>
              );
            })}
          </div>
        </div>

        <form
          onSubmit={handleApplyFilters}
          className="pt-4 border-t border-light-outline-variant grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3 items-end"
        >
          <label className="lg:col-span-3 flex flex-col gap-1">
            <span className="font-label text-label-sm text-light-on-surface">
              {t('marketPrices.state')}
            </span>
            <select
              value={stateFilter}
              onChange={handleStateChange}
              className={`${getInputClasses()} min-h-[44px] py-2 text-body-md`}
            >
              {INDIAN_STATES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
              <option value="">{t('common.allStates')}</option>
            </select>
          </label>

          <label className="lg:col-span-3 flex flex-col gap-1">
            <span className="font-label text-label-sm text-light-on-surface">
              {t('marketPrices.district')}
            </span>
            <input
              type="text"
              list="mandi-districts"
              value={districtInput}
              onChange={(e) => setDistrictInput(e.target.value)}
              placeholder={t('marketPrices.districtPlaceholder')}
              className={`${getInputClasses()} min-h-[44px] py-2 text-body-md`}
            />
            <datalist id="mandi-districts">
              {districtSuggestions.map((d) => (
                <option key={d} value={d} />
              ))}
            </datalist>
          </label>

          <label className="lg:col-span-3 flex flex-col gap-1">
            <span className="font-label text-label-sm text-light-on-surface">
              {t('marketPrices.market')}
            </span>
            <input
              type="text"
              list="mandi-markets"
              value={marketInput}
              onChange={(e) => setMarketInput(e.target.value)}
              placeholder={t('marketPrices.marketPlaceholder')}
              className={`${getInputClasses()} min-h-[44px] py-2 text-body-md`}
            />
            <datalist id="mandi-markets">
              {marketSuggestions.map((m) => (
                <option key={m} value={m} />
              ))}
            </datalist>
          </label>

          <div className="lg:col-span-3 flex items-center gap-2">
            <Button type="submit" variant="primary" size="md" className="flex-1">
              {t('common.apply')}
            </Button>
            <Button
              type="button"
              variant="outline"
              size="md"
              onClick={handleResetFilters}
            >
              {t('common.clear')}
            </Button>
          </div>
        </form>
      </section>

      <div className="lg:hidden flex items-center justify-between gap-3">
        <span className="font-label text-label-md text-light-on-surface-variant">
          {loading
            ? t('common.loading')
            : t('marketPrices.recordsFound', { count: totalRecords })}
        </span>
        <Button variant="outline" size="sm" onClick={loadPrices} disabled={loading}>
          <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
            refresh
          </span>
          <span>{t('common.refresh')}</span>
        </Button>
      </div>

      {loading ? (
        <LoadingSpinner
          label={t('marketPrices.loading', { crop: cropLabel(activeCrop) })}
        />
      ) : error ? (
        <div
          role="alert"
          className="bg-light-error-container border border-light-error rounded-xl p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-light-on-error-container"
        >
          <div className="flex items-start gap-2.5">
            <span className="material-symbols-outlined text-[22px] shrink-0 mt-0.5" aria-hidden="true">
              error
            </span>
            <div>
              <p className="font-title text-title-md">{t('marketPrices.errorTitle')}</p>
              <p className="font-body text-body-md">{error}</p>
            </div>
          </div>
          <Button variant="outline" size="sm" onClick={loadPrices}>
            {t('common.retry')}
          </Button>
        </div>
      ) : records.length === 0 ? (
        <EmptyState
          icon="storefront"
          title={t('marketPrices.emptyTitle')}
          description={t('marketPrices.emptyDesc')}
          actionLabel={t('marketPrices.resetFilters')}
          onAction={handleResetFilters}
        />
      ) : (
        <>
          <section className="hidden md:block bg-light-surface-container-lowest border border-light-outline-variant rounded-lg overflow-hidden">
            <div className="w-full overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead className="bg-light-surface-container border-b border-light-outline-variant">
                  <tr>
                    <th scope="col" className="px-4 py-4 font-label text-label-md text-light-on-surface">{t('marketPrices.colMarket')}</th>
                    <th scope="col" className="px-4 py-4 font-label text-label-md text-light-on-surface">{t('marketPrices.colDistrict')}</th>
                    <th scope="col" className="px-4 py-4 font-label text-label-md text-light-on-surface">{t('marketPrices.colCommodity')}</th>
                    <th scope="col" className="px-4 py-4 font-label text-label-md text-light-on-surface">{t('marketPrices.colVariety')}</th>
                    <th scope="col" className="px-4 py-4 font-label text-label-md text-light-on-surface">{t('marketPrices.colMin')}</th>
                    <th scope="col" className="px-4 py-4 font-label text-label-md text-light-on-surface">{t('marketPrices.colMax')}</th>
                    <th scope="col" className="px-4 py-4 font-label text-label-md text-light-on-surface">{t('marketPrices.colModal')}</th>
                    <th scope="col" className="px-4 py-4 font-label text-label-md text-light-on-surface">{t('marketPrices.colDate')}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-light-outline-variant">
                  {records.map((rate, idx) => {
                    const isHighest =
                      highestModal &&
                      rate.market === highestModal.market &&
                      rate.variety === highestModal.variety &&
                      rate.modalPrice === highestModal.modalPrice;

                    return (
                      <tr
                        key={`${rate.state}-${rate.district}-${rate.market}-${rate.commodity}-${rate.variety}-${rate.arrivalDate}-${idx}`}
                        className={isHighest ? 'bg-cream' : ''}
                      >
                        <td className="px-4 py-3.5 font-title text-title-md text-light-on-surface">
                          <div className="flex flex-wrap items-center gap-2">
                            <span>{rate.market}</span>
                            {isHighest && <Badge tone="amber">{t('common.highestModal')}</Badge>}
                          </div>
                        </td>
                        <td className="px-4 py-3.5 font-body text-body-md text-light-on-surface-variant">{rate.district}</td>
                        <td className="px-4 py-3.5 font-body text-body-md text-light-on-surface">{rate.commodity}</td>
                        <td className="px-4 py-3.5 font-body text-body-md text-light-on-surface-variant">{rate.variety || '—'}</td>
                        <td className="px-4 py-3.5 font-mono text-mono-md tabular-nums whitespace-nowrap">{formatPriceCell(rate.minPrice)}</td>
                        <td className="px-4 py-3.5 font-mono text-mono-md tabular-nums whitespace-nowrap">{formatPriceCell(rate.maxPrice)}</td>
                        <td className={`px-4 py-3.5 font-title text-title-md tabular-nums whitespace-nowrap ${isHighest ? 'text-light-primary' : 'text-light-on-surface'}`}>
                          {formatPriceCell(rate.modalPrice)} / {t('common.qtl')}
                        </td>
                        <td className="px-4 py-3.5 font-mono text-mono-md text-light-on-surface-variant tabular-nums whitespace-nowrap">{rate.arrivalDate || '—'}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </section>

          <section className="md:hidden flex flex-col gap-3">
            {records.map((rate, idx) => {
              const isHighest =
                highestModal &&
                rate.market === highestModal.market &&
                rate.variety === highestModal.variety &&
                rate.modalPrice === highestModal.modalPrice;

              return (
                <article
                  key={`${rate.state}-${rate.district}-${rate.market}-${rate.commodity}-${rate.variety}-${rate.arrivalDate}-${idx}`}
                  className={`rounded-xl p-4 flex flex-col gap-2.5 ${
                    isHighest
                      ? 'bg-cream border-2 border-harvest-gold'
                      : 'bg-light-surface-container-lowest border border-light-outline-variant'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h3 className="font-title text-title-md text-light-on-surface">{rate.market}</h3>
                      <p className="font-body text-body-md text-light-on-surface-variant">
                        {rate.district} • {rate.commodity} ({rate.variety || '—'})
                      </p>
                      <p className="font-mono text-mono-md text-light-on-surface-variant">
                        {t('common.arrivalDateLabel')} {rate.arrivalDate || '—'}
                      </p>
                    </div>
                    {isHighest && <Badge tone="gold">{t('common.highestModal')}</Badge>}
                  </div>

                  <div className="grid grid-cols-3 gap-2 pt-2 border-t border-light-outline-variant">
                    <div>
                      <span className="font-label text-label-sm text-light-on-surface-variant block">{t('marketPrices.minQtl')}</span>
                      <span className="font-mono text-mono-md tabular-nums">{formatPriceCell(rate.minPrice)}</span>
                    </div>
                    <div>
                      <span className="font-label text-label-sm text-light-on-surface-variant block">{t('marketPrices.maxQtl')}</span>
                      <span className="font-mono text-mono-md tabular-nums">{formatPriceCell(rate.maxPrice)}</span>
                    </div>
                    <div className="text-right">
                      <span className="font-label text-label-sm text-light-on-surface-variant block">{t('marketPrices.modalQtl')}</span>
                      <span className="font-title text-title-md text-light-primary tabular-nums">{formatPriceCell(rate.modalPrice)}</span>
                    </div>
                  </div>
                </article>
              );
            })}
          </section>

          <section className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-1">
            <p className="font-body text-body-md text-light-on-surface-variant">
              {t('marketPrices.showing', {
                start: startIndex,
                end: endIndex,
                total: totalRecords,
              })}
              {updatedDate
                ? ` • ${t('marketPrices.datasetUpdated', { time: formatTimestamp(updatedDate, language) })}`
                : ''}
            </p>
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                disabled={!canPrev}
                onClick={() => setOffset((prev) => Math.max(0, prev - PAGE_SIZE))}
              >
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">arrow_back</span>
                <span>{t('common.previous')}</span>
              </Button>
              <Button
                variant="outline"
                size="sm"
                disabled={!canNext}
                onClick={() => setOffset((prev) => prev + PAGE_SIZE)}
              >
                <span>{t('common.next')}</span>
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">arrow_forward</span>
              </Button>
            </div>
          </section>
        </>
      )}

      {!loading && !error && highestModal && (
        <section className="bg-light-secondary-container border border-light-outline-variant rounded-lg p-4 lg:p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className="material-symbols-outlined text-light-primary text-[24px] shrink-0" aria-hidden="true">
              info
            </span>
            <p className="font-body text-body-md lg:text-body-lg text-light-on-secondary-container">
              {t('marketPrices.insight', {
                market: highestModal.market,
                district: highestModal.district,
                price: formatPriceCell(highestModal.modalPrice),
              })}
            </p>
          </div>
          <Button to="/profit-comparison" variant="primary" size="md" className="w-full sm:w-auto">
            <span>{t('marketPrices.checkTrueNetProfit')}</span>
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">arrow_forward</span>
          </Button>
        </section>
      )}
    </PortalLayout>
  );
}

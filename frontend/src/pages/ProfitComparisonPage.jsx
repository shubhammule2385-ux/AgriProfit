import { Fragment, useCallback, useEffect, useMemo, useState } from 'react';
import PortalLayout from '../components/layout/PortalLayout';
import Badge from '../components/ui/Badge';
import Button from '../components/ui/Button';
import EmptyState from '../components/ui/EmptyState';
import LoadingSpinner from '../components/ui/LoadingSpinner';
import { getInputClasses } from '../components/ui/FormField';
import { useApp } from '../context/AppContext';
import { useLanguage } from '../context/LanguageContext';
import { calculateProfitApi } from '../utils/profitApi';
import { saveProfitHistoryApi } from '../utils/profitHistoryApi';
import { calculateEstimatedTransport, rankMarketsLocally } from '../utils/profitCalculator';
import { INDIAN_STATES, formatINR, getUnitInQuintals } from '../data/demoData';

const CROP_CHOICES = ['Red Onion', 'Soybean', 'Pomegranate'];

const EXPENSE_FIELDS = [
  { key: 'transportCost', labelKey: 'profit.expTransport' },
  { key: 'mandiCharges', labelKey: 'profit.expMandi' },
  { key: 'labourCharges', labelKey: 'profit.expLabour' },
  { key: 'otherCharges', labelKey: 'profit.expOther' },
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

function mapCropToOption(name) {
  if (!name) return 'Red Onion';
  const lower = name.toLowerCase();
  if (lower.includes('onion')) return 'Red Onion';
  if (lower.includes('soy')) return 'Soybean';
  if (lower.includes('pomegranate')) return 'Pomegranate';
  return name;
}

function formatLocation(obj) {
  if (!obj) return '';
  return [obj.village, obj.district, obj.state].filter(Boolean).join(', ');
}

function TransportModeBadge({ mode, distanceKm, t }) {
  if (mode === 'estimated') {
    return (
      <Badge tone="green" className="text-[11px] px-2 py-0.5 whitespace-nowrap">
        <span className="material-symbols-outlined text-[13px]" aria-hidden="true">
          route
        </span>
        <span>
          {t('profit.badgeEstimated')}
          {distanceKm !== null && distanceKm !== undefined
            ? ` • ${t('profit.kmShort', { km: distanceKm })}`
            : ''}
        </span>
      </Badge>
    );
  }
  if (mode === 'manual') {
    return (
      <Badge tone="amber" className="text-[11px] px-2 py-0.5 whitespace-nowrap">
        <span className="material-symbols-outlined text-[13px]" aria-hidden="true">
          edit
        </span>
        <span>{t('profit.badgeManual')}</span>
      </Badge>
    );
  }
  return null;
}

function MarketExpensePanel({
  row,
  rawExp,
  rowErrors,
  originLocation,
  defaultCostPerKm,
  onEstimatorChange,
  onApplyEstimate,
  onExpenseChange,
  t,
  compact = false,
}) {
  const effectiveRate =
    rawExp.costPerKm !== undefined ? rawExp.costPerKm : '';
  const estimate = calculateEstimatedTransport(rawExp.distanceKm, effectiveRate);
  const mode = row.transportMeta?.mode || null;
  const originLabel = originLocation.trim() || t('profit.originNotSet');
  const destinationLabel = [row.market, row.district, row.state]
    .filter(Boolean)
    .join(', ');
  const canApplyDefault =
    !effectiveRate &&
    defaultCostPerKm !== '' &&
    Number.isFinite(Number(defaultCostPerKm)) &&
    Number(defaultCostPerKm) >= 0;

  return (
    <div className="flex flex-col gap-3">
      <div className="bg-cream border border-light-outline-variant rounded-lg p-3 flex flex-col gap-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 min-w-0">
            <span
              className="material-symbols-outlined text-light-primary text-[18px] shrink-0"
              aria-hidden="true"
            >
              local_shipping
            </span>
            <p className="font-body text-body-md text-light-on-surface truncate">
              <strong className="font-label">{t('profit.routeLabel')}</strong>{' '}
              {originLabel} <span aria-hidden="true">→</span> {destinationLabel}
            </p>
          </div>
          <TransportModeBadge
            mode={mode}
            distanceKm={row.transportMeta?.distanceKm}
            t={t}
          />
        </div>

        <div
          className={`grid gap-3 items-end ${
            compact ? 'grid-cols-1 sm:grid-cols-2' : 'grid-cols-1 md:grid-cols-12'
          }`}
        >
          <label
            className={`flex flex-col gap-1 ${compact ? '' : 'md:col-span-3'}`}
          >
            <span className="font-label text-label-sm text-light-on-surface">
              {t('profit.distanceKmLabel')}
            </span>
            <input
              type="number"
              inputMode="decimal"
              min="0"
              step="any"
              placeholder={t('profit.distancePlaceholder')}
              value={rawExp.distanceKm ?? ''}
              onChange={(e) =>
                onEstimatorChange(row.marketKey, 'distanceKm', e.target.value)
              }
              className={`${getInputClasses({
                mono: true,
                hasError: !!rowErrors.distanceKm,
              })} min-h-[40px] py-1.5 text-body-md`}
            />
            {rowErrors.distanceKm && (
              <span className="font-body text-label-sm text-light-error">
                {t('profit.invalidExpShort')}
              </span>
            )}
          </label>

          <label
            className={`flex flex-col gap-1 ${compact ? '' : 'md:col-span-3'}`}
          >
            <span className="font-label text-label-sm text-light-on-surface">
              {t('profit.costPerKmLabel')}
            </span>
            <input
              type="number"
              inputMode="decimal"
              min="0"
              step="any"
              placeholder={
                canApplyDefault
                  ? String(defaultCostPerKm)
                  : t('profit.costPerKmPlaceholder')
              }
              value={rawExp.costPerKm ?? ''}
              onChange={(e) =>
                onEstimatorChange(row.marketKey, 'costPerKm', e.target.value)
              }
              className={`${getInputClasses({
                mono: true,
                hasError: !!rowErrors.costPerKm,
              })} min-h-[40px] py-1.5 text-body-md`}
            />
            {rowErrors.costPerKm && (
              <span className="font-body text-label-sm text-light-error">
                {t('profit.invalidExpShort')}
              </span>
            )}
          </label>

          <div
            className={`flex flex-wrap items-center justify-between gap-2 ${
              compact ? '' : 'md:col-span-6 pb-1'
            }`}
          >
            {estimate.hasEstimate ? (
              <p className="font-mono text-mono-md text-light-on-surface-variant tabular-nums">
                {t('profit.estimatedTransportCalc', {
                  km: estimate.distanceKm,
                  rate: estimate.costPerKm,
                  total: formatINR(estimate.value),
                })}
              </p>
            ) : (
              <p className="font-body text-label-sm text-light-on-surface-variant">
                {t('profit.estimatorDisclaimer')}
              </p>
            )}

            {estimate.hasEstimate && mode === 'manual' && (
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => onApplyEstimate(row.marketKey)}
              >
                <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                  restart_alt
                </span>
                <span>{t('profit.resetToEstimate')}</span>
              </Button>
            )}
          </div>
        </div>
      </div>

      <div
        className={`grid gap-3 ${compact ? 'grid-cols-2' : 'grid-cols-4 gap-4'}`}
      >
        {EXPENSE_FIELDS.map((field) => (
          <label key={field.key} className="flex flex-col gap-1">
            <span className="font-label text-label-sm text-light-on-surface flex items-center justify-between gap-1">
              <span>{t(field.labelKey)}</span>
              {field.key === 'transportCost' && mode && (
                <span
                  className={`text-[11px] font-label px-1.5 py-0.5 rounded ${
                    mode === 'estimated'
                      ? 'bg-light-secondary-container text-light-on-secondary-container'
                      : 'bg-harvest-yellow-container text-on-harvest-yellow-container'
                  }`}
                >
                  {mode === 'estimated'
                    ? t('profit.badgeEstimated')
                    : t('profit.badgeManual')}
                </span>
              )}
            </span>
            <input
              type="number"
              inputMode="decimal"
              min="0"
              step="any"
              placeholder="0"
              value={rawExp[field.key] ?? ''}
              onChange={(e) =>
                onExpenseChange(row.marketKey, field.key, e.target.value)
              }
              className={`${getInputClasses({
                mono: true,
                hasError: !!rowErrors[field.key],
              })} min-h-[40px] py-1.5 text-body-md`}
            />
            {rowErrors[field.key] && (
              <span className="font-body text-label-sm text-light-error">
                {t('profit.invalidExpShort')}
              </span>
            )}
          </label>
        ))}
      </div>
    </div>
  );
}

export default function ProfitComparisonPage() {
  const { farmer, token, isAuthenticated, crops, selectedCrop, setSelectedCropId, showToast } = useApp();
  const { t, language, cropLabel, unitLabel } = useLanguage();

  const initialProduct = selectedCrop || crops[0] || null;

  const [selectedProductId, setSelectedProductId] = useState(
    initialProduct?.id || ''
  );
  const [cropName, setCropName] = useState(
    initialProduct ? mapCropToOption(initialProduct.cropName) : 'Red Onion'
  );
  const [quantity, setQuantity] = useState(() => {
    if (!initialProduct) return '30';
    const qtl = getUnitInQuintals(initialProduct.quantity, initialProduct.unit);
    return String(Math.round(qtl * 100) / 100);
  });
  const [stateFilter, setStateFilter] = useState(
    initialProduct?.state || 'Maharashtra'
  );
  const [districtFilter, setDistrictFilter] = useState('');
  const [originLocation, setOriginLocation] = useState(
    () => formatLocation(farmer) || formatLocation(initialProduct)
  );
  const [defaultCostPerKm, setDefaultCostPerKm] = useState('');
  const [quantityError, setQuantityError] = useState('');

  const [baseMarkets, setBaseMarkets] = useState([]);
  const [totalMarketRecords, setTotalMarketRecords] = useState(0);
  const [lastFetched, setLastFetched] = useState('');
  const [isCached, setIsCached] = useState(false);

  const [expensesByMarket, setExpensesByMarket] = useState({});
  const [expandedKeys, setExpandedKeys] = useState({});

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [hasFetched, setHasFetched] = useState(false);
  const [savingAnalysis, setSavingAnalysis] = useState(false);
  const [savedSnapshotSignature, setSavedSnapshotSignature] = useState('');

  const fetchAndCalculate = useCallback(
    async ({
      commodity = cropName,
      qty = quantity,
      state = stateFilter,
      district = districtFilter,
      expenses = expensesByMarket,
    } = {}) => {
      const numericQty = Number(qty);
      if (!Number.isFinite(numericQty) || numericQty <= 0) {
        setQuantityError(t('profit.invalidQty'));
        return;
      }
      setQuantityError('');
      setLoading(true);
      setError('');

      try {
        const result = await calculateProfitApi({
          commodity,
          state,
          district: district.trim(),
          quantity: numericQty,
          expensesByMarket: expenses,
          limit: 50,
          offset: 0,
        });

        const markets = Array.isArray(result.rankedMarkets)
          ? result.rankedMarkets
          : [];
        setBaseMarkets(markets);
        setTotalMarketRecords(Number(result.totalMarketRecords) || markets.length);
        setLastFetched(result.lastFetched || '');
        setIsCached(Boolean(result.cached));
        setHasFetched(true);

        if (markets.length > 0 && markets.length <= 5) {
          const auto = {};
          markets.forEach((m) => {
            auto[m.marketKey] = true;
          });
          setExpandedKeys(auto);
        }
      } catch (err) {
        setBaseMarkets([]);
        setTotalMarketRecords(0);
        setError(err.message || t('profit.errorTitle'));
      } finally {
        setLoading(false);
      }
    },
    [cropName, quantity, stateFilter, districtFilter, expensesByMarket, t]
  );

  useEffect(() => {
    fetchAndCalculate();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleProductSelect = (e) => {
    const pid = e.target.value;
    setSelectedProductId(pid);
    if (!pid) return;

    const prod = crops.find((c) => c.id === pid);
    if (!prod) return;

    setSelectedCropId(prod.id);
    const nextCrop = mapCropToOption(prod.cropName);
    const nextQty = String(
      Math.round(getUnitInQuintals(prod.quantity, prod.unit) * 100) / 100
    );
    const nextState = prod.state || 'Maharashtra';

    setCropName(nextCrop);
    setQuantity(nextQty);
    setStateFilter(nextState);
    setDistrictFilter('');
    setQuantityError('');
    if (!originLocation.trim()) {
      const prodLoc = formatLocation(prod);
      if (prodLoc) setOriginLocation(prodLoc);
    }

    fetchAndCalculate({
      commodity: nextCrop,
      qty: nextQty,
      state: nextState,
      district: '',
      expenses: expensesByMarket,
    });
  };

  const handleExpenseChange = (marketKey, field, rawValue) => {
    setExpensesByMarket((prev) => {
      const existing = prev[marketKey] || {};
      const next = {
        ...existing,
        [field]: rawValue,
      };
      if (field === 'transportCost') {
        next.transportMode = rawValue === '' ? null : 'manual';
      }
      return {
        ...prev,
        [marketKey]: next,
      };
    });
  };

  const handleEstimatorChange = (marketKey, field, rawValue) => {
    setExpensesByMarket((prev) => {
      const existing = prev[marketKey] || {};
      const next = {
        ...existing,
        [field]: rawValue,
      };

      // Convenience: pre-fill per-market cost/km from the user's shared default rate
      if (
        field === 'distanceKm' &&
        rawValue !== '' &&
        (existing.costPerKm === undefined || existing.costPerKm === '') &&
        defaultCostPerKm !== ''
      ) {
        next.costPerKm = defaultCostPerKm;
      }

      const estimate = calculateEstimatedTransport(
        next.distanceKm,
        next.costPerKm
      );
      if (estimate.hasEstimate) {
        next.transportCost = String(estimate.value);
        next.transportMode = 'estimated';
      } else if (existing.transportMode === 'estimated') {
        next.transportCost = '';
        next.transportMode = null;
      }

      return {
        ...prev,
        [marketKey]: next,
      };
    });
  };

  const handleApplyEstimate = (marketKey) => {
    setExpensesByMarket((prev) => {
      const existing = prev[marketKey] || {};
      const estimate = calculateEstimatedTransport(
        existing.distanceKm,
        existing.costPerKm
      );
      if (!estimate.hasEstimate) return prev;
      return {
        ...prev,
        [marketKey]: {
          ...existing,
          transportCost: String(estimate.value),
          transportMode: 'estimated',
        },
      };
    });
  };

  const handleApplyDefaultRate = () => {
    const rate = Number(defaultCostPerKm);
    if (defaultCostPerKm === '' || !Number.isFinite(rate) || rate < 0) {
      showToast(t('profit.invalidRate'), 'error');
      return;
    }

    let updatedCount = 0;
    const nextAll = { ...expensesByMarket };
    for (const [key, entry] of Object.entries(expensesByMarket)) {
      if (!entry || entry.distanceKm === undefined || entry.distanceKm === '') {
        continue;
      }
      if (entry.transportMode === 'manual') continue;
      const estimate = calculateEstimatedTransport(
        entry.distanceKm,
        defaultCostPerKm
      );
      if (estimate.hasEstimate) {
        nextAll[key] = {
          ...entry,
          costPerKm: defaultCostPerKm,
          transportCost: String(estimate.value),
          transportMode: 'estimated',
        };
        updatedCount += 1;
      }
    }

    if (updatedCount > 0) {
      setExpensesByMarket(nextAll);
      showToast(t('profit.defaultRateApplied', { rate }), 'success');
    } else {
      showToast(t('profit.noDistanceMarkets'), 'info');
    }
  };

  const toggleExpanded = (marketKey) => {
    setExpandedKeys((prev) => ({
      ...prev,
      [marketKey]: !prev[marketKey],
    }));
  };

  const handleExpandAll = () => {
    const allExpanded =
      baseMarkets.length > 0 &&
      baseMarkets.every((m) => Boolean(expandedKeys[m.marketKey]));
    if (allExpanded) {
      setExpandedKeys({});
    } else {
      const next = {};
      baseMarkets.forEach((m) => {
        next[m.marketKey] = true;
      });
      setExpandedKeys(next);
    }
  };

  const localRanking = useMemo(
    () => rankMarketsLocally(baseMarkets, quantity, expensesByMarket),
    [baseMarkets, quantity, expensesByMarket]
  );

  const handleSubmit = (e) => {
    e.preventDefault();
    const hasInvalidExpense = Object.values(localRanking.expenseErrors).some(
      (obj) => Object.keys(obj).length > 0
    );
    if (hasInvalidExpense) {
      showToast(t('profit.invalidExp'), 'error');
      return;
    }
    fetchAndCalculate();
  };

  const {
    rankedMarkets,
    bestMarket,
    secondBestMarket,
    differenceFromSecondBest,
    expenseErrors,
  } = localRanking;

  const hasCustomCrop = cropName && !CROP_CHOICES.includes(cropName);
  const allExpanded =
    rankedMarkets.length > 0 &&
    rankedMarkets.every((m) => Boolean(expandedKeys[m.marketKey]));

  const numericQtyValid = Number.isFinite(Number(quantity)) && Number(quantity) > 0;
  const anyExpenseError = Object.values(expenseErrors).some(
    (row) => Object.keys(row).length > 0
  );

  const currentSnapshotSignature = useMemo(() => {
    if (!bestMarket) return '';
    return JSON.stringify({
      cropName,
      quantity: Number(quantity),
      stateFilter,
      districtFilter: districtFilter.trim(),
      lastFetched,
      best: bestMarket.marketKey,
      bestNet: bestMarket.netProfit,
      expenses: rankedMarkets.map((m) => [
        m.marketKey,
        m.expenses.transportCost,
        m.transportMeta?.mode || null,
        m.transportMeta?.distanceKm ?? null,
        m.transportMeta?.costPerKm ?? null,
        m.expenses.mandiCharges,
        m.expenses.labourCharges,
        m.expenses.otherCharges,
      ]),
    });
  }, [
    bestMarket,
    cropName,
    quantity,
    stateFilter,
    districtFilter,
    lastFetched,
    rankedMarkets,
  ]);

  const isCurrentSnapshotSaved =
    Boolean(currentSnapshotSignature) &&
    currentSnapshotSignature === savedSnapshotSignature;

  const handleSaveAnalysis = async () => {
    if (!isAuthenticated || !token) {
      showToast(t('profit.signInToSave'), 'error');
      return;
    }
    if (!numericQtyValid || rankedMarkets.length === 0) {
      showToast(t('profit.fetchBeforeSave'), 'error');
      return;
    }
    if (anyExpenseError) {
      showToast(t('profit.invalidExp'), 'error');
      return;
    }
    if (isCurrentSnapshotSaved || savingAnalysis) return;

    setSavingAnalysis(true);
    try {
      const payload = {
        productId: selectedProductId || null,
        cropName,
        quantity: Number(quantity),
        state: stateFilter,
        district: districtFilter.trim(),
        source: 'AGMARKNET - data.gov.in',
        marketDataLastFetched: lastFetched || null,
        markets: rankedMarkets.map((m) => ({
          state: m.state,
          district: m.district,
          market: m.market,
          commodity: m.commodity,
          variety: m.variety || '',
          arrivalDate: m.arrivalDate || '',
          modalPrice: m.modalPrice,
          transportCost: m.expenses.transportCost,
          transportMode: m.transportMeta?.mode || null,
          distanceKm: m.transportMeta?.distanceKm ?? null,
          costPerKm: m.transportMeta?.costPerKm ?? null,
          mandiCharges: m.expenses.mandiCharges,
          labourCharges: m.expenses.labourCharges,
          otherCharges: m.expenses.otherCharges,
        })),
      };

      const data = await saveProfitHistoryApi(token, payload);
      setSavedSnapshotSignature(currentSnapshotSignature);
      showToast(data.message || t('profit.savedToHistory'), 'success');
    } catch (err) {
      if (err.status === 409) {
        setSavedSnapshotSignature(currentSnapshotSignature);
      }
      showToast(err.message || t('common.networkError'), 'error');
    } finally {
      setSavingAnalysis(false);
    }
  };

  return (
    <PortalLayout
      title={t('profit.title')}
      subtitle={t('profit.subtitle')}
      headerAction={
        <Button to="/add-product" variant="outline" size="md">
          <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
            add_circle
          </span>
          <span>{t('profit.addProduct')}</span>
        </Button>
      }
    >
      <section className="bg-light-secondary-container/70 border border-light-outline-variant rounded-lg px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div className="flex items-start gap-2.5">
          <span className="material-symbols-outlined text-light-primary text-[20px] shrink-0 mt-0.5" aria-hidden="true">
            verified
          </span>
          <p className="font-body text-body-md text-light-on-secondary-container">
            <strong>{t('common.agmarknetSource')}</strong>{' '}
            {t('common.viaDataGov')} {t('profit.bannerNote')}
          </p>
        </div>
        {lastFetched && (
          <span className="font-mono text-mono-md text-light-on-secondary-container shrink-0">
            {t('common.lastFetchedLabel')} {formatTimestamp(lastFetched, language)}
            {isCached ? ` ${t('common.cached')}` : ''}
          </span>
        )}
      </section>

      <form
        onSubmit={handleSubmit}
        noValidate
        className="bg-cream border border-light-outline-variant rounded-xl p-4 lg:p-6 flex flex-col gap-4"
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3 lg:gap-4 items-end">
          {crops.length > 0 && (
            <label className="lg:col-span-3 flex flex-col gap-1">
              <span className="font-label text-label-sm text-light-on-surface">
                {t('profit.selectProduct')}
              </span>
              <select
                value={selectedProductId}
                onChange={handleProductSelect}
                className={`${getInputClasses()} min-h-[44px] py-2 text-body-md`}
              >
                <option value="">{t('profit.manualEntry')}</option>
                {crops.map((crop) => (
                  <option key={crop.id} value={crop.id}>
                    {cropLabel(crop.cropName)} ({crop.quantity} {unitLabel(crop.unit)})
                  </option>
                ))}
              </select>
            </label>
          )}

          <label className={`${crops.length > 0 ? 'lg:col-span-2' : 'lg:col-span-3'} flex flex-col gap-1`}>
            <span className="font-label text-label-sm text-light-on-surface">
              {t('profit.crop')}
            </span>
            <select
              value={cropName}
              onChange={(e) => setCropName(e.target.value)}
              className={`${getInputClasses()} min-h-[44px] py-2 text-body-md`}
            >
              {hasCustomCrop && <option value={cropName}>{cropLabel(cropName)}</option>}
              {CROP_CHOICES.map((c) => (
                <option key={c} value={c}>
                  {cropLabel(c)}
                </option>
              ))}
            </select>
          </label>

          <label className="lg:col-span-2 flex flex-col gap-1">
            <span className="font-label text-label-sm text-light-on-surface">
              {t('profit.quantity')}
            </span>
            <input
              type="number"
              inputMode="decimal"
              min="0.01"
              step="any"
              value={quantity}
              onChange={(e) => {
                setQuantity(e.target.value);
                const num = Number(e.target.value);
                if (!e.target.value || !Number.isFinite(num) || num <= 0) {
                  setQuantityError(t('profit.invalidQty'));
                } else {
                  setQuantityError('');
                }
              }}
              className={`${getInputClasses({ mono: true, hasError: !!quantityError })} min-h-[44px] py-2 text-body-md`}
            />
          </label>

          <label className="lg:col-span-2 flex flex-col gap-1">
            <span className="font-label text-label-sm text-light-on-surface">
              {t('profit.state')}
            </span>
            <select
              value={stateFilter}
              onChange={(e) => setStateFilter(e.target.value)}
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
              {t('profit.district')}
            </span>
            <input
              type="text"
              value={districtFilter}
              onChange={(e) => setDistrictFilter(e.target.value)}
              placeholder={t('profit.districtPlaceholder')}
              className={`${getInputClasses()} min-h-[44px] py-2 text-body-md`}
            />
          </label>
        </div>

        {quantityError && (
          <p className="font-body text-body-md text-light-error flex items-center gap-1.5">
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">error</span>
            {quantityError}
          </p>
        )}

        {anyExpenseError && (
          <p className="font-body text-body-md text-light-error flex items-center gap-1.5">
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">error</span>
            {t('profit.invalidExp')}
          </p>
        )}

        <div className="bg-light-surface-container-low border border-light-outline-variant rounded-lg p-3.5 flex flex-col gap-3">
          <div className="flex items-start gap-2">
            <span
              className="material-symbols-outlined text-light-primary text-[20px] shrink-0 mt-0.5"
              aria-hidden="true"
            >
              local_shipping
            </span>
            <div>
              <h3 className="font-title text-title-md text-light-on-surface">
                {t('profit.transportEstimatorTitle')}
              </h3>
              <p className="font-body text-label-sm text-light-on-surface-variant">
                {t('profit.transportEstimatorNote')}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3 items-end">
            <label className="lg:col-span-6 flex flex-col gap-1">
              <span className="font-label text-label-sm text-light-on-surface">
                {t('profit.originLocation')}
              </span>
              <input
                type="text"
                value={originLocation}
                onChange={(e) => setOriginLocation(e.target.value)}
                placeholder={t('profit.originPlaceholder')}
                className={`${getInputClasses()} min-h-[40px] py-1.5 text-body-md`}
              />
            </label>

            <label className="lg:col-span-3 flex flex-col gap-1">
              <span className="font-label text-label-sm text-light-on-surface">
                {t('profit.defaultRateLabel')}
              </span>
              <input
                type="number"
                inputMode="decimal"
                min="0"
                step="any"
                value={defaultCostPerKm}
                onChange={(e) => setDefaultCostPerKm(e.target.value)}
                placeholder={t('profit.defaultRatePlaceholder')}
                className={`${getInputClasses({ mono: true })} min-h-[40px] py-1.5 text-body-md`}
              />
            </label>

            <div className="lg:col-span-3">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={handleApplyDefaultRate}
                className="w-full min-h-[40px]"
              >
                <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                  auto_fix_high
                </span>
                <span>{t('profit.applyDefaultRateBtn')}</span>
              </Button>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-light-outline-variant">
          <p className="font-body text-body-md text-light-on-surface-variant">
            {t('profit.hint')}
          </p>
          <Button type="submit" variant="primary" size="md" loading={loading}>
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">calculate</span>
            <span>{loading ? t('profit.fetchingBtn') : t('profit.fetchBtn')}</span>
          </Button>
        </div>
      </form>

      {loading ? (
        <LoadingSpinner label={t('profit.loading', { crop: cropLabel(cropName) })} />
      ) : error ? (
        <div
          role="alert"
          className="bg-light-error-container border border-light-error rounded-xl p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-light-on-error-container"
        >
          <div className="flex items-start gap-2.5">
            <span className="material-symbols-outlined text-[22px] shrink-0 mt-0.5" aria-hidden="true">error</span>
            <div>
              <p className="font-title text-title-md">{t('profit.errorTitle')}</p>
              <p className="font-body text-body-md">{error}</p>
            </div>
          </div>
          <Button variant="outline" size="sm" onClick={() => fetchAndCalculate()}>
            {t('common.retry')}
          </Button>
        </div>
      ) : !numericQtyValid ? (
        <EmptyState
          icon="calculate"
          title={t('profit.invalidQtyTitle')}
          description={t('profit.invalidQtyDesc')}
        />
      ) : hasFetched && rankedMarkets.length === 0 ? (
        <EmptyState
          icon="storefront"
          title={t('profit.emptyTitle')}
          description={t('profit.emptyDesc')}
          actionLabel={t('profit.clearDistrict')}
          onAction={() => {
            setDistrictFilter('');
            fetchAndCalculate({ district: '' });
          }}
        />
      ) : bestMarket ? (
        <>
          <section className="bg-cream border-2 border-harvest-gold rounded-xl p-4 lg:p-6 grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-6 items-center">
            <div className="lg:col-span-7 flex flex-col gap-2">
              <div className="flex flex-wrap items-center gap-2">
                <Badge tone="gold" className="px-3 py-1">
                  <span className="material-symbols-outlined text-[16px]" aria-hidden="true">emoji_events</span>
                  <span>{t('profit.bestBadge')}</span>
                </Badge>
                {bestMarket.arrivalDate && (
                  <span className="font-mono text-mono-md text-light-on-surface-variant">
                    {t('common.arrivalDateLabel')} {bestMarket.arrivalDate}
                  </span>
                )}
              </div>

              <h2 className="font-headline text-headline-md lg:text-headline-lg text-on-cream">
                {bestMarket.market}
              </h2>
              <p className="font-body text-body-md text-light-on-surface-variant">
                {bestMarket.district}, {bestMarket.state} • {bestMarket.commodity}
                {bestMarket.variety ? ` (${bestMarket.variety})` : ''}
              </p>

              <p className="font-body text-body-md lg:text-body-lg text-light-on-surface">
                {secondBestMarket && differenceFromSecondBest !== null
                  ? t('profit.earnsMore', {
                      diff: formatINR(differenceFromSecondBest),
                      market: secondBestMarket.market,
                      district: secondBestMarket.district,
                    })
                  : t('profit.onlyOneMarket')}
              </p>
            </div>

            <div className="lg:col-span-5 grid grid-cols-2 gap-3 lg:gap-4 bg-light-surface-container-lowest p-4 lg:p-5 rounded-lg border border-light-outline-variant">
              <div>
                <span className="font-label text-label-sm text-light-on-surface-variant block">
                  {t('profit.grossRevenue')}
                </span>
                <span className="font-mono text-title-md lg:text-title-lg text-light-on-surface tabular-nums">
                  {formatINR(bestMarket.grossRevenue)}
                </span>
              </div>
              <div>
                <span className="font-label text-label-sm text-light-on-surface-variant block">
                  {t('profit.totalExpenses')}
                </span>
                <span className="font-mono text-title-md lg:text-title-lg text-light-error tabular-nums">
                  - {formatINR(bestMarket.totalExpenses)}
                </span>
              </div>
              <div className="col-span-2 pt-3 border-t border-light-outline-variant flex items-center justify-between gap-2">
                <div>
                  <span className="font-title text-title-md text-light-on-surface block">
                    {t('profit.estNetProfit')}
                  </span>
                  <span className="font-mono text-mono-md text-light-on-surface-variant tabular-nums">
                    {t('profit.perQuintal', {
                      price: formatINR(bestMarket.profitPerQuintal),
                    })}
                  </span>
                </div>
                <span className="font-headline text-headline-md text-light-primary tabular-nums">
                  {formatINR(bestMarket.netProfit)}
                </span>
              </div>
            </div>
          </section>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-title text-title-lg text-light-on-surface">
              {t('profit.comparisonTitle', {
                shown: rankedMarkets.length,
                total: totalMarketRecords,
                qty: Number(quantity),
              })}
            </h2>
            <div className="flex flex-wrap items-center gap-2">
              <Button
                variant={isCurrentSnapshotSaved ? 'outline' : 'gold'}
                size="sm"
                loading={savingAnalysis}
                disabled={savingAnalysis || isCurrentSnapshotSaved || anyExpenseError}
                onClick={handleSaveAnalysis}
              >
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                  {isCurrentSnapshotSaved ? 'check_circle' : 'bookmark_add'}
                </span>
                <span>
                  {savingAnalysis
                    ? t('profit.savingAnalysis')
                    : isCurrentSnapshotSaved
                      ? t('profit.savedToHistory')
                      : t('profit.saveAnalysis')}
                </span>
              </Button>
              <Button variant="outline" size="sm" onClick={handleExpandAll}>
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                  {allExpanded ? 'unfold_less' : 'unfold_more'}
                </span>
                <span>{allExpanded ? t('profit.collapseAll') : t('profit.expandAll')}</span>
              </Button>
            </div>
          </div>

          <section className="hidden md:block bg-light-surface-container-lowest border border-light-outline-variant rounded-lg overflow-hidden">
            <div className="w-full overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead className="bg-light-surface-container border-b border-light-outline-variant">
                  <tr>
                    <th scope="col" className="px-4 py-3.5 font-label text-label-md text-light-on-surface">{t('profit.colMarket')}</th>
                    <th scope="col" className="px-4 py-3.5 font-label text-label-md text-light-on-surface">{t('profit.colDistrict')}</th>
                    <th scope="col" className="px-4 py-3.5 font-label text-label-md text-light-on-surface">{t('profit.colModal')}</th>
                    <th scope="col" className="px-4 py-3.5 font-label text-label-md text-light-on-surface">{t('profit.colGross')}</th>
                    <th scope="col" className="px-4 py-3.5 font-label text-label-md text-light-on-surface">{t('profit.colTransport')}</th>
                    <th scope="col" className="px-4 py-3.5 font-label text-label-md text-light-on-surface">{t('profit.colOther')}</th>
                    <th scope="col" className="px-4 py-3.5 font-label text-label-md text-light-on-surface">{t('profit.colTotalExp')}</th>
                    <th scope="col" className="px-4 py-3.5 font-label text-label-md text-light-on-surface">{t('profit.colNet')}</th>
                    <th scope="col" className="px-4 py-3.5 font-label text-label-md text-light-on-surface">{t('profit.colPerQtl')}</th>
                    <th scope="col" className="px-4 py-3.5 font-label text-label-md text-light-on-surface text-right">{t('profit.colExpenses')}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-light-outline-variant">
                  {rankedMarkets.map((row) => {
                    const isExpanded = Boolean(expandedKeys[row.marketKey]);
                    const rawExp = expensesByMarket[row.marketKey] || {};
                    const rowErrors = expenseErrors[row.marketKey] || {};

                    return (
                      <Fragment key={row.marketKey}>
                        <tr className={row.isBest ? 'bg-cream' : ''}>
                          <td className="px-4 py-3.5">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="font-mono text-mono-md text-light-on-surface-variant">#{row.rank}</span>
                              <span className="font-title text-title-md text-light-on-surface">{row.market}</span>
                              {row.isBest && <Badge tone="gold">{t('common.best')}</Badge>}
                            </div>
                            {row.variety && (
                              <span className="font-body text-body-md text-light-on-surface-variant block">{row.variety}</span>
                            )}
                          </td>
                          <td className="px-4 py-3.5 font-body text-body-md text-light-on-surface-variant">{row.district}</td>
                          <td className="px-4 py-3.5 font-mono text-mono-md tabular-nums whitespace-nowrap">{formatINR(row.modalPrice)}</td>
                          <td className="px-4 py-3.5 font-mono text-mono-md tabular-nums whitespace-nowrap">{formatINR(row.grossRevenue)}</td>
                          <td className="px-4 py-3.5 whitespace-nowrap">
                            <span className="font-mono text-mono-md text-light-on-surface-variant tabular-nums block">
                              {formatINR(row.expenses.transportCost)}
                            </span>
                            {row.transportMeta?.mode && (
                              <div className="mt-1">
                                <TransportModeBadge
                                  mode={row.transportMeta.mode}
                                  distanceKm={row.transportMeta.distanceKm}
                                  t={t}
                                />
                              </div>
                            )}
                          </td>
                          <td className="px-4 py-3.5 font-mono text-mono-md text-light-on-surface-variant tabular-nums whitespace-nowrap">{formatINR(row.otherExpenses)}</td>
                          <td className="px-4 py-3.5 font-mono text-mono-md text-light-error tabular-nums whitespace-nowrap">{formatINR(row.totalExpenses)}</td>
                          <td className={`px-4 py-3.5 font-title tabular-nums whitespace-nowrap ${row.isBest ? 'text-title-lg text-light-primary' : 'text-title-md text-light-on-surface'}`}>
                            {formatINR(row.netProfit)}
                          </td>
                          <td className="px-4 py-3.5 font-mono text-mono-md tabular-nums whitespace-nowrap">{formatINR(row.profitPerQuintal)}</td>
                          <td className="px-4 py-3.5 text-right whitespace-nowrap">
                            <button
                              type="button"
                              onClick={() => toggleExpanded(row.marketKey)}
                              className="inline-flex items-center gap-1 font-label text-label-md text-light-primary hover:underline cursor-pointer"
                            >
                              <span className="material-symbols-outlined text-[16px]" aria-hidden="true">edit</span>
                              <span>{isExpanded ? t('common.hide') : t('common.edit')}</span>
                            </button>
                          </td>
                        </tr>

                        {isExpanded && (
                          <tr className="bg-light-surface-container-low">
                            <td colSpan={10} className="px-5 py-4">
                              <MarketExpensePanel
                                row={row}
                                rawExp={rawExp}
                                rowErrors={rowErrors}
                                originLocation={originLocation}
                                defaultCostPerKm={defaultCostPerKm}
                                onEstimatorChange={handleEstimatorChange}
                                onApplyEstimate={handleApplyEstimate}
                                onExpenseChange={handleExpenseChange}
                                t={t}
                              />
                            </td>
                          </tr>
                        )}
                      </Fragment>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </section>

          <section className="md:hidden flex flex-col gap-3">
            {rankedMarkets.map((row) => {
              const isExpanded = Boolean(expandedKeys[row.marketKey]);
              const rawExp = expensesByMarket[row.marketKey] || {};
              const rowErrors = expenseErrors[row.marketKey] || {};

              return (
                <article
                  key={row.marketKey}
                  className={`rounded-xl p-4 flex flex-col gap-3 ${
                    row.isBest
                      ? 'bg-cream border-2 border-harvest-gold'
                      : 'bg-light-surface-container-lowest border border-light-outline-variant'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-mono-md text-light-on-surface-variant">#{row.rank}</span>
                        <h3 className="font-title text-title-md text-light-on-surface">{row.market}</h3>
                      </div>
                      <p className="font-body text-body-md text-light-on-surface-variant">
                        {row.district} • {row.variety || row.commodity}
                      </p>
                    </div>
                    {row.isBest && <Badge tone="gold">{t('common.best')}</Badge>}
                  </div>

                  <div className="flex flex-col gap-1.5 text-body-md">
                    <div className="flex justify-between">
                      <span className="text-light-on-surface-variant">{t('profit.colModal')}</span>
                      <span className="font-mono tabular-nums">{formatINR(row.modalPrice)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-light-on-surface-variant">{t('profit.grossRevenue')}</span>
                      <span className="font-mono tabular-nums">{formatINR(row.grossRevenue)}</span>
                    </div>
                    <div className="flex justify-between items-start gap-2">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="text-light-on-surface-variant">{t('profit.colTransport')}</span>
                        <TransportModeBadge
                          mode={row.transportMeta?.mode}
                          distanceKm={row.transportMeta?.distanceKm}
                          t={t}
                        />
                      </div>
                      <span className="font-mono text-light-error tabular-nums shrink-0">- {formatINR(row.expenses.transportCost)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-light-on-surface-variant">{t('profit.otherSub')}</span>
                      <span className="font-mono text-light-error tabular-nums">- {formatINR(row.otherExpenses)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-light-on-surface-variant">{t('profit.totalExpenses')}</span>
                      <span className="font-mono text-light-error tabular-nums">- {formatINR(row.totalExpenses)}</span>
                    </div>
                    <div className="pt-2 border-t border-light-outline-variant flex justify-between items-center">
                      <div>
                        <span className="font-title text-title-md block">{t('profit.estNetProfit')}</span>
                        <span className="font-mono text-label-sm text-light-on-surface-variant tabular-nums">
                          {t('profit.perQuintal', { price: formatINR(row.profitPerQuintal) })}
                        </span>
                      </div>
                      <span className={`font-title text-title-lg tabular-nums ${row.isBest ? 'text-light-primary' : 'text-light-on-surface'}`}>
                        {formatINR(row.netProfit)}
                      </span>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => toggleExpanded(row.marketKey)}
                    className="inline-flex items-center justify-center gap-1.5 min-h-[40px] px-4 py-2 rounded-md border border-light-outline text-light-primary font-label text-label-md hover:bg-light-surface-container cursor-pointer"
                  >
                    <span className="material-symbols-outlined text-[18px]" aria-hidden="true">edit</span>
                    <span>{isExpanded ? t('profit.hideExpenses') : t('profit.editExpenses')}</span>
                  </button>

                  {isExpanded && (
                    <div className="pt-2 border-t border-light-outline-variant">
                      <MarketExpensePanel
                        row={row}
                        rawExp={rawExp}
                        rowErrors={rowErrors}
                        originLocation={originLocation}
                        defaultCostPerKm={defaultCostPerKm}
                        onEstimatorChange={handleEstimatorChange}
                        onApplyEstimate={handleApplyEstimate}
                        onExpenseChange={handleExpenseChange}
                        t={t}
                        compact
                      />
                    </div>
                  )}
                </article>
              );
            })}
          </section>
        </>
      ) : null}
    </PortalLayout>
  );
}

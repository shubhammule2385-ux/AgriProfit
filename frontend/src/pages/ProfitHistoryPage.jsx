import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import PortalLayout from '../components/layout/PortalLayout';
import Badge from '../components/ui/Badge';
import Button from '../components/ui/Button';
import ConfirmDialog from '../components/ui/ConfirmDialog';
import EmptyState from '../components/ui/EmptyState';
import LoadingSpinner from '../components/ui/LoadingSpinner';
import { useApp } from '../context/AppContext';
import { useLanguage } from '../context/LanguageContext';
import {
  deleteProfitHistoryApi,
  fetchProfitHistoryApi,
  fetchProfitHistoryByIdApi,
} from '../utils/profitHistoryApi';
import { formatINR } from '../data/demoData';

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

export default function ProfitHistoryPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { token, isAuthenticated, showToast } = useApp();
  const { t, language, cropLabel } = useLanguage();

  const [records, setRecords] = useState([]);
  const [selectedRecord, setSelectedRecord] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [recordToDelete, setRecordToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const loadList = useCallback(async () => {
    if (!token) {
      setRecords([]);
      setLoading(false);
      return;
    }
    setLoading(true);
    setError('');
    try {
      const data = await fetchProfitHistoryApi(token);
      setRecords(Array.isArray(data.records) ? data.records : []);
    } catch (err) {
      setRecords([]);
      setError(err.message || t('common.networkError'));
    } finally {
      setLoading(false);
    }
  }, [token, t]);

  const loadDetail = useCallback(
    async (recordId) => {
      if (!token || !recordId) return;
      setLoading(true);
      setError('');
      try {
        const data = await fetchProfitHistoryByIdApi(token, recordId);
        setSelectedRecord(data.record || null);
      } catch (err) {
        setSelectedRecord(null);
        setError(err.message || t('history.notFoundTitle'));
      } finally {
        setLoading(false);
      }
    },
    [token, t]
  );

  useEffect(() => {
    if (!isAuthenticated) {
      setRecords([]);
      setSelectedRecord(null);
      setError('');
      setLoading(false);
      return;
    }
    if (id) {
      loadDetail(id);
    } else {
      setSelectedRecord(null);
      loadList();
    }
  }, [id, isAuthenticated, loadDetail, loadList]);

  const handleConfirmDelete = async () => {
    if (!recordToDelete || !token) return;
    setDeleting(true);
    try {
      const data = await deleteProfitHistoryApi(token, recordToDelete.id);
      showToast(data.message || t('common.delete'), 'info');
      const deletedId = recordToDelete.id;
      setRecordToDelete(null);

      if (id === deletedId) {
        navigate('/profit-history', { replace: true });
      } else {
        await loadList();
      }
    } catch (err) {
      showToast(err.message || t('common.networkError'), 'error');
    } finally {
      setDeleting(false);
    }
  };

  if (!isAuthenticated) {
    return (
      <PortalLayout title={t('history.title')} subtitle={t('history.subtitle')}>
        <EmptyState
          icon="lock"
          title={t('history.signInTitle')}
          description={t('history.signInDesc')}
          actionLabel={t('common.signIn')}
          actionTo="/login"
        />
      </PortalLayout>
    );
  }

  if (id) {
    const rec = selectedRecord;
    const best = rec?.recommendedMarket;
    const second = rec?.markets?.[1];

    return (
      <PortalLayout
        title={
          rec
            ? t('history.detailTitle', { crop: cropLabel(rec.cropName) })
            : t('history.detailFallback')
        }
        subtitle={
          rec
            ? `${rec.quantity} ${t('common.qtl')}${rec.district ? ` • ${rec.district}` : ''}${rec.state ? `, ${rec.state}` : ''} • ${formatDateTime(rec.analysisDate, language)}`
            : ''
        }
        headerAction={
          <div className="flex items-center gap-3">
            <Button to="/profit-history" variant="outline" size="md">
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">arrow_back</span>
              <span>{t('history.backToHistory')}</span>
            </Button>
            {rec && (
              <Button variant="danger" size="md" onClick={() => setRecordToDelete(rec)}>
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">delete</span>
                <span>{t('common.delete')}</span>
              </Button>
            )}
          </div>
        }
      >
        <section className="bg-harvest-yellow-container/60 border border-harvest-gold rounded-lg px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div className="flex items-start gap-2.5">
            <span className="material-symbols-outlined text-on-harvest-gold text-[20px] shrink-0 mt-0.5" aria-hidden="true">history</span>
            <p className="font-body text-body-md text-on-harvest-gold">
              {t('history.snapshotBanner')}
            </p>
          </div>
          {rec && (
            <span className="font-mono text-mono-md text-on-harvest-gold shrink-0">
              {rec.source}
            </span>
          )}
        </section>

        <div className="lg:hidden flex items-center justify-between gap-2">
          <Button to="/profit-history" variant="outline" size="sm">
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">arrow_back</span>
            <span>{t('common.back')}</span>
          </Button>
          {rec && (
            <Button variant="danger" size="sm" onClick={() => setRecordToDelete(rec)}>
              {t('common.delete')}
            </Button>
          )}
        </div>

        {loading ? (
          <LoadingSpinner label={t('history.loadingDetail')} />
        ) : error || !rec ? (
          <EmptyState
            icon="error"
            title={t('history.notFoundTitle')}
            description={error || t('history.notFoundTitle')}
            actionLabel={t('history.backToHistory')}
            actionTo="/profit-history"
          />
        ) : (
          <>
            {best && (
              <section className="bg-cream border-2 border-harvest-gold rounded-xl p-4 lg:p-6 grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-6 items-center">
                <div className="lg:col-span-7 flex flex-col gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge tone="gold" className="px-3 py-1">
                      <span className="material-symbols-outlined text-[16px]" aria-hidden="true">emoji_events</span>
                      <span>{t('history.savedBestBadge')}</span>
                    </Badge>
                    {best.arrivalDate && (
                      <span className="font-mono text-mono-md text-light-on-surface-variant">
                        {t('common.arrivalDateLabel')} {best.arrivalDate}
                      </span>
                    )}
                  </div>
                  <h2 className="font-headline text-headline-md lg:text-headline-lg text-on-cream">
                    {best.market}
                  </h2>
                  <p className="font-body text-body-md text-light-on-surface-variant">
                    {best.district}, {best.state} • {cropLabel(rec.cropName)} ({rec.quantity} {t('common.qtl')})
                  </p>
                  {second && rec.differenceFromSecondBest !== null && (
                    <p className="font-body text-body-md lg:text-body-lg text-light-on-surface">
                      {t('history.earnedMore', {
                        diff: formatINR(rec.differenceFromSecondBest),
                        market: second.market,
                      })}
                    </p>
                  )}
                </div>

                <div className="lg:col-span-5 grid grid-cols-2 gap-3 lg:gap-4 bg-light-surface-container-lowest p-4 lg:p-5 rounded-lg border border-light-outline-variant">
                  <div>
                    <span className="font-label text-label-sm text-light-on-surface-variant block">{t('profit.grossRevenue')}</span>
                    <span className="font-mono text-title-md lg:text-title-lg tabular-nums">{formatINR(best.grossRevenue)}</span>
                  </div>
                  <div>
                    <span className="font-label text-label-sm text-light-on-surface-variant block">{t('profit.totalExpenses')}</span>
                    <span className="font-mono text-title-md lg:text-title-lg text-light-error tabular-nums">- {formatINR(best.totalExpenses)}</span>
                  </div>
                  <div className="col-span-2 pt-3 border-t border-light-outline-variant flex items-center justify-between gap-2">
                    <div>
                      <span className="font-title text-title-md block">{t('profit.estNetProfit')}</span>
                      <span className="font-mono text-mono-md text-light-on-surface-variant tabular-nums">
                        {t('profit.perQuintal', { price: formatINR(best.profitPerQuintal) })}
                      </span>
                    </div>
                    <span className="font-headline text-headline-md text-light-primary tabular-nums">{formatINR(best.netProfit)}</span>
                  </div>
                </div>
              </section>
            )}

            <section className="hidden md:block bg-light-surface-container-lowest border border-light-outline-variant rounded-lg overflow-hidden">
              <div className="px-5 py-4 border-b border-light-outline-variant flex items-center justify-between">
                <h2 className="font-title text-title-lg text-light-on-surface">
                  {t('history.breakdownTitle', { count: rec.markets.length })}
                </h2>
                <span className="font-label text-label-md text-light-on-surface-variant">
                  {t('history.allINR')}
                </span>
              </div>
              <div className="w-full overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead className="bg-light-surface-container border-b border-light-outline-variant">
                    <tr>
                      <th scope="col" className="px-3.5 py-3 font-label text-label-sm text-light-on-surface">{t('profit.colMarket')}</th>
                      <th scope="col" className="px-3.5 py-3 font-label text-label-sm text-light-on-surface">{t('profit.colDistrict')}</th>
                      <th scope="col" className="px-3.5 py-3 font-label text-label-sm text-light-on-surface">{t('profit.colModal')}</th>
                      <th scope="col" className="px-3.5 py-3 font-label text-label-sm text-light-on-surface">{t('profit.colGross')}</th>
                      <th scope="col" className="px-3.5 py-3 font-label text-label-sm text-light-on-surface">{t('profit.colTransport')}</th>
                      <th scope="col" className="px-3.5 py-3 font-label text-label-sm text-light-on-surface">{t('history.colMandi')}</th>
                      <th scope="col" className="px-3.5 py-3 font-label text-label-sm text-light-on-surface">{t('history.colLabour')}</th>
                      <th scope="col" className="px-3.5 py-3 font-label text-label-sm text-light-on-surface">{t('history.colOther')}</th>
                      <th scope="col" className="px-3.5 py-3 font-label text-label-sm text-light-on-surface">{t('profit.colTotalExp')}</th>
                      <th scope="col" className="px-3.5 py-3 font-label text-label-sm text-light-on-surface">{t('profit.colNet')}</th>
                      <th scope="col" className="px-3.5 py-3 font-label text-label-sm text-light-on-surface">{t('profit.colPerQtl')}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-light-outline-variant">
                    {rec.markets.map((m, idx) => (
                      <tr key={`${m.market}-${m.district}-${m.variety}-${idx}`} className={m.isBest ? 'bg-cream' : ''}>
                        <td className="px-3.5 py-3">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span className="font-mono text-label-sm text-light-on-surface-variant">#{m.rank}</span>
                            <span className="font-title text-body-md text-light-on-surface">{m.market}</span>
                            {m.isBest && <Badge tone="gold">{t('common.best')}</Badge>}
                          </div>
                        </td>
                        <td className="px-3.5 py-3 font-body text-body-md text-light-on-surface-variant">{m.district}</td>
                        <td className="px-3.5 py-3 font-mono text-body-md tabular-nums whitespace-nowrap">{formatINR(m.modalPrice)}</td>
                        <td className="px-3.5 py-3 font-mono text-body-md tabular-nums whitespace-nowrap">{formatINR(m.grossRevenue)}</td>
                        <td className="px-3.5 py-3 font-mono text-body-md tabular-nums whitespace-nowrap">{formatINR(m.transportCost)}</td>
                        <td className="px-3.5 py-3 font-mono text-body-md tabular-nums whitespace-nowrap">{formatINR(m.mandiCharges)}</td>
                        <td className="px-3.5 py-3 font-mono text-body-md tabular-nums whitespace-nowrap">{formatINR(m.labourCharges)}</td>
                        <td className="px-3.5 py-3 font-mono text-body-md tabular-nums whitespace-nowrap">{formatINR(m.otherCharges)}</td>
                        <td className="px-3.5 py-3 font-mono text-body-md text-light-error tabular-nums whitespace-nowrap">{formatINR(m.totalExpenses)}</td>
                        <td className={`px-3.5 py-3 font-title tabular-nums whitespace-nowrap ${m.isBest ? 'text-title-md text-light-primary' : 'text-body-md text-light-on-surface'}`}>{formatINR(m.netProfit)}</td>
                        <td className="px-3.5 py-3 font-mono text-body-md tabular-nums whitespace-nowrap">{formatINR(m.profitPerQuintal)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>

            <section className="md:hidden flex flex-col gap-3">
              {rec.markets.map((m, idx) => (
                <article
                  key={`${m.market}-${m.district}-${idx}`}
                  className={`rounded-xl p-4 flex flex-col gap-2 ${
                    m.isBest
                      ? 'bg-cream border-2 border-harvest-gold'
                      : 'bg-light-surface-container-lowest border border-light-outline-variant'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h3 className="font-title text-title-md text-light-on-surface">#{m.rank} {m.market}</h3>
                      <p className="font-body text-body-md text-light-on-surface-variant">
                        {m.district} • {formatINR(m.modalPrice)}/{t('common.qtl')}
                      </p>
                    </div>
                    {m.isBest && <Badge tone="gold">{t('common.best')}</Badge>}
                  </div>
                  <div className="flex flex-col gap-1 text-body-md pt-2 border-t border-light-outline-variant">
                    <div className="flex justify-between">
                      <span className="text-light-on-surface-variant">{t('profit.grossRevenue')}</span>
                      <span className="font-mono tabular-nums">{formatINR(m.grossRevenue)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-light-on-surface-variant">{t('profit.colTransport')}</span>
                      <span className="font-mono text-light-error tabular-nums">- {formatINR(m.transportCost)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-light-on-surface-variant">{t('profit.otherSub')}</span>
                      <span className="font-mono text-light-error tabular-nums">
                        - {formatINR(m.mandiCharges + m.labourCharges + m.otherCharges)}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-light-on-surface-variant">{t('profit.totalExpenses')}</span>
                      <span className="font-mono text-light-error tabular-nums">- {formatINR(m.totalExpenses)}</span>
                    </div>
                    <div className="flex justify-between pt-2 border-t border-light-outline-variant items-center">
                      <div>
                        <span className="font-title text-title-md block">{t('profit.estNetProfit')}</span>
                        <span className="font-mono text-label-sm text-light-on-surface-variant">
                          {t('profit.perQuintal', { price: formatINR(m.profitPerQuintal) })}
                        </span>
                      </div>
                      <span className={`font-title text-title-lg tabular-nums ${m.isBest ? 'text-light-primary' : 'text-light-on-surface'}`}>
                        {formatINR(m.netProfit)}
                      </span>
                    </div>
                  </div>
                </article>
              ))}
            </section>
          </>
        )}

        <ConfirmDialog
          open={!!recordToDelete}
          title={t('history.deleteTitle')}
          message={
            recordToDelete
              ? t('history.deleteMsg', {
                  crop: cropLabel(recordToDelete.cropName),
                  qty: recordToDelete.quantity,
                })
              : ''
          }
          confirmLabel={deleting ? t('history.deletingBtn') : t('common.delete')}
          onCancel={() => {
            if (!deleting) setRecordToDelete(null);
          }}
          onConfirm={handleConfirmDelete}
        />
      </PortalLayout>
    );
  }

  return (
    <PortalLayout
      title={t('history.title')}
      subtitle={t('history.subtitle')}
      headerAction={
        <Button to="/profit-comparison" variant="primary" size="md">
          <span className="material-symbols-outlined text-[18px]" aria-hidden="true">calculate</span>
          <span>{t('history.newAnalysis')}</span>
        </Button>
      }
    >
      {loading ? (
        <LoadingSpinner label={t('history.loading')} />
      ) : error ? (
        <div
          role="alert"
          className="bg-light-error-container border border-light-error rounded-xl p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-light-on-error-container"
        >
          <div className="flex items-start gap-2.5">
            <span className="material-symbols-outlined text-[22px] shrink-0 mt-0.5" aria-hidden="true">error</span>
            <p className="font-body text-body-md">{error}</p>
          </div>
          <Button variant="outline" size="sm" onClick={loadList}>
            {t('common.retry')}
          </Button>
        </div>
      ) : records.length === 0 ? (
        <EmptyState
          icon="history"
          title={t('history.emptyTitle')}
          description={t('history.emptyDesc')}
          actionLabel={t('history.compareNetProfit')}
          actionTo="/profit-comparison"
        />
      ) : (
        <>
          <section className="hidden md:block bg-light-surface-container-lowest border border-light-outline-variant rounded-lg overflow-hidden">
            <div className="w-full overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead className="bg-light-surface-container border-b border-light-outline-variant">
                  <tr>
                    <th scope="col" className="px-5 py-4 font-label text-label-md text-light-on-surface">{t('history.colCrop')}</th>
                    <th scope="col" className="px-5 py-4 font-label text-label-md text-light-on-surface">{t('history.colQty')}</th>
                    <th scope="col" className="px-5 py-4 font-label text-label-md text-light-on-surface">{t('history.colDate')}</th>
                    <th scope="col" className="px-5 py-4 font-label text-label-md text-light-on-surface">{t('history.colBestMarket')}</th>
                    <th scope="col" className="px-5 py-4 font-label text-label-md text-light-on-surface">{t('history.colNetProfit')}</th>
                    <th scope="col" className="px-5 py-4 font-label text-label-md text-light-on-surface text-right">{t('history.colActions')}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-light-outline-variant">
                  {records.map((rec) => (
                    <tr key={rec.id}>
                      <td className="px-5 py-4 font-title text-title-md text-light-on-surface">{cropLabel(rec.cropName)}</td>
                      <td className="px-5 py-4 font-mono text-mono-md tabular-nums whitespace-nowrap">{rec.quantity} {t('common.qtl')}</td>
                      <td className="px-5 py-4 font-mono text-mono-md text-light-on-surface-variant whitespace-nowrap">{formatDateTime(rec.analysisDate, language)}</td>
                      <td className="px-5 py-4">
                        <span className="font-title text-body-md text-light-on-surface block">{rec.recommendedMarket?.market || '—'}</span>
                        <span className="font-body text-body-md text-light-on-surface-variant">{rec.recommendedMarket?.district || rec.district || ''}</span>
                      </td>
                      <td className="px-5 py-4 font-title text-title-md text-light-primary tabular-nums whitespace-nowrap">{formatINR(rec.recommendedMarket?.netProfit)}</td>
                      <td className="px-5 py-4 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-3">
                          <Link to={`/profit-history/${rec.id}`} className="font-label text-label-md text-light-primary hover:underline">
                            {t('history.viewDetails')}
                          </Link>
                          <button
                            type="button"
                            onClick={() => setRecordToDelete(rec)}
                            className="font-label text-label-md text-light-error hover:underline cursor-pointer"
                          >
                            {t('common.delete')}
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <section className="md:hidden flex flex-col gap-3">
            {records.map((rec) => (
              <article
                key={rec.id}
                className="bg-light-surface-container-lowest border border-light-outline-variant rounded-xl p-4 flex flex-col gap-3"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h2 className="font-title text-title-md text-light-on-surface">
                      {cropLabel(rec.cropName)} ({rec.quantity} {t('common.qtl')})
                    </h2>
                    <p className="font-mono text-label-sm text-light-on-surface-variant">
                      {formatDateTime(rec.analysisDate, language)}
                    </p>
                  </div>
                  <span className="font-title text-title-md text-light-primary tabular-nums shrink-0">
                    {formatINR(rec.recommendedMarket?.netProfit)}
                  </span>
                </div>

                <p className="font-body text-body-md text-light-on-surface-variant">
                  {t('history.bestMarketLabel')}{' '}
                  <strong className="text-light-on-surface">{rec.recommendedMarket?.market || '—'}</strong>
                  {rec.recommendedMarket?.district ? `, ${rec.recommendedMarket.district}` : ''}
                </p>

                <div className="pt-2 border-t border-light-outline-variant flex items-center gap-2">
                  <Button to={`/profit-history/${rec.id}`} variant="primary" size="sm" className="flex-1">
                    {t('history.viewDetails')}
                  </Button>
                  <Button variant="outline" size="sm" onClick={() => setRecordToDelete(rec)}>
                    {t('common.delete')}
                  </Button>
                </div>
              </article>
            ))}
          </section>
        </>
      )}

      <ConfirmDialog
        open={!!recordToDelete}
        title={t('history.deleteTitle')}
        message={
          recordToDelete
            ? t('history.deleteMsg', {
                crop: cropLabel(recordToDelete.cropName),
                qty: recordToDelete.quantity,
              })
            : ''
        }
        confirmLabel={deleting ? t('history.deletingBtn') : t('common.delete')}
        onCancel={() => {
          if (!deleting) setRecordToDelete(null);
        }}
        onConfirm={handleConfirmDelete}
      />
    </PortalLayout>
  );
}

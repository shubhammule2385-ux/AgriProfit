import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import PortalLayout from '../components/layout/PortalLayout';
import Button from '../components/ui/Button';
import EmptyState from '../components/ui/EmptyState';
import FormField, { getInputClasses } from '../components/ui/FormField';
import LoadingSpinner from '../components/ui/LoadingSpinner';
import { useApp } from '../context/AppContext';
import { useLanguage } from '../context/LanguageContext';
import { fetchProductByIdApi } from '../utils/productApi';
import {
  CROP_OPTIONS,
  INDIAN_STATES,
  MAHARASHTRA_DISTRICTS,
  getCropImage,
} from '../data/demoData';

const QUALITY_OPTIONS = ['Grade A', 'Grade B', 'FAQ', 'Export'];

export default function AddProductPage() {
  const { id } = useParams();
  const isEditing = Boolean(id);
  const navigate = useNavigate();
  const {
    token,
    farmer,
    isAuthenticated,
    addCrop,
    updateCrop,
    showToast,
  } = useApp();
  const { t, cropLabel } = useLanguage();

  const [form, setForm] = useState({
    cropName: 'Red Onion',
    quantity: '',
    unit: 'quintal',
    quality: 'Grade A',
    harvestDate: '',
    state: farmer?.state || 'Maharashtra',
    district: farmer?.district || 'Nashik',
    village: farmer?.village || '',
    expectedPrice: '',
    status: 'available',
  });

  const [loadingProduct, setLoadingProduct] = useState(isEditing);
  const [loadError, setLoadError] = useState('');
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!isEditing) {
      setLoadingProduct(false);
      setLoadError('');
      return;
    }

    if (!token) {
      setLoadingProduct(false);
      return;
    }

    let cancelled = false;
    setLoadingProduct(true);
    setLoadError('');

    fetchProductByIdApi(token, id)
      .then((data) => {
        if (cancelled) return;
        const p = data.product;
        setForm({
          cropName: p.cropName || 'Red Onion',
          quantity: p.quantity ?? '',
          unit: p.unit || 'quintal',
          quality: p.quality || 'Grade A',
          harvestDate: p.harvestDate ? String(p.harvestDate).slice(0, 10) : '',
          state: p.state || 'Maharashtra',
          district: p.district || 'Nashik',
          village: p.village || '',
          expectedPrice: p.expectedPrice ?? '',
          status: p.status || 'available',
        });
      })
      .catch((err) => {
        if (cancelled) return;
        setLoadError(err.message || t('productForm.loadErrorTitle'));
      })
      .finally(() => {
        if (!cancelled) setLoadingProduct(false);
      });

    return () => {
      cancelled = true;
    };
  }, [id, isEditing, token, t]);

  const handleChange = (field) => (e) => {
    setForm((prev) => ({ ...prev, [field]: e.target.value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: '' }));
    }
    if (serverError) setServerError('');
  };

  const validate = () => {
    const next = {};
    if (!form.cropName.trim() || form.cropName.trim().length < 2) {
      next.cropName = t('productForm.errCrop');
    }
    const qty = Number(form.quantity);
    if (!Number.isFinite(qty) || qty <= 0) {
      next.quantity = t('productForm.errQty');
    }
    if (!form.state.trim()) next.state = t('productForm.errState');
    if (!form.district.trim()) next.district = t('productForm.errDistrict');
    if (
      form.expectedPrice !== '' &&
      (!Number.isFinite(Number(form.expectedPrice)) || Number(form.expectedPrice) < 0)
    ) {
      next.expectedPrice = t('productForm.errPrice');
    }
    return next;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setServerError('');
    const validationErrors = validate();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      showToast(t('productForm.errFix'), 'error');
      return;
    }

    const payload = {
      cropName: form.cropName.trim(),
      quantity: Number(form.quantity),
      unit: form.unit,
      quality: form.quality.trim(),
      state: form.state.trim(),
      district: form.district.trim(),
      village: form.village.trim(),
      ...(form.harvestDate ? { harvestDate: form.harvestDate } : {}),
      ...(form.expectedPrice !== ''
        ? { expectedPrice: Number(form.expectedPrice) }
        : {}),
      ...(isEditing ? { status: form.status } : {}),
    };

    setSubmitting(true);
    try {
      if (isEditing) {
        await updateCrop(id, payload);
      } else {
        await addCrop(payload);
      }
      navigate('/dashboard');
    } catch (err) {
      const msg = err.message || t('common.networkError');
      setServerError(msg);
      showToast(msg, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const pageTitle = isEditing
    ? t('productForm.editTitle')
    : t('productForm.addTitle');
  const pageSubtitle = isEditing
    ? t('productForm.editSub')
    : t('productForm.addSub');

  const headerAction = (
    <Button to="/dashboard" variant="outline" size="md">
      <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
        arrow_back
      </span>
      <span>{t('common.backToDashboard')}</span>
    </Button>
  );

  if (!isAuthenticated) {
    return (
      <PortalLayout title={pageTitle} subtitle={pageSubtitle} headerAction={headerAction}>
        <EmptyState
          icon="lock"
          title={t('productForm.signInTitle')}
          description={t('productForm.signInDesc')}
          actionLabel={t('common.signIn')}
          actionTo="/login"
        />
      </PortalLayout>
    );
  }

  if (loadingProduct) {
    return (
      <PortalLayout title={pageTitle} subtitle={pageSubtitle} headerAction={headerAction}>
        <LoadingSpinner label={t('productForm.loadingProduct')} />
      </PortalLayout>
    );
  }

  if (loadError) {
    return (
      <PortalLayout title={pageTitle} subtitle={pageSubtitle} headerAction={headerAction}>
        <EmptyState
          icon="error"
          title={t('productForm.loadErrorTitle')}
          description={loadError}
          actionLabel={t('common.backToDashboard')}
          actionTo="/dashboard"
        />
      </PortalLayout>
    );
  }

  const hasCustomCrop =
    form.cropName && !CROP_OPTIONS.some((opt) => opt.value === form.cropName);
  const hasCustomDistrict =
    form.district && !MAHARASHTRA_DISTRICTS.includes(form.district);
  const hasCustomQuality =
    form.quality && !QUALITY_OPTIONS.includes(form.quality);

  return (
    <PortalLayout title={pageTitle} subtitle={pageSubtitle} headerAction={headerAction}>
      <form
        onSubmit={handleSubmit}
        noValidate
        className="max-w-4xl bg-light-surface-container-lowest border border-light-outline-variant rounded-xl p-5 lg:p-8 grid grid-cols-1 md:grid-cols-2 gap-5 lg:gap-6"
      >
        {serverError && (
          <div
            role="alert"
            className="md:col-span-2 flex items-start gap-2.5 rounded-lg border border-light-error bg-light-error-container px-4 py-3 text-light-on-error-container"
          >
            <span className="material-symbols-outlined text-[20px] shrink-0 mt-0.5" aria-hidden="true">
              error
            </span>
            <p className="font-body text-body-md">{serverError}</p>
          </div>
        )}

        <FormField label={t('productForm.cropName')} error={errors.cropName}>
          <select
            value={form.cropName}
            onChange={handleChange('cropName')}
            className={getInputClasses({ hasError: !!errors.cropName })}
          >
            {hasCustomCrop && (
              <option value={form.cropName}>{cropLabel(form.cropName)}</option>
            )}
            {CROP_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {cropLabel(opt.value)}
              </option>
            ))}
          </select>
        </FormField>

        <FormField label={t('productForm.quality')}>
          <select
            value={form.quality}
            onChange={handleChange('quality')}
            className={getInputClasses()}
          >
            {hasCustomQuality && (
              <option value={form.quality}>{form.quality}</option>
            )}
            {QUALITY_OPTIONS.map((q) => (
              <option key={q} value={q}>
                {q}
              </option>
            ))}
          </select>
        </FormField>

        <FormField label={t('productForm.quantity')} error={errors.quantity}>
          <input
            type="number"
            inputMode="decimal"
            min="0.01"
            step="any"
            placeholder={t('productForm.quantityPlaceholder')}
            value={form.quantity}
            onChange={handleChange('quantity')}
            className={getInputClasses({ mono: true, hasError: !!errors.quantity })}
          />
        </FormField>

        <FormField label={t('productForm.unit')}>
          <select
            value={form.unit}
            onChange={handleChange('unit')}
            className={getInputClasses()}
          >
            <option value="quintal">{t('units.quintal')}</option>
            <option value="kilogram">{t('units.kilogram')}</option>
            <option value="metric ton">{t('units.metricTon')}</option>
            <option value="crates">{t('units.crates')}</option>
          </select>
        </FormField>

        <FormField label={t('productForm.state')} error={errors.state}>
          <select
            value={form.state}
            onChange={handleChange('state')}
            className={getInputClasses({ hasError: !!errors.state })}
          >
            {INDIAN_STATES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </FormField>

        <FormField label={t('productForm.district')} error={errors.district}>
          <select
            value={form.district}
            onChange={handleChange('district')}
            className={getInputClasses({ hasError: !!errors.district })}
          >
            {hasCustomDistrict && (
              <option value={form.district}>{form.district}</option>
            )}
            {MAHARASHTRA_DISTRICTS.map((d) => (
              <option key={d} value={d}>
                {d}
              </option>
            ))}
          </select>
        </FormField>

        <FormField label={t('productForm.village')}>
          <input
            type="text"
            value={form.village}
            onChange={handleChange('village')}
            placeholder={t('productForm.villagePlaceholder')}
            className={getInputClasses()}
          />
        </FormField>

        <FormField label={t('productForm.harvestDate')}>
          <input
            type="date"
            value={form.harvestDate}
            onChange={handleChange('harvestDate')}
            className={getInputClasses({ mono: true })}
          />
        </FormField>

        <FormField
          label={t('productForm.expectedPrice')}
          icon="currency_rupee"
          error={errors.expectedPrice}
          className={isEditing ? '' : 'md:col-span-2'}
        >
          <input
            type="number"
            inputMode="numeric"
            min="0"
            placeholder={t('productForm.expectedPricePlaceholder')}
            value={form.expectedPrice}
            onChange={handleChange('expectedPrice')}
            className={getInputClasses({
              hasIcon: true,
              mono: true,
              hasError: !!errors.expectedPrice,
            })}
          />
        </FormField>

        {isEditing && (
          <FormField label={t('productForm.status')}>
            <select
              value={form.status}
              onChange={handleChange('status')}
              className={getInputClasses()}
            >
              <option value="available">{t('status.available')}</option>
              <option value="reserved">{t('status.reserved')}</option>
              <option value="sold">{t('status.sold')}</option>
            </select>
          </FormField>
        )}

        <div className="md:col-span-2 border border-light-outline-variant rounded-lg bg-cream p-4 flex items-center gap-4">
          <img
            src={getCropImage(form.cropName)}
            alt={cropLabel(form.cropName)}
            className="w-16 h-14 lg:w-20 lg:h-16 object-cover rounded-md border border-light-outline-variant shrink-0"
          />
          <div className="min-w-0">
            <p className="font-title text-title-md text-light-on-surface">
              {cropLabel(form.cropName)} • {form.quality}
            </p>
            <p className="font-body text-body-md text-light-on-surface-variant">
              {t('productForm.previewNote')}
            </p>
          </div>
        </div>

        <div className="md:col-span-2 pt-4 flex flex-col sm:flex-row items-stretch sm:items-center justify-end gap-3 lg:gap-4 border-t border-light-outline-variant">
          <Button to="/dashboard" variant="outline" size="lg">
            {t('common.cancel')}
          </Button>
          <Button type="submit" variant="primary" size="lg" loading={submitting}>
            <span>
              {submitting
                ? isEditing
                  ? t('productForm.savingChangesBtn')
                  : t('productForm.addingBtn')
                : isEditing
                  ? t('productForm.saveChangesBtn')
                  : t('productForm.addBtn')}
            </span>
            {!submitting && (
              <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                {isEditing ? 'check' : 'arrow_forward'}
              </span>
            )}
          </Button>
        </div>
      </form>
    </PortalLayout>
  );
}

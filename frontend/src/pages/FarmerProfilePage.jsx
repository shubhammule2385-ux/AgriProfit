import { useCallback, useEffect, useState } from 'react';
import PortalLayout from '../components/layout/PortalLayout';
import Badge from '../components/ui/Badge';
import Button from '../components/ui/Button';
import EmptyState from '../components/ui/EmptyState';
import FormField, { getInputClasses } from '../components/ui/FormField';
import LoadingSpinner from '../components/ui/LoadingSpinner';
import { useApp } from '../context/AppContext';
import { useLanguage } from '../context/LanguageContext';
import {
  fetchFarmerProfileApi,
  updateFarmerProfileApi,
} from '../utils/farmerApi';
import { INDIAN_STATES, MAHARASHTRA_DISTRICTS } from '../data/demoData';

const LANGUAGE_CHOICES = [
  { value: 'English', label: 'English' },
  { value: 'Marathi', label: 'Marathi (मराठी)' },
];

function formatDate(isoString, lang) {
  if (!isoString) return '—';
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return isoString;
  return date.toLocaleDateString(lang === 'mr' ? 'mr-IN' : 'en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

function normalizeLangOption(lang) {
  if (!lang) return 'English';
  return String(lang).toLowerCase().startsWith('marathi')
    ? 'Marathi'
    : 'English';
}

export default function FarmerProfilePage() {
  const { token, isAuthenticated, updateFarmerState, showToast } = useApp();
  const { t, language, setLanguage } = useLanguage();

  const [profile, setProfile] = useState(null);
  const [form, setForm] = useState({
    fullName: '',
    mobileNumber: '',
    state: 'Maharashtra',
    district: 'Nashik',
    village: '',
    preferredLanguage: 'English',
  });

  const [loading, setLoading] = useState(false);
  const [loadError, setLoadError] = useState('');
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [saving, setSaving] = useState(false);

  const loadProfile = useCallback(async () => {
    if (!token) {
      setProfile(null);
      setLoading(false);
      return;
    }

    setLoading(true);
    setLoadError('');
    try {
      const data = await fetchFarmerProfileApi(token);
      const f = data.farmer;
      setProfile(f);
      updateFarmerState(f);
      setForm({
        fullName: f.fullName || '',
        mobileNumber: f.mobileNumber || '',
        state: f.state || 'Maharashtra',
        district: f.district || 'Nashik',
        village: f.village || '',
        preferredLanguage: normalizeLangOption(f.preferredLanguage),
      });
    } catch (err) {
      setLoadError(err.message || t('common.networkError'));
    } finally {
      setLoading(false);
    }
  }, [token, updateFarmerState, t]);

  useEffect(() => {
    if (isAuthenticated) {
      loadProfile();
    } else {
      setProfile(null);
      setLoadError('');
      setLoading(false);
    }
  }, [isAuthenticated, loadProfile]);

  const handleChange = (field) => (e) => {
    setForm((prev) => ({ ...prev, [field]: e.target.value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: '' }));
    }
    if (serverError) setServerError('');
  };

  const validate = () => {
    const next = {};
    if (!form.fullName.trim() || form.fullName.trim().length < 2) {
      next.fullName = t('register.errFullName');
    }
    const digits = form.mobileNumber.replace(/\D/g, '');
    if (digits.length < 10 || digits.length > 13) {
      next.mobileNumber = t('register.errMobile');
    }
    if (!form.state.trim()) next.state = t('productForm.errState');
    if (!form.district.trim()) next.district = t('productForm.errDistrict');
    if (!form.village.trim()) next.village = t('register.errVillage');
    return next;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setServerError('');
    const validationErrors = validate();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      showToast(t('register.errFixFields'), 'error');
      return;
    }

    setSaving(true);
    try {
      const data = await updateFarmerProfileApi(token, {
        fullName: form.fullName.trim(),
        mobileNumber: form.mobileNumber.trim(),
        state: form.state.trim(),
        district: form.district.trim(),
        village: form.village.trim(),
        preferredLanguage: form.preferredLanguage,
      });

      const updated = data.farmer;
      setProfile(updated);
      updateFarmerState(updated);
      setLanguage(updated.preferredLanguage, { persist: false, notify: false });
      setForm({
        fullName: updated.fullName,
        mobileNumber: updated.mobileNumber,
        state: updated.state,
        district: updated.district,
        village: updated.village,
        preferredLanguage: normalizeLangOption(updated.preferredLanguage),
      });
      showToast(data.message || t('common.saveChanges'), 'success');
    } catch (err) {
      const msg = err.message || t('common.networkError');
      setServerError(msg);
      showToast(msg, 'error');
    } finally {
      setSaving(false);
    }
  };

  if (!isAuthenticated) {
    return (
      <PortalLayout title={t('profile.title')} subtitle={t('profile.subtitle')}>
        <EmptyState
          icon="lock"
          title={t('profile.signInTitle')}
          description={t('profile.signInDesc')}
          actionLabel={t('common.signIn')}
          actionTo="/login"
        />
      </PortalLayout>
    );
  }

  const hasCustomDistrict =
    form.district && !MAHARASHTRA_DISTRICTS.includes(form.district);
  const hasCustomState = form.state && !INDIAN_STATES.includes(form.state);

  return (
    <PortalLayout title={t('profile.title')} subtitle={t('profile.subtitle')}>
      {loading ? (
        <LoadingSpinner label={t('profile.loading')} />
      ) : loadError ? (
        <div
          role="alert"
          className="bg-light-error-container border border-light-error rounded-xl p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-light-on-error-container"
        >
          <div className="flex items-start gap-2.5">
            <span className="material-symbols-outlined text-[22px] shrink-0 mt-0.5" aria-hidden="true">error</span>
            <p className="font-body text-body-md">{loadError}</p>
          </div>
          <Button variant="outline" size="sm" onClick={loadProfile}>
            {t('common.retry')}
          </Button>
        </div>
      ) : profile ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-8 items-start">
          <aside className="lg:col-span-5 bg-cream border border-light-outline-variant rounded-xl p-5 lg:p-6 flex flex-col gap-5">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-full bg-light-primary text-harvest-gold flex items-center justify-center shrink-0">
                <span className="material-symbols-outlined text-[30px]" aria-hidden="true">person</span>
              </div>
              <div className="min-w-0">
                <h2 className="font-headline text-headline-md text-on-cream truncate">
                  {profile.fullName}
                </h2>
                <div className="flex flex-wrap items-center gap-2 mt-1">
                  <Badge tone="green">
                    {normalizeLangOption(profile.preferredLanguage) === 'Marathi'
                      ? 'मराठी'
                      : 'English'}
                  </Badge>
                  <span className="font-body text-body-md text-light-on-surface-variant">
                    {profile.district}, {profile.state}
                  </span>
                </div>
              </div>
            </div>

            <dl className="flex flex-col gap-3 pt-4 border-t border-light-outline-variant text-body-md">
              <div className="flex items-center justify-between gap-2">
                <dt className="text-light-on-surface-variant">{t('profile.mobile')}</dt>
                <dd className="font-mono text-light-on-surface tabular-nums">{profile.mobileNumber}</dd>
              </div>
              <div className="flex items-center justify-between gap-2">
                <dt className="text-light-on-surface-variant">{t('profile.email')}</dt>
                <dd className="text-light-on-surface truncate">{profile.email || t('profile.notProvided')}</dd>
              </div>
              <div className="flex items-center justify-between gap-2">
                <dt className="text-light-on-surface-variant">{t('profile.village')}</dt>
                <dd className="text-light-on-surface">{profile.village}</dd>
              </div>
              <div className="flex items-center justify-between gap-2">
                <dt className="text-light-on-surface-variant">{t('profile.district')}</dt>
                <dd className="text-light-on-surface">{profile.district}</dd>
              </div>
              <div className="flex items-center justify-between gap-2">
                <dt className="text-light-on-surface-variant">{t('profile.state')}</dt>
                <dd className="text-light-on-surface">{profile.state}</dd>
              </div>
              <div className="flex items-center justify-between gap-2">
                <dt className="text-light-on-surface-variant">{t('profile.preferredLanguage')}</dt>
                <dd className="font-label text-light-primary">
                  {normalizeLangOption(profile.preferredLanguage) === 'Marathi'
                    ? 'Marathi (मराठी)'
                    : 'English'}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-2 pt-2 border-t border-light-outline-variant">
                <dt className="text-light-on-surface-variant">{t('profile.registeredOn')}</dt>
                <dd className="font-mono text-light-on-surface-variant tabular-nums">
                  {formatDate(profile.createdAt, language)}
                </dd>
              </div>
            </dl>
          </aside>

          <section className="lg:col-span-7 bg-light-surface-container-lowest border border-light-outline-variant rounded-xl p-5 lg:p-8">
            <div className="mb-6">
              <h2 className="font-headline text-headline-md text-light-on-surface mb-1">
                {t('profile.editTitle')}
              </h2>
              <p className="font-body text-body-md text-light-on-surface-variant">
                {t('profile.editSub')}
              </p>
            </div>

            {serverError && (
              <div
                role="alert"
                className="mb-5 flex items-start gap-2.5 rounded-lg border border-light-error bg-light-error-container px-4 py-3 text-light-on-error-container"
              >
                <span className="material-symbols-outlined text-[20px] shrink-0 mt-0.5" aria-hidden="true">error</span>
                <p className="font-body text-body-md">{serverError}</p>
              </div>
            )}

            <form
              onSubmit={handleSubmit}
              noValidate
              className="grid grid-cols-1 md:grid-cols-2 gap-5"
            >
              <FormField label={t('profile.fullName')} error={errors.fullName} className="md:col-span-2">
                <input
                  type="text"
                  value={form.fullName}
                  onChange={handleChange('fullName')}
                  className={getInputClasses({ hasError: !!errors.fullName })}
                />
              </FormField>

              <FormField label={t('profile.mobile')} icon="call" error={errors.mobileNumber}>
                <input
                  type="tel"
                  inputMode="numeric"
                  value={form.mobileNumber}
                  onChange={handleChange('mobileNumber')}
                  className={getInputClasses({ hasIcon: true, hasError: !!errors.mobileNumber })}
                />
              </FormField>

              <FormField label={t('profile.village')} error={errors.village}>
                <input
                  type="text"
                  value={form.village}
                  onChange={handleChange('village')}
                  className={getInputClasses({ hasError: !!errors.village })}
                />
              </FormField>

              <FormField label={t('profile.district')} error={errors.district}>
                <select
                  value={form.district}
                  onChange={handleChange('district')}
                  className={getInputClasses({ hasError: !!errors.district })}
                >
                  {hasCustomDistrict && <option value={form.district}>{form.district}</option>}
                  {MAHARASHTRA_DISTRICTS.map((d) => (
                    <option key={d} value={d}>{d}</option>
                  ))}
                </select>
              </FormField>

              <FormField label={t('profile.state')} error={errors.state}>
                <select
                  value={form.state}
                  onChange={handleChange('state')}
                  className={getInputClasses({ hasError: !!errors.state })}
                >
                  {hasCustomState && <option value={form.state}>{form.state}</option>}
                  {INDIAN_STATES.map((s) => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
              </FormField>

              <FormField
                label={t('profile.preferredLanguage')}
                icon="translate"
                helperText={t('profile.languageHelper')}
                className="md:col-span-2"
              >
                <select
                  value={form.preferredLanguage}
                  onChange={handleChange('preferredLanguage')}
                  className={getInputClasses({ hasIcon: true })}
                >
                  {LANGUAGE_CHOICES.map((lang) => (
                    <option key={lang.value} value={lang.value}>
                      {lang.label}
                    </option>
                  ))}
                </select>
              </FormField>

              <div className="md:col-span-2 pt-3 flex flex-col sm:flex-row items-stretch sm:items-center justify-end gap-3 border-t border-light-outline-variant">
                <Button type="submit" variant="primary" size="lg" loading={saving}>
                  <span className="material-symbols-outlined text-[20px]" aria-hidden="true">save</span>
                  <span>{saving ? t('profile.savingBtn') : t('profile.saveBtn')}</span>
                </Button>
              </div>
            </form>
          </section>
        </div>
      ) : null}
    </PortalLayout>
  );
}

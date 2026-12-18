import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import AuthHeader from '../components/layout/AuthHeader';
import Button from '../components/ui/Button';
import FormField, { getInputClasses } from '../components/ui/FormField';
import { useApp } from '../context/AppContext';
import { useLanguage } from '../context/LanguageContext';
import { registerFarmerApi } from '../utils/authApi';
import { INDIAN_STATES, MAHARASHTRA_DISTRICTS } from '../data/demoData';

export default function FarmerRegistrationPage() {
  const navigate = useNavigate();
  const { showToast } = useApp();
  const { t, language } = useLanguage();

  const [form, setForm] = useState({
    fullName: '',
    mobileNumber: '',
    email: '',
    password: '',
    state: 'Maharashtra',
    district: 'Nashik',
    village: '',
    preferredLanguage: language === 'mr' ? 'Marathi' : 'English',
  });

  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (field) => (e) => {
    setForm((prev) => ({ ...prev, [field]: e.target.value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: '' }));
    }
    if (serverError) {
      setServerError('');
    }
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
    if (form.email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      next.email = t('register.errEmail');
    }
    if (form.password.length < 6) {
      next.password = t('register.errPassword');
    }
    if (!form.village.trim()) {
      next.village = t('register.errVillage');
    }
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

    setSubmitting(true);
    try {
      const data = await registerFarmerApi({
        fullName: form.fullName.trim(),
        mobileNumber: form.mobileNumber.trim(),
        ...(form.email.trim() ? { email: form.email.trim() } : {}),
        password: form.password,
        state: form.state,
        district: form.district,
        village: form.village.trim(),
        preferredLanguage: form.preferredLanguage,
      });

      showToast(data.message || t('register.registeredBanner'), 'success');
      navigate('/login', {
        replace: true,
        state: {
          registeredMessage: t('register.registeredBanner'),
          identifier: form.mobileNumber.trim(),
        },
      });
    } catch (err) {
      const msg = err.message || t('common.networkError');
      setServerError(msg);
      showToast(msg, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col">
      <AuthHeader />

      <main className="flex-1 py-6 lg:py-12 px-4 lg:px-6">
        <div className="max-w-5xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
          {/* Left Context Panel */}
          <aside className="lg:col-span-5 bg-light-primary text-light-on-primary rounded-xl p-6 lg:p-8 flex flex-col gap-5 lg:gap-6">
            <div className="inline-flex items-center gap-2 self-start bg-light-primary-container text-harvest-gold px-3 py-1 rounded-full">
              <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                eco
              </span>
              <span className="font-label text-label-md">
                {t('register.badge')}
              </span>
            </div>
            <h1 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-light-on-primary text-balance">
              {t('register.asideTitle')}
            </h1>
            <p className="font-body text-body-md lg:text-body-lg text-light-on-primary-container text-pretty">
              {t('register.asideDesc')}
            </p>
            <div className="bg-light-primary-container rounded-lg p-5 flex flex-col gap-3">
              <div className="flex items-center gap-3">
                <span className="material-symbols-outlined text-harvest-gold text-[22px]" aria-hidden="true">
                  location_on
                </span>
                <span className="font-title text-title-md text-light-on-primary">
                  {t('register.asideCardTitle')}
                </span>
              </div>
              <p className="font-body text-body-md text-light-on-primary-container">
                {t('register.asideCardDesc')}
              </p>
            </div>
          </aside>

          {/* Registration Form Card */}
          <section className="lg:col-span-7 bg-light-surface-container-lowest border border-light-outline-variant rounded-xl p-5 lg:p-8">
            <div className="mb-6">
              <h2 className="font-headline text-headline-md text-light-on-surface mb-1">
                {t('register.title')}
              </h2>
              <p className="font-body text-body-md text-light-on-surface-variant">
                {t('register.subtitle')}
              </p>
            </div>

            {serverError && (
              <div
                role="alert"
                className="mb-5 flex items-start gap-2.5 rounded-lg border border-light-error bg-light-error-container px-4 py-3 text-light-on-error-container"
              >
                <span className="material-symbols-outlined text-[20px] shrink-0 mt-0.5" aria-hidden="true">
                  error
                </span>
                <p className="font-body text-body-md">{serverError}</p>
              </div>
            )}

            <form
              onSubmit={handleSubmit}
              noValidate
              className="grid grid-cols-1 md:grid-cols-2 gap-5"
            >
              <FormField
                label={t('register.fullName')}
                error={errors.fullName}
                className="md:col-span-2"
              >
                <input
                  type="text"
                  value={form.fullName}
                  onChange={handleChange('fullName')}
                  placeholder={t('register.fullNamePlaceholder')}
                  className={getInputClasses({ hasError: !!errors.fullName })}
                />
              </FormField>

              <FormField
                label={t('register.mobileNumber')}
                icon="call"
                error={errors.mobileNumber}
              >
                <input
                  type="tel"
                  inputMode="numeric"
                  value={form.mobileNumber}
                  onChange={handleChange('mobileNumber')}
                  placeholder={t('register.mobilePlaceholder')}
                  className={getInputClasses({
                    hasIcon: true,
                    hasError: !!errors.mobileNumber,
                  })}
                />
              </FormField>

              <FormField label={t('register.email')} error={errors.email}>
                <input
                  type="email"
                  value={form.email}
                  onChange={handleChange('email')}
                  placeholder={t('register.emailPlaceholder')}
                  className={getInputClasses({ hasError: !!errors.email })}
                />
              </FormField>

              <FormField
                label={t('register.password')}
                error={errors.password}
                className="md:col-span-2"
              >
                <input
                  type="password"
                  value={form.password}
                  onChange={handleChange('password')}
                  placeholder={t('register.passwordPlaceholder')}
                  className={getInputClasses({ hasError: !!errors.password })}
                />
              </FormField>

              <FormField label={t('register.state')}>
                <select
                  value={form.state}
                  onChange={handleChange('state')}
                  className={getInputClasses()}
                >
                  {INDIAN_STATES.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </FormField>

              <FormField label={t('register.district')}>
                <select
                  value={form.district}
                  onChange={handleChange('district')}
                  className={getInputClasses()}
                >
                  {MAHARASHTRA_DISTRICTS.map((d) => (
                    <option key={d} value={d}>
                      {d}
                    </option>
                  ))}
                </select>
              </FormField>

              <FormField label={t('register.village')} error={errors.village}>
                <input
                  type="text"
                  value={form.village}
                  onChange={handleChange('village')}
                  placeholder={t('register.villagePlaceholder')}
                  className={getInputClasses({ hasError: !!errors.village })}
                />
              </FormField>

              <FormField label={t('register.preferredLanguage')}>
                <select
                  value={form.preferredLanguage}
                  onChange={handleChange('preferredLanguage')}
                  className={getInputClasses()}
                >
                  <option value="English">English</option>
                  <option value="Marathi">Marathi (मराठी)</option>
                </select>
              </FormField>

              <div className="md:col-span-2 pt-3 flex flex-col gap-3">
                <Button
                  type="submit"
                  variant="primary"
                  size="lg"
                  loading={submitting}
                  className="w-full"
                >
                  <span>
                    {submitting ? t('register.submitting') : t('register.submit')}
                  </span>
                  {!submitting && (
                    <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                      arrow_forward
                    </span>
                  )}
                </Button>

                <p className="font-body text-body-md text-light-on-surface-variant text-center">
                  {t('register.alreadyRegistered')}{' '}
                  <Link
                    to="/login"
                    className="font-label text-light-primary hover:underline"
                  >
                    {t('register.signInLink')}
                  </Link>
                </p>
              </div>
            </form>
          </section>
        </div>
      </main>
    </div>
  );
}

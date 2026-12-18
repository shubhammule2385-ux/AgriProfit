import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import AuthHeader from '../components/layout/AuthHeader';
import Button from '../components/ui/Button';
import FormField, { getInputClasses } from '../components/ui/FormField';
import { useApp } from '../context/AppContext';
import { useLanguage } from '../context/LanguageContext';
import { loginFarmerApi } from '../utils/authApi';

export default function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { setAuthSession, showToast } = useApp();
  const { t } = useLanguage();

  const registeredMessage = location.state?.registeredMessage || '';
  const [identifier, setIdentifier] = useState(
    location.state?.identifier || ''
  );
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const validate = () => {
    const next = {};
    if (!identifier.trim()) {
      next.identifier = t('login.errIdentifier');
    }
    if (!password) {
      next.password = t('login.errPassword');
    }
    return next;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setServerError('');
    const validationErrors = validate();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      showToast(t('login.errCheckDetails'), 'error');
      return;
    }

    setSubmitting(true);
    try {
      const data = await loginFarmerApi({
        identifier: identifier.trim(),
        password,
      });

      setAuthSession(data.token, data.farmer);
      navigate('/dashboard', { replace: true });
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
                verified
              </span>
              <span className="font-label text-label-md">
                {t('login.badge')}
              </span>
            </div>
            <h1 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-light-on-primary text-balance">
              {t('login.asideTitle')}
            </h1>
            <p className="font-body text-body-md lg:text-body-lg text-light-on-primary-container text-pretty">
              {t('login.asideDesc')}
            </p>
            <div className="bg-light-primary-container rounded-lg p-5 flex flex-col gap-2">
              <span className="font-label text-label-sm text-harvest-gold">
                {t('login.asideCardTitle')}
              </span>
              <p className="font-body text-body-md text-light-on-primary-container">
                {t('login.asideCardDesc')}
              </p>
            </div>
          </aside>

          {/* Login Form Card */}
          <section className="lg:col-span-7 bg-light-surface-container-lowest border border-light-outline-variant rounded-xl p-5 lg:p-8">
            <div className="mb-6">
              <h2 className="font-headline text-headline-md text-light-on-surface mb-1">
                {t('login.title')}
              </h2>
              <p className="font-body text-body-md text-light-on-surface-variant">
                {t('login.subtitle')}
              </p>
            </div>

            {registeredMessage && !serverError && (
              <div
                role="status"
                className="mb-5 flex items-start gap-2.5 rounded-lg border border-light-outline-variant bg-light-secondary-container px-4 py-3 text-light-on-secondary-container"
              >
                <span className="material-symbols-outlined text-light-primary text-[20px] shrink-0 mt-0.5" aria-hidden="true">
                  check_circle
                </span>
                <p className="font-body text-body-md">{registeredMessage}</p>
              </div>
            )}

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
              className="flex flex-col gap-5"
            >
              <FormField
                label={t('login.identifier')}
                icon="call"
                error={errors.identifier}
              >
                <input
                  type="text"
                  value={identifier}
                  onChange={(e) => {
                    setIdentifier(e.target.value);
                    if (errors.identifier)
                      setErrors((prev) => ({ ...prev, identifier: '' }));
                    if (serverError) setServerError('');
                  }}
                  placeholder={t('login.identifierPlaceholder')}
                  className={getInputClasses({
                    hasIcon: true,
                    hasError: !!errors.identifier,
                  })}
                />
              </FormField>

              <FormField
                label={t('login.password')}
                icon="lock"
                error={errors.password}
              >
                <input
                  type="password"
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    if (errors.password)
                      setErrors((prev) => ({ ...prev, password: '' }));
                    if (serverError) setServerError('');
                  }}
                  placeholder={t('login.passwordPlaceholder')}
                  className={getInputClasses({
                    hasIcon: true,
                    hasError: !!errors.password,
                  })}
                />
              </FormField>

              <div className="pt-2 flex flex-col gap-3">
                <Button
                  type="submit"
                  variant="primary"
                  size="lg"
                  loading={submitting}
                  className="w-full"
                >
                  <span>{submitting ? t('login.submitting') : t('login.submit')}</span>
                  {!submitting && (
                    <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                      arrow_forward
                    </span>
                  )}
                </Button>

                <p className="font-body text-body-md text-light-on-surface-variant text-center">
                  {t('login.newHere')}{' '}
                  <Link
                    to="/register"
                    className="font-label text-light-primary hover:underline"
                  >
                    {t('login.createAccountLink')}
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

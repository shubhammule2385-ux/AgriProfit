import { useLanguage } from '../../context/LanguageContext';

export default function LanguageSwitcher({ tone = 'light', className = '' }) {
  const { language, setLanguage, savingLanguage } = useLanguage();

  const containerClass =
    tone === 'dark'
      ? 'bg-light-primary-container border border-light-on-primary-container/40'
      : 'bg-light-surface-container border border-light-outline-variant';

  const activeClass =
    tone === 'dark'
      ? 'bg-harvest-gold text-on-harvest-gold'
      : 'bg-light-primary text-light-on-primary';

  const inactiveClass =
    tone === 'dark'
      ? 'text-light-on-primary hover:bg-light-secondary'
      : 'text-light-on-surface-variant hover:text-light-on-surface';

  return (
    <div
      className={`inline-flex items-center rounded-full p-0.5 text-label-sm font-label shrink-0 ${containerClass} ${className}`}
      role="group"
      aria-label="Language selector"
    >
      <button
        type="button"
        disabled={savingLanguage}
        onClick={() => setLanguage('en')}
        aria-pressed={language === 'en'}
        className={`px-2.5 py-1 rounded-full transition-colors cursor-pointer whitespace-nowrap disabled:opacity-60 ${
          language === 'en' ? activeClass : inactiveClass
        }`}
      >
        EN
      </button>
      <button
        type="button"
        disabled={savingLanguage}
        onClick={() => setLanguage('mr')}
        aria-pressed={language === 'mr'}
        className={`px-2.5 py-1 rounded-full transition-colors cursor-pointer whitespace-nowrap disabled:opacity-60 ${
          language === 'mr' ? activeClass : inactiveClass
        }`}
      >
        मराठी
      </button>
    </div>
  );
}

import { useLanguage } from '../../context/LanguageContext';

export default function DemoBanner({ className = '' }) {
  const { t } = useLanguage();

  return (
    <div
      className={`bg-light-secondary-container/70 border border-light-outline-variant rounded-lg px-4 py-2.5 flex items-center gap-2.5 ${className}`}
    >
      <span
        className="material-symbols-outlined text-light-primary text-[20px] shrink-0"
        aria-hidden="true"
      >
        science
      </span>
      <p className="font-body text-body-md text-light-on-secondary-container">
        {t('common.demoBanner')}
      </p>
    </div>
  );
}

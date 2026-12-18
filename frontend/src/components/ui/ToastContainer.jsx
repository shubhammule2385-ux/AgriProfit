import { useApp } from '../../context/AppContext';

const STYLE_MAP = {
  success: 'bg-light-primary text-light-on-primary border-light-primary-container',
  error: 'bg-light-error text-light-on-error border-light-error',
  info: 'bg-cream text-on-cream border-harvest-gold',
};

const ICON_MAP = {
  success: 'check_circle',
  error: 'error',
  info: 'info',
};

export default function ToastContainer() {
  const { toasts, dismissToast } = useApp();

  if (toasts.length === 0) return null;

  return (
    <div
      className="fixed top-4 right-4 z-50 flex flex-col gap-2 max-w-sm w-[calc(100%-2rem)]"
      role="status"
      aria-live="polite"
    >
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className={`flex items-center justify-between gap-3 px-4 py-3 rounded-lg border shadow-md ${STYLE_MAP[toast.type] || STYLE_MAP.success}`}
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="material-symbols-outlined text-[20px] shrink-0" aria-hidden="true">
              {ICON_MAP[toast.type] || 'info'}
            </span>
            <p className="font-body text-body-md">{toast.message}</p>
          </div>
          <button
            type="button"
            onClick={() => dismissToast(toast.id)}
            aria-label="Dismiss notification"
            className="opacity-80 hover:opacity-100 shrink-0"
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              close
            </span>
          </button>
        </div>
      ))}
    </div>
  );
}

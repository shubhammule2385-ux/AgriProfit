import Button from './Button';
import { useLanguage } from '../../context/LanguageContext';

export default function ConfirmDialog({
  open,
  title,
  message,
  confirmLabel,
  cancelLabel,
  onConfirm,
  onCancel,
}) {
  const { t } = useLanguage();

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirm-dialog-title"
    >
      <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-xl p-6 max-w-md w-full flex flex-col gap-4 shadow-xl">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-full bg-light-error-container text-light-on-error-container flex items-center justify-center shrink-0">
            <span className="material-symbols-outlined text-[22px]" aria-hidden="true">
              warning
            </span>
          </div>
          <div>
            <h2
              id="confirm-dialog-title"
              className="font-title text-title-lg text-light-on-surface"
            >
              {title}
            </h2>
            <p className="font-body text-body-md text-light-on-surface-variant mt-1">
              {message}
            </p>
          </div>
        </div>
        <div className="flex items-center justify-end gap-3 pt-2 border-t border-light-outline-variant">
          <Button variant="outline" size="sm" onClick={onCancel}>
            {cancelLabel || t('common.cancel')}
          </Button>
          <Button variant="danger" size="sm" onClick={onConfirm}>
            {confirmLabel || t('common.confirm')}
          </Button>
        </div>
      </div>
    </div>
  );
}

import Button from './Button';

export default function EmptyState({
  icon = 'inventory_2',
  title,
  description,
  actionLabel,
  actionTo,
  onAction,
}) {
  return (
    <div className="bg-light-surface-container-lowest border border-dashed border-light-outline rounded-xl p-8 flex flex-col items-center text-center gap-3">
      <div className="w-12 h-12 rounded-full bg-light-secondary-container text-light-primary flex items-center justify-center">
        <span className="material-symbols-outlined text-[26px]" aria-hidden="true">
          {icon}
        </span>
      </div>
      <h3 className="font-title text-title-lg text-light-on-surface">{title}</h3>
      <p className="font-body text-body-md text-light-on-surface-variant max-w-md">
        {description}
      </p>
      {actionLabel && (
        <div className="pt-2">
          <Button to={actionTo} onClick={onAction} variant="primary" size="md">
            {actionLabel}
          </Button>
        </div>
      )}
    </div>
  );
}

export default function FormField({
  label,
  error,
  helperText,
  icon,
  className = '',
  children,
}) {
  return (
    <label className={`flex flex-col gap-1.5 ${className}`}>
      {label && (
        <span className="font-label text-label-md text-light-on-surface">
          {label}
        </span>
      )}
      <div className="relative flex items-center">
        {icon && (
          <span
            className="material-symbols-outlined absolute left-3.5 text-light-on-surface-variant text-[20px] pointer-events-none"
            aria-hidden="true"
          >
            {icon}
          </span>
        )}
        {children}
      </div>
      {error ? (
        <span className="font-body text-body-md text-light-error flex items-center gap-1">
          <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
            error
          </span>
          {error}
        </span>
      ) : helperText ? (
        <span className="font-body text-body-md text-light-on-surface-variant">
          {helperText}
        </span>
      ) : null}
    </label>
  );
}

export function getInputClasses({ hasIcon = false, hasError = false, mono = false } = {}) {
  return [
    'w-full min-h-[48px] py-2.5 rounded-md bg-light-surface-container-lowest border text-light-on-surface focus:outline-none focus:ring-2 transition-colors',
    hasIcon ? 'pl-11 pr-4' : 'px-4',
    mono ? 'font-mono text-mono-md tabular-nums' : 'font-body text-body-lg',
    hasError
      ? 'border-light-error focus:border-light-error focus:ring-light-error/30'
      : 'border-light-outline focus:border-light-primary focus:ring-light-primary/30',
  ].join(' ');
}

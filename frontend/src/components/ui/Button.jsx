import { Link } from 'react-router-dom';

const VARIANTS = {
  primary:
    'bg-light-primary text-light-on-primary hover:bg-light-primary-container',
  gold:
    'bg-harvest-gold text-on-harvest-gold hover:bg-harvest-yellow-container',
  outline:
    'border border-light-outline text-light-primary bg-transparent hover:bg-light-surface-container',
  subtle:
    'bg-light-primary-container text-light-on-primary border border-light-on-primary-container hover:bg-light-secondary',
  danger:
    'bg-light-error text-light-on-error hover:opacity-90',
};

const SIZES = {
  sm: 'min-h-[40px] px-4 py-1.5 text-label-md',
  md: 'min-h-[44px] px-5 py-2 text-label-lg',
  lg: 'min-h-[52px] px-6 py-3 text-label-lg',
};

export default function Button({
  children,
  variant = 'primary',
  size = 'md',
  to,
  type = 'button',
  loading = false,
  disabled = false,
  className = '',
  onClick,
  ...rest
}) {
  const base =
    'inline-flex items-center justify-center gap-2 rounded-md font-label transition-colors duration-state-change whitespace-nowrap cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed';
  const classes = `${base} ${VARIANTS[variant] || VARIANTS.primary} ${SIZES[size] || SIZES.md} ${className}`;

  if (to) {
    return (
      <Link to={to} className={classes} {...rest}>
        {children}
      </Link>
    );
  }

  return (
    <button
      type={type}
      disabled={disabled || loading}
      onClick={onClick}
      className={classes}
      {...rest}
    >
      {loading && (
        <span
          className="inline-block w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin"
          aria-hidden="true"
        />
      )}
      {children}
    </button>
  );
}
